import type { KeyboardEvent } from 'react';
import { MapPinned, Store } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useLanguage } from '../../i18n';
import { handoverOptions, type HandoverMode } from '../../data/mockData';

const ICONS = { branch: Store, address: MapPinned } as const;

interface HandoverChoiceProps {
  value: HandoverMode;
  onChange: (value: HandoverMode) => void;
  /**
   * `compact` — one row of pills, sized to sit inside the hero search card.
   * `card`    — full-width rows for the booking flow, where the fee matters.
   */
  variant?: 'compact' | 'card';
  className?: string;
}

/**
 * How the car gets to the customer in Baku: branch pick-up (free) or delivery
 * to an address (flat fee from `business.servicePrices`). It is a real
 * radiogroup — arrow keys move the selection, exactly like a native radio set.
 */
export function HandoverChoice({
  value,
  onChange,
  variant = 'compact',
  className,
}: HandoverChoiceProps) {
  const { t } = useLanguage();

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    const index = handoverOptions.findIndex((option) => option.id === value);
    const step = event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1;
    const next = handoverOptions[(index + step + handoverOptions.length) % handoverOptions.length];
    onChange(next.id);
  };

  return (
    <div
      role="radiogroup"
      aria-label={t('Təhvil üsulu')}
      onKeyDown={onKeyDown}
      className={cn(
        variant === 'compact' ? 'flex flex-col gap-2 sm:flex-row sm:items-center' : 'flex flex-col gap-3',
        className
      )}
    >
      {variant === 'compact' && (
        <span className="shrink-0 text-xs font-medium text-text-muted">{t('Təhvil üsulu')}</span>
      )}

      <div className={cn(variant === 'compact' ? 'flex flex-1 gap-2' : 'flex flex-col gap-3')}>
        {handoverOptions.map((option) => {
          const Icon = ICONS[option.id];
          const selected = value === option.id;
          const priceLabel = option.fee === 0 ? t('Pulsuz') : `+${option.fee} AZN`;

          if (variant === 'card') {
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={selected}
                tabIndex={selected ? 0 : -1}
                onClick={() => onChange(option.id)}
                className={cn(
                  'flex items-center justify-between gap-4 rounded-xl border p-4 text-left transition-colors',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60',
                  selected
                    ? 'border-primary/60 bg-primary/[0.07]'
                    : 'border-border-subtle bg-background hover:border-primary/40'
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={cn('h-5 w-5 shrink-0', selected ? 'text-primary' : 'text-text-muted')}
                    aria-hidden="true"
                  />
                  <span>
                    <span className="block font-bold text-text-main">{t(option.label)}</span>
                    <span className="block text-sm text-text-muted">{t(option.description)}</span>
                  </span>
                </span>
                <span
                  className={cn(
                    'shrink-0 font-bold',
                    selected ? 'text-primary' : 'text-text-main'
                  )}
                >
                  {priceLabel}
                </span>
              </button>
            );
          }

          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(option.id)}
              className={cn(
                'flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition-colors',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60',
                selected
                  ? 'border-primary/60 bg-primary/[0.12] text-primary'
                  : 'border-border-subtle bg-surface-light text-text-muted hover:border-primary/35 hover:text-text-main'
              )}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{t(option.label)}</span>
              <span
                className={cn(
                  'shrink-0 text-[11px] font-medium',
                  selected ? 'text-primary/80' : 'text-text-muted'
                )}
              >
                {priceLabel}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
