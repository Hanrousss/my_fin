export function formatMoney(value: number, currency: 'BYN' | 'USD' = 'BYN', maximumFractionDigits = 0): string {
  const amount = Number.isFinite(value) ? value : 0;
  if (currency === 'USD') {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits,
    }).format(amount);
  }
  return `${new Intl.NumberFormat('ru-RU', { maximumFractionDigits }).format(amount)} BYN`;
}

export function Money({ value, currency = 'BYN', className = '' }: { value: number; currency?: 'BYN' | 'USD'; className?: string }) {
  return <span className={className}>{formatMoney(value, currency)}</span>;
}
