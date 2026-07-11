import { ChevronLeft, ChevronRight } from 'lucide-react';
import { periodLabel, periodRangeLabel, shiftPeriodKey } from '../lib/model';

export function PeriodSwitcher({ periodKey, payday, onChange }: { periodKey: string; payday: number; onChange: (key: string) => void }) {
  return (
    <div className="period-switcher">
      <button className="icon-button" aria-label="Предыдущий месяц" onClick={() => onChange(shiftPeriodKey(periodKey, -1))}><ChevronLeft /></button>
      <div>
        <strong>{periodLabel(periodKey)}</strong>
        <span>{periodRangeLabel(periodKey, payday)}</span>
      </div>
      <button className="icon-button" aria-label="Следующий месяц" onClick={() => onChange(shiftPeriodKey(periodKey, 1))}><ChevronRight /></button>
    </div>
  );
}
