import { Check, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAppData } from '../AppContext';
import { Money } from '../components/Money';
import { Modal } from '../components/Modal';
import { NumberField } from '../components/NumberField';
import { ProgressBar } from '../components/ProgressBar';
import { createId, plannedPurchaseStatus, savingsBalanceUsd } from '../lib/model';
import type { PlannedPurchase, PurchasePriority } from '../types';

const labels: Record<PurchasePriority, string> = { required: 'Обязательные', desired: 'Желательные', want: 'Просто хочется' };

export function PurchasesScreen() {
  const { data, updateData } = useAppData();
  const [active, setActive] = useState<PurchasePriority>('required');
  const [addOpen, setAddOpen] = useState(false);
  if (!data) return null;
  const savings = savingsBalanceUsd(data.savings);
  const items = data.purchases.filter((item) => item.priority === active && !item.completed);

  return (
    <div className="screen purchases-screen">
      <header className="screen-header"><h1>Покупки</h1><button className="icon-button primary-soft" onClick={() => setAddOpen(true)}><Plus /></button></header>
      <div className="segmented-control">{(Object.keys(labels) as PurchasePriority[]).map((key) => <button key={key} className={active === key ? 'active' : ''} onClick={() => setActive(key)}>{labels[key]}</button>)}</div>
      <section className="purchase-savings-card"><span>Накопления</span><Money value={savings} currency="USD" className="large" /><small>≈ <Money value={savings * data.profile.exchangeRate} /></small></section>
      <div className="purchase-list">
        {items.length === 0 ? <div className="empty-state"><strong>Здесь пока пусто</strong><span>Добавь покупку, которую хочешь запланировать.</span></div> : items.map((item) => <PurchaseCard key={item.id} item={item} savings={savings} rate={data.profile.exchangeRate} onComplete={() => updateData((current) => ({ ...current, purchases: current.purchases.map((purchase) => purchase.id === item.id ? { ...purchase, completed: true } : purchase) }))} onDelete={() => updateData((current) => ({ ...current, purchases: current.purchases.filter((purchase) => purchase.id !== item.id) }))} />)}
      </div>
      <PurchaseModal open={addOpen} defaultPriority={active} onClose={() => setAddOpen(false)} onSave={(purchase) => { updateData((current) => ({ ...current, purchases: [...current.purchases, purchase] })); setAddOpen(false); }} />
    </div>
  );
}

function PurchaseCard({ item, savings, rate, onComplete, onDelete }: { item: PlannedPurchase; savings: number; rate: number; onComplete: () => void; onDelete: () => void }) {
  const status = plannedPurchaseStatus(item, savings, rate);
  const availableByn = savings * rate;
  return <article className={`purchase-card priority-${item.priority} ${status.enough ? 'enough' : ''}`}><div className="purchase-card-head"><div><strong>{item.name}</strong><span>{item.note || labels[item.priority]}</span></div><Money value={item.costByn} /></div><ProgressBar value={Math.min(item.costByn, availableByn)} max={item.costByn} tone={status.enough ? 'green' : item.priority === 'required' ? 'red' : 'purple'} /><div className="purchase-status">{status.enough ? <span className="text-positive"><Check size={16} />Накоплений хватает</span> : <span className="text-negative">Не хватает {Math.round(status.missingByn)} BYN</span>}<div><button className="icon-button subtle" onClick={onComplete} aria-label="Отметить купленной"><Check /></button><button className="icon-button subtle danger" onClick={onDelete} aria-label="Удалить"><Trash2 /></button></div></div></article>;
}

function PurchaseModal({ open, defaultPriority, onClose, onSave }: { open: boolean; defaultPriority: PurchasePriority; onClose: () => void; onSave: (purchase: PlannedPurchase) => void }) {
  const [name, setName] = useState('');
  const [cost, setCost] = useState(0);
  const [priority, setPriority] = useState<PurchasePriority>(defaultPriority);
  const [note, setNote] = useState('');
  useEffect(() => { if (open) setPriority(defaultPriority); }, [open, defaultPriority]);
  const close = () => { setName(''); setCost(0); setNote(''); onClose(); };
  return <Modal open={open} title="Новая покупка" onClose={close} footer={<button className="primary-button wide" disabled={!name.trim() || cost <= 0} onClick={() => { onSave({ id: createId('purchase'), name: name.trim(), costByn: cost, priority, note: note.trim(), completed: false }); close(); }}>Добавить</button>}><label className="form-field"><span>Название</span><input value={name} onChange={(event) => setName(event.target.value)} /></label><label className="form-field"><span>Стоимость</span><NumberField value={cost} onChange={setCost} ariaLabel="Стоимость покупки" /></label><label className="form-field"><span>Раздел</span><select value={priority} onChange={(event) => setPriority(event.target.value as PurchasePriority)}>{(Object.keys(labels) as PurchasePriority[]).map((key) => <option value={key} key={key}>{labels[key]}</option>)}</select></label><label className="form-field"><span>Комментарий</span><input value={note} onChange={(event) => setNote(event.target.value)} /></label></Modal>;
}
