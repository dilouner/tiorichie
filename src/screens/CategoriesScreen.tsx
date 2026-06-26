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

type Nav = NativeStackNavigationProp<RootStackParamList>;

export const CategoriesScreen = () => {
  const navigation = useNavigation<Nav>();
  const { categories, deactivateCategory } = useFinanceStore();

  return (
    <Screen>
      <SectionHeader title="Categorias" subtitle="Organiza ingresos, gastos y presupuestos" />
      <AppButton title="Crear categoria" onPress={() => navigation.navigate('CategoryForm')} />
      {categories.map((category) => (
        <Card key={category.id}>
          <View style={styles.row}>
            <View style={[styles.dot, { backgroundColor: category.color }]} />
            <View style={styles.info}>
              <Text style={styles.title}>{category.name}</Text>
              <Text style={styles.meta}>{category.type} · {category.isActive ? 'Activa' : 'Inactiva'}</Text>
            </View>
          </View>
          <View style={styles.actions}>
            <AppButton title="Editar" variant="secondary" onPress={() => navigation.navigate('CategoryForm', { categoryId: category.id })} style={styles.button} />
            {category.isActive ? (
              <AppButton
                title="Desactivar"
                variant="danger"
                onPress={() =>
                  Alert.alert('Desactivar categoria', 'No aparecera en nuevos movimientos, pero se conserva el historial.', [
                    { text: 'Cancelar', style: 'cancel' },
                    { text: 'Desactivar', style: 'destructive', onPress: () => deactivateCategory(category.id) },
                  ])
                }
                style={styles.button}
              />
            ) : null}
          </View>
        </Card>
      ))}
    </Screen>
  );
};

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  dot: {
    borderRadius: 16,
    height: 32,
    width: 32,
  },
  info: {
    flex: 1,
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
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  button: {
    flex: 1,
  },
});
