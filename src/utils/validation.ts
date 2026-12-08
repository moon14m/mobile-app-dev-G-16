
export const required = (value: string, label: string) => (value.trim() ? '' : `${label} is required.`);

export const minLength = (value: string, min: number, label: string) =>
  value.trim().length >= min ? '' : `${label} must be at least ${min} characters.`;

export const isEmail = (value: string) => (/^\S+@\S+\.\S+$/.test(value.trim()) ? '' : 'Enter a valid email address.');

export const isDate = (value: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value.trim()) && !isNaN(Date.parse(value.trim())) ? '' : 'Use the format YYYY-MM-DD.';

export const inRange = (value: string, min: number, max: number, label: string) => {
  const n = Number(value);
  return value.trim() !== '' && Number.isInteger(n) && n >= min && n <= max ? '' : `${label} must be a whole number from ${min} to ${max}.`;
};

export const isCourseCode = (value: string) => /^[A-Z]{3}\d{3}$/.test(value.trim());

export const first = (...errors: string[]) => errors.find((e) => e !== '') ?? '';

export const hasErrors = (errors: Record<string, string>) => Object.values(errors).some((e) => e !== '');

export const splitList = (text: string) =>
  text
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
