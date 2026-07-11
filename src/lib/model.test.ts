import { describe, expect, it } from 'vitest';
import {
  categoryTotals,
  createDefaultData,
  defaultPeriod,
  foodTotals,
  freeBalance,
  paymentDebtRemaining,
  periodKeyFromDate,
  periodRange,
  petBalance,
  plannedPurchaseStatus,
  savingsBalanceUsd,
  weekRanges,
} from './model';

describe('period calculations', () => {
  it('uses previous month before payday', () => {
    expect(periodKeyFromDate(new Date(2026, 6, 4), 5)).toBe('2026-06');
    expect(periodKeyFromDate(new Date(2026, 6, 5), 5)).toBe('2026-07');
  });

  it('builds a 5th-to-4th period', () => {
    const range = periodRange('2026-07', 5);
    expect(range.start.toISOString().slice(0, 10)).toBe('2026-07-05');
    expect(range.end.toISOString().slice(0, 10)).toBe('2026-08-04');
  });

  it('creates four week ranges ending on next payday eve', () => {
    const weeks = weekRanges('2026-07', 5);
    expect(weeks).toHaveLength(4);
    expect(weeks[0].start.getDate()).toBe(5);
    expect(weeks[3].end.getDate()).toBe(4);
  });
});

describe('budget calculations', () => {
  it('sums food weeks and categories without double counting food', () => {
    const data = createDefaultData();
    const period = defaultPeriod('2026-07', data.categories);
    period.foodWeeks[0] = { plan: 200, spent: 150, closed: true };
    period.categoryBudgets.food = { plan: 999, spent: 999 };
    period.categoryBudgets.sport = { plan: 300, spent: 100 };
    expect(foodTotals(period)).toEqual({ plan: 200, spent: 150, available: 50 });
    expect(categoryTotals(period)).toEqual({ plan: 500, spent: 250, available: 250 });
  });

  it('calculates free balance from plans and dollar savings', () => {
    const data = createDefaultData();
    data.profile.exchangeRate = 3;
    data.savings = [{ id: 's', date: '2026-07-10', amountUsd: 100, note: '' }];
    const period = defaultPeriod('2026-07', data.categories);
    period.salary = 5000;
    period.apartment = 1000;
    period.paymentPlan = 500;
    period.categoryBudgets.sport.plan = 500;
    period.foodWeeks[0].plan = 200;
    expect(freeBalance(data, period)).toBe(2500);
  });


  it('reduces free balance when actual spending exceeds a category plan', () => {
    const data = createDefaultData();
    const period = defaultPeriod('2026-07', data.categories);
    period.salary = 1000;
    period.categoryBudgets.sport = { plan: 100, spent: 160 };
    expect(freeBalance(data, period)).toBe(840);
  });

  it('tracks debt and pet balance independently', () => {
    const data = createDefaultData();
    data.paymentDebtTotal = 1000;
    data.paymentSchedule = [{ id: 'p', periodKey: '2026-07', planByn: 300, paidByn: 200, note: '' }];
    data.petLedger = [
      { id: '1', date: '2026-07-01', amountByn: 200, type: 'fund', note: '' },
      { id: '2', date: '2026-07-02', amountByn: 50, type: 'spend', note: '' },
    ];
    expect(paymentDebtRemaining(data)).toBe(800);
    expect(petBalance(data)).toBe(150);
  });
});

describe('savings and purchases', () => {
  it('uses only dollar savings balance', () => {
    expect(savingsBalanceUsd([
      { id: '1', date: '2026-01-01', amountUsd: 100, note: '' },
      { id: '2', date: '2026-01-02', amountUsd: -25, note: '' },
    ])).toBe(75);
  });

  it('marks a purchase affordable using dollar savings converted to BYN', () => {
    const purchase = { id: 'x', name: 'Покупка', costByn: 300, priority: 'want' as const, note: '', completed: false };
    expect(plannedPurchaseStatus(purchase, 100, 3)).toEqual({ enough: true, missingByn: 0 });
    expect(plannedPurchaseStatus(purchase, 50, 3)).toEqual({ enough: false, missingByn: 150 });
  });
});
