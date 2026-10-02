import {
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useLanguage, type Language } from '../../i18n';
import {
  addDaysISO,
  daysInMonth,
  formatLongDate,
  formatMonthYear,
  formatShortDate,
  monthNames,
  startOfMonth,
  todayISO,
  toISODate,
} from '../../lib/dates';
import { Popover } from './Popover';

// Weekday initials per language. AZ is the source language and has no
// dictionary, so keys like 'week.mon' would render raw — hence explicit labels.
const weekdayLabels: Record<Language, string[]> = {
  az: ['B.e', 'Ç.a', 'Ç', 'C.a', 'C', 'Ş', 'B'],
  en: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
  ru: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
};

/** ISO date from a local-time Date (all helpers in lib/dates are local-time). */
function isoOf(date: Date): string {
  return toISODate(date.getFullYear(), date.getMonth(), date.getDate());
}

/** Monday-first column index (0–6) of an ISO date. */
function columnIndex(iso: string): number {
  return (new Date(`${iso}T12:00:00`).getDay() + 6) % 7;
}

interface DateFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  required?: boolean;
  className?: string;
  /** Element the calendar hangs from; defaults to the field itself. */
  anchorRef?: RefObject<HTMLElement | null>;
}

export function DateField({
  label,
  value,
  onChange,
  min,
  max,
  required,
  className,
  anchorRef,
}: DateFieldProps) {
  const { t, language } = useLanguage();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<'days' | 'months'>('days');
  const rootRef = useRef<HTMLDivElement>(null);
  const minDate = min || todayISO();
  // Month shown by the calendar. Kept here so the dialog can describe itself.
  const [cursor, setCursor] = useState(() => startOfMonth(value || minDate));
  const panelId = useId();

  const title = useMemo(
    () => (view === 'months' ? String(cursor.getFullYear()) : formatMonthYear(cursor, language)),
    [cursor, language, view]
  );

  // Reopening always lands on the selected month in the day view.
  const openPanel = () => {
    setCursor(startOfMonth(value || minDate));
    setView('days');
    setOpen(true);
  };

  return (
    <div ref={rootRef} className={cn('relative min-w-0', className)}>
      <button
        type="button"
        onClick={() => (open ? setOpen(false) : openPanel())}
        className="group w-full min-w-0 text-left"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls={open ? panelId : undefined}
      >
        <span className="mb-1 block text-xs font-medium text-text-muted">{label}</span>
        <span
          className={cn(
            'block truncate text-sm transition-colors',
            open ? 'text-primary' : value ? 'text-text-main' : 'text-text-muted'
          )}
        >
          {value ? formatShortDate(value, language) : t('Tarix seçin')}
        </span>
      </button>
      {required && <input type="hidden" value={value} required />}

      <Popover
        id={panelId}
        open={open}
        anchorRef={anchorRef ?? rootRef}
        onClose={() => setOpen(false)}
        // Same width as the field it hangs from, but never narrower than the
        // seven columns need — so it stays identical to the location dropdown
        // on phones and still fits side-by-side cells on wider screens.
        matchAnchorWidth
        minWidth={300}
        maxWidth={360}
        role="dialog"
        ariaLabel={`${t('Tarix seçin')} — ${title}`}
      >
        <CalendarPanel
          value={value}
          min={minDate}
          max={max}
          language={language}
          cursor={cursor}
          onCursorChange={setCursor}
          view={view}
          onViewChange={setView}
          onSelect={(next) => {
            onChange(next);
            setOpen(false);
          }}
        />
      </Popover>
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
    // Two independent bordered cells, side by side from the smallest phone up:
    // keeping them on one row is what lets the hero's search bar — Axtar
    // included — stay above the fold. Each cell has its own short, truncated
    // value, so narrow columns never crowd or clip.
    <div className="grid flex-1 grid-cols-2 gap-2 md:gap-3">
      <DateCell
        label={t('Götürmə tarixi')}
        value={pickup}
        onChange={(next) => {
          onPickup(next);
          if (returnDate && returnDate <= next) onReturn('');
        }}
      />
      <DateCell
        label={t('Qaytarılma tarixi')}
        value={returnDate}
        onChange={onReturn}
        min={pickup ? addDaysISO(pickup, 1) : undefined}
      />
    </div>
  );
}

/**
 * Bordered date cell. The calendar is anchored to the whole cell (icon
 * included) so it centres on the visible field rather than on the text inside.
 */
function DateCell({
  label,
  value,
  onChange,
  min,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  min?: string;
}) {
  const cellRef = useRef<HTMLDivElement>(null);
  // The whole bordered cell opens the calendar: taps on the icon or the empty
  // padding are forwarded to the field's own trigger, so only taps that land
  // on the trigger itself are left to it (no double toggle).
  const openFromCell = (event: MouseEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('button')) return;
    cellRef.current?.querySelector('button')?.click();
  };
  return (
    <div
      ref={cellRef}
      onClick={openFromCell}
      className="flex cursor-pointer items-center gap-2 rounded-xl border border-border-subtle bg-surface-light p-2.5 transition-colors focus-within:border-primary/40 md:gap-3 md:p-3.5"
    >
      <Calendar className="h-4 w-4 shrink-0 text-primary md:h-5 md:w-5" />
      <DateField
        label={label}
        value={value}
        onChange={onChange}
        min={min}
        required
        anchorRef={cellRef}
      />
    </div>
  );
}

interface CalendarPanelProps {
  value: string;
  min: string;
  max?: string;
  language: Language;
  cursor: Date;
  onCursorChange: (date: Date) => void;
  view: 'days' | 'months';
  onViewChange: (view: 'days' | 'months') => void;
  onSelect: (iso: string) => void;
}

/**
 * Modern calendar surface: tappable month/year header (no chevron marathon),
 * locale-aware weekday row, circular day cells with roving focus, quick
 * presets and month/year navigation that stops at the allowed range.
 */
function CalendarPanel({
  value,
  min,
  max,
  language,
  cursor,
  onCursorChange,
  view,
  onViewChange,
  onSelect,
}: CalendarPanelProps) {
  const { t } = useLanguage();
  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const today = todayISO();
  const gridId = useId();

  const inRange = (iso: string) => iso >= min && (!max || iso <= max);
  const clampToRange = (iso: string) => (iso < min ? min : max && iso > max ? max : iso);

  const weeks = useMemo(() => {
    const total = daysInMonth(year, month);
    const lead = columnIndex(toISODate(year, month, 1));
    const items: Array<string | null> = Array.from({ length: lead }, () => null);
    for (let d = 1; d <= total; d++) items.push(toISODate(year, month, d));
    while (items.length % 7 !== 0) items.push(null);
    const rows: Array<Array<string | null>> = [];
    for (let i = 0; i < items.length; i += 7) rows.push(items.slice(i, i + 7));
    return rows;
  }, [year, month]);

  // First selectable day of the visible month — fallback for keyboard focus.
  const firstEnabled = useMemo(() => {
    for (let d = 1; d <= daysInMonth(year, month); d++) {
      const iso = toISODate(year, month, d);
      if (inRange(iso)) return iso;
    }
    return '';
  }, [year, month, min, max]);

  // Roving tabindex: the grid is a single tab stop, arrows move inside it
  // (W3C date picker dialog pattern).
  const [focusIso, setFocusIso] = useState(() => (value && inRange(value) ? value : firstEnabled));
  const dayRefs = useRef(new Map<string, HTMLButtonElement>());

  // A date belongs to the month currently on screen.
  const inViewMonth = (iso: string) => iso.slice(0, 7) === toISODate(year, month, 1).slice(0, 7);
  // The grid is one tab stop: the roving focus while it is still on screen,
  // otherwise the selected day or the first selectable one — so jumping months
  // (or years) never leaves the grid unreachable by keyboard.
  const tabbable =
    focusIso && inViewMonth(focusIso)
      ? focusIso
      : value && inViewMonth(value)
        ? value
        : firstEnabled;

  const moveFocus = (iso: string) => {
    const next = clampToRange(iso);
    const date = new Date(`${next}T12:00:00`);
    if (date.getMonth() !== month || date.getFullYear() !== year) {
      onCursorChange(startOfMonth(next));
    }
    setFocusIso(next);
    // The new month has to commit before its cells exist.
    requestAnimationFrame(() => dayRefs.current.get(next)?.focus());
  };

  const onGridKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const base =
      (focusIso && inViewMonth(focusIso) ? focusIso : '') ||
      (value && inViewMonth(value) ? value : '') ||
      firstEnabled;
    if (!base) return;
    let next: string | null = null;
    switch (event.key) {
      case 'ArrowLeft':
        next = addDaysISO(base, -1);
        break;
      case 'ArrowRight':
        next = addDaysISO(base, 1);
        break;
      case 'ArrowUp':
        next = addDaysISO(base, -7);
        break;
      case 'ArrowDown':
        next = addDaysISO(base, 7);
        break;
      case 'Home':
        next = addDaysISO(base, -columnIndex(base));
        break;
      case 'End':
        next = addDaysISO(base, 6 - columnIndex(base));
        break;
      case 'PageUp':
        next = addDaysISO(base, -28);
        break;
      case 'PageDown':
        next = addDaysISO(base, 28);
        break;
      default:
        return;
    }
    event.preventDefault();
    moveFocus(next);
  };

  const lastOfPrevMonth = isoOf(new Date(year, month, 0));
  const firstOfNextMonth = isoOf(new Date(year, month + 1, 1));
  const prevDisabled = lastOfPrevMonth < min;
  const nextDisabled = Boolean(max) && firstOfNextMonth > (max as string);

  const presets = [
    { label: t('Bu gün'), iso: today },
    { label: t('Sabah'), iso: addDaysISO(today, 1) },
  ].filter((preset) => inRange(preset.iso));

  return (
    <div className="p-2.5">
      <div className="mb-1.5 flex items-center justify-between gap-1 px-0.5">
        <button
          type="button"
          onClick={() => onViewChange(view === 'days' ? 'months' : 'days')}
          aria-label={t('Ay və il seçin')}
          className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-semibold text-text-main transition-colors hover:bg-surface-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
        >
          <span className="capitalize">
            {view === 'months' ? year : formatMonthYear(cursor, language)}
          </span>
          <ChevronDown
            className={cn(
              'h-3.5 w-3.5 text-text-muted transition-transform duration-200',
              view === 'months' && 'rotate-180 text-primary'
            )}
          />
        </button>

        {view === 'days' ? (
          <div className="flex items-center gap-1">
            <NavButton
              label={t('Əvvəlki ay')}
              disabled={prevDisabled}
              onClick={() => onCursorChange(new Date(year, month - 1, 1))}
            >
              <ChevronLeft className="h-4 w-4" />
            </NavButton>
            <NavButton
              label={t('Növbəti ay')}
              disabled={nextDisabled}
              onClick={() => onCursorChange(new Date(year, month + 1, 1))}
            >
              <ChevronRight className="h-4 w-4" />
            </NavButton>
          </div>
        ) : (
          <div className="flex items-center gap-1">
            <NavButton label={t('Əvvəlki il')} onClick={() => onCursorChange(new Date(year - 1, month, 1))}>
              <ChevronLeft className="h-4 w-4" />
            </NavButton>
            <NavButton label={t('Növbəti il')} onClick={() => onCursorChange(new Date(year + 1, month, 1))}>
              <ChevronRight className="h-4 w-4" />
            </NavButton>
          </div>
        )}
      </div>

      {view === 'days' ? (
        <div role="grid" id={gridId} onKeyDown={onGridKeyDown} className="select-none">
          <div role="row" className="mb-0.5 grid grid-cols-7">
            {weekdayLabels[language].map((label) => (
              <div
                key={label}
                role="columnheader"
                aria-label={label}
                className="py-1 text-center text-[10px] font-semibold uppercase tracking-wide text-text-muted"
              >
                {label}
              </div>
            ))}
          </div>
          {weeks.map((week, weekIndex) => (
            <div role="row" key={weekIndex} className="grid grid-cols-7 gap-y-0.5">
              {week.map((iso, dayIndex) => {
                if (!iso) return <div key={`empty-${dayIndex}`} role="gridcell" aria-hidden />;
                const disabled = !inRange(iso);
                const selected = iso === value;
                const isToday = iso === today;
                return (
                  <div role="gridcell" key={iso} className="flex justify-center">
                    <button
                      ref={(el) => {
                        if (el) dayRefs.current.set(iso, el);
                        else dayRefs.current.delete(iso);
                      }}
                      type="button"
                      disabled={disabled}
                      tabIndex={iso === tabbable ? 0 : -1}
                      aria-selected={selected}
                      aria-label={formatLongDate(iso, language)}
                      onClick={() => onSelect(iso)}
                      className={cn(
                        'flex h-10 w-10 items-center justify-center rounded-full text-[13px] font-medium transition-colors duration-150',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70',
                        disabled && 'cursor-not-allowed text-text-muted/25',
                        !disabled &&
                          !selected &&
                          'text-text-main hover:bg-white/[0.07] active:bg-white/[0.14]',
                        selected &&
                          'bg-primary font-semibold text-background shadow-[0_8px_20px_-8px_rgba(212,175,55,0.9)]',
                        isToday && !selected && 'text-primary ring-1 ring-inset ring-primary/40'
                      )}
                    >
                      {Number(iso.slice(-2))}
                    </button>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-1.5 pb-1">
          {monthNames(language).map((name, index) => {
            const monthStart = toISODate(year, index, 1);
            const monthEnd = toISODate(year, index, daysInMonth(year, index));
            const disabled = monthEnd < min || Boolean(max && monthStart > max);
            const active = index === month && year === cursor.getFullYear();
            return (
              <button
                key={name}
                type="button"
                disabled={disabled}
                onClick={() => {
                  onCursorChange(new Date(year, index, 1));
                  onViewChange('days');
                }}
                className={cn(
                  'h-11 rounded-xl text-[13px] font-medium capitalize transition-colors',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60',
                  disabled && 'cursor-not-allowed text-text-muted/25',
                  !disabled && !active && 'text-text-main hover:bg-surface-light',
                  active && 'bg-primary/15 font-semibold text-primary ring-1 ring-inset ring-primary/30'
                )}
              >
                {name}
              </button>
            );
          })}
        </div>
      )}

      {view === 'days' && presets.length > 0 && (
        <div className="mt-2 flex gap-2 border-t border-border-subtle px-0.5 pt-2">
          {presets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => onSelect(preset.iso)}
              className={cn(
                'flex min-h-10 flex-1 items-center justify-center rounded-full border px-3 text-xs font-semibold transition-colors',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60',
                preset.iso === value
                  ? 'border-primary/40 bg-primary/10 text-primary'
                  : 'border-border-subtle text-text-muted hover:border-primary/40 hover:text-primary'
              )}
            >
              {preset.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function NavButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'flex h-8 w-8 items-center justify-center rounded-full border border-border-subtle text-text-main transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60',
        disabled
          ? 'cursor-not-allowed border-transparent text-text-muted/25'
          : 'hover:border-primary/40 hover:text-primary active:bg-surface-light'
      )}
    >
      {children}
    </button>
  );
}
