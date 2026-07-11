import { Download, RotateCcw, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { useAppData } from '../AppContext';
import { createDefaultData, normalizeData } from '../lib/model';
import { clearData } from '../lib/storage';
import { Modal } from './Modal';
import { NumberField } from './NumberField';

export function SettingsPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data, updateData } = useAppData();
  const fileRef = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  if (!data) return null;

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `moi-dengi-backup-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const importBackup = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text());
      updateData(() => normalizeData(parsed));
      alert('Резервная копия восстановлена.');
    } catch {
      alert('Не удалось прочитать файл резервной копии.');
    }
  };

  return (
    <Modal open={open} title="Настройки" onClose={onClose}>
      <section className="settings-section">
        <h3>Личное</h3>
        <label className="form-field"><span>Имя</span><input value={data.profile.name} onChange={(event) => updateData((current) => ({ ...current, profile: { ...current.profile, name: event.target.value } }))} placeholder="Необязательно" /></label>
        <label className="form-field"><span>Имя питомца</span><input value={data.profile.petName} onChange={(event) => updateData((current) => ({ ...current, profile: { ...current.profile, petName: event.target.value } }))} /></label>
        <label className="form-field"><span>День зарплаты</span><NumberField value={data.profile.payday} onChange={(value) => updateData((current) => ({ ...current, profile: { ...current.profile, payday: Math.min(28, Math.max(1, Math.round(value))) } }))} suffix="число" min={1} ariaLabel="День зарплаты" /></label>
        <label className="form-field"><span>Курс доллара</span><NumberField value={data.profile.exchangeRate} onChange={(value) => updateData((current) => ({ ...current, profile: { ...current.profile, exchangeRate: value } }))} suffix="BYN" step={0.01} ariaLabel="Курс доллара" /></label>
      </section>

      <section className="settings-section">
        <h3>Данные</h3>
        <button className="settings-action" onClick={exportBackup}><Download />Скачать резервную копию</button>
        <button className="settings-action" onClick={() => fileRef.current?.click()}><Upload />Восстановить из файла</button>
        <input ref={fileRef} hidden type="file" accept="application/json,.json" onChange={(event) => { const file = event.target.files?.[0]; if (file) void importBackup(file); event.target.value = ''; }} />
      </section>

      <section className="settings-section">
        <h3>Установка на iPhone</h3>
        <div className="info-box">Открой приложение в Safari → Поделиться → На экран «Домой».</div>
      </section>

      <section className="settings-section danger-zone">
        <h3>Сброс</h3>
        {!confirmReset ? <button className="settings-action danger" onClick={() => setConfirmReset(true)}><RotateCcw />Удалить все данные</button> : <div className="reset-confirm"><p>Все введенные данные будут удалены с этого устройства.</p><div><button className="secondary-button" onClick={() => setConfirmReset(false)}>Отмена</button><button className="danger-button" onClick={() => { void clearData(); updateData(() => createDefaultData()); setConfirmReset(false); onClose(); }}>Удалить</button></div></div>}
      </section>
    </Modal>
  );
}
