import { useState } from 'react';
import { useAppData } from '../AppContext';
import { AppIcon } from '../components/Icons';
import { NumberField } from '../components/NumberField';
import { periodKeyFromDate } from '../lib/model';

export function OnboardingScreen() {
  const { data, updateData, setSelectedPeriodKey } = useAppData();
  const [name, setName] = useState(data?.profile.name ?? '');
  const [petName, setPetName] = useState(data?.profile.petName === 'Питомец' ? '' : data?.profile.petName ?? '');
  const [payday, setPayday] = useState(data?.profile.payday ?? 5);
  const [rate, setRate] = useState(data?.profile.exchangeRate ?? 3);
  if (!data) return null;
  return (
    <main className="onboarding-screen">
      <div className="onboarding-brand"><div className="brand-icon"><AppIcon name="wallet" size={34} /></div><h1>Мои деньги</h1><p>Личный планировщик без учета каждой покупки.</p></div>
      <section className="onboarding-card">
        <h2>Настрой приложение</h2>
        <label className="form-field"><span>Твое имя</span><input value={name} onChange={(event) => setName(event.target.value)} placeholder="Можно оставить пустым" /></label>
        <label className="form-field"><span>Имя питомца</span><input value={petName} onChange={(event) => setPetName(event.target.value)} placeholder="Можно заполнить позже" /></label>
        <label className="form-field"><span>День зарплаты</span><NumberField value={payday} onChange={setPayday} suffix="число" min={1} ariaLabel="День зарплаты" /></label>
        <label className="form-field"><span>Курс доллара</span><NumberField value={rate} onChange={setRate} suffix="BYN" step={0.01} ariaLabel="Курс доллара" /></label>
        <button className="primary-button wide onboarding-submit" onClick={() => { const safePayday = Math.min(28, Math.max(1, Math.round(payday))); updateData((current) => ({ ...current, profile: { ...current.profile, name: name.trim(), petName: petName.trim() || 'Питомец', payday: safePayday, exchangeRate: rate || 3, onboardingDone: true } })); setSelectedPeriodKey(periodKeyFromDate(new Date(), safePayday)); }}>Начать</button>
      </section>
      <p className="privacy-note">Все данные хранятся только на этом устройстве. В публичный сайт они не отправляются.</p>
    </main>
  );
}
