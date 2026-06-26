import { Alert } from 'react-native';
import { AppButton } from '../components/AppButton';
import { FormField } from '../components/FormField';
import { Screen } from '../components/Screen';
import { SelectPills } from '../components/SelectPills';
import { SectionHeader } from '../components/SectionHeader';
import { PeriodType } from '../models/types';
import { useFinanceStore } from '../store/useFinanceStore';

export const SettingsScreen = () => {
  const { settings, budgetPeriods, updateSettings, resetData, selectActivePeriod } = useFinanceStore();

  return (
    <Screen>
      <SectionHeader title="Configuracion" subtitle="Preferencias locales y datos del dispositivo" />
      <FormField label="Moneda" value={settings.currency} onChangeText={(currency) => updateSettings({ currency: currency.toUpperCase() })} />
      <SelectPills
        label="Tipo de presupuesto preferido"
        value={settings.defaultPeriodType}
        options={[
          { label: 'Semanal', value: 'weekly' },
          { label: 'Quincenal', value: 'biweekly' },
          { label: 'Mensual', value: 'monthly' },
          { label: 'Personalizado', value: 'custom' },
        ]}
        onChange={(defaultPeriodType: PeriodType) => updateSettings({ defaultPeriodType })}
      />
      <SelectPills
        label="Inicio de semana"
        value={String(settings.weekStartDay)}
        options={[
          { label: 'Dom', value: '0' },
          { label: 'Lun', value: '1' },
          { label: 'Mar', value: '2' },
          { label: 'Mie', value: '3' },
          { label: 'Jue', value: '4' },
          { label: 'Vie', value: '5' },
          { label: 'Sab', value: '6' },
        ]}
        onChange={(value) => updateSettings({ weekStartDay: Number(value) })}
      />
      <SelectPills
        label="Periodo activo"
        value={settings.activeBudgetPeriodId ?? ''}
        options={budgetPeriods.map((period) => ({ label: period.name, value: period.id }))}
        onChange={selectActivePeriod}
      />
      <AppButton
        title="Reiniciar datos locales"
        variant="danger"
        onPress={() =>
          Alert.alert('Reiniciar datos', 'Se borraran cuentas, movimientos, presupuestos y ajustes locales.', [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Reiniciar', style: 'destructive', onPress: resetData },
          ])
        }
      />
    </Screen>
  );
};
