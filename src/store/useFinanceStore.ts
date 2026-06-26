import { create } from 'zustand';
import {
  Account,
  AccountType,
  BudgetCategoryAllocation,
  BudgetPeriod,
  BudgetTemplate,
  Category,
  CategoryType,
  FinanceStateSnapshot,
  PeriodType,
  Transaction,
  ValidationResult,
} from '../models/types';
import { buildInitialState } from '../constants/seedData';
import { clearSnapshot, loadSnapshot, saveSnapshot } from '../storage/storage';
import { getPeriodRange, getPeriodStatus } from '../utils/date';
import { createId } from '../utils/id';
import {
  calculateBalance,
  createTransaction,
  deleteTransaction,
  getActivePeriod,
  reassignBudget,
  recalculateState,
  updateTransaction,
} from '../services/finance';

type TransactionInput = Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>;

interface FinanceStore extends FinanceStateSnapshot {
  isHydrated: boolean;
  hydrate: () => Promise<void>;
  resetData: () => Promise<void>;
  totalBalance: () => number;
  activePeriod: () => BudgetPeriod | undefined;
  addAccount: (input: { name: string; type: AccountType; initialBalance: number; allowNegativeBalance: boolean }) => Promise<void>;
  updateAccount: (id: string, input: Partial<Account>) => Promise<void>;
  deactivateAccount: (id: string) => Promise<void>;
  addCategory: (input: { name: string; type: CategoryType; color: string; icon: string }) => Promise<void>;
  updateCategory: (id: string, input: Partial<Category>) => Promise<void>;
  deactivateCategory: (id: string) => Promise<void>;
  createBudget: (input: {
    name: string;
    periodType: PeriodType;
    startDate: string;
    endDate: string;
    isRecurring: boolean;
    allocations: BudgetCategoryAllocation[];
  }) => Promise<void>;
  createBudgetException: (periodId: string, allocations: BudgetCategoryAllocation[]) => Promise<void>;
  selectActivePeriod: (periodId: string) => Promise<void>;
  addTransaction: (input: TransactionInput) => Promise<ValidationResult>;
  editTransaction: (transactionId: string, input: TransactionInput) => Promise<ValidationResult>;
  removeTransaction: (transactionId: string) => Promise<void>;
  moveBudget: (
    budgetPeriodId: string,
    fromCategoryId: string,
    toCategoryId: string,
    amount: number,
    reason?: string,
  ) => Promise<ValidationResult>;
  updateSettings: (settings: Partial<FinanceStateSnapshot['settings']>) => Promise<void>;
}

const persist = async (snapshot: FinanceStateSnapshot) => {
  await saveSnapshot(snapshot);
};

const getSnapshot = (state: FinanceStore): FinanceStateSnapshot => ({
  accounts: state.accounts,
  categories: state.categories,
  transactions: state.transactions,
  budgetTemplates: state.budgetTemplates,
  budgetPeriods: state.budgetPeriods,
  budgetAdjustments: state.budgetAdjustments,
  settings: state.settings,
});

const applySnapshot = async (set: (state: Partial<FinanceStore>) => void, snapshot: FinanceStateSnapshot) => {
  set(snapshot);
  await persist(snapshot);
};

const initial = buildInitialState();

export const useFinanceStore = create<FinanceStore>((set, get) => ({
  ...initial,
  isHydrated: false,

  hydrate: async () => {
    const saved = await loadSnapshot();
    set({ ...(saved ?? buildInitialState()), isHydrated: true });
  },

  resetData: async () => {
    await clearSnapshot();
    const fresh = buildInitialState();
    set({ ...fresh, isHydrated: true });
    await persist(fresh);
  },

  totalBalance: () => calculateBalance(get().accounts),

  activePeriod: () => getActivePeriod(getSnapshot(get())),

  addAccount: async (input) => {
    const now = new Date().toISOString();
    const account: Account = {
      id: createId('acc'),
      name: input.name,
      type: input.type,
      initialBalance: input.initialBalance,
      currentBalance: input.initialBalance,
      allowNegativeBalance: input.allowNegativeBalance,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };
    const snapshot = recalculateState({ ...getSnapshot(get()), accounts: [account, ...get().accounts] });
    await applySnapshot(set, snapshot);
  },

  updateAccount: async (id, input) => {
    const accounts = get().accounts.map((account) =>
      account.id === id ? { ...account, ...input, updatedAt: new Date().toISOString() } : account,
    );
    const snapshot = recalculateState({ ...getSnapshot(get()), accounts });
    await applySnapshot(set, snapshot);
  },

  deactivateAccount: async (id) => {
    await get().updateAccount(id, { isActive: false });
  },

  addCategory: async (input) => {
    const now = new Date().toISOString();
    const category: Category = { id: createId('cat'), isActive: true, createdAt: now, updatedAt: now, ...input };
    const snapshot = { ...getSnapshot(get()), categories: [category, ...get().categories] };
    await applySnapshot(set, snapshot);
  },

  updateCategory: async (id, input) => {
    const categories = get().categories.map((category) =>
      category.id === id ? { ...category, ...input, updatedAt: new Date().toISOString() } : category,
    );
    await applySnapshot(set, { ...getSnapshot(get()), categories });
  },

  deactivateCategory: async (id) => {
    await get().updateCategory(id, { isActive: false });
  },

  createBudget: async (input) => {
    const now = new Date().toISOString();
    const template: BudgetTemplate = {
      id: createId('tpl'),
      name: `${input.name} plantilla`,
      periodType: input.periodType,
      isRecurring: input.isRecurring,
      recurrenceConfig: input.periodType === 'weekly' ? { weekStartDay: get().settings.weekStartDay, every: 1 } : undefined,
      allocations: input.allocations,
      createdAt: now,
      updatedAt: now,
    };
    const period: BudgetPeriod = {
      id: createId('period'),
      templateId: template.id,
      name: input.name,
      periodType: input.periodType,
      startDate: input.startDate,
      endDate: input.endDate,
      status: getPeriodStatus(input.startDate, input.endDate),
      allocations: input.allocations,
      isException: false,
      createdAt: now,
      updatedAt: now,
    };
    await applySnapshot(set, {
      ...getSnapshot(get()),
      budgetTemplates: [template, ...get().budgetTemplates],
      budgetPeriods: [period, ...get().budgetPeriods],
      settings: { ...get().settings, activeBudgetPeriodId: period.id },
    });
  },

  createBudgetException: async (periodId, allocations) => {
    const budgetPeriods = get().budgetPeriods.map((period) =>
      period.id === periodId ? { ...period, allocations, isException: true, updatedAt: new Date().toISOString() } : period,
    );
    await applySnapshot(set, recalculateState({ ...getSnapshot(get()), budgetPeriods }));
  },

  selectActivePeriod: async (periodId) => {
    await applySnapshot(set, { ...getSnapshot(get()), settings: { ...get().settings, activeBudgetPeriodId: periodId } });
  },

  addTransaction: async (input) => {
    const result = createTransaction(getSnapshot(get()), input);
    if (result.validation.ok) await applySnapshot(set, result.snapshot);
    return result.validation;
  },

  editTransaction: async (transactionId, input) => {
    const result = updateTransaction(getSnapshot(get()), transactionId, input);
    if (result.validation.ok) await applySnapshot(set, result.snapshot);
    return result.validation;
  },

  removeTransaction: async (transactionId) => {
    await applySnapshot(set, deleteTransaction(getSnapshot(get()), transactionId));
  },

  moveBudget: async (budgetPeriodId, fromCategoryId, toCategoryId, amount, reason) => {
    const result = reassignBudget(getSnapshot(get()), budgetPeriodId, fromCategoryId, toCategoryId, amount, reason);
    if (result.validation.ok) await applySnapshot(set, result.snapshot);
    return result.validation;
  },

  updateSettings: async (settings) => {
    const nextSettings = { ...get().settings, ...settings };
    let budgetPeriods = get().budgetPeriods;
    if (settings.defaultPeriodType || typeof settings.weekStartDay === 'number') {
      const range = getPeriodRange(nextSettings.defaultPeriodType, nextSettings.weekStartDay);
      budgetPeriods = budgetPeriods.map((period) =>
        period.id === nextSettings.activeBudgetPeriodId && period.periodType !== 'custom'
          ? { ...period, startDate: range.startDate, endDate: range.endDate, status: getPeriodStatus(range.startDate, range.endDate) }
          : period,
      );
    }
    await applySnapshot(set, { ...getSnapshot(get()), budgetPeriods, settings: nextSettings });
  },
}));
