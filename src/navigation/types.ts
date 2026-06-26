export type RootStackParamList = {
  MainTabs: undefined;
  AccountForm: { accountId?: string } | undefined;
  CategoryForm: { categoryId?: string } | undefined;
  TransactionForm: { transactionId?: string; type?: 'income' | 'expense' } | undefined;
  TransferForm: undefined;
  BudgetForm: undefined;
  BudgetAdjust: undefined;
  TransactionDetail: { transactionId: string };
};

export type TabParamList = {
  Dashboard: undefined;
  Accounts: undefined;
  Transactions: undefined;
  Categories: undefined;
  Budgets: undefined;
  History: undefined;
  Stats: undefined;
  Settings: undefined;
};
