import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { AppButton } from '../components/AppButton';
import { Card } from '../components/Card';
import { ProgressBar } from '../components/ProgressBar';
import { Screen } from '../components/Screen';
import { SectionHeader } from '../components/SectionHeader';
import { RootStackParamList } from '../navigation/types';
import { useFinanceStore } from '../store/useFinanceStore';
import { colors, spacing } from '../theme/theme';
import { formatMoney } from '../utils/format';
import { formatShortDate, isDateInRange } from '../utils/date';
import { getCategoryName } from '../services/finance';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export const DashboardScreen = () => {
  const navigation = useNavigation<Nav>();
  const { accounts, categories, transactions, settings } = useFinanceStore();
  const activePeriod = useFinanceStore((state) => state.activePeriod());
  const totalBalance = useFinanceStore((state) => state.totalBalance());

  const periodTransactions = useMemo(
    () => (activePeriod ? transactions.filter((item) => isDateInRange(item.date, activePeriod.startDate, activePeriod.endDate)) : []),
    [activePeriod, transactions],
  );
  const income = periodTransactions.filter((item) => item.type === 'income').reduce((sum, item) => sum + item.amount, 0);
  const expenses = periodTransactions.filter((item) => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0);
  const totalBudget = activePeriod?.allocations.reduce((sum, item) => sum + item.assignedAmount, 0) ?? 0;
  const usedBudget = activePeriod?.allocations.reduce((sum, item) => sum + item.spentAmount, 0) ?? 0;
  const remainingBudget = totalBudget - usedBudget;

  return (
    <Screen>
      <SectionHeader title="Finanzas Personales" subtitle="Resumen del periodo activo" />
      <Card style={styles.hero}>
        <Text style={styles.heroLabel}>Balance general</Text>
        <Text style={styles.heroValue}>{formatMoney(totalBalance, settings.currency)}</Text>
        <Text style={styles.heroMeta}>
          {activePeriod ? `${formatShortDate(activePeriod.startDate)} - ${formatShortDate(activePeriod.endDate)}` : 'Sin periodo activo'}
        </Text>
      </Card>

      <View style={styles.grid}>
        <Metric title="Ingresos" value={formatMoney(income, settings.currency)} color={colors.success} />
        <Metric title="Gastos" value={formatMoney(expenses, settings.currency)} color={colors.danger} />
        <Metric title="Presupuesto" value={formatMoney(totalBudget, settings.currency)} color={colors.primary} />
        <Metric title="Restante" value={formatMoney(remainingBudget, settings.currency)} color={remainingBudget <= 0 ? colors.danger : colors.accent} />
      </View>

      <Card>
        <Text style={styles.cardTitle}>Accesos rapidos</Text>
        <View style={styles.actions}>
          <AppButton title="Ingreso" onPress={() => navigation.navigate('TransactionForm', { type: 'income' })} style={styles.actionButton} />
          <AppButton title="Gasto" onPress={() => navigation.navigate('TransactionForm', { type: 'expense' })} style={styles.actionButton} />
          <AppButton title="Cuenta" onPress={() => navigation.navigate('AccountForm')} variant="secondary" style={styles.actionButton} />
          <AppButton title="Presupuesto" onPress={() => navigation.navigate('BudgetForm')} variant="secondary" style={styles.actionButton} />
        </View>
      </Card>

      <Card>
        <Text style={styles.cardTitle}>Categorias del periodo</Text>
        {activePeriod?.allocations.map((allocation) => {
          const percent = allocation.assignedAmount > 0 ? (allocation.spentAmount / allocation.assignedAmount) * 100 : 0;
          const statusColor = percent >= 100 ? colors.danger : percent >= 80 ? colors.warning : colors.accent;
          return (
            <View key={allocation.categoryId} style={styles.categoryRow}>
              <View style={styles.rowBetween}>
                <Text style={styles.categoryName}>{getCategoryName(categories, allocation.categoryId)}</Text>
                <Text style={[styles.categoryAmount, { color: statusColor }]}>
                  {formatMoney(allocation.availableAmount, settings.currency)}
                </Text>
              </View>
              <ProgressBar value={percent} color={statusColor} />
              <Text style={styles.smallText}>
                Usado {formatMoney(allocation.spentAmount, settings.currency)} de {formatMoney(allocation.assignedAmount, settings.currency)}
              </Text>
            </View>
          );
        })}
      </Card>

      <Card>
        <Text style={styles.cardTitle}>Ultimos movimientos</Text>
        {transactions.slice(0, 5).map((transaction) => (
          <View key={transaction.id} style={styles.transactionRow}>
            <View>
              <Text style={styles.transactionTitle}>{transaction.description || getCategoryName(categories, transaction.categoryId)}</Text>
              <Text style={styles.smallText}>{transaction.type} · {formatShortDate(transaction.date)}</Text>
            </View>
            <Text style={[styles.transactionAmount, transaction.type === 'expense' && styles.negative]}>
              {transaction.type === 'expense' ? '-' : transaction.type === 'income' ? '+' : ''}
              {formatMoney(transaction.amount, settings.currency)}
            </Text>
          </View>
        ))}
        {transactions.length === 0 ? <Text style={styles.smallText}>Aun no hay movimientos.</Text> : null}
      </Card>

      <Card>
        <Text style={styles.cardTitle}>Cuentas activas</Text>
        {accounts.filter((account) => account.isActive).map((account) => (
          <View key={account.id} style={styles.transactionRow}>
            <Text style={styles.transactionTitle}>{account.name}</Text>
            <Text style={styles.transactionAmount}>{formatMoney(account.currentBalance, settings.currency)}</Text>
          </View>
        ))}
      </Card>
    </Screen>
  );
};

const Metric = ({ title, value, color }: { title: string; value: string; color: string }) => (
  <Card style={styles.metric}>
    <Text style={styles.metricTitle}>{title}</Text>
    <Text style={[styles.metricValue, { color }]}>{value}</Text>
  </Card>
);

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.primary,
  },
  heroLabel: {
    color: colors.primarySoft,
    fontSize: 14,
    fontWeight: '700',
  },
  heroValue: {
    color: colors.white,
    fontSize: 34,
    fontWeight: '900',
    marginTop: spacing.sm,
  },
  heroMeta: {
    color: colors.primarySoft,
    marginTop: spacing.sm,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  metric: {
    flexBasis: '47%',
    flexGrow: 1,
  },
  metricTitle: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '900',
    marginTop: spacing.sm,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
    marginBottom: spacing.md,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  actionButton: {
    flexBasis: '47%',
    flexGrow: 1,
  },
  categoryRow: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  rowBetween: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  categoryName: {
    color: colors.text,
    fontWeight: '800',
  },
  categoryAmount: {
    fontWeight: '900',
  },
  smallText: {
    color: colors.muted,
    fontSize: 12,
  },
  transactionRow: {
    alignItems: 'center',
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
  },
  transactionTitle: {
    color: colors.text,
    fontWeight: '800',
  },
  transactionAmount: {
    color: colors.success,
    fontWeight: '900',
  },
  negative: {
    color: colors.danger,
  },
});
