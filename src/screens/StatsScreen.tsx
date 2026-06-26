import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card } from '../components/Card';
import { ProgressBar } from '../components/ProgressBar';
import { Screen } from '../components/Screen';
import { SectionHeader } from '../components/SectionHeader';
import { getCategoryName } from '../services/finance';
import { useFinanceStore } from '../store/useFinanceStore';
import { colors, spacing } from '../theme/theme';
import { formatMoney } from '../utils/format';

export const StatsScreen = () => {
  const { transactions, categories, accounts, settings } = useFinanceStore();
  const activePeriod = useFinanceStore((state) => state.activePeriod());
  const stats = useMemo(() => {
    const income = transactions.filter((item) => item.type === 'income').reduce((sum, item) => sum + item.amount, 0);
    const expenses = transactions.filter((item) => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0);
    const byCategory = categories
      .map((category) => ({
        category,
        total: transactions.filter((item) => item.type === 'expense' && item.categoryId === category.id).reduce((sum, item) => sum + item.amount, 0),
      }))
      .filter((item) => item.total > 0)
      .sort((a, b) => b.total - a.total);
    const byAccount = accounts.map((account) => ({
      account,
      total: transactions.filter((item) => item.type === 'expense' && item.fromAccountId === account.id).reduce((sum, item) => sum + item.amount, 0),
    }));
    return { income, expenses, byCategory, byAccount };
  }, [accounts, categories, transactions]);

  const budgetTotal = activePeriod?.allocations.reduce((sum, item) => sum + item.assignedAmount, 0) ?? 0;
  const budgetSpent = activePeriod?.allocations.reduce((sum, item) => sum + item.spentAmount, 0) ?? 0;

  return (
    <Screen>
      <SectionHeader title="Estadisticas" subtitle="Lectura basica de ingresos, gastos y presupuesto" />
      <Card>
        <View style={styles.row}>
          <Text style={styles.title}>Ingresos vs gastos</Text>
          <Text style={styles.meta}>{formatMoney(stats.income - stats.expenses, settings.currency)} neto</Text>
        </View>
        <Text style={styles.value}>Ingresos: {formatMoney(stats.income, settings.currency)}</Text>
        <Text style={styles.value}>Gastos: {formatMoney(stats.expenses, settings.currency)}</Text>
      </Card>
      <Card>
        <Text style={styles.title}>Cumplimiento del presupuesto activo</Text>
        <ProgressBar value={budgetTotal > 0 ? (budgetSpent / budgetTotal) * 100 : 0} color={budgetSpent > budgetTotal ? colors.danger : colors.accent} />
        <Text style={styles.meta}>{formatMoney(budgetSpent, settings.currency)} usado de {formatMoney(budgetTotal, settings.currency)}</Text>
      </Card>
      <Card>
        <Text style={styles.title}>Gastos por categoria</Text>
        {stats.byCategory.map(({ category, total }) => (
          <View key={category.id} style={styles.row}>
            <Text style={styles.value}>{getCategoryName(categories, category.id)}</Text>
            <Text style={styles.value}>{formatMoney(total, settings.currency)}</Text>
          </View>
        ))}
        {stats.byCategory.length === 0 ? <Text style={styles.meta}>Sin gastos aun.</Text> : null}
      </Card>
      <Card>
        <Text style={styles.title}>Gastos por cuenta</Text>
        {stats.byAccount.map(({ account, total }) => (
          <View key={account.id} style={styles.row}>
            <Text style={styles.value}>{account.name}</Text>
            <Text style={styles.value}>{formatMoney(total, settings.currency)}</Text>
          </View>
        ))}
      </Card>
    </Screen>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  title: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '800',
    marginBottom: spacing.sm,
  },
  value: {
    color: colors.text,
    fontWeight: '700',
  },
  meta: {
    color: colors.muted,
    marginTop: spacing.sm,
  },
});
