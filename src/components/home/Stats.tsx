import { useLanguage } from '../../i18n';
import { business } from '../../config/business';
import { useCountUp } from '../../hooks/useCountUp';

/** Thousands separated by a thin space — reads the same in az, en and ru. */
function groupDigits(value: number) {
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009');
}

interface StatProps {
  value: number | null;
  display?: string;
  suffix?: string;
  label: string;
}

function Stat({ value, display, suffix, label }: StatProps) {
  const { t } = useLanguage();
  const { ref, value: current } = useCountUp(value ?? 0);

  return (
    <div className="flex flex-col gap-1.5">
      <span
        ref={ref}
        className="text-3xl font-semibold tracking-tight text-primary tabular-nums md:text-4xl"
      >
        {display ?? `${groupDigits(current)}${suffix ?? ''}`}
      </span>
      <span className="text-sm text-text-muted">{t(label)}</span>
    </div>
  );
}

export function Stats() {
  return (
    <section className="py-14 border-y border-border-subtle bg-surface">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
          {business.stats.map((stat) => (
            <Stat
              key={stat.label}
              value={stat.value}
              display={'display' in stat ? stat.display : undefined}
              suffix={'suffix' in stat ? stat.suffix : undefined}
              label={stat.label}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
