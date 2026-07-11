import { Eye, EyeOff, MoreHorizontal, Plus, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useAppData } from '../AppContext';
import { AppIcon } from '../components/Icons';
import { Money } from '../components/Money';
import { Modal } from '../components/Modal';
import { NumberField } from '../components/NumberField';
import { PeriodSwitcher } from '../components/PeriodSwitcher';
import { ProgressBar } from '../components/ProgressBar';
import { categoryTotals, createId, foodTotals, freeBalance, paymentForPeriod, weekRanges } from '../lib/model';
import type { CategoryColor, CategoryDefinition } from '../types';

const COLOR_OPTIONS: Array<{ id: CategoryColor; label: string }> = [
  { id: 'green', label: 'Зеленый' },
  { id: 'blue', label: 'Синий' },
  { id: 'pink', label: 'Розовый' },
  { id: 'orange', label: 'Оранжевый' },
  { id: 'purple', label: 'Лавандовый' },
  { id: 'gray', label: 'Серый' },
];

const ICON_OPTIONS = ['wallet', 'dumbbell', 'sparkles', 'heart', 'shirt', 'gift', 'home', 'palette', 'zap'];

export function MonthScreen() {
  const { data, period, selectedPeriodKey, setSelectedPeriodKey, updateData, updatePeriod, setCategory } = useAppData();
  const [editCategory, setEditCategory] = useState<CategoryDefinition | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [showHidden, setShowHidden] = useState(false);
  if (!data || !period) return null;

  const totals = categoryTotals(period);
  const free = freeBalance(data, period);
  const visibleCategories = data.categories.filter((category) => showHidden || !category.hidden);
  const food = foodTotals(period);
  const scheduledPayment = paymentForPeriod(data, selectedPeriodKey);
  const ranges = weekRanges(selectedPeriodKey, data.profile.payday);

  const updateCategoryBudget = (id: string, field: 'plan' | 'spent', value: number) => {
    updatePeriod((current) => ({
      ...current,
      categoryBudgets: {
        ...current.categoryBudgets,
        [id]: { ...(current.categoryBudgets[id] ?? { plan: 0, spent: 0 }), [field]: value },
      },
    }));
  };

  const updateWeek = (index: number, field: 'plan' | 'spent' | 'closed', value: number | boolean) => {
    updatePeriod((current) => ({
      ...current,
      foodWeeks: current.foodWeeks.map((week, weekIndex) => weekIndex === index ? { ...week, [field]: value } : week),
    }));
  };

  return (
    <div className="screen month-screen">
      <header className="screen-header centered-header"><h1>Месяц</h1></header>
      <PeriodSwitcher periodKey={selectedPeriodKey} payday={data.profile.payday} onChange={setSelectedPeriodKey} />

      <section className="income-card">
        <h2>День зарплаты</h2>
        <div className="income-grid">
          <InputMetric label="Зарплата" value={period.salary} onChange={(value) => updatePeriod((current) => ({ ...current, salary: value }))} />
          <InputMetric label="Доп. доход" value={period.extraIncome} onChange={(value) => updatePeriod((current) => ({ ...current, extraIncome: value }))} />
          <InputMetric label="Квартира" value={period.apartment} onChange={(value) => updatePeriod((current) => ({ ...current, apartment: value }))} />
          <InputMetric label="Платежи" value={scheduledPayment.plan || period.paymentPlan} onChange={(value) => {
            if (data.paymentSchedule.some((item) => item.periodKey === selectedPeriodKey)) {
              updateData((current) => ({ ...current, paymentSchedule: current.paymentSchedule.map((item) => item.periodKey === selectedPeriodKey ? { ...item, planByn: value } : item) }));
            } else {
              updatePeriod((current) => ({ ...current, paymentPlan: value }));
            }
          }} />
        </div>
      </section>

      <section className={`month-balance-card ${free < 0 ? 'negative' : ''}`}>
        <div><span>Свободный остаток</span><Money value={free} /></div>
        <div className="month-balance-secondary">
          <span>План: <Money value={totals.plan} /></span>
          <span>Потрачено: <Money value={totals.spent} /></span>
        </div>
      </section>

      <div className="section-title-row">
        <h2>Категории</h2>
        <div>
          <button className="icon-button subtle" onClick={() => setShowHidden((value) => !value)} aria-label="Показать скрытые категории">
            {showHidden ? <EyeOff /> : <Eye />}
          </button>
          <button className="icon-button subtle" onClick={() => setCreateOpen(true)} aria-label="Добавить категорию"><Plus /></button>
        </div>
      </div>

      <div className="category-stack">
        {visibleCategories.map((category) => {
          if (category.id === 'food') {
            return (
              <FoodCategoryCard
                key={category.id}
                category={category}
                totals={food}
                weeks={period.foodWeeks}
                ranges={ranges}
                updateWeek={updateWeek}
                onEdit={() => setEditCategory(category)}
              />
            );
          }
          const budget = period.categoryBudgets[category.id] ?? { plan: 0, spent: 0 };
          return (
            <CategoryCard
              key={category.id}
              category={category}
              displayName={category.extended === 'pet' ? data.profile.petName : category.name}
              plan={budget.plan}
              spent={budget.spent}
              onPlan={(value) => updateCategoryBudget(category.id, 'plan', value)}
              onSpent={(value) => updateCategoryBudget(category.id, 'spent', value)}
              onEdit={() => setEditCategory(category)}
            />
          );
        })}
      </div>

      <CategoryEditor
        category={editCategory}
        open={Boolean(editCategory)}
        onClose={() => setEditCategory(null)}
        onSave={(category) => { setCategory(category); setEditCategory(null); }}
        onDelete={(category) => {
          if (category.locked) return;
          updateData((current) => ({
            ...current,
            categories: current.categories.filter((item) => item.id !== category.id),
            periods: Object.fromEntries(Object.entries(current.periods).map(([key, value]) => {
              const { [category.id]: _, ...rest } = value.categoryBudgets;
              return [key, { ...value, categoryBudgets: rest }];
            })),
          }));
          setEditCategory(null);
        }}
      />

      <NewCategoryModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreate={(category) => {
          updateData((current) => ({ ...current, categories: [...current.categories, category] }));
          setCreateOpen(false);
        }}
      />
    </div>
  );
}

function InputMetric({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return <div className="input-metric"><span>{label}</span><NumberField value={value} onChange={onChange} ariaLabel={label} /></div>;
}

function CategoryCard({ category, displayName, plan, spent, onPlan, onSpent, onEdit }: {
  category: CategoryDefinition;
  displayName: string;
  plan: number;
  spent: number;
  onPlan: (value: number) => void;
  onSpent: (value: number) => void;
  onEdit: () => void;
}) {
  const available = plan - spent;
  const ratio = plan > 0 ? spent / plan : 0;
  return (
    <article className={`category-card tone-${category.color} ${available < 0 ? 'negative' : ''} ${category.hidden ? 'hidden-category' : ''}`}>
      <header>
        <div className={`category-icon tone-${category.color}`}><AppIcon name={category.icon} /></div>
        <h3>{displayName}</h3>
        <button className="icon-button subtle" onClick={onEdit} aria-label={`Настройки ${displayName}`}><MoreHorizontal /></button>
      </header>
      <div className="category-metrics">
        <div><span>План</span><NumberField value={plan} onChange={onPlan} ariaLabel={`План ${displayName}`} /></div>
        <div><span>Потрачено</span><NumberField value={spent} onChange={onSpent} ariaLabel={`Потрачено ${displayName}`} /></div>
        <div><span>Доступно</span><Money value={available} className={available < 0 ? 'text-negative' : ''} /></div>
      </div>
      <ProgressBar value={spent} max={plan} tone={available < 0 ? 'red' : ratio > 0.8 ? 'orange' : 'green'} />
    </article>
  );
}

function FoodCategoryCard({ category, totals, weeks, ranges, updateWeek, onEdit }: {
  category: CategoryDefinition;
  totals: { plan: number; spent: number; available: number };
  weeks: Array<{ plan: number; spent: number; closed: boolean }>;
  ranges: Array<{ start: Date; end: Date }>;
  updateWeek: (index: number, field: 'plan' | 'spent' | 'closed', value: number | boolean) => void;
  onEdit: () => void;
}) {
  return (
    <article className={`category-card food-card ${totals.available < 0 ? 'negative' : ''}`}>
      <header>
        <div className="category-icon tone-green"><AppIcon name="utensils" /></div>
        <h3>{category.name}</h3>
        <button className="icon-button subtle" onClick={onEdit} aria-label="Настройки еды"><MoreHorizontal /></button>
      </header>
      <div className="category-metrics food-overview">
        <div><span>План</span><Money value={totals.plan} /></div>
        <div><span>Потрачено</span><Money value={totals.spent} /></div>
        <div><span>Доступно</span><Money value={totals.available} className={totals.available < 0 ? 'text-negative' : ''} /></div>
      </div>
      <ProgressBar value={totals.spent} max={totals.plan} tone={totals.available < 0 ? 'red' : 'green'} />
      <div className="food-weeks">
        {weeks.map((week, index) => {
          const available = week.plan - week.spent;
          return (
            <div className={`food-week ${available < 0 ? 'negative' : ''}`} key={index}>
              <div className="food-week-title">
                <div><strong>Неделя {index + 1}</strong><span>{shortRange(ranges[index])}</span></div>
                <label className="check-label"><input type="checkbox" checked={week.closed} onChange={(event) => updateWeek(index, 'closed', event.target.checked)} /><span /></label>
              </div>
              <div className="food-week-inputs">
                <div><span>План</span><NumberField value={week.plan} onChange={(value) => updateWeek(index, 'plan', value)} ariaLabel={`План еды неделя ${index + 1}`} /></div>
                <div><span>Потрачено</span><NumberField value={week.spent} onChange={(value) => updateWeek(index, 'spent', value)} ariaLabel={`Потрачено еда неделя ${index + 1}`} /></div>
              </div>
              <div className="food-week-available"><span>Доступно</span><Money value={available} className={available < 0 ? 'text-negative' : ''} /></div>
            </div>
          );
        })}
      </div>
    </article>
  );
}

function CategoryEditor({ category, open, onClose, onSave, onDelete }: {
  category: CategoryDefinition | null;
  open: boolean;
  onClose: () => void;
  onSave: (category: CategoryDefinition) => void;
  onDelete: (category: CategoryDefinition) => void;
}) {
  const draft = useMemo(() => category ? { ...category } : null, [category]);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('wallet');
  const [color, setColor] = useState<CategoryColor>('green');
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (!draft) return;
    setName(draft.name);
    setIcon(draft.icon);
    setColor(draft.color);
    setHidden(draft.hidden);
  }, [draft]);

  if (!category) return null;
  return (
    <Modal open={open} title="Категория" onClose={onClose} footer={
      <div className="modal-actions">
        {!category.locked ? <button className="danger-button" onClick={() => onDelete(category)}><Trash2 size={17} />Удалить</button> : <span />}
        <button className="primary-button" onClick={() => onSave({ ...category, name: name.trim() || category.name, icon, color, hidden })}>Сохранить</button>
      </div>
    }>
      <label className="form-field"><span>Название</span><input value={name} onChange={(event) => setName(event.target.value)} /></label>
      <div className="form-field"><span>Иконка</span><div className="icon-choice-row">{ICON_OPTIONS.map((item) => <button key={item} className={icon === item ? 'selected' : ''} onClick={() => setIcon(item)}><AppIcon name={item} /></button>)}</div></div>
      <div className="form-field"><span>Цвет</span><div className="color-choice-row">{COLOR_OPTIONS.map((item) => <button key={item.id} className={`tone-${item.id} ${color === item.id ? 'selected' : ''}`} onClick={() => setColor(item.id)} aria-label={item.label} />)}</div></div>
      <label className="toggle-row"><span>{hidden ? 'Категория скрыта' : 'Показывать категорию'}</span><input type="checkbox" checked={!hidden} onChange={(event) => setHidden(!event.target.checked)} /></label>
    </Modal>
  );
}

function NewCategoryModal({ open, onClose, onCreate }: { open: boolean; onClose: () => void; onCreate: (category: CategoryDefinition) => void }) {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('wallet');
  const [color, setColor] = useState<CategoryColor>('green');

  const close = () => { setName(''); setIcon('wallet'); setColor('green'); onClose(); };
  return (
    <Modal open={open} title="Новая категория" onClose={close} footer={<button className="primary-button wide" disabled={!name.trim()} onClick={() => { onCreate({ id: createId('category'), name: name.trim(), icon, color, hidden: false }); close(); }}>Добавить</button>}>
      <label className="form-field"><span>Название</span><input autoFocus value={name} onChange={(event) => setName(event.target.value)} /></label>
      <div className="form-field"><span>Иконка</span><div className="icon-choice-row">{ICON_OPTIONS.map((item) => <button key={item} className={icon === item ? 'selected' : ''} onClick={() => setIcon(item)}><AppIcon name={item} /></button>)}</div></div>
      <div className="form-field"><span>Цвет</span><div className="color-choice-row">{COLOR_OPTIONS.map((item) => <button key={item.id} className={`tone-${item.id} ${color === item.id ? 'selected' : ''}`} onClick={() => setColor(item.id)} aria-label={item.label} />)}</div></div>
    </Modal>
  );
}

function shortRange(range: { start: Date; end: Date }) {
  const formatter = new Intl.DateTimeFormat('ru-RU', { day: '2-digit', month: '2-digit' });
  return `${formatter.format(range.start)}–${formatter.format(range.end)}`;
}
