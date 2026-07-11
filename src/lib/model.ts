import type {
  AppData,
  CategoryBudget,
  CategoryDefinition,
  FoodWeek,
  PeriodData,
  PlannedPurchase,
  SavingsEntry,
} from '../types';

const MONTHS_RU = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь',
];

export const DEFAULT_CATEGORIES: CategoryDefinition[] = [
  { id: 'food', name: 'Еда', icon: 'utensils', color: 'green', hidden: false, locked: true },
  { id: 'everyday', name: 'Повседневное', icon: 'wallet', color: 'blue', hidden: false },
  { id: 'sport', name: 'Спорт', icon: 'dumbbell', color: 'orange', hidden: false },
  { id: 'pet', name: 'Питомец', icon: 'paw', color: 'orange', hidden: false, locked: true, extended: 'pet' },
  { id: 'beauty', name: 'Красота / уход', icon: 'sparkles', color: 'pink', hidden: false },
  { id: 'health', name: 'Здоровье', icon: 'heart', color: 'pink', hidden: false },
  { id: 'clothes', name: 'Одежда', icon: 'shirt', color: 'blue', hidden: false },
  { id: 'gifts', name: 'Подарки', icon: 'gift', color: 'purple', hidden: false },
  { id: 'home', name: 'Уют дома', icon: 'home', color: 'blue', hidden: false },
  { id: 'hobby', name: 'Хобби', icon: 'palette', color: 'purple', hidden: false },
  { id: 'unexpected', name: 'Непредвиденное', icon: 'zap', color: 'gray', hidden: false },
];

function uid(prefix: string): string {
  return `${prefix}-${crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`}`;
}

export function emptyBudget(): CategoryBudget {
  return { plan: 0, spent: 0 };
}

export function emptyWeeks(): FoodWeek[] {
  return Array.from({ length: 4 }, () => ({ plan: 0, spent: 0, closed: false }));
}

export function defaultPeriod(key: string, categories: CategoryDefinition[]): PeriodData {
  const categoryBudgets = Object.fromEntries(categories.map((category) => [category.id, emptyBudget()]));
  return {
    key,
    salary: 0,
    extraIncome: 0,
    apartment: 0,
    paymentPlan: 0,
    paymentPaid: 0,
    categoryBudgets,
    foodWeeks: emptyWeeks(),
    note: '',
  };
}

export function createDefaultData(): AppData {
  return {
    version: 1,
    profile: {
      name: '',
      petName: 'Питомец',
      payday: 5,
      exchangeRate: 3,
      onboardingDone: false,
    },
    categories: DEFAULT_CATEGORIES,
    periods: {},
    savings: [],
    purchases: [],
    petLedger: [],
    petNeeds: [],
    paymentDebtTotal: 0,
    paymentSchedule: [],
    updatedAt: new Date().toISOString(),
  };
}

export function normalizeData(raw: Partial<AppData> | null | undefined): AppData {
  const base = createDefaultData();
  if (!raw) return base;
  const categories = raw.categories?.length ? raw.categories : base.categories;
  const periods: Record<string, PeriodData> = {};
  for (const [key, value] of Object.entries(raw.periods ?? {})) {
    const fallback = defaultPeriod(key, categories);
    periods[key] = {
      ...fallback,
      ...value,
      categoryBudgets: {
        ...fallback.categoryBudgets,
        ...(value.categoryBudgets ?? {}),
      },
      foodWeeks: Array.from({ length: 4 }, (_, index) => ({
        ...fallback.foodWeeks[index],
        ...(value.foodWeeks?.[index] ?? {}),
      })),
    };
  }
  return {
    ...base,
    ...raw,
    profile: { ...base.profile, ...(raw.profile ?? {}) },
    categories,
    periods,
    savings: raw.savings ?? [],
    purchases: raw.purchases ?? [],
    petLedger: raw.petLedger ?? [],
    petNeeds: raw.petNeeds ?? [],
    paymentSchedule: raw.paymentSchedule ?? [],
    updatedAt: raw.updatedAt ?? base.updatedAt,
  };
}

export function periodKeyFromDate(date: Date, payday = 5): string {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const start = d.getDate() >= payday
    ? new Date(d.getFullYear(), d.getMonth(), payday)
    : new Date(d.getFullYear(), d.getMonth() - 1, payday);
  return `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}`;
}

export function parsePeriodKey(key: string): { year: number; monthIndex: number } {
  const [year, month] = key.split('-').map(Number);
  return { year, monthIndex: month - 1 };
}

export function periodLabel(key: string): string {
  const { year, monthIndex } = parsePeriodKey(key);
  return `${MONTHS_RU[monthIndex]} ${year}`;
}

export function periodRange(key: string, payday = 5): { start: Date; end: Date } {
  const { year, monthIndex } = parsePeriodKey(key);
  const start = new Date(year, monthIndex, payday);
  const end = new Date(year, monthIndex + 1, payday - 1);
  return { start, end };
}

export function formatShortDate(date: Date): string {
  return new Intl.DateTimeFormat('ru-RU', { day: '2-digit', month: '2-digit' }).format(date);
}

export function periodRangeLabel(key: string, payday = 5): string {
  const { start, end } = periodRange(key, payday);
  return `${formatShortDate(start)} — ${formatShortDate(end)}`;
}

export function shiftPeriodKey(key: string, amount: number): string {
  const { year, monthIndex } = parsePeriodKey(key);
  const date = new Date(year, monthIndex + amount, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function weekRanges(key: string, payday = 5): Array<{ start: Date; end: Date }> {
  const { start, end } = periodRange(key, payday);
  return [
    { start, end: new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6) },
    { start: new Date(start.getFullYear(), start.getMonth(), start.getDate() + 7), end: new Date(start.getFullYear(), start.getMonth(), start.getDate() + 13) },
    { start: new Date(start.getFullYear(), start.getMonth(), start.getDate() + 14), end: new Date(start.getFullYear(), start.getMonth(), start.getDate() + 20) },
    { start: new Date(start.getFullYear(), start.getMonth(), start.getDate() + 21), end },
  ];
}

export function currentWeekIndex(key: string, date: Date, payday = 5): number {
  const ranges = weekRanges(key, payday);
  const time = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const index = ranges.findIndex(({ start, end }) => time >= start.getTime() && time <= end.getTime());
  return index < 0 ? 0 : index;
}

export function daysUntilNextPayday(date: Date, payday = 5): number {
  const today = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const candidate = new Date(today.getFullYear(), today.getMonth(), payday);
  const next = today < candidate ? candidate : new Date(today.getFullYear(), today.getMonth() + 1, payday);
  return Math.max(0, Math.ceil((next.getTime() - today.getTime()) / 86_400_000));
}

export function categoryTotals(period: PeriodData): { plan: number; spent: number; available: number } {
  const food = period.foodWeeks.reduce((acc, week) => ({ plan: acc.plan + week.plan, spent: acc.spent + week.spent }), { plan: 0, spent: 0 });
  let plan = food.plan;
  let spent = food.spent;
  for (const [id, budget] of Object.entries(period.categoryBudgets)) {
    if (id === 'food') continue;
    plan += Number(budget.plan) || 0;
    spent += Number(budget.spent) || 0;
  }
  return { plan, spent, available: plan - spent };
}

export function foodTotals(period: PeriodData): { plan: number; spent: number; available: number } {
  const plan = period.foodWeeks.reduce((sum, week) => sum + (Number(week.plan) || 0), 0);
  const spent = period.foodWeeks.reduce((sum, week) => sum + (Number(week.spent) || 0), 0);
  return { plan, spent, available: plan - spent };
}

export function periodSavingsUsd(entries: SavingsEntry[], key: string, payday = 5): number {
  const { start, end } = periodRange(key, payday);
  return entries
    .filter((entry) => {
      const date = new Date(`${entry.date}T12:00:00`);
      return date >= start && date <= end;
    })
    .reduce((sum, entry) => sum + entry.amountUsd, 0);
}

export function savingsBalanceUsd(entries: SavingsEntry[]): number {
  return entries.reduce((sum, entry) => sum + (Number(entry.amountUsd) || 0), 0);
}

export function paymentForPeriod(data: AppData, key: string): { plan: number; paid: number; remaining: number } {
  const scheduled = data.paymentSchedule.filter((item) => item.periodKey === key);
  const plan = scheduled.reduce((sum, item) => sum + (Number(item.planByn) || 0), 0);
  const paid = scheduled.reduce((sum, item) => sum + (Number(item.paidByn) || 0), 0);
  return { plan, paid, remaining: Math.max(0, plan - paid) };
}

export function paymentDebtRemaining(data: AppData): number {
  const totalPaid = data.paymentSchedule.reduce((sum, item) => sum + (Number(item.paidByn) || 0), 0);
  return Math.max(0, data.paymentDebtTotal - totalPaid);
}

export function freeBalance(data: AppData, period: PeriodData): number {
  const income = (Number(period.salary) || 0) + (Number(period.extraIncome) || 0);
  const foodCommitted = period.foodWeeks.reduce((sum, week) => sum + Math.max(Number(week.plan) || 0, Number(week.spent) || 0), 0);
  const categoriesCommitted = Object.entries(period.categoryBudgets).reduce((sum, [id, budget]) => {
    if (id === 'food') return sum;
    return sum + Math.max(Number(budget.plan) || 0, Number(budget.spent) || 0);
  }, 0);
  const payment = paymentForPeriod(data, period.key).plan || Number(period.paymentPlan) || 0;
  const savingsByn = periodSavingsUsd(data.savings, period.key, data.profile.payday) * (Number(data.profile.exchangeRate) || 0);
  return income - (Number(period.apartment) || 0) - payment - foodCommitted - categoriesCommitted - savingsByn;
}

export function plannedPurchaseStatus(purchase: PlannedPurchase, savingsUsd: number, rate: number): { enough: boolean; missingByn: number } {
  const availableByn = savingsUsd * rate;
  return { enough: availableByn >= purchase.costByn, missingByn: Math.max(0, purchase.costByn - availableByn) };
}

export function petBalance(data: AppData): number {
  return data.petLedger.reduce((sum, entry) => sum + (entry.type === 'fund' ? entry.amountByn : -entry.amountByn), 0);
}

export function ensurePeriod(data: AppData, key: string): AppData {
  if (data.periods[key]) return data;
  return {
    ...data,
    periods: {
      ...data.periods,
      [key]: defaultPeriod(key, data.categories),
    },
  };
}

export function withUpdatedAt(data: AppData): AppData {
  return { ...data, updatedAt: new Date().toISOString() };
}

export const createId = uid;
