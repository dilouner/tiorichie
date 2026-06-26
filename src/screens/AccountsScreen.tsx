import { Alert, StyleSheet, Text, View } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { AppButton } from '../components/AppButton';
import { Card } from '../components/Card';
import { Screen } from '../components/Screen';
import { SectionHeader } from '../components/SectionHeader';
import { RootStackParamList } from '../navigation/types';
import { useFinanceStore } from '../store/useFinanceStore';
import { colors, spacing } from '../theme/theme';
import { formatMoney } from '../utils/format';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export const AccountsScreen = () => {
  const navigation = useNavigation<Nav>();
  const { accounts, transactions, settings, deactivateAccount } = useFinanceStore();

  const confirmDeactivate = (accountId: string) => {
    Alert.alert('Desactivar cuenta', 'La cuenta se conservara para historial. Deseas continuar?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Desactivar', style: 'destructive', onPress: () => deactivateAccount(accountId) },
    ]);
  };

  return (
    <Screen>
      <SectionHeader title="Cuentas" subtitle="Administra el dinero disponible por origen" />
      <AppButton title="Crear cuenta" onPress={() => navigation.navigate('AccountForm')} />
      {accounts.map((account) => {
        const hasHistory = transactions.some((item) => item.fromAccountId === account.id || item.toAccountId === account.id);
        return (
          <Card key={account.id}>
            <View style={styles.row}>
              <View>
                <Text style={styles.title}>{account.name}</Text>
                <Text style={styles.meta}>{account.type} · {account.isActive ? 'Activa' : 'Inactiva'}</Text>
              </View>
              <Text style={styles.amount}>{formatMoney(account.currentBalance, settings.currency)}</Text>
            </View>
            <View style={styles.actions}>
              <AppButton title="Editar" variant="secondary" onPress={() => navigation.navigate('AccountForm', { accountId: account.id })} style={styles.button} />
              {account.isActive ? (
                <AppButton
                  title={hasHistory ? 'Desactivar' : 'Desactivar'}
                  variant="danger"
                  onPress={() => confirmDeactivate(account.id)}
                  style={styles.button}
                />
              ) : null}
            </View>
          </Card>
        );
      })}
    </Screen>
  );
};

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  title: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '800',
  },
  meta: {
    color: colors.muted,
    marginTop: 4,
  },
  amount: {
    color: colors.primary,
    fontSize: 18,
    fontWeight: '900',
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  button: {
    flex: 1,
  },
});
