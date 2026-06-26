import { useState } from 'react';
import { Alert } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '../components/AppButton';
import { FormField } from '../components/FormField';
import { Screen } from '../components/Screen';
import { SelectPills } from '../components/SelectPills';
import { SectionHeader } from '../components/SectionHeader';
import { CategoryType } from '../models/types';
import { RootStackParamList } from '../navigation/types';
import { useFinanceStore } from '../store/useFinanceStore';

type Props = NativeStackScreenProps<RootStackParamList, 'CategoryForm'>;

const categoryTypes = [
  { label: 'Ingreso', value: 'income' as CategoryType },
  { label: 'Gasto', value: 'expense' as CategoryType },
  { label: 'Ambos', value: 'both' as CategoryType },
];

export const CategoryFormScreen = ({ navigation, route }: Props) => {
  const category = useFinanceStore((state) => state.categories.find((item) => item.id === route.params?.categoryId));
  const addCategory = useFinanceStore((state) => state.addCategory);
  const updateCategory = useFinanceStore((state) => state.updateCategory);
  const [name, setName] = useState(category?.name ?? '');
  const [type, setType] = useState<CategoryType>(category?.type ?? 'expense');
  const [color, setColor] = useState(category?.color ?? '#2F8F83');
  const [icon, setIcon] = useState(category?.icon ?? 'tag');

  const save = async () => {
    if (!name.trim()) return Alert.alert('Validacion', 'Escribe el nombre de la categoria.');
    if (category) await updateCategory(category.id, { name, type, color, icon });
    else await addCategory({ name, type, color, icon });
    navigation.goBack();
  };

  return (
    <Screen>
      <SectionHeader title={category ? 'Editar categoria' : 'Crear categoria'} />
      <FormField label="Nombre" value={name} onChangeText={setName} />
      <SelectPills label="Tipo" value={type} options={categoryTypes} onChange={setType} />
      <FormField label="Color hex" value={color} onChangeText={setColor} placeholder="#2F8F83" />
      <FormField label="Icono / clave" value={icon} onChangeText={setIcon} placeholder="tag" />
      <AppButton title="Guardar categoria" onPress={save} />
    </Screen>
  );
};
