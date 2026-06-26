import { Account, BudgetPeriod, BudgetTemplate, Category, FinanceStateSnapshot } from '../models/types';
import { getPeriodRange, getPeriodStatus } from '../utils/date';

const now = new Date().toISOString();

export const seedCategories: Category[] = [
  { id: 'cat_gasolina', name: 'Gasolina', type: 'expense', color: '#3366CC', icon: 'fuel', isActive: true, createdAt: now, updatedAt: now },
  { id: 'cat_comida', name: 'Comida', type: 'expense', color: '#2F8F83', icon: 'food', isActive: true, createdAt: now, updatedAt: now },
  { id: 'cat_recibos', name: 'Recibos', type: 'expense', color: '#7A5CFF', icon: 'bill', isActive: true, createdAt: now, updatedAt: now },
  { id: 'cat_salidas', name: 'Salidas', type: 'expense', color: '#D9982F', icon: 'fun', isActive: true, createdAt: now, updatedAt: now },
  { id: 'cat_botanas', name: 'Botanas', type: 'expense', color: '#C84747', icon: 'snack', isActive: true, createdAt: now, updatedAt: now },
  { id: 'cat_sueldo', name: 'Sueldo', type: 'income', color: '#23824D', icon: 'pay', isActive: true, createdAt: now, updatedAt: now },
  { id: 'cat_extra', name: 'Ingreso extra', type: 'income', color: '#3B7C9E', icon: 'extra', isActive: true, createdAt: now, updatedAt: now },
];

export const seedAccounts: Account[] = [
  {
    id: 'acc_efectivo',
    name: 'Efectivo',
    type: 'cash',
    initialBalance: 500,
    currentBalance: 500,
    allowNegativeBalance: false,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'acc_bbva',
    name: 'Tarjeta BBVA',
    type: 'card',
    initialBalance: 1000,
    currentBalance: 1000,
    allowNegativeBalance: false,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  },
];

const allocations = [
  { categoryId: 'cat_gasolina', assignedAmount: 800, spentAmount: 0, availableAmount: 800 },
  { categoryId: 'cat_comida', assignedAmount: 500, spentAmount: 0, availableAmount: 500 },
  { categoryId: 'cat_recibos', assignedAmount: 160, spentAmount: 0, availableAmount: 160 },
  { categoryId: 'cat_salidas', assignedAmount: 300, spentAmount: 0, availableAmount: 300 },
  { categoryId: 'cat_botanas', assignedAmount: 150, spentAmount: 0, availableAmount: 150 },
];

export const buildInitialState = (): FinanceStateSnapshot => {
  const range = getPeriodRange('weekly', 1);
  const template: BudgetTemplate = {
    id: 'tpl_weekly_default',
    name: 'Presupuesto semanal base',
    periodType: 'weekly',
    isRecurring: true,
    recurrenceConfig: { weekStartDay: 1, every: 1 },
    allocations,
    createdAt: now,
    updatedAt: now,
  };
  const period: BudgetPeriod = {
    id: 'period_current_week',
    templateId: template.id,
    name: 'Semana actual',
    periodType: 'weekly',
    startDate: range.startDate,
    endDate: range.endDate,
    status: getPeriodStatus(range.startDate, range.endDate),
    allocations,
    isException: false,
    createdAt: now,
    updatedAt: now,
  };

  return {
    accounts: seedAccounts,
    categories: seedCategories,
    transactions: [],
    budgetTemplates: [template],
    budgetPeriods: [period],
    budgetAdjustments: [],
    settings: {
      activeBudgetPeriodId: period.id,
      defaultPeriodType: 'weekly',
      weekStartDay: 1,
      currency: 'MXN',
      firstLaunchCompleted: true,
      seedDataEnabled: true,
    },
  };
};
