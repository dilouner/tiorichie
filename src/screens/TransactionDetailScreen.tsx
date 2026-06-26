import { Alert, StyleSheet, Text } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '../components/AppButton';
import { Card } from '../components/Card';
import { Screen } from '../components/Screen';
import { SectionHeader } from '../components/SectionHeader';
import { RootStackParamList } from '../navigation/types';
import { getCategoryName } from '../services/finance';
import { useFinanceStore } from '../store/useFinanceStore';
import { colors, spacing } from '../theme/theme';
import { formatMoney } from '../utils/format';
import { formatShortDate } from '../utils/date';

type Props = NativeStackScreenProps<RootStackParamList, 'TransactionDetail'>;

export const TransactionDetailScreen = ({ navigation, route }: Props) => {
  const store = useFinanceStore();
  const transaction = store.transactions.find((item) => item.id === route.params.transactionId);
  if (!transaction) {
    return (
      <Screen>
        <SectionHeader title="Movimiento no encontrado" />
      </Screen>
    );
  }
  const from = store.accounts.find((account) => account.id === transaction.fromAccountId)?.name;
  const to = store.accounts.find((account) => account.id === transaction.toAccountId)?.name;
  const editableType = transaction.type === 'income' || transaction.type === 'expense' ? transaction.type : undefined;

  const remove = () => {
    Alert.alert('Eliminar movimiento', 'Se recalcularan saldos y presupuesto. Deseas continuar?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          await store.removeTransaction(transaction.id);
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <Screen>
      <SectionHeader title="Detalle de movimiento" subtitle={formatShortDate(transaction.date)} />
      <Card>
        <Text style={styles.label}>Tipo</Text>
        <Text style={styles.value}>{transaction.type}</Text>
        <Text style={styles.label}>Monto</Text>
        <Text style={styles.amount}>{formatMoney(transaction.amount, store.settings.currency)}</Text>
        <Text style={styles.label}>Cuenta origen</Text>
        <Text style={styles.value}>{from ?? '-'}</Text>
        <Text style={styles.label}>Cuenta destino</Text>
        <Text style={styles.value}>{to ?? '-'}</Text>
        <Text style={styles.label}>Categoria</Text>
        <Text style={styles.value}>{getCategoryName(store.categories, transaction.categoryId)}</Text>
        <Text style={styles.label}>Descripcion</Text>
        <Text style={styles.value}>{transaction.description || '-'}</Text>
        <Text style={styles.label}>Notas</Text>
        <Text style={styles.value}>{transaction.notes || '-'}</Text>
      </Card>
      {editableType ? (
        <AppButton
          title="Editar"
          onPress={() => navigation.navigate('TransactionForm', { transactionId: transaction.id, type: editableType })}
        />
      ) : null}
      <AppButton title="Eliminar movimiento" variant="danger" onPress={remove} />
    </Screen>
  );
};

const styles = StyleSheet.create({
  label: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '800',
    marginTop: spacing.md,
  },
  value: {
    color: colors.text,
    fontSize: 16,
    marginTop: 2,
  },
  amount: {
    color: colors.primary,
    fontSize: 24,
    fontWeight: '900',
    marginTop: 2,
  },
});
