export type AccountType = 'cash' | 'card' | 'bank' | 'other';
export type TransactionType = 'income' | 'expense' | 'transfer';
export type CategoryType = 'income' | 'expense' | 'both';
export type PeriodType = 'weekly' | 'biweekly' | 'monthly' | 'custom';
export type BudgetPeriodStatus = 'past' | 'current' | 'future';

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  initialBalance: number;
  currentBalance: number;
  allowNegativeBalance: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  fromAccountId?: string;
  toAccountId?: string;
  categoryId?: string;
  description?: string;
  notes?: string;
  date: string;
  budgetPeriodId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  type: CategoryType;
  color: string;
  icon: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BudgetCategoryAllocation {
  categoryId: string;
  assignedAmount: number;
  spentAmount: number;
  availableAmount: number;
}

export interface RecurrenceConfig {
  weekStartDay?: number;
  every?: number;
}

export interface BudgetTemplate {
  id: string;
  name: string;
  periodType: PeriodType;
  isRecurring: boolean;
  recurrenceConfig?: RecurrenceConfig;
  allocations: BudgetCategoryAllocation[];
  createdAt: string;
  updatedAt: string;
}

export interface BudgetPeriod {
  id: string;
  templateId?: string;
  name: string;
  periodType: PeriodType;
  startDate: string;
  endDate: string;
  status: BudgetPeriodStatus;
  allocations: BudgetCategoryAllocation[];
  isException: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BudgetAdjustment {
  id: string;
  budgetPeriodId: string;
  fromCategoryId: string;
  toCategoryId: string;
  amount: number;
  reason?: string;
  createdAt: string;
}

export interface AppSettings {
  activeBudgetPeriodId?: string;
  defaultPeriodType: PeriodType;
  weekStartDay: number;
  currency: string;
  firstLaunchCompleted: boolean;
  seedDataEnabled: boolean;
}

export interface FinanceStateSnapshot {
  accounts: Account[];
  categories: Category[];
  transactions: Transaction[];
  budgetTemplates: BudgetTemplate[];
  budgetPeriods: BudgetPeriod[];
  budgetAdjustments: BudgetAdjustment[];
  settings: AppSettings;
}

export interface ValidationResult {
  ok: boolean;
  message?: string;
  missingAmount?: number;
}
