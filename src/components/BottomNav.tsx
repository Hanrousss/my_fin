import type { TabId } from '../types';
import { AppIcon } from './Icons';

const tabs: Array<{ id: TabId; label: string; icon: string }> = [
  { id: 'home', label: 'Главная', icon: 'home' },
  { id: 'month', label: 'Месяц', icon: 'calendar' },
  { id: 'savings', label: 'Накопления', icon: 'savings' },
  { id: 'pet', label: 'Питомец', icon: 'dog' },
  { id: 'purchases', label: 'Покупки', icon: 'purchases' },
];

export function BottomNav({ active, onChange, petName }: { active: TabId; onChange: (tab: TabId) => void; petName: string }) {
  return (
    <nav className="bottom-nav" aria-label="Основная навигация">
      {tabs.map((tab) => (
        <button key={tab.id} className={active === tab.id ? 'active' : ''} onClick={() => onChange(tab.id)}>
          <AppIcon name={tab.icon} size={21} />
          <span>{tab.id === 'pet' && petName !== 'Питомец' ? petName : tab.label}</span>
        </button>
      ))}
    </nav>
  );
}
