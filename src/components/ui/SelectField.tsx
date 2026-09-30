import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Check, ChevronDown, MapPin } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useLanguage } from '../../i18n';

interface SelectFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
  placeholder: string;
  required?: boolean;
  className?: string;
}

/**
 * Custom dropdown styled to match the app's dark surfaces. Used instead of the
 * native <select> so the open panel matches the site design (native option
 * popups cannot be styled and look broken on mobile).
 *
 * Panel placement: centered on the trigger on desktop, then clamped into the
 * viewport on mobile so it can never overflow either screen edge.
 */
export function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder,
  required,
  className,
}: SelectFieldProps) {
  const { translate } = useLanguage();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ left: number; top: number } | null>(null);

  useEffect(() => {
    if (!open) return;
    // pointerdown covers mouse, touch and stylus so tapping outside always
    // closes the panel on mobile.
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
  }, [open]);

  // Fixed panel centered on the trigger button's viewport X, placed just below
  // it, then clamped fully inside the viewport (narrow phones). The panel is
  // always mounted (hidden via visibility) so the first frame after opening is
  // already positioned — no chicken-and-egg between mount and measurement.
  useLayoutEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const trigger = rootRef.current?.querySelector<HTMLButtonElement>('button');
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
  }, [open, position]);

  return (
    <div ref={rootRef} className={cn('relative', className)}>
      {/* Hidden input keeps native form validation working */}
      {required && <input type="hidden" value={value} required />}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full text-left min-w-0"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="block text-xs font-medium text-text-muted mb-1">{label}</span>
        <span
          className={cn(
            'flex items-center justify-between gap-2 text-sm font-medium',
            value ? 'text-text-main' : 'text-text-muted'
          )}
        >
          <span className="truncate">{value ? translate(value) : placeholder}</span>
          <ChevronDown
            className={cn(
              'w-4 h-4 shrink-0 text-text-muted transition-transform',
              open && 'rotate-180'
            )}
          />
        </span>
      </button>

      {/* Always mounted; hidden with visibility so position can be measured. */}
      <div
        ref={panelRef}
        role="listbox"
        aria-hidden={!open}
        style={{
          left: position?.left ?? -9999,
          top: position?.top ?? -9999,
          transform: 'translateX(-50%)',
          visibility: open && position ? 'visible' : 'hidden',
        }}
        // Compact width: no wider than the viewport minus margins on mobile.
        className="fixed z-[80] w-[min(280px,calc(100vw-1.5rem))] rounded-2xl border border-border-subtle bg-surface p-1.5 shadow-xl shadow-black/40"
      >
          {options.map((option) => (
            <button
              key={option}
              type="button"
              role="option"
              aria-selected={option === value}
              onClick={() => {
                onChange(option);
                setOpen(false);
              }}
              className={cn(
                'flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition-colors text-left',
                option === value
                  ? 'bg-primary/10 text-primary font-semibold'
                  : 'text-text-main hover:bg-surface-light'
              )}
            >
              <MapPin
                className={cn(
                  'w-4 h-4 shrink-0',
                  option === value ? 'text-primary' : 'text-text-muted'
                )}
              />
              <span className="flex-1 min-w-0 truncate">{translate(option)}</span>
              {option === value && <Check className="w-4 h-4 shrink-0" />}
            </button>
          ))}
      </div>
    </div>
  );
}
