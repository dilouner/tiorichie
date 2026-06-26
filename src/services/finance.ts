import {
  Account,
  BudgetAdjustment,
  BudgetCategoryAllocation,
  BudgetPeriod,
  Category,
  FinanceStateSnapshot,
  Transaction,
  ValidationResult,
} from '../models/types';
import { isDateInRange } from '../utils/date';
import { createId } from '../utils/id';

export const getActivePeriod = (state: FinanceStateSnapshot) =>
  state.budgetPeriods.find((period) => period.id === state.settings.activeBudgetPeriodId) ?? state.budgetPeriods[0];

export const findPeriodForDate = (state: FinanceStateSnapshot, date: string) =>
  state.budgetPeriods.find((period) => isDateInRange(date, period.startDate, period.endDate));

export const calculateBalance = (accounts: Account[]) =>
  accounts.filter((account) => account.isActive).reduce((total, account) => total + account.currentBalance, 0);

export const getCategoryName = (categories: Category[], categoryId?: string) =>
  categories.find((category) => category.id === categoryId)?.name ?? 'Sin categoria';

export const recalculateState = (snapshot: FinanceStateSnapshot): FinanceStateSnapshot => {
  const accounts = snapshot.accounts.map((account) => ({ ...account, currentBalance: account.initialBalance }));
  const budgetPeriods = snapshot.budgetPeriods.map((period) => ({
    ...period,
    allocations: period.allocations.map((allocation) => ({
      ...allocation,
      spentAmount: 0,
      availableAmount: allocation.assignedAmount,
    })),
  }));

  for (const transaction of snapshot.transactions) {
    if (transaction.type === 'income' && transaction.toAccountId) {
      const account = accounts.find((item) => item.id === transaction.toAccountId);
      if (account) account.currentBalance += transaction.amount;
    }

    if (transaction.type === 'expense' && transaction.fromAccountId) {
      const account = accounts.find((item) => item.id === transaction.fromAccountId);
      if (account) account.currentBalance -= transaction.amount;
      const period = budgetPeriods.find((item) => item.id === transaction.budgetPeriodId);
      const allocation = period?.allocations.find((item) => item.categoryId === transaction.categoryId);
      if (allocation) {
        allocation.spentAmount += transaction.amount;
        allocation.availableAmount = allocation.assignedAmount - allocation.spentAmount;
      }
    }

    if (transaction.type === 'transfer' && transaction.fromAccountId && transaction.toAccountId) {
      const from = accounts.find((item) => item.id === transaction.fromAccountId);
      const to = accounts.find((item) => item.id === transaction.toAccountId);
      if (from) from.currentBalance -= transaction.amount;
      if (to) to.currentBalance += transaction.amount;
    }
  }

  return { ...snapshot, accounts, budgetPeriods };
};

export const validateTransaction = (snapshot: FinanceStateSnapshot, transaction: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>): ValidationResult => {
  if (transaction.amount <= 0) return { ok: false, message: 'El monto debe ser mayor a cero.' };

  if (transaction.type === 'income') {
    if (!transaction.toAccountId) return { ok: false, message: 'Selecciona la cuenta donde entra el dinero.' };
    return { ok: true };
  }

  if (transaction.type === 'transfer') {
    if (!transaction.fromAccountId || !transaction.toAccountId) return { ok: false, message: 'Selecciona cuenta origen y destino.' };
    if (transaction.fromAccountId === transaction.toAccountId) return { ok: false, message: 'No puedes transferir entre la misma cuenta.' };
  }

  if (transaction.type === 'expense') {
    if (!transaction.fromAccountId) return { ok: false, message: 'Selecciona la cuenta de pago.' };
    if (!transaction.categoryId) return { ok: false, message: 'Selecciona una categoria.' };
  }

  const fromAccount = snapshot.accounts.find((account) => account.id === transaction.fromAccountId);
  if ((transaction.type === 'expense' || transaction.type === 'transfer') && !fromAccount) {
    return { ok: false, message: 'La cuenta origen no existe.' };
  }

  if (fromAccount && !fromAccount.allowNegativeBalance && fromAccount.currentBalance < transaction.amount) {
    return {
      ok: false,
      message: `Saldo insuficiente en ${fromAccount.name}. Disponible: ${fromAccount.currentBalance}.`,
      missingAmount: transaction.amount - fromAccount.currentBalance,
    };
  }

  if (transaction.type === 'expense') {
    const period = transaction.budgetPeriodId
      ? snapshot.budgetPeriods.find((item) => item.id === transaction.budgetPeriodId)
      : findPeriodForDate(snapshot, transaction.date);
    const allocation = period?.allocations.find((item) => item.categoryId === transaction.categoryId);
    const category = snapshot.categories.find((item) => item.id === transaction.categoryId);
    if (!period || !allocation) return { ok: false, message: 'No hay presupuesto configurado para esta categoria en el periodo activo.' };
    if (allocation.availableAmount < transaction.amount) {
      const missing = transaction.amount - allocation.availableAmount;
      return {
        ok: false,
        missingAmount: missing,
        message: `No tienes presupuesto suficiente en ${category?.name ?? 'la categoria'}. Disponible: ${allocation.availableAmount}. Gasto intentado: ${transaction.amount}. Faltan: ${missing}.`,
      };
    }
  }

  return { ok: true };
};

export const createTransaction = (
  snapshot: FinanceStateSnapshot,
  input: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>,
) => {
  const budgetPeriodId = input.type === 'expense' ? input.budgetPeriodId ?? findPeriodForDate(snapshot, input.date)?.id : input.budgetPeriodId;
  const validation = validateTransaction(snapshot, { ...input, budgetPeriodId });
  if (!validation.ok) return { snapshot, validation };
  const now = new Date().toISOString();
  const transaction: Transaction = { ...input, budgetPeriodId, id: createId('txn'), createdAt: now, updatedAt: now };
  return {
    snapshot: recalculateState({ ...snapshot, transactions: [transaction, ...snapshot.transactions] }),
    validation,
  };
};

export const updateTransaction = (snapshot: FinanceStateSnapshot, transactionId: string, input: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => {
  const existing = snapshot.transactions.find((transaction) => transaction.id === transactionId);
  if (!existing) return { snapshot, validation: { ok: false, message: 'Movimiento no encontrado.' } };
  const withoutExisting = recalculateState({ ...snapshot, transactions: snapshot.transactions.filter((transaction) => transaction.id !== transactionId) });
  const budgetPeriodId = input.type === 'expense' ? input.budgetPeriodId ?? findPeriodForDate(withoutExisting, input.date)?.id : input.budgetPeriodId;
  const validation = validateTransaction(withoutExisting, { ...input, budgetPeriodId });
  if (!validation.ok) return { snapshot, validation };
  const updated: Transaction = { ...input, budgetPeriodId, id: transactionId, createdAt: existing.createdAt, updatedAt: new Date().toISOString() };
  return {
    snapshot: recalculateState({ ...withoutExisting, transactions: [updated, ...withoutExisting.transactions] }),
    validation,
  };
};

export const deleteTransaction = (snapshot: FinanceStateSnapshot, transactionId: string) =>
  recalculateState({ ...snapshot, transactions: snapshot.transactions.filter((transaction) => transaction.id !== transactionId) });

export const reassignBudget = (
  snapshot: FinanceStateSnapshot,
  budgetPeriodId: string,
  fromCategoryId: string,
  toCategoryId: string,
  amount: number,
  reason?: string,
) => {
  if (amount <= 0) return { snapshot, validation: { ok: false, message: 'El monto debe ser mayor a cero.' } };
  const period = snapshot.budgetPeriods.find((item) => item.id === budgetPeriodId);
  const from = period?.allocations.find((item) => item.categoryId === fromCategoryId);
  const to = period?.allocations.find((item) => item.categoryId === toCategoryId);
  if (!period || !from || !to) return { snapshot, validation: { ok: false, message: 'Selecciona categorias validas.' } };
  if (from.availableAmount < amount) {
    return { snapshot, validation: { ok: false, message: 'Solo puedes mover presupuesto disponible.' } };
  }

  const budgetPeriods = snapshot.budgetPeriods.map((item) => {
    if (item.id !== budgetPeriodId) return item;
    const allocations: BudgetCategoryAllocation[] = item.allocations.map((allocation) => {
      if (allocation.categoryId === fromCategoryId) {
        const assignedAmount = allocation.assignedAmount - amount;
        return { ...allocation, assignedAmount, availableAmount: assignedAmount - allocation.spentAmount };
      }
      if (allocation.categoryId === toCategoryId) {
        const assignedAmount = allocation.assignedAmount + amount;
        return { ...allocation, assignedAmount, availableAmount: assignedAmount - allocation.spentAmount };
      }
      return allocation;
    });
    return { ...item, allocations, isException: true, updatedAt: new Date().toISOString() };
  });

  const adjustment: BudgetAdjustment = {
    id: createId('adj'),
    budgetPeriodId,
    fromCategoryId,
    toCategoryId,
    amount,
    reason,
    createdAt: new Date().toISOString(),
  };

  return {
    snapshot: { ...snapshot, budgetPeriods, budgetAdjustments: [adjustment, ...snapshot.budgetAdjustments] },
    validation: { ok: true },
  };
};
