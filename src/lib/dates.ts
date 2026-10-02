export function todayISO(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60_000).toISOString().slice(0, 10);
}

export function addDaysISO(iso: string, days: number): string {
  const date = new Date(`${iso}T12:00:00`);
  date.setDate(date.getDate() + days);
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 10);
}

export function startOfMonth(iso: string): Date {
  const date = new Date(`${iso}T12:00:00`);
  date.setDate(1);
  return date;
}

export function daysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export function toISODate(year: number, monthIndex: number, day: number): string {
  const month = String(monthIndex + 1).padStart(2, '0');
  const dayStr = String(day).padStart(2, '0');
  return `${year}-${month}-${dayStr}`;
}

export type DateLanguage = 'az' | 'en' | 'ru';

// Month and weekday names are spelled out per language instead of going through
// Intl: browsers ship no Azerbaijani month data, so Intl falls back to the root
// locale and renders "M10" instead of "oktyabr".
const MONTHS_LONG: Record<DateLanguage, string[]> = {
  az: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  ru: ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'],
};

const MONTHS_SHORT: Record<DateLanguage, string[]> = {
  az: ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avq', 'sen', 'okt', 'noy', 'dek'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  ru: ['янв.', 'февр.', 'мар.', 'апр.', 'мая', 'июн.', 'июл.', 'авг.', 'сент.', 'окт.', 'нояб.', 'дек.'],
};

/** Monday-first, matching the calendars. */
const WEEKDAYS_LONG: Record<DateLanguage, string[]> = {
  az: ['bazar ertəsi', 'çərşənbə axşamı', 'çərşənbə', 'cümə axşamı', 'cümə', 'şənbə', 'bazar'],
  en: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  ru: ['понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота', 'воскресенье'],
};

export function monthNames(language: DateLanguage): string[] {
  return MONTHS_LONG[language];
}

/** "oktyabr 2026" — the calendar header. */
export function formatMonthYear(date: Date, language: DateLanguage): string {
  return `${MONTHS_LONG[language][date.getMonth()]} ${date.getFullYear()}`;
}

/** "2 okt 2026" — the value shown in a date field. */
export function formatShortDate(iso: string, language: DateLanguage): string {
  if (!iso) return '';
  const date = new Date(`${iso}T12:00:00`);
  return `${date.getDate()} ${MONTHS_SHORT[language][date.getMonth()]} ${date.getFullYear()}`;
}

/** "cümə, 2 oktyabr 2026" — the screen-reader label of a day cell. */
export function formatLongDate(iso: string, language: DateLanguage): string {
  const date = new Date(`${iso}T12:00:00`);
  const weekday = WEEKDAYS_LONG[language][(date.getDay() + 6) % 7];
  return `${weekday}, ${date.getDate()} ${MONTHS_LONG[language][date.getMonth()]} ${date.getFullYear()}`;
}
