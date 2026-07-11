import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { AppData, CategoryDefinition, PeriodData } from './types';
import { ensurePeriod, normalizeData, periodKeyFromDate, withUpdatedAt } from './lib/model';
import { loadData, saveData } from './lib/storage';

type AppContextValue = {
  data: AppData | null;
  selectedPeriodKey: string;
  setSelectedPeriodKey: (key: string) => void;
  period: PeriodData | null;
  updateData: (updater: (current: AppData) => AppData) => void;
  updatePeriod: (updater: (current: PeriodData) => PeriodData) => void;
  setCategory: (category: CategoryDefinition) => void;
  ready: boolean;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData | null>(null);
  const [selectedPeriodKey, setSelectedPeriodKey] = useState(() => periodKeyFromDate(new Date(), 5));

  useEffect(() => {
    void loadData().then((loaded) => {
      const currentKey = periodKeyFromDate(new Date(), loaded.profile.payday);
      const normalized = ensurePeriod(normalizeData(loaded), currentKey);
      setSelectedPeriodKey(currentKey);
      setData(normalized);
    });
  }, []);

  useEffect(() => {
    if (!data) return;
    const timeout = window.setTimeout(() => void saveData(data), 150);
    return () => window.clearTimeout(timeout);
  }, [data]);

  const updateData = useCallback((updater: (current: AppData) => AppData) => {
    setData((current) => current ? withUpdatedAt(normalizeData(updater(current))) : current);
  }, []);

  useEffect(() => {
    if (!data || data.periods[selectedPeriodKey]) return;
    setData((current) => current ? ensurePeriod(current, selectedPeriodKey) : current);
  }, [data, selectedPeriodKey]);

  const updatePeriod = useCallback((updater: (current: PeriodData) => PeriodData) => {
    updateData((current) => {
      const ensured = ensurePeriod(current, selectedPeriodKey);
      return {
        ...ensured,
        periods: {
          ...ensured.periods,
          [selectedPeriodKey]: updater(ensured.periods[selectedPeriodKey]),
        },
      };
    });
  }, [selectedPeriodKey, updateData]);

  const setCategory = useCallback((category: CategoryDefinition) => {
    updateData((current) => ({
      ...current,
      categories: current.categories.map((item) => item.id === category.id ? category : item),
    }));
  }, [updateData]);

  const value = useMemo<AppContextValue>(() => ({
    data,
    selectedPeriodKey,
    setSelectedPeriodKey,
    period: data?.periods[selectedPeriodKey] ?? null,
    updateData,
    updatePeriod,
    setCategory,
    ready: Boolean(data),
  }), [data, selectedPeriodKey, updateData, updatePeriod, setCategory]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppData(): AppContextValue {
  const value = useContext(AppContext);
  if (!value) throw new Error('useAppData must be used inside AppProvider');
  return value;
}
