import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { AppButton } from '../components/AppButton';
import { Card } from '../components/Card';
import { Screen } from '../components/Screen';
import { SectionHeader } from '../components/SectionHeader';
import { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export const TransactionsScreen = () => {
  const navigation = useNavigation<Nav>();
  return (
    <Screen>
      <SectionHeader title="Movimientos" subtitle="Registra ingresos, gastos o transferencias" />
      <Card>
        <AppButton title="Agregar ingreso" onPress={() => navigation.navigate('TransactionForm', { type: 'income' })} />
      </Card>
      <Card>
        <AppButton title="Agregar gasto" onPress={() => navigation.navigate('TransactionForm', { type: 'expense' })} />
      </Card>
      <Card>
        <AppButton title="Transferir entre cuentas" onPress={() => navigation.navigate('TransferForm')} />
      </Card>
      <Card>
        <AppButton title="Categorias" variant="secondary" onPress={() => navigation.navigate('CategoryForm')} />
      </Card>
    </Screen>
  );
};
