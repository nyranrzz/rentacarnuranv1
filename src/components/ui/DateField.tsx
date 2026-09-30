import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useLanguage, type Language } from '../../i18n';
import {
  addDaysISO,
  daysInMonth,
  formatShortDate,
  localeForLanguage,
  startOfMonth,
  todayISO,
  toISODate,
} from '../../lib/dates';

// Weekday initials per language. AZ is the source language and has no
// dictionary, so keys like 'week.mon' would render raw — hence explicit labels.
const weekdayLabels: Record<Language, string[]> = {
  az: ['B.e', 'Ç.a', 'Ç', 'C.a', 'C', 'Ş', 'B'],
  en: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
  ru: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
};

interface DateFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  required?: boolean;
  className?: string;
}

export function DateField({
  label,
  value,
  onChange,
  min,
  max,
  required,
  className,
}: DateFieldProps) {
  const { t, language } = useLanguage();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const minDate = min || todayISO();

  useEffect(() => {
    // pointerdown covers mouse, touch and stylus — mousedown alone can miss
    // the closing tap on some mobile browsers.
    const onDoc = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDoc);
    return () => document.removeEventListener('pointerdown', onDoc);
  }, []);

  return (
    <div ref={rootRef} className={cn('relative', className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full text-left min-w-0"
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        <span className="block text-xs font-medium text-text-muted mb-1">{label}</span>
        <span
          className={cn(
            'block text-sm truncate',
            value ? 'text-text-main' : 'text-text-muted'
          )}
        >
          {value ? formatShortDate(value, localeForLanguage[language]) : t('Tarix seçin')}
        </span>
      </button>
      {required && <input type="hidden" value={value} required />}
      {open && (
        <CalendarPanel
          value={value}
          min={minDate}
          max={max}
          language={language}
          onSelect={(next) => {
            onChange(next);
            setOpen(false);
          }}
        />
      )}
    </div>
  );
}

interface RangeProps {
  pickup: string;
  returnDate: string;
  onPickup: (value: string) => void;
  onReturn: (value: string) => void;
}

export function DateRangeFields({ pickup, returnDate, onPickup, onReturn }: RangeProps) {
  const { t } = useLanguage();
  return (
    // Two independent bordered cells on every breakpoint — no shared divider,
    // no forced 50% widths, so the calendars can never overlap or crowd.
    <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-3 flex-1">
      <div className="bg-surface-light border border-border-subtle rounded-xl p-3.5 flex items-center gap-3 focus-within:border-primary/40">
        <Calendar className="text-primary w-5 h-5 shrink-0" />
        <DateField
          label={t('Götürmə tarixi')}
          value={pickup}
          onChange={(next) => {
            onPickup(next);
            if (returnDate && returnDate <= next) onReturn('');
          }}
          required
        />
      </div>
      <div className="bg-surface-light border border-border-subtle rounded-xl p-3.5 flex items-center gap-3 focus-within:border-primary/40">
        <Calendar className="text-primary w-5 h-5 shrink-0" />
        <DateField
          label={t('Qaytarılma tarixi')}
          value={returnDate}
          onChange={onReturn}
          min={pickup ? addDaysISO(pickup, 1) : undefined}
          required
        />
      </div>
    </div>
  );
}

function CalendarPanel({
  value,
  min,
  max,
  language,
  onSelect,
}: {
  value: string;
  min: string;
  max?: string;
  language: Language;
  onSelect: (iso: string) => void;
}) {
  const { t } = useLanguage();
  const initial = value || min || todayISO();
  const [cursor, setCursor] = useState(() => startOfMonth(initial));
  const panelRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ left: number; top: number } | null>(null);

  // Fixed panel centered on the trigger button's viewport X, placed just below
  // it, then clamped fully inside the viewport (narrow phones). Measured
  // before paint via useLayoutEffect: the panel is always mounted (hidden via
  // visibility) so the very first frame after opening is already positioned.
  useLayoutEffect(() => {
    const panel = panelRef.current;
    const trigger = panel?.parentElement?.querySelector<HTMLButtonElement>('button');
    if (!panel || !trigger) return;
    const tRect = trigger.getBoundingClientRect();
    const pRect = panel.getBoundingClientRect();
    const margin = 8;
    const panelWidth = pRect.width || 280;
    let left = tRect.left + tRect.width / 2;
    left = Math.max(left, margin + panelWidth / 2);
    left = Math.min(left, window.innerWidth - margin - panelWidth / 2);
    const top = Math.min(tRect.bottom + 8, window.innerHeight - pRect.height - margin);
    setPosition((prev) =>
      prev && Math.abs(prev.left - left) < 0.5 && Math.abs(prev.top - top) < 0.5
        ? prev
        : { left, top: Math.max(top, margin) }
    );
  });

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const title = new Intl.DateTimeFormat(localeForLanguage[language], {
    month: 'long',
    year: 'numeric',
  }).format(cursor);

  const cells = useMemo(() => {
    const first = new Date(year, month, 1);
    const mondayIndex = (first.getDay() + 6) % 7;
    const total = daysInMonth(year, month);
    const items: Array<{ iso: string; day: number; inMonth: boolean }> = [];
    for (let i = 0; i < mondayIndex; i++) {
      items.push({ iso: '', day: 0, inMonth: false });
    }
    for (let d = 1; d <= total; d++) {
      items.push({ iso: toISODate(year, month, d), day: d, inMonth: true });
    }
    return items;
  }, [year, month]);

  const prevMonth = () => setCursor(new Date(year, month - 1, 1));
  const nextMonth = () => setCursor(new Date(year, month + 1, 1));

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-hidden={!position}
      style={{
        left: position?.left ?? -9999,
        top: position?.top ?? -9999,
        transform: 'translateX(-50%)',
        visibility: position ? 'visible' : 'hidden',
      }}
      className="fixed z-[80] w-[min(280px,calc(100vw-1.5rem))] rounded-2xl border border-border-subtle bg-surface p-3 shadow-xl shadow-black/40"
    >
      <div className="flex items-center justify-between mb-2">
        <button
          type="button"
          onClick={prevMonth}
          className="p-1.5 rounded-lg border border-border-subtle text-text-main hover:border-primary/40 hover:text-primary transition-colors"
          aria-label={t('Əvvəlki ay')}
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
        <span className="text-xs font-semibold capitalize">{title}</span>
        <button
          type="button"
          onClick={nextMonth}
          className="p-1.5 rounded-lg border border-border-subtle text-text-main hover:border-primary/40 hover:text-primary transition-colors"
          aria-label={t('Növbəti ay')}
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-0.5 mb-1">
        {weekdayLabels[language].map((label) => (
          <div
            key={label}
            className="text-[9px] font-semibold uppercase tracking-wide text-text-muted text-center py-0.5"
          >
            {label}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-0.5">
        {cells.map((cell, index) => {
          if (!cell.inMonth) return <div key={`e-${index}`} />;
          const disabled = cell.iso < min || Boolean(max && cell.iso > max);
          const selected = cell.iso === value;
          const isToday = cell.iso === todayISO();
          return (
            <button
              key={cell.iso}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(cell.iso)}
              className={cn(
                'h-8 rounded-lg text-[13px] transition-colors',
                disabled && 'text-text-muted/30 cursor-not-allowed',
                !disabled && !selected && 'hover:bg-surface-light text-text-main',
                selected && 'bg-primary text-background font-semibold',
                isToday && !selected && 'ring-1 ring-primary/50'
              )}
            >
              {cell.day}
            </button>
          );
        })}
      </div>
    </div>
  );
}
