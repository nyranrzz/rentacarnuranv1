import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useLanguage } from '../i18n';
import { business } from '../config/business';
import { cn } from '../lib/utils';

const faqs = [
  {
    q: 'Minimum icarə müddəti nə qədərdir?',
    a: 'Avtomobildən asılı olaraq 1–3 gündür. Hər elanda minimum müddət göstərilir.',
  },
  {
    q: 'Depozit necə ödənilir?',
    a: 'Depozit avtomobili götürərkən nağd və ya kartla ödənilir və qaytarılarkən vəziyyətə görə geri verilir.',
  },
  {
    q: 'Sürücü üçün yaş həddi varmı?',
    a: `Minimum yaş ${business.minDriverAge}-dir. Etibarlı sürücülük vəsiqəsi tələb olunur.`,
  },
  {
    q: 'Aeroportdan götürmək mümkündürmü?',
    a: 'Bəli. Heydər Əliyev Beynəlxalq Aeroportunda təhvil mümkündür. Rezervasiyada uçuş nömrənizi qeyd edin.',
  },
  {
    q: 'Çoxgünlük endirim varmı?',
    a: 'Bəli: 3+ gün 5%, 7+ gün 10%, 30+ gün 20% endirim avtomatik tətbiq olunur.',
  },
  {
    q: 'Rezervasiyanı necə təsdiqləyirəm?',
    a: 'Saytda formu doldurun — rezervasiya yadda saxlanır və WhatsApp vasitəsilə komandamıza göndərilir.',
  },
];

export function FAQ() {
  const { t } = useLanguage();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="pt-24 pb-12 bg-background min-h-screen md:pb-16">
      <div className="container mx-auto px-4 md:px-6 max-w-3xl">
        <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">{t('FAQ')}</h1>
        <p className="text-text-muted mb-10">
          {t('Ən çox verilən suallar. Başqa sualınız varsa bizimlə əlaqə saxlayın.')}
        </p>
        <div className="flex flex-col gap-3">
          {faqs.map((item, index) => {
            const isOpen = open === index;
            return (
              <div key={item.q} className="rounded-2xl border border-border-subtle bg-surface overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 p-5 text-left"
                >
                  <span className="font-semibold text-text-main">{t(item.q)}</span>
                  <ChevronDown className={cn('w-5 h-5 text-primary shrink-0 transition-transform duration-300', isOpen && 'rotate-180')} />
                </button>
                {/* grid-rows 0fr → 1fr animates to the answer's natural height,
                    so it slides open and closed instead of popping in. */}
                <div
                  className={cn(
                    'grid transition-[grid-template-rows,opacity] duration-300 ease-out',
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  )}
                >
                  <div className="overflow-hidden">
                    <div className="px-5 pb-5 text-sm text-text-muted leading-relaxed">{t(item.a)}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
