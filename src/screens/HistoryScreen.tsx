import { useMemo, useState } from 'react';
import { StyleSheet, Text, Pressable, View } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { Card } from '../components/Card';
import { Screen } from '../components/Screen';
import { SectionHeader } from '../components/SectionHeader';
import { SelectPills } from '../components/SelectPills';
import { RootStackParamList } from '../navigation/types';
import { getCategoryName } from '../services/finance';
import { useFinanceStore } from '../store/useFinanceStore';
import { colors, spacing } from '../theme/theme';
import { formatMoney } from '../utils/format';
import { formatShortDate } from '../utils/date';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Filter = 'all' | 'income' | 'expense' | 'transfer';

export const HistoryScreen = () => {
  const navigation = useNavigation<Nav>();
  const { transactions, categories, accounts, budgetPeriods, settings } = useFinanceStore();
  const [filter, setFilter] = useState<Filter>('all');
  const [periodId, setPeriodId] = useState('all');

  const filtered = useMemo(
    () =>
      transactions.filter((transaction) => {
        const typeOk = filter === 'all' || transaction.type === filter;
        const periodOk = periodId === 'all' || transaction.budgetPeriodId === periodId;
        return typeOk && periodOk;
      }),
    [filter, periodId, transactions],
  );

  const periodOptions = [{ label: 'Todos', value: 'all' }, ...budgetPeriods.map((period) => ({ label: period.name, value: period.id }))];

  return (
    <Screen>
      <SectionHeader title="Historial" subtitle="Consulta, edita o elimina movimientos pasados" />
      <SelectPills
        label="Tipo"
        value={filter}
        options={[
          { label: 'Todos', value: 'all' },
          { label: 'Ingresos', value: 'income' },
          { label: 'Gastos', value: 'expense' },
          { label: 'Transferencias', value: 'transfer' },
        ]}
        onChange={setFilter}
      />
      <SelectPills label="Periodo" value={periodId} options={periodOptions} onChange={setPeriodId} />
      <Card>
        {filtered.map((transaction) => {
          const from = accounts.find((account) => account.id === transaction.fromAccountId)?.name;
          const to = accounts.find((account) => account.id === transaction.toAccountId)?.name;
          return (
            <Pressable key={transaction.id} onPress={() => navigation.navigate('TransactionDetail', { transactionId: transaction.id })} style={styles.row}>
              <View style={styles.info}>
                <Text style={styles.title}>{transaction.description || getCategoryName(categories, transaction.categoryId)}</Text>
                <Text style={styles.meta}>
                  {transaction.type} · {from ?? to ?? 'Sin cuenta'} · {formatShortDate(transaction.date)}
                </Text>
              </View>
              <Text style={[styles.amount, transaction.type === 'expense' && styles.negative]}>
                {transaction.type === 'expense' ? '-' : transaction.type === 'income' ? '+' : ''}
                {formatMoney(transaction.amount, settings.currency)}
              </Text>
            </Pressable>
          );
        })}
        {filtered.length === 0 ? <Text style={styles.meta}>No hay movimientos con estos filtros.</Text> : null}
      </Card>
    </Screen>
  );
};

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
  },
  info: {
    flex: 1,
    paddingRight: spacing.md,
  },
  title: {
    color: colors.text,
    fontWeight: '800',
  },
  meta: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 4,
  },
  amount: {
    color: colors.success,
    fontWeight: '900',
  },
  negative: {
    color: colors.danger,
  },
});
