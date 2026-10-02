import { CalendarDays, CarFront, ClipboardCheck, KeyRound } from 'lucide-react';
import { useLanguage } from '../../i18n';

export function HowItWorks() {
  const { t } = useLanguage();
  const steps = [
    {
      icon: CarFront,
      num: '01',
      title: 'Avtomobilinizi seçin',
      desc: 'Parkdan sizə uyğun avtomobili seçin.',
    },
    {
      icon: CalendarDays,
      num: '02',
      title: 'Tarix və məkanı qeyd edin',
      desc: 'Götürmə və qaytarma tarixini və yerini təyin edin.',
    },
    {
      icon: ClipboardCheck,
      num: '03',
      title: 'Rezervasiyanı təsdiqləyin',
      desc: 'Məlumatlarınızı doldurun və rezervasiyanı tamamlayın.',
    },
    {
      icon: KeyRound,
      num: '04',
      title: 'Yola düşün',
      desc: 'Avtomobili razılaşdırılan yerdə təhvil alın və səyahətə başlayın.',
    },
  ];

  return (
    <section className="py-14 bg-surface border-y border-border-subtle md:py-16">
      <div className="container mx-auto px-4 md:px-6">
        <div className="mb-9 max-w-xl md:mb-10">
          <h2 className="text-3xl md:text-4xl font-semibold text-text-main mb-3 tracking-tight">
            {t('Necə işləyir?')}
          </h2>
          <p className="text-text-muted">
            {t('Dörd sadə addım, heç bir bürokratiya. Ödəniş və depozit — avtomobili götürəndə.')}
          </p>
        </div>

        {/* A hairline ties the steps together on desktop; on mobile the same
            line runs vertically down the icon column. */}
        <ol className="relative grid gap-8 md:grid-cols-4 md:gap-8">
          <span
            aria-hidden="true"
            className="absolute left-6 right-6 top-[22px] hidden h-px bg-gradient-to-r from-primary/35 via-border-subtle to-transparent md:block"
          />
          {steps.map((step, index) => (
            <li key={step.num} className="relative flex gap-5 md:block">
              <div className="flex flex-col items-center md:block">
                <span className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-background text-primary">
                  <step.icon className="h-5 w-5" />
                </span>
                {index < steps.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="mt-2 w-px flex-1 bg-border-subtle md:hidden"
                  />
                )}
              </div>
              <div className="md:mt-6">
                <span className="text-[11px] font-semibold tracking-[0.3em] text-primary/70">
                  {step.num}
                </span>
                <h3 className="mt-2 text-base font-semibold text-text-main">{t(step.title)}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-text-muted">{t(step.desc)}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
