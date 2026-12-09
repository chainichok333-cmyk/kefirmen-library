export const formatDate = (iso) => (iso ? new Date(iso).toLocaleDateString('ru-RU') : '—');
export const formatMoney = (value) => `${Number(value || 0).toLocaleString('ru-RU')} сом`;

export function daysLeft(dueAt) {
  return Math.ceil((new Date(dueAt).getTime() - Date.now()) / 86400000);
}

/** Visual tone of a loan deadline: green — on time, yellow — 3 days or less, red — overdue. */
export function dueTone(dueAt) {
  const left = daysLeft(dueAt);
  if (left < 0) return 'red';
  if (left <= 3) return 'yellow';
  return 'green';
}

export function dueLabel(dueAt) {
  const left = daysLeft(dueAt);
  if (left < 0) return `Просрочено на ${Math.abs(left)} дн.`;
  if (left === 0) return 'Вернуть сегодня';
  return `Осталось ${left} дн.`;
}

export function exportCsv(filename, rows) {
  const escape = (v) => `"${String(v ?? '').replaceAll('"', '""')}"`;
  const csv = rows.map((row) => row.map(escape).join(';')).join('\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function formatDateTime(iso) {
  const d = new Date(iso);
  const diff = Math.floor((Date.now() - d.getTime()) / 86400000);
  if (diff <= 0) return 'Сегодня';
  if (diff === 1) return 'Вчера';
  return d.toLocaleDateString('ru-RU');
}

export const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
