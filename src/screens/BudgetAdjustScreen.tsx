import { useState } from 'react';
import { Alert } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '../components/AppButton';
import { FormField } from '../components/FormField';
import { Screen } from '../components/Screen';
import { SelectPills } from '../components/SelectPills';
import { SectionHeader } from '../components/SectionHeader';
import { RootStackParamList } from '../navigation/types';
import { useFinanceStore } from '../store/useFinanceStore';
import { parseAmount } from '../utils/format';

type Props = NativeStackScreenProps<RootStackParamList, 'BudgetAdjust'>;

export const BudgetAdjustScreen = ({ navigation }: Props) => {
  const store = useFinanceStore();
  const period = store.activePeriod();
  const options = period?.allocations.map((allocation) => ({
    label: `${store.categories.find((item) => item.id === allocation.categoryId)?.name ?? 'Categoria'} (${allocation.availableAmount})`,
    value: allocation.categoryId,
  })) ?? [];
  const [fromCategoryId, setFromCategoryId] = useState('');
  const [toCategoryId, setToCategoryId] = useState('');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');

  const save = async () => {
    if (!period) return Alert.alert('Sin periodo', 'Selecciona o crea un periodo primero.');
    const result = await store.moveBudget(period.id, fromCategoryId, toCategoryId, parseAmount(amount), reason);
    if (!result.ok) return Alert.alert('No se pudo ajustar', result.message);
    navigation.goBack();
  };

  return (
    <Screen>
      <SectionHeader title="Reasignar presupuesto" subtitle="Solo se mueve presupuesto disponible del periodo activo" />
      <SelectPills label="Desde categoria" value={fromCategoryId} options={options} onChange={setFromCategoryId} />
      <SelectPills label="Hacia categoria" value={toCategoryId} options={options} onChange={setToCategoryId} />
      <FormField label="Monto a mover" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" />
      <FormField label="Motivo" value={reason} onChangeText={setReason} placeholder="Opcional" />
      <AppButton title="Guardar ajuste" onPress={save} />
    </Screen>
  );
};
