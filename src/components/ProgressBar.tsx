export function ProgressBar({ value, max, tone = 'green' }: { value: number; max: number; tone?: 'green' | 'orange' | 'red' | 'blue' | 'purple' }) {
  const percent = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return <div className={`progress-track ${tone}`}><div style={{ width: `${percent}%` }} /></div>;
}
