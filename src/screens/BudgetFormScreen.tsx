import { useState } from 'react';
import { Alert } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '../components/AppButton';
import { FormField } from '../components/FormField';
import { Screen } from '../components/Screen';
import { SelectPills } from '../components/SelectPills';
import { SectionHeader } from '../components/SectionHeader';
import { PeriodType } from '../models/types';
import { RootStackParamList } from '../navigation/types';
import { useFinanceStore } from '../store/useFinanceStore';
import { getPeriodRange } from '../utils/date';
import { parseAmount } from '../utils/format';

type Props = NativeStackScreenProps<RootStackParamList, 'BudgetForm'>;

export const BudgetFormScreen = ({ navigation }: Props) => {
  const store = useFinanceStore();
  const range = getPeriodRange(store.settings.defaultPeriodType, store.settings.weekStartDay);
  const expenseCategories = store.categories.filter((category) => category.isActive && (category.type === 'expense' || category.type === 'both'));
  const [name, setName] = useState('Nuevo presupuesto');
  const [periodType, setPeriodType] = useState<PeriodType>(store.settings.defaultPeriodType);
  const [startDate, setStartDate] = useState(range.startDate.slice(0, 10));
  const [endDate, setEndDate] = useState(range.endDate.slice(0, 10));
  const [recurring, setRecurring] = useState<'yes' | 'no'>('yes');
  const [amounts, setAmounts] = useState<Record<string, string>>({});

  const save = async () => {
    const allocations = expenseCategories
      .map((category) => {
        const assignedAmount = parseAmount(amounts[category.id] ?? '0');
        return { categoryId: category.id, assignedAmount, spentAmount: 0, availableAmount: assignedAmount };
      })
      .filter((item) => item.assignedAmount > 0);
    if (!name.trim() || allocations.length === 0) return Alert.alert('Validacion', 'Agrega nombre y al menos una categoria con monto.');
    await store.createBudget({
      name,
      periodType,
      startDate: new Date(`${startDate}T12:00:00`).toISOString(),
      endDate: new Date(`${endDate}T12:00:00`).toISOString(),
      isRecurring: recurring === 'yes',
      allocations,
    });
    navigation.goBack();
  };

  return (
    <Screen>
      <SectionHeader title="Crear presupuesto" subtitle="Puedes iniciar con solo presupuesto semanal" />
      <FormField label="Nombre" value={name} onChangeText={setName} />
      <SelectPills
        label="Tipo de periodo"
        value={periodType}
        options={[
          { label: 'Semanal', value: 'weekly' },
          { label: 'Quincenal', value: 'biweekly' },
          { label: 'Mensual', value: 'monthly' },
          { label: 'Personalizado', value: 'custom' },
        ]}
        onChange={setPeriodType}
      />
      <FormField label="Fecha inicio (YYYY-MM-DD)" value={startDate} onChangeText={setStartDate} />
      <FormField label="Fecha fin (YYYY-MM-DD)" value={endDate} onChangeText={setEndDate} />
      <SelectPills label="Recurrente" value={recurring} options={[{ label: 'Si', value: 'yes' }, { label: 'No', value: 'no' }]} onChange={setRecurring} />
      {expenseCategories.map((category) => (
        <FormField
          key={category.id}
          label={category.name}
          value={amounts[category.id] ?? ''}
          onChangeText={(value) => setAmounts((current) => ({ ...current, [category.id]: value }))}
          keyboardType="decimal-pad"
          placeholder="0"
        />
      ))}
      <AppButton title="Guardar presupuesto" onPress={save} />
    </Screen>
  );
};
