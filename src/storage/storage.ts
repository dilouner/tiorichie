import AsyncStorage from '@react-native-async-storage/async-storage';
import { FinanceStateSnapshot } from '../models/types';

const STORAGE_KEY = '@finanzas_personales_state_v1';

export const saveSnapshot = async (snapshot: FinanceStateSnapshot) => {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
};

export const loadSnapshot = async () => {
  const value = await AsyncStorage.getItem(STORAGE_KEY);
  return value ? (JSON.parse(value) as FinanceStateSnapshot) : null;
};

export const clearSnapshot = async () => {
  await AsyncStorage.removeItem(STORAGE_KEY);
};
