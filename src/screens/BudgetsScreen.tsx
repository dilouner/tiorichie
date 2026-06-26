import { StyleSheet, Text, View } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { AppButton } from '../components/AppButton';
import { Card } from '../components/Card';
import { ProgressBar } from '../components/ProgressBar';
import { Screen } from '../components/Screen';
import { SectionHeader } from '../components/SectionHeader';
import { RootStackParamList } from '../navigation/types';
import { getCategoryName } from '../services/finance';
import { useFinanceStore } from '../store/useFinanceStore';
import { colors, spacing } from '../theme/theme';
import { formatMoney } from '../utils/format';
import { formatShortDate } from '../utils/date';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export const BudgetsScreen = () => {
  const navigation = useNavigation<Nav>();
  const { budgetPeriods, categories, settings, selectActivePeriod } = useFinanceStore();
  const activePeriod = useFinanceStore((state) => state.activePeriod());

  return (
    <Screen>
      <SectionHeader title="Presupuestos" subtitle="Control por periodo y categoria" />
      <View style={styles.actions}>
        <AppButton title="Crear presupuesto" onPress={() => navigation.navigate('BudgetForm')} style={styles.button} />
        <AppButton title="Ajustar" variant="secondary" onPress={() => navigation.navigate('BudgetAdjust')} style={styles.button} />
      </View>
      {budgetPeriods.map((period) => {
        const total = period.allocations.reduce((sum, item) => sum + item.assignedAmount, 0);
        const spent = period.allocations.reduce((sum, item) => sum + item.spentAmount, 0);
        return (
          <Card key={period.id} style={period.id === activePeriod?.id ? styles.active : undefined}>
            <View style={styles.row}>
              <View>
                <Text style={styles.title}>{period.name}</Text>
                <Text style={styles.meta}>{formatShortDate(period.startDate)} - {formatShortDate(period.endDate)}</Text>
              </View>
              <Text style={styles.amount}>{formatMoney(total - spent, settings.currency)}</Text>
            </View>
            <ProgressBar value={total > 0 ? (spent / total) * 100 : 0} color={spent >= total ? colors.danger : colors.accent} />
            {period.allocations.map((allocation) => (
              <View key={allocation.categoryId} style={styles.allocation}>
                <Text style={styles.meta}>{getCategoryName(categories, allocation.categoryId)}</Text>
                <Text style={styles.meta}>{formatMoney(allocation.availableAmount, settings.currency)} libres</Text>
              </View>
            ))}
            <AppButton title={period.id === activePeriod?.id ? 'Periodo activo' : 'Seleccionar periodo'} variant="secondary" onPress={() => selectActivePeriod(period.id)} />
          </Card>
        );
      })}
    </Screen>
  );
};

const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  button: {
    flex: 1,
  },
  active: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  title: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '800',
  },
  meta: {
    color: colors.muted,
    marginTop: spacing.xs,
  },
  amount: {
    color: colors.primary,
    fontWeight: '900',
  },
  allocation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
});
