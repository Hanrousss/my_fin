import { CalendarDays, ChevronRight, Settings } from 'lucide-react';
import type { TabId } from '../types';
import { useAppData } from '../AppContext';
import {
  currentWeekIndex,
  daysUntilNextPayday,
  foodTotals,
  freeBalance,
  paymentDebtRemaining,
  periodLabel,
  petBalance,
  savingsBalanceUsd,
  weekRanges,
} from '../lib/model';
import { AppIcon } from '../components/Icons';
import { Money, formatMoney } from '../components/Money';
import { ProgressBar } from '../components/ProgressBar';

export function HomeScreen({
  onNavigate,
  onOpenSettings,
  onOpenPayments,
}: {
  onNavigate: (tab: TabId) => void;
  onOpenSettings: () => void;
  onOpenPayments: () => void;
}) {
  const { data, period, selectedPeriodKey } = useAppData();
  if (!data || !period) return null;

  const now = new Date();
  const days = daysUntilNextPayday(now, data.profile.payday);
  const available = freeBalance(data, period);
  const weekIndex = currentWeekIndex(selectedPeriodKey, now, data.profile.payday);
  const week = period.foodWeeks[weekIndex] ?? period.foodWeeks[0];
  const food = foodTotals(period);
  const ranges = weekRanges(selectedPeriodKey, data.profile.payday);
  const savings = savingsBalanceUsd(data.savings);
  const debt = paymentDebtRemaining(data);
  const pet = petBalance(data);
  const requiredPurchases = data.purchases.filter((item) => item.priority === 'required' && !item.completed).length;
  const name = data.profile.name.trim();
  const greeting = name ? `Добрый день, ${name}` : 'Добрый день';

  return (
    <div className="screen home-screen">
      <header className="screen-header home-header">
        <div>
          <h1>{greeting}</h1>
          <p>{periodLabel(selectedPeriodKey)}</p>
        </div>
        <button className="icon-button" onClick={onOpenSettings} aria-label="Настройки"><Settings /></button>
      </header>

      <section className="days-card">
        <div>
          <span>До зарплаты</span>
          <strong>{days} {pluralDays(days)}</strong>
        </div>
        <CalendarDays size={28} />
      </section>

      <section className={`hero-balance ${available < 0 ? 'negative' : ''}`}>
        <span>Свободный остаток</span>
        <Money value={available} className="hero-value" />
        <div className="hero-meta">
          <span>Доход: {formatMoney(period.salary + period.extraIncome)}</span>
          <span>План категорий: {formatMoney(sumCategoryPlans(period))}</span>
        </div>
      </section>

      <section className={`week-summary ${week.plan - week.spent < 0 ? 'negative' : ''}`} onClick={() => onNavigate('month')} role="button" tabIndex={0}>
        <div className="week-summary-head">
          <div>
            <span>Эта неделя</span>
            <small>{formatWeekRange(ranges[weekIndex])}</small>
          </div>
          <ChevronRight />
        </div>
        <div className="week-summary-values">
          <div><span>Доступно</span><strong>{formatMoney(week.plan - week.spent)}</strong></div>
          <div><span>Потрачено</span><strong>{formatMoney(week.spent)}</strong></div>
        </div>
        <ProgressBar value={week.spent} max={week.plan} tone={week.spent > week.plan ? 'red' : 'green'} />
      </section>

      <div className="quick-grid">
        <QuickCard icon="savings" label="Накопления" value={formatMoney(savings, 'USD')} tone="green" onClick={() => onNavigate('savings')} />
        <QuickCard icon="wallet" label="Платежи" value={formatMoney(debt)} tone="blue" onClick={onOpenPayments} />
        <QuickCard icon="dog" label={data.profile.petName || 'Питомец'} value={formatMoney(pet)} tone="orange" onClick={() => onNavigate('pet')} />
        <QuickCard icon="purchases" label="Покупки" value={`${requiredPurchases} обязательн.`} tone="pink" onClick={() => onNavigate('purchases')} />
      </div>

      <section className="dashboard-list">
        <button onClick={() => onNavigate('month')}>
          <div className="list-icon green"><AppIcon name="utensils" /></div>
          <div><strong>Еда</strong><span>{formatMoney(food.spent)} из {formatMoney(food.plan)}</span></div>
          <Money value={food.available} className={food.available < 0 ? 'text-negative' : 'text-positive'} />
        </button>
        <button onClick={() => onNavigate('month')}>
          <div className="list-icon blue"><AppIcon name="calendar" /></div>
          <div><strong>Месяц</strong><span>Категории и лимиты</span></div>
          <ChevronRight />
        </button>
      </section>
    </div>
  );
}

function QuickCard({ icon, label, value, tone, onClick }: { icon: string; label: string; value: string; tone: string; onClick: () => void }) {
  return (
    <button className={`quick-card ${tone}`} onClick={onClick}>
      <AppIcon name={icon} />
      <span>{label}</span>
      <strong>{value}</strong>
    </button>
  );
}

function sumCategoryPlans(period: { categoryBudgets: Record<string, { plan: number }>; foodWeeks: Array<{ plan: number }> }) {
  return Object.entries(period.categoryBudgets).reduce((sum, [id, budget]) => id === 'food' ? sum : sum + (budget.plan || 0), 0)
    + period.foodWeeks.reduce((sum, week) => sum + (week.plan || 0), 0);
}

function pluralDays(value: number) {
  const mod10 = value % 10;
  const mod100 = value % 100;
  if (mod10 === 1 && mod100 !== 11) return 'день';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'дня';
  return 'дней';
}

function formatWeekRange(range: { start: Date; end: Date }) {
  const format = (date: Date) => new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short' }).format(date);
  return `${format(range.start)} — ${format(range.end)}`;
}
