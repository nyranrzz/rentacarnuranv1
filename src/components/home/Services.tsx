import { CalendarRange, CarFront, Headphones, Plane, ShieldCheck, UserCheck } from 'lucide-react';
import { useLanguage } from '../../i18n';

export function Services() {
  const { t } = useLanguage();
  const services = [
    {
      icon: CarFront,
      title: 'Avtomobil icarəsi',
      desc: 'Hər səyahətə uyğun, mütəmadi servisdən keçən müasir avtomobil parkı.',
    },
    {
      icon: Plane,
      title: 'Aeroporta çatdırılma',
      desc: 'Heydər Əliyev Beynəlxalq Aeroportunda 7/24 qarşılama və təhvil.',
    },
    {
      icon: Headphones,
      title: '24/7 canlı dəstək',
      desc: 'Səyahətinizin hər anında bir zəng uzaqlıqda olan komanda.',
    },
    {
      icon: ShieldCheck,
      title: 'Tam sığorta',
      desc: 'Sıfır məsuliyyətli paketlərlə tam arxayınlıq.',
    },
    {
      icon: UserCheck,
      title: 'Şəxsi sürücü xidməti',
      desc: 'Təcrübəli, nəzakətli sürücülərlə rahat və prestijli səyahət.',
    },
    {
      icon: CalendarRange,
      title: 'Uzunmüddətli icarə',
      desc: '30 gündən çox icarələrdə xüsusi qiymətlər və çevik şərtlər.',
    },
  ];

  return (
    <section className="py-14 bg-surface border-y border-border-subtle md:py-16">
      <div className="container mx-auto px-4 md:px-6">
        <div className="mb-8 max-w-2xl">
          <h2 className="text-3xl md:text-4xl font-semibold text-text-main mb-3 tracking-tight">
            {t('Xidmətlərimiz')}
          </h2>
          <p className="text-text-muted">
            {t(
              'Sadəcə avtomobil deyil — səyahətinizi rahat, təhlükəsiz və stressiz edən tam xidmət.'
            )}
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {services.map((service) => (
            <div
              key={service.title}
              className="group bg-background p-6 rounded-2xl border border-border-subtle transition-colors duration-300 hover:border-primary/40"
            >
              <service.icon className="w-6 h-6 text-primary mb-4 transition-transform duration-300 group-hover:-translate-y-0.5" />
              <h3 className="text-lg font-semibold text-text-main mb-2">{t(service.title)}</h3>
              <p className="text-text-muted text-sm leading-relaxed">{t(service.desc)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
