import { useLanguage } from '../../i18n';

export function HowItWorks() {
  const { t } = useLanguage();
  const steps = [
    { num: '1', title: 'Avtomobilinizi seçin', desc: 'Siyahıdan maşını açın, şərtlərə baxın.' },
    { num: '2', title: 'Tarix və məkanı seçin', desc: 'Götürmə və qaytarma gününü qeyd edin.' },
    { num: '3', title: 'Rezervasiyanı tamamlayın', desc: 'Formu doldurun — bizə WhatsApp düşür.' },
    { num: '4', title: 'Yola çıxın', desc: 'Razılaşdırılan yerdə avtomobili götürün.' },
  ];

  return (
    <section className="py-20 bg-surface border-y border-border-subtle">
      <div className="container mx-auto px-4 md:px-6">
        <h2 className="text-3xl md:text-4xl font-semibold text-text-main mb-3 tracking-tight">
          {t('Necə işləyir?')}
        </h2>
        <p className="text-text-muted mb-10 max-w-xl">
          {t('Dörd addım. Ödəniş və depozit — avtomobili götürəndə.')}
        </p>
        <ol className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {steps.map((step) => (
            <li key={step.num}>
              <div className="text-primary font-semibold mb-3">{step.num}</div>
              <h3 className="text-lg font-semibold text-text-main mb-2">{t(step.title)}</h3>
              <p className="text-text-muted text-sm leading-relaxed">{t(step.desc)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
