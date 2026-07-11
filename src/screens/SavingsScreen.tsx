import { ArrowDownRight, ArrowUpRight, Plus } from 'lucide-react';
import { useState } from 'react';
import { useAppData } from '../AppContext';
import { Money } from '../components/Money';
import { Modal } from '../components/Modal';
import { NumberField } from '../components/NumberField';
import { createId, savingsBalanceUsd } from '../lib/model';

export function SavingsScreen() {
  const { data, updateData } = useAppData();
  const [mode, setMode] = useState<'deposit' | 'withdraw' | null>(null);
  if (!data) return null;
  const balance = savingsBalanceUsd(data.savings);
  const ordered = [...data.savings].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="screen savings-screen">
      <header className="screen-header"><div><h1>Накопления</h1><p>Только доллары</p></div><button className="icon-button primary-soft" onClick={() => setMode('deposit')}><Plus /></button></header>
      <section className="savings-hero">
        <span>Всего накоплений</span>
        <Money value={balance} currency="USD" className="hero-value" />
        <small>Эквивалент: <Money value={balance * data.profile.exchangeRate} /></small>
      </section>
      <div className="dual-actions">
        <button onClick={() => setMode('deposit')}><ArrowUpRight />Отложила</button>
        <button onClick={() => setMode('withdraw')}><ArrowDownRight />Взяла</button>
      </div>
      <section className="history-section">
        <h2>История</h2>
        {ordered.length === 0 ? <EmptyState title="Пока нет записей" text="Добавь первое пополнение или снятие." /> : (
          <div className="history-list">
            {ordered.map((entry) => (
              <div className="history-row" key={entry.id}>
                <div className={entry.amountUsd >= 0 ? 'history-icon positive' : 'history-icon negative'}>{entry.amountUsd >= 0 ? <ArrowUpRight /> : <ArrowDownRight />}</div>
                <div><strong>{entry.note || (entry.amountUsd >= 0 ? 'Пополнение' : 'Снятие')}</strong><span>{formatDate(entry.date)}</span></div>
                <Money value={entry.amountUsd} currency="USD" className={entry.amountUsd >= 0 ? 'text-positive' : 'text-negative'} />
              </div>
            ))}
          </div>
        )}
      </section>
      <SavingsEntryModal
        mode={mode}
        onClose={() => setMode(null)}
        onSave={(amount, date, note) => {
          updateData((current) => ({
            ...current,
            savings: [...current.savings, { id: createId('saving'), date, amountUsd: mode === 'withdraw' ? -amount : amount, note }],
          }));
          setMode(null);
        }}
      />
    </div>
  );
}

function SavingsEntryModal({ mode, onClose, onSave }: { mode: 'deposit' | 'withdraw' | null; onClose: () => void; onSave: (amount: number, date: string, note: string) => void }) {
  const [amount, setAmount] = useState(0);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState('');
  const close = () => { setAmount(0); setNote(''); onClose(); };
  return (
    <Modal open={Boolean(mode)} title={mode === 'withdraw' ? 'Взяла из накоплений' : 'Отложила'} onClose={close} footer={<button className="primary-button wide" disabled={amount <= 0} onClick={() => { onSave(amount, date, note.trim()); close(); }}>Сохранить</button>}>
      <div className="large-number-field"><NumberField value={amount} onChange={setAmount} suffix="$" ariaLabel="Сумма в долларах" /></div>
      <label className="form-field"><span>Дата</span><input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label>
      <label className="form-field"><span>Комментарий</span><input value={note} onChange={(event) => setNote(event.target.value)} placeholder="Необязательно" /></label>
    </Modal>
  );
}

function EmptyState({ title, text }: { title: string; text: string }) {
  return <div className="empty-state"><strong>{title}</strong><span>{text}</span></div>;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${value}T12:00:00`));
}
