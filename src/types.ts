export type TabId = 'home' | 'month' | 'savings' | 'pet' | 'purchases';

export type CategoryColor = 'green' | 'blue' | 'pink' | 'orange' | 'purple' | 'gray';

export interface Profile {
  name: string;
  petName: string;
  payday: number;
  exchangeRate: number;
  onboardingDone: boolean;
}

export interface CategoryDefinition {
  id: string;
  name: string;
  icon: string;
  color: CategoryColor;
  hidden: boolean;
  locked?: boolean;
  extended?: 'pet';
}

export interface CategoryBudget {
  plan: number;
  spent: number;
}

export interface FoodWeek {
  plan: number;
  spent: number;
  closed: boolean;
}

export interface PeriodData {
  key: string;
  salary: number;
  extraIncome: number;
  apartment: number;
  paymentPlan: number;
  paymentPaid: number;
  categoryBudgets: Record<string, CategoryBudget>;
  foodWeeks: FoodWeek[];
  note: string;
}

export interface SavingsEntry {
  id: string;
  date: string;
  amountUsd: number;
  note: string;
}

export type PurchasePriority = 'required' | 'desired' | 'want';

export interface PlannedPurchase {
  id: string;
  name: string;
  costByn: number;
  priority: PurchasePriority;
  note: string;
  completed: boolean;
}

export interface PetLedgerEntry {
  id: string;
  date: string;
  amountByn: number;
  type: 'fund' | 'spend';
  note: string;
}

export interface PetNeed {
  id: string;
  name: string;
  costByn: number;
  dueDate?: string;
  completed: boolean;
  note: string;
}

export interface PaymentScheduleItem {
  id: string;
  periodKey: string;
  planByn: number;
  paidByn: number;
  note: string;
}

export interface AppData {
  version: number;
  profile: Profile;
  categories: CategoryDefinition[];
  periods: Record<string, PeriodData>;
  savings: SavingsEntry[];
  purchases: PlannedPurchase[];
  petLedger: PetLedgerEntry[];
  petNeeds: PetNeed[];
  paymentDebtTotal: number;
  paymentSchedule: PaymentScheduleItem[];
  updatedAt: string;
}
