import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { en } from './locales/en';
import { ru } from './locales/ru';

export type Language = 'az' | 'en' | 'ru';

/**
 * Azerbaijani is the source language: keys ARE the az strings, so `az` needs
 * no dictionary. en/ru dictionaries live in ./locales as separate files.
 */
const dictionaries: Record<Exclude<Language, 'az'>, Record<string, string>> = {
  en,
  ru,
};

const STORAGE_KEY = 'nuran-language';
const DEFAULT_LANGUAGE: Language = 'az';
const SUPPORTED: Language[] = ['az', 'en', 'ru'];

function readInitialLanguage(): Language {
  try {
    const stored = localStorage.getItem(STORAGE_KEY) as Language | null;
    if (stored && SUPPORTED.includes(stored)) return stored;
  } catch {
    // localStorage unavailable (private mode etc.) — fall back to default
  }
  return DEFAULT_LANGUAGE;
}

interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  /** Translate a source (az) string/key with optional {param} interpolation. */
  t: (key: string, params?: Record<string, string | number>) => string;
  /** Alias of t for translating data strings (locations, categories...). */
  translate: (value: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

const languageNames: Record<Language, string> = { az: 'AZ', en: 'EN', ru: 'RU' };

function applyParams(text: string, params?: Record<string, string | number>) {
  if (!params) return text;
  return Object.entries(params).reduce(
    (acc, [key, value]) => acc.replaceAll(`{${key}}`, String(value)),
    text
  );
}

function lookup(language: Language, key: string) {
  if (language === 'az') return key;
  return dictionaries[language][key] ?? key;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(readInitialLanguage);

  const setLanguage = (nextLanguage: Language) => {
    try {
      localStorage.setItem(STORAGE_KEY, nextLanguage);
    } catch {
      // non-fatal: language still applies for this session
    }
    setLanguageState(nextLanguage);
  };

  useEffect(() => {
    document.documentElement.lang = language;
    const titles: Record<Language, string> = {
      az: 'Nuran Rent a Car — Bakıda premium avtomobil icarəsi',
      en: 'Nuran Rent a Car — Premium car rental in Baku',
      ru: 'Nuran Rent a Car — Премиальный прокат автомобилей в Баку',
    };
    const descriptions: Record<Language, string> = {
      az: 'Bakıda premium avtomobil icarəsi. Avtomobilinizi seçin, tarixləri qeyd edin və bir neçə dəqiqə ərzində onlayn rezerv edin. Aeroporta çatdırılma və 7/24 dəstək.',
      en: 'Premium car rental in Baku. Choose your car, pick your dates and book online in minutes. Airport delivery and 24/7 support.',
      ru: 'Премиальный прокат автомобилей в Баку. Выберите автомобиль, укажите даты и забронируйте онлайн за несколько минут. Подача в аэропорт и поддержка 24/7.',
    };
    document.title = titles[language];
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', descriptions[language]);
  }, [language]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage,
      t: (key, params) => applyParams(lookup(language, key), params),
      translate: (text) => lookup(language, text),
    }),
    [language]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
}

export { languageNames };
