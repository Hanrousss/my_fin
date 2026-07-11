import { Check, Minus, Plus, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { useAppData } from '../AppContext';
import { AppIcon } from '../components/Icons';
import { Money } from '../components/Money';
import { Modal } from '../components/Modal';
import { NumberField } from '../components/NumberField';
import { createId, petBalance } from '../lib/model';

export function PetScreen() {
  const { data, updateData, updatePeriod } = useAppData();
  const [ledgerMode, setLedgerMode] = useState<'fund' | 'spend' | null>(null);
  const [needOpen, setNeedOpen] = useState(false);
  if (!data) return null;
  const balance = petBalance(data);
  const needs = data.petNeeds.filter((item) => !item.completed);

  const addLedger = (amount: number, note: string, type: 'fund' | 'spend') => {
    updateData((current) => ({
      ...current,
      petLedger: [...current.petLedger, { id: createId('pet-entry'), date: new Date().toISOString().slice(0, 10), amountByn: amount, note, type }],
    }));
    if (type === 'fund') {
      updatePeriod((period) => ({
        ...period,
        categoryBudgets: {
          ...period.categoryBudgets,
          pet: {
            ...(period.categoryBudgets.pet ?? { plan: 0, spent: 0 }),
            spent: (period.categoryBudgets.pet?.spent ?? 0) + amount,
          },
        },
      }));
    }
  };

  return (
    <div className="screen pet-screen">
      <header className="screen-header centered-header"><h1>{data.profile.petName || 'Питомец'}</h1></header>
      <section className="pet-profile">
        <div className="pet-avatar"><img src="./mascot-cavalier.png" alt="Кавалер-кинг-чарльз-спаниель" /></div>
        <div className={`pet-balance ${balance < 0 ? 'negative' : ''}`}><span>Баланс</span><Money value={balance} className="hero-value" /></div>
      </section>
      <div className="dual-actions">
        <button onClick={() => setLedgerMode('fund')}><Plus />Пополнить</button>
        <button onClick={() => setLedgerMode('spend')}><Minus />Списать</button>
      </div>

      <section className="pet-needs-section">
        <div className="section-title-row"><h2>Что нужно</h2><button className="icon-button subtle" onClick={() => setNeedOpen(true)}><Plus /></button></div>
        {needs.length === 0 ? <div className="empty-state"><strong>Список пуст</strong><span>Добавь покупку, прививку или визит.</span></div> : (
          <div className="pet-needs-list">
            {needs.map((need) => {
              const enough = balance >= need.costByn;
              return (
                <div className={`pet-need-card ${enough ? 'enough' : ''}`} key={need.id}>
                  <button className="need-check" onClick={() => updateData((current) => ({ ...current, petNeeds: current.petNeeds.map((item) => item.id === need.id ? { ...item, completed: true } : item) }))}><Check /></button>
                  <div><strong>{need.name}</strong><span>{need.dueDate ? formatDate(need.dueDate) : need.note || 'Без даты'}</span></div>
                  <div className="need-cost"><Money value={need.costByn} /><small>{enough ? 'Хватает' : `Не хватает ${Math.max(0, need.costByn - balance)} BYN`}</small></div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="pet-history">
        <h2>История</h2>
        {data.petLedger.length === 0 ? <div className="empty-state"><strong>Пока нет операций</strong><span>Пополнение будет расходом в основном месяце. Внутренние траты второй раз общий бюджет не уменьшают.</span></div> : (
          <div className="history-list">{[...data.petLedger].reverse().map((entry) => <div className="history-row" key={entry.id}><div className={`history-icon ${entry.type === 'fund' ? 'positive' : 'negative'}`}><AppIcon name="dog" /></div><div><strong>{entry.note || (entry.type === 'fund' ? 'Пополнение' : 'Расход')}</strong><span>{formatDate(entry.date)}</span></div><Money value={entry.type === 'fund' ? entry.amountByn : -entry.amountByn} className={entry.type === 'fund' ? 'text-positive' : 'text-negative'} /></div>)}</div>
        )}
      </section>

      <PetLedgerModal mode={ledgerMode} onClose={() => setLedgerMode(null)} onSave={(amount, note) => { if (ledgerMode) addLedger(amount, note, ledgerMode); setLedgerMode(null); }} />
      <PetNeedModal open={needOpen} onClose={() => setNeedOpen(false)} onSave={(name, cost, dueDate, note) => { updateData((current) => ({ ...current, petNeeds: [...current.petNeeds, { id: createId('pet-need'), name, costByn: cost, dueDate, note, completed: false }] })); setNeedOpen(false); }} />
    </div>
  );
}

function PetLedgerModal({ mode, onClose, onSave }: { mode: 'fund' | 'spend' | null; onClose: () => void; onSave: (amount: number, note: string) => void }) {
  const [amount, setAmount] = useState(0);
  const [note, setNote] = useState('');
  const close = () => { setAmount(0); setNote(''); onClose(); };
  return <Modal open={Boolean(mode)} title={mode === 'fund' ? 'Пополнить баланс' : 'Списать с баланса'} onClose={close} footer={<button className="primary-button wide" disabled={amount <= 0} onClick={() => { onSave(amount, note.trim()); close(); }}>Сохранить</button>}><div className="large-number-field"><NumberField value={amount} onChange={setAmount} ariaLabel="Сумма" /></div><label className="form-field"><span>Комментарий</span><input value={note} onChange={(event) => setNote(event.target.value)} placeholder={mode === 'fund' ? 'Например: на ветеринара' : 'Например: шампунь'} /></label>{mode === 'fund' ? <div className="info-box"><ShieldCheck />Пополнение увеличит потраченное в категории питомца текущего месяца.</div> : null}</Modal>;
}

function PetNeedModal({ open, onClose, onSave }: { open: boolean; onClose: () => void; onSave: (name: string, cost: number, dueDate: string, note: string) => void }) {
  const [name, setName] = useState('');
  const [cost, setCost] = useState(0);
  const [dueDate, setDueDate] = useState('');
  const [note, setNote] = useState('');
  const close = () => { setName(''); setCost(0); setDueDate(''); setNote(''); onClose(); };
  return <Modal open={open} title="Добавить для питомца" onClose={close} footer={<button className="primary-button wide" disabled={!name.trim()} onClick={() => { onSave(name.trim(), cost, dueDate, note.trim()); close(); }}>Добавить</button>}><label className="form-field"><span>Что нужно</span><input value={name} onChange={(event) => setName(event.target.value)} placeholder="Прививка, шампунь, ветеринар" /></label><label className="form-field"><span>Стоимость</span><NumberField value={cost} onChange={setCost} ariaLabel="Стоимость" /></label><label className="form-field"><span>Дата</span><input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} /></label><label className="form-field"><span>Комментарий</span><input value={note} onChange={(event) => setNote(event.target.value)} /></label></Modal>;
}

function formatDate(value: string) { return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${value}T12:00:00`)); }
