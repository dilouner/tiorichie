import { useMemo, useState } from 'react';
import { Alert } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '../components/AppButton';
import { FormField } from '../components/FormField';
import { Screen } from '../components/Screen';
import { SelectPills } from '../components/SelectPills';
import { SectionHeader } from '../components/SectionHeader';
import { TransactionType } from '../models/types';
import { RootStackParamList } from '../navigation/types';
import { useFinanceStore } from '../store/useFinanceStore';
import { parseAmount } from '../utils/format';

type Props = NativeStackScreenProps<RootStackParamList, 'TransactionForm'>;

export const TransactionFormScreen = ({ navigation, route }: Props) => {
  const store = useFinanceStore();
  const editing = store.transactions.find((item) => item.id === route.params?.transactionId);
  const [type, setType] = useState<TransactionType>(route.params?.type ?? editing?.type ?? 'expense');
  const [amount, setAmount] = useState(String(editing?.amount ?? ''));
  const [accountId, setAccountId] = useState(editing?.type === 'income' ? editing.toAccountId ?? '' : editing?.fromAccountId ?? '');
  const [categoryId, setCategoryId] = useState(editing?.categoryId ?? '');
  const [description, setDescription] = useState(editing?.description ?? '');
  const [notes, setNotes] = useState(editing?.notes ?? '');
  const [date, setDate] = useState((editing?.date ?? new Date().toISOString()).slice(0, 10));
  const activePeriod = store.activePeriod();

  const categoryOptions = useMemo(
    () =>
      store.categories
        .filter((category) => category.isActive && (category.type === type || category.type === 'both'))
        .map((category) => ({ label: category.name, value: category.id })),
    [store.categories, type],
  );
  const accountOptions = store.accounts.filter((account) => account.isActive).map((account) => ({ label: account.name, value: account.id }));

  const save = async () => {
    const parsedAmount = parseAmount(amount);
    const payload = {
      type,
      amount: parsedAmount,
      fromAccountId: type === 'expense' ? accountId : undefined,
      toAccountId: type === 'income' ? accountId : undefined,
      categoryId: categoryId || undefined,
      description,
      notes,
      date: new Date(`${date}T12:00:00`).toISOString(),
      budgetPeriodId: activePeriod?.id,
    };
    const result = editing ? await store.editTransaction(editing.id, payload) : await store.addTransaction(payload);
    if (!result.ok) {
      Alert.alert('Movimiento bloqueado', result.message ?? 'No se pudo registrar.', [
        { text: 'Cancelar', style: 'cancel' },
        ...(type === 'expense' ? [{ text: 'Ajustar presupuesto', onPress: () => navigation.navigate('BudgetAdjust') }] : []),
      ]);
      return;
    }
    navigation.goBack();
  };

  return (
    <Screen>
      <SectionHeader title={editing ? 'Editar movimiento' : 'Agregar movimiento'} subtitle="Los gastos validan saldo y presupuesto antes de guardarse" />
      <SelectPills
        label="Tipo"
        value={type}
        options={[
          { label: 'Ingreso', value: 'income' },
          { label: 'Gasto', value: 'expense' },
        ]}
        onChange={(value) => {
          setType(value);
          setCategoryId('');
        }}
      />
      <FormField label="Monto" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="0" />
      <SelectPills label={type === 'income' ? 'Cuenta destino' : 'Cuenta origen'} value={accountId} options={accountOptions} onChange={setAccountId} />
      <SelectPills label="Categoria" value={categoryId} options={categoryOptions} onChange={setCategoryId} />
      <FormField label="Descripcion" value={description} onChangeText={setDescription} placeholder="Opcional" />
      <FormField label="Fecha (YYYY-MM-DD)" value={date} onChangeText={setDate} />
      <FormField label="Notas" value={notes} onChangeText={setNotes} multiline />
      <AppButton title="Guardar movimiento" onPress={save} />
    </Screen>
  );
};
