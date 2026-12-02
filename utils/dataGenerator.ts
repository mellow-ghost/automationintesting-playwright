/** Small reusable generators used for boundary-value and unique-data tests. */

const LETTERS = 'abcdefghijklmnopqrstuvwxyz';
const DIGITS = '0300123456789';

function repeatToLength(source: string, length: number): string {
  let out = '';
  while (out.length < length) out += source;
  return out.slice(0, length);
}

/** Letters only, exactly `length` characters (used for subject / message BVA). */
export function stringOfLength(length: number): string {
  return repeatToLength(LETTERS, length);
}

/** Digits only, exactly `length` characters (used for phone BVA). */
export function digitsOfLength(length: number): string {
  return repeatToLength(DIGITS, length);
}

/** Subject that is unique per run so the message can be found again in the admin panel. */
export function uniqueSubject(prefix: string): string {
  return `${prefix} ${Date.now()}`;
}

export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/** YYYY-MM-DD, `daysAhead` days from today (local time). */
export function isoDateFromToday(daysAhead: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}
