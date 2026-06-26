import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { colors } from '../theme/theme';
import { RootStackParamList, TabParamList } from './types';
import { DashboardScreen } from '../screens/DashboardScreen';
import { AccountsScreen } from '../screens/AccountsScreen';
import { AccountFormScreen } from '../screens/AccountFormScreen';
import { CategoriesScreen } from '../screens/CategoriesScreen';
import { CategoryFormScreen } from '../screens/CategoryFormScreen';
import { TransactionsScreen } from '../screens/TransactionsScreen';
import { TransactionFormScreen } from '../screens/TransactionFormScreen';
import { TransferFormScreen } from '../screens/TransferFormScreen';
import { BudgetsScreen } from '../screens/BudgetsScreen';
import { BudgetFormScreen } from '../screens/BudgetFormScreen';
import { BudgetAdjustScreen } from '../screens/BudgetAdjustScreen';
import { HistoryScreen } from '../screens/HistoryScreen';
import { TransactionDetailScreen } from '../screens/TransactionDetailScreen';
import { StatsScreen } from '../screens/StatsScreen';
import { SettingsScreen } from '../screens/SettingsScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<TabParamList>();

const MainTabs = () => (
  <Tabs.Navigator
    screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.muted,
      tabBarStyle: { borderTopColor: colors.border },
    }}
    >
    <Tabs.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Inicio', tabBarIcon: () => null }} />
    <Tabs.Screen name="Accounts" component={AccountsScreen} options={{ title: 'Cuentas', tabBarIcon: () => null }} />
    <Tabs.Screen name="Transactions" component={TransactionsScreen} options={{ title: 'Movimientos', tabBarIcon: () => null }} />
    <Tabs.Screen name="Categories" component={CategoriesScreen} options={{ title: 'Categorias', tabBarIcon: () => null }} />
    <Tabs.Screen name="Budgets" component={BudgetsScreen} options={{ title: 'Presupuesto', tabBarIcon: () => null }} />
    <Tabs.Screen name="History" component={HistoryScreen} options={{ title: 'Historial', tabBarIcon: () => null }} />
    <Tabs.Screen name="Stats" component={StatsScreen} options={{ title: 'Stats', tabBarIcon: () => null }} />
    <Tabs.Screen name="Settings" component={SettingsScreen} options={{ title: 'Ajustes', tabBarIcon: () => null }} />
  </Tabs.Navigator>
);

export const AppNavigator = () => (
  <NavigationContainer>
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
      <Stack.Screen name="AccountForm" component={AccountFormScreen} options={{ title: 'Cuenta' }} />
      <Stack.Screen name="CategoryForm" component={CategoryFormScreen} options={{ title: 'Categoria' }} />
      <Stack.Screen name="TransactionForm" component={TransactionFormScreen} options={{ title: 'Movimiento' }} />
      <Stack.Screen name="TransferForm" component={TransferFormScreen} options={{ title: 'Transferencia' }} />
      <Stack.Screen name="BudgetForm" component={BudgetFormScreen} options={{ title: 'Presupuesto' }} />
      <Stack.Screen name="BudgetAdjust" component={BudgetAdjustScreen} options={{ title: 'Ajustar presupuesto' }} />
      <Stack.Screen name="TransactionDetail" component={TransactionDetailScreen} options={{ title: 'Detalle' }} />
    </Stack.Navigator>
  </NavigationContainer>
);
