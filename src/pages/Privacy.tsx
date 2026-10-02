import { useLanguage } from '../i18n';
import { business } from '../config/business';

export function Privacy() {
  const { t } = useLanguage();
  const sections = [
    {
      title: 'Hansı məlumatları toplayırıq?',
      body: 'Rezervasiya üçün ad, soyad, telefon, email, sürücülük vəsiqəsi / FİN, yaş və icarə tarixləri toplanır.',
    },
    {
      title: 'Məlumatlar nə üçün istifadə olunur?',
      body: 'Yalnız rezervasiyanın təsdiqi, əlaqə və xidmətin göstərilməsi üçün. Marketinq məqsədilə razılıqsız paylaşılmır.',
    },
    {
      title: 'Saxlanma',
      body: 'Brauzerinizdə yerli yaddaş (localStorage) rezervasiya qeydləri üçün istifadə oluna bilər. WhatsApp / email vasitəsilə göndərilən məlumatlar əlaqə məqsədlidir.',
    },
    {
      title: 'Hüquqlarınız',
      body: `Məlumatlarınızın silinməsini və ya düzəlişini istəyirsinizsə ${business.email} və ya WhatsApp ilə yazın.`,
    },
  ];

  return (
    <div className="pt-24 pb-12 bg-background min-h-screen md:pb-16">
      <div className="container mx-auto px-4 md:px-6 max-w-3xl">
        <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">{t('Məxfilik Siyasəti')}</h1>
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
