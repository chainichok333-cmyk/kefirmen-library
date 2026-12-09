const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const required = (v, msg = 'Обязательное поле') => (String(v ?? '').trim() ? '' : msg);
export const email = (v) => required(v) || (EMAIL_RE.test(v) ? '' : 'Введите корректный email');
export const minLength = (v, n = 6) =>
  required(v) || (v.length >= n ? '' : `Минимум ${n} символов`);
export const positiveInt = (v) =>
  Number.isInteger(Number(v)) && Number(v) > 0 ? '' : 'Введите положительное число';
export const fileType = (file, prefix, label, isRequired = false) => {
  if (!file) return isRequired ? 'Выберите файл' : '';
  return file.type.startsWith(prefix) ? '' : `Допустим только формат: ${label}`;
};
export const hasErrors = (errors) => Object.values(errors).some(Boolean);
