import { Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAppData } from '../AppContext';
import { Money } from './Money';
import { Modal } from './Modal';
import { NumberField } from './NumberField';
import { createId, paymentDebtRemaining, periodLabel, shiftPeriodKey } from '../lib/model';

export function PaymentsPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data, selectedPeriodKey, updateData } = useAppData();
  const [addOpen, setAddOpen] = useState(false);
  if (!data) return null;
  const remaining = paymentDebtRemaining(data);
  const ordered = [...data.paymentSchedule].sort((a, b) => a.periodKey.localeCompare(b.periodKey));

  return (
    <Modal open={open} title="Платежи" onClose={onClose} footer={
      <button className="secondary-button wide" onClick={() => setAddOpen(true)}><Plus size={18} />Добавить месяц</button>
    }>
      <div className="payment-summary-card">
        <div><span>Общая сумма</span><NumberField value={data.paymentDebtTotal} onChange={(value) => updateData((current) => ({ ...current, paymentDebtTotal: value }))} ariaLabel="Общая сумма платежей" /></div>
        <div><span>Осталось</span><Money value={remaining} className="large" /></div>
      </div>
      <div className="payment-schedule-list">
        {ordered.length === 0 ? <div className="empty-state"><strong>График пуст</strong><span>Добавь плановый платеж на нужный месяц.</span></div> : ordered.map((item) => {
          const rest = Math.max(0, item.planByn - item.paidByn);
          return (
            <article className="payment-schedule-card" key={item.id}>
              <header><strong>{periodLabel(item.periodKey)}</strong><button className="icon-button subtle danger" onClick={() => updateData((current) => ({ ...current, paymentSchedule: current.paymentSchedule.filter((entry) => entry.id !== item.id) }))}><Trash2 /></button></header>
              <div className="payment-row-fields">
                <div><span>План</span><NumberField value={item.planByn} onChange={(value) => updateData((current) => ({ ...current, paymentSchedule: current.paymentSchedule.map((entry) => entry.id === item.id ? { ...entry, planByn: value } : entry) }))} ariaLabel={`План ${periodLabel(item.periodKey)}`} /></div>
                <div><span>Оплачено</span><NumberField value={item.paidByn} onChange={(value) => updateData((current) => ({ ...current, paymentSchedule: current.paymentSchedule.map((entry) => entry.id === item.id ? { ...entry, paidByn: value } : entry) }))} ariaLabel={`Оплачено ${periodLabel(item.periodKey)}`} /></div>
                <div><span>Осталось</span><Money value={rest} className={rest > 0 ? 'text-negative' : 'text-positive'} /></div>
              </div>
            </article>
          );
        })}
      </div>
      <AddPaymentModal open={addOpen} initialPeriodKey={selectedPeriodKey} existingKeys={data.paymentSchedule.map((item) => item.periodKey)} onClose={() => setAddOpen(false)} onSave={(periodKey, plan) => {
        updateData((current) => ({ ...current, paymentSchedule: [...current.paymentSchedule, { id: createId('payment'), periodKey, planByn: plan, paidByn: 0, note: '' }] }));
        setAddOpen(false);
      }} />
    </Modal>
  );
}

function AddPaymentModal({ open, initialPeriodKey, existingKeys, onClose, onSave }: { open: boolean; initialPeriodKey: string; existingKeys: string[]; onClose: () => void; onSave: (key: string, plan: number) => void }) {
  const [periodKey, setPeriodKey] = useState(initialPeriodKey);
  const [plan, setPlan] = useState(0);
  useEffect(() => { if (open) setPeriodKey(initialPeriodKey); }, [open, initialPeriodKey]);
  const close = () => { setPeriodKey(initialPeriodKey); setPlan(0); onClose(); };
  const options = Array.from({ length: 24 }, (_, index) => shiftPeriodKey(initialPeriodKey, index - 6));
  return (
    <Modal open={open} title="Добавить платеж" onClose={close} footer={<button className="primary-button wide" disabled={plan <= 0 || existingKeys.includes(periodKey)} onClick={() => { onSave(periodKey, plan); close(); }}>Добавить</button>}>
      <label className="form-field"><span>Месяц</span><select value={periodKey} onChange={(event) => setPeriodKey(event.target.value)}>{options.map((key) => <option key={key} value={key} disabled={existingKeys.includes(key)}>{periodLabel(key)}</option>)}</select></label>
      <label className="form-field"><span>План</span><NumberField value={plan} onChange={setPlan} ariaLabel="План платежа" /></label>
    </Modal>
  );
}
