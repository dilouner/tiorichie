import { PeriodType } from '../models/types';

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

export const toISODate = (date: Date) => startOfDay(date).toISOString();

export const isDateInRange = (value: string, start: string, end: string) => {
  const time = startOfDay(new Date(value)).getTime();
  return time >= startOfDay(new Date(start)).getTime() && time <= startOfDay(new Date(end)).getTime();
};

export const getPeriodStatus = (start: string, end: string) => {
  const today = startOfDay(new Date()).getTime();
  if (today < startOfDay(new Date(start)).getTime()) return 'future' as const;
  if (today > startOfDay(new Date(end)).getTime()) return 'past' as const;
  return 'current' as const;
};

export const getPeriodRange = (periodType: PeriodType, weekStartDay: number, baseDate = new Date()) => {
  const base = startOfDay(baseDate);
  let start = new Date(base);
  let end = new Date(base);

  if (periodType === 'weekly') {
    const diff = (base.getDay() - weekStartDay + 7) % 7;
    start.setDate(base.getDate() - diff);
    end = new Date(start);
    end.setDate(start.getDate() + 6);
  } else if (periodType === 'biweekly') {
    const day = base.getDate();
    start = new Date(base.getFullYear(), base.getMonth(), day <= 15 ? 1 : 16);
    end = day <= 15 ? new Date(base.getFullYear(), base.getMonth(), 15) : new Date(base.getFullYear(), base.getMonth() + 1, 0);
  } else if (periodType === 'monthly') {
    start = new Date(base.getFullYear(), base.getMonth(), 1);
    end = new Date(base.getFullYear(), base.getMonth() + 1, 0);
  }

  return { startDate: toISODate(start), endDate: toISODate(end) };
};

export const formatShortDate = (value: string) =>
  new Intl.DateTimeFormat('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(value));
