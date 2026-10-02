import { useLanguage } from '../i18n';
import { business } from '../config/business';

export function Terms() {
  const { t } = useLanguage();
  const sections = [
    {
      title: '1. Ümumi şərtlər',
      body: 'İcarə müqaviləsi rezervasiya təsdiqi və avtomobilin təhvili ilə qüvvəyə minir. Sürücü etibarlı vəsiqəyə malik olmalı və minimum yaş tələbinə cavab verməlidir.',
    },
    {
      title: '2. Depozit və ödəniş',
      body: 'Depozit götürmə zamanı ödənilir və avtomobil zədəsiz, yanacaq səviyyəsi ilə qaytarıldıqda geri verilir. Yekun icarə haqqına depozit daxil deyil.',
    },
    {
      title: '3. Kilometraj və yanacaq',
      body: 'Hər avtomobil üçün günlük kilometr limiti elanda göstərilir. Limitdən artıq km üçün əlavə ödəniş tətbiq olunur. Yanacaq səviyyəsi götürülən kimi qaytarılmalıdır.',
    },
    {
      title: '4. Məsuliyyət',
      body: 'Sürücü yol hərəkəti qaydalarına riayət etməyə borcludur. Qəza və ya zədə halında dərhal şirkətə məlumat verilməlidir. Tam sığorta paketi seçildikdə şərtlər əlavə razılaşmada göstərilir.',
    },
    {
      title: '5. Ləğvetmə',
      body: 'Rezervasiyanın ləğvi üçün mümkün qədər tez WhatsApp və ya telefonla məlumat verin. Son dəqiqə ləğvlərdə şərtlər fərqli ola bilər.',
    },
  ];

  return (
    <div className="pt-24 pb-12 bg-background min-h-screen md:pb-16">
      <div className="container mx-auto px-4 md:px-6 max-w-3xl">
        <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">{t('İcarə Şərtləri')}</h1>
        <p className="text-sm text-text-muted mb-10">
          {business.name} · {t('Son yenilənmə')}: 2026
        </p>
        <div className="flex flex-col gap-8">
          {sections.map((s) => (
            <section key={s.title}>
              <h2 className="text-xl font-bold mb-2">{t(s.title)}</h2>
              <p className="text-text-muted leading-relaxed text-sm">{t(s.body)}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
