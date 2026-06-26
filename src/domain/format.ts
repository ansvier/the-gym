export function formatDateShort(date: string): string {
  return formatDate(date, { day: '2-digit', month: 'short' });
}

export function formatDateLong(date: string): string {
  return formatDate(date, { day: '2-digit', month: 'long', year: 'numeric' });
}

export function formatMetric(value: number, fractionDigits = 1): string {
  if (Number.isInteger(value)) {
    return value.toFixed(0);
  }

  return value.toFixed(fractionDigits);
}

export function formatKg(value: number): string {
  return `${formatMetric(value)} кг`;
}

function formatDate(date: string, options: Intl.DateTimeFormatOptions): string {
  const [year, month, day] = date.split('-').map(Number);
  const safeDate = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('ru-RU', options).format(safeDate).replace('.', '');
}

