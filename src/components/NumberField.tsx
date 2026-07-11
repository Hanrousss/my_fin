import { useEffect, useState } from 'react';

function normalize(value: string): number {
  const parsed = Number(value.replace(',', '.').replace(/[^0-9.-]/g, ''));
  return Number.isFinite(parsed) ? parsed : 0;
}

export function NumberField({
  value,
  onChange,
  suffix = 'BYN',
  min = 0,
  step = 1,
  ariaLabel,
  className = '',
}: {
  value: number;
  onChange: (value: number) => void;
  suffix?: string;
  min?: number;
  step?: number;
  ariaLabel: string;
  className?: string;
}) {
  const [draft, setDraft] = useState(String(value || ''));

  useEffect(() => setDraft(value ? String(value) : ''), [value]);

  const commit = () => {
    const next = Math.max(min, normalize(draft));
    setDraft(next ? String(next) : '');
    onChange(next);
  };

  return (
    <div className={`number-field ${className}`}>
      <input
        inputMode="decimal"
        type="text"
        aria-label={ariaLabel}
        value={draft}
        placeholder="0"
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.currentTarget.blur();
          }
        }}
      />
      <span>{suffix}</span>
    </div>
  );
}
