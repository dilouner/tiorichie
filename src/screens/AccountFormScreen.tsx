import { useState } from 'react';
import { Alert, Switch, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '../components/AppButton';
import { FormField } from '../components/FormField';
import { Screen } from '../components/Screen';
import { SelectPills } from '../components/SelectPills';
import { SectionHeader } from '../components/SectionHeader';
import { AccountType } from '../models/types';
import { RootStackParamList } from '../navigation/types';
import { useFinanceStore } from '../store/useFinanceStore';
import { parseAmount } from '../utils/format';

type Props = NativeStackScreenProps<RootStackParamList, 'AccountForm'>;

const accountTypes = [
  { label: 'Efectivo', value: 'cash' as AccountType },
  { label: 'Tarjeta', value: 'card' as AccountType },
  { label: 'Banco', value: 'bank' as AccountType },
  { label: 'Otro', value: 'other' as AccountType },
];

export const AccountFormScreen = ({ navigation, route }: Props) => {
  const account = useFinanceStore((state) => state.accounts.find((item) => item.id === route.params?.accountId));
  const addAccount = useFinanceStore((state) => state.addAccount);
  const updateAccount = useFinanceStore((state) => state.updateAccount);
  const [name, setName] = useState(account?.name ?? '');
  const [type, setType] = useState<AccountType>(account?.type ?? 'cash');
  const [initialBalance, setInitialBalance] = useState(String(account?.initialBalance ?? ''));
  const [allowNegativeBalance, setAllowNegativeBalance] = useState(account?.allowNegativeBalance ?? false);

  const save = async () => {
    if (!name.trim()) return Alert.alert('Validacion', 'Escribe un nombre para la cuenta.');
    if (account) {
      await updateAccount(account.id, { name, type, initialBalance: parseAmount(initialBalance), allowNegativeBalance });
    } else {
      await addAccount({ name, type, initialBalance: parseAmount(initialBalance), allowNegativeBalance });
    }
    navigation.goBack();
  };

  return (
    <Screen>
      <SectionHeader title={account ? 'Editar cuenta' : 'Crear cuenta'} subtitle="El saldo inicial impacta el balance general" />
      <FormField label="Nombre" value={name} onChangeText={setName} placeholder="Ej. Nomina BBVA" />
      <SelectPills label="Tipo" value={type} options={accountTypes} onChange={setType} />
      <FormField label="Saldo inicial" value={initialBalance} onChangeText={setInitialBalance} keyboardType="decimal-pad" placeholder="0" />
      <View style={{ alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text>Permitir saldo negativo</Text>
        <Switch value={allowNegativeBalance} onValueChange={setAllowNegativeBalance} />
      </View>
      <AppButton title="Guardar cuenta" onPress={save} />
    </Screen>
  );
};
