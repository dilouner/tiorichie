import { useState } from 'react';
import { Alert } from 'react-native';
import { AppButton } from '../components/AppButton';
import { FormField } from '../components/FormField';
import { Screen } from '../components/Screen';
import { SelectPills } from '../components/SelectPills';
import { SectionHeader } from '../components/SectionHeader';
import { useFinanceStore } from '../store/useFinanceStore';
import { parseAmount } from '../utils/format';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'TransferForm'>;

export const TransferFormScreen = ({ navigation }: Props) => {
  const store = useFinanceStore();
  const accountOptions = store.accounts.filter((account) => account.isActive).map((account) => ({ label: account.name, value: account.id }));
  const [fromAccountId, setFromAccountId] = useState('');
  const [toAccountId, setToAccountId] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('Transferencia');

  const save = async () => {
    const result = await store.addTransaction({
      type: 'transfer',
      amount: parseAmount(amount),
      fromAccountId,
      toAccountId,
      description,
      date: new Date().toISOString(),
    });
    if (!result.ok) return Alert.alert('Transferencia bloqueada', result.message);
    navigation.goBack();
  };

  return (
    <Screen>
      <SectionHeader title="Transferir entre cuentas" subtitle="No cuenta como ingreso ni gasto" />
      <FormField label="Monto" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" />
      <SelectPills label="Cuenta origen" value={fromAccountId} options={accountOptions} onChange={setFromAccountId} />
      <SelectPills label="Cuenta destino" value={toAccountId} options={accountOptions} onChange={setToAccountId} />
      <FormField label="Descripcion" value={description} onChangeText={setDescription} />
      <AppButton title="Guardar transferencia" onPress={save} />
    </Screen>
  );
};
