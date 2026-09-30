import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { cn } from '../../lib/utils';
import { languageNames, useLanguage, type Language } from '../../i18n';

const languages: Language[] = ['az', 'en', 'ru'];

const languageLabels: Record<Language, string> = {
  az: 'Azərbaycanca',
  en: 'English',
  ru: 'Русский',
};

export function LanguageSwitcher({
  variant = 'desktop',
  className,
}: {
  variant?: 'desktop' | 'mobile';
  className?: string;
}) {
  const { language, setLanguage, t } = useLanguage();

  // Mobile: compact side-by-side segment (AZ | EN | RU) with a sliding pill.
  if (variant === 'mobile') {
    const activeIndex = languages.indexOf(language);
    return (
      <div
        className={cn('relative grid grid-cols-3 rounded-full border border-border-subtle bg-surface p-1 w-full max-w-xs mx-auto', className)}
        role="group"
        aria-label={t('Dil seçin')}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute top-1 bottom-1 left-1 rounded-full bg-primary transition-transform duration-200 ease-out"
          style={{
            width: 'calc((100% - 8px) / 3)',
            transform: `translateX(${activeIndex * 100}%)`,
          }}
        />
        {languages.map((code) => (
          <button
            key={code}
            type="button"
            onClick={() => setLanguage(code)}
            className={cn(
              'relative z-10 py-2 text-xs font-semibold rounded-full transition-colors',
              language === code ? 'text-background' : 'text-text-muted hover:text-text-main'
            )}
            aria-pressed={language === code}
          >
            {languageNames[code]}
          </button>
        ))}
      </div>
    );
  }

  // Desktop: roomy dropdown with globe icon and full language names.
  return (
    <DesktopDropdown language={language} setLanguage={setLanguage} t={t} className={className} />
  );
}

function DesktopDropdown({
  language,
  setLanguage,
  t,
  className,
}: {
  language: Language;
  setLanguage: (code: Language) => void;
  t: (key: string) => string;
  className?: string;
}) {
  const open = useDropdownOpen();
  return (
    <div ref={open.rootRef} className={cn('relative', className)}>
      <button
        type="button"
        onClick={() => open.setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full border border-border-subtle bg-surface px-4 py-2.5 text-sm font-medium text-text-main transition-colors hover:border-primary/40"
        aria-label={t('Dil seçin')}
        aria-haspopup="listbox"
        aria-expanded={open.isOpen}
      >
        <Globe className="w-4 h-4 text-primary shrink-0" />
        <span className="whitespace-nowrap">{languageNames[language]}</span>
        <ChevronDown
          className={cn('w-4 h-4 text-text-muted transition-transform', open.isOpen && 'rotate-180')}
        />
      </button>

      {open.isOpen && (
        <div
          role="listbox"
          aria-label={t('Dil seçin')}
          className="absolute right-0 top-[calc(100%+8px)] z-50 min-w-[180px] rounded-2xl border border-border-subtle bg-surface p-1.5 shadow-xl shadow-black/40"
        >
          {languages.map((code) => (
            <button
              key={code}
              type="button"
              role="option"
              aria-selected={language === code}
              onClick={() => {
                setLanguage(code);
                open.setOpen(false);
              }}
              className={cn(
                'flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-colors',
                language === code
                  ? 'bg-primary/10 text-primary font-semibold'
                  : 'text-text-main hover:bg-surface-light'
              )}
            >
              <span className="w-7 text-left text-xs font-bold text-text-muted">
                {languageNames[code]}
              </span>
              <span className="flex-1 text-left">{languageLabels[code]}</span>
              {language === code && <Check className="w-4 h-4 shrink-0" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function useDropdownOpen() {
  const [isOpen, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onDocClick = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onDocClick);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('pointerdown', onDocClick);
      document.removeEventListener('keydown', onEscape);
    };
  }, [isOpen]);

  return { isOpen, setOpen, rootRef };
}
