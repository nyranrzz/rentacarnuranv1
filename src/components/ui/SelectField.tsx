import { useId, useRef, useState, type KeyboardEvent, type RefObject } from 'react';
import { Check, ChevronDown, Clock, MapPin } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useLanguage } from '../../i18n';
import { Popover } from './Popover';

interface SelectFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
  placeholder: string;
  required?: boolean;
  className?: string;
  /** Element the list hangs from; defaults to the field itself. */
  anchorRef?: RefObject<HTMLElement | null>;
  /**
   * Options that are shown but cannot be picked (e.g. pick-up points that are
   * not open yet). They get a muted "coming soon" treatment.
   */
  disabledOptions?: readonly string[];
}

/**
 * Custom dropdown styled to match the app's dark surfaces. Used instead of the
 * native <select>, whose option popup cannot be styled and looks broken on
 * mobile.
 *
 * The open panel is as wide as its field and hangs directly underneath it,
 * centered — see `Popover` for the placement rules.
 */
export function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder,
  required,
  className,
  anchorRef,
  disabledOptions,
}: SelectFieldProps) {
  const { t, translate } = useLanguage();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const isDisabled = (option: string) => disabledOptions?.includes(option) ?? false;
  // Only pickable options participate in keyboard navigation.
  const selectable = options.filter((option) => !isDisabled(option));

  const focusOption = (index: number) => {
    const items = panelRef.current?.querySelectorAll<HTMLButtonElement>('[data-option]');
    if (!items?.length) return;
    const target = ((index % items.length) + items.length) % items.length;
    items[target].focus();
  };

  const selectedIndex = selectable.indexOf(value);

  const onTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    if (!open) {
      setOpen(true);
      // The panel commits synchronously with this event, so the next frame can
      // already focus an option.
      requestAnimationFrame(() =>
        focusOption(event.key === 'ArrowDown' ? Math.max(selectedIndex, 0) : selectable.length - 1)
      );
      return;
    }
    focusOption(event.key === 'ArrowDown' ? (selectedIndex || 0) + 1 : selectable.length - 1);
  };

  const onPanelKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const items = panelRef.current?.querySelectorAll<HTMLButtonElement>('[data-option]');
    if (!items?.length) return;
    const current = Array.prototype.indexOf.call(items, document.activeElement);
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      focusOption(current + 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      focusOption(current - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusOption(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      focusOption(items.length - 1);
    }
  };

  return (
    <div ref={rootRef} className={cn('relative min-w-0', className)}>
      {/* Hidden input keeps native form validation working */}
      {required && <input type="hidden" value={value} required />}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        onKeyDown={onTriggerKeyDown}
        className="group w-full min-w-0 text-left"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
      >
        <span className="mb-1 block text-xs font-medium text-text-muted">{label}</span>
        <span
          className={cn(
            'flex items-center justify-between gap-2 text-sm font-medium',
            open ? 'text-primary' : value ? 'text-text-main' : 'text-text-muted'
          )}
        >
          <span className="truncate">{value ? translate(value) : placeholder}</span>
          <ChevronDown
            className={cn(
              'h-4 w-4 shrink-0 text-text-muted transition-transform duration-200',
              open && 'rotate-180 text-primary'
            )}
          />
        </span>
      </button>

      <Popover
        open={open}
        anchorRef={anchorRef ?? rootRef}
        onClose={() => setOpen(false)}
        matchAnchorWidth
        minWidth={200}
        maxWidth={420}
      >
        <div
          ref={panelRef}
          id={listId}
          role="listbox"
          aria-label={label}
          onKeyDown={onPanelKeyDown}
          className="max-h-[min(60vh,320px)] overflow-y-auto overscroll-contain p-1.5"
        >
          {options.map((option) => {
            const active = option === value;
            const disabled = isDisabled(option);
            if (disabled) {
              return (
                <div
                  key={option}
                  role="option"
                  aria-disabled="true"
                  aria-selected={false}
                  className="flex min-h-11 w-full cursor-not-allowed items-center gap-2.5 rounded-xl px-3 text-left text-sm text-text-muted/50"
                >
                  <Clock className="h-4 w-4 shrink-0" />
                  <span className="min-w-0 flex-1 truncate">{translate(option)}</span>
                  <span className="shrink-0 rounded-full border border-border-subtle px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-text-muted">
                    {t('Tezliklə')}
                  </span>
                </div>
              );
            }
            return (
              <button
                key={option}
                data-option
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  onChange(option);
                  setOpen(false);
                }}
                className={cn(
                  'flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 text-left text-sm transition-colors',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/60',
                  active
                    ? 'bg-primary/10 font-semibold text-primary'
                    : 'text-text-main hover:bg-surface-light focus-visible:bg-surface-light active:bg-surface-light'
                )}
              >
                <MapPin
                  className={cn('h-4 w-4 shrink-0', active ? 'text-primary' : 'text-text-muted')}
                />
                <span className="min-w-0 flex-1 truncate">{translate(option)}</span>
                {active && <Check className="h-4 w-4 shrink-0" />}
              </button>
            );
          })}
        </div>
      </Popover>
    </div>
  );
}
