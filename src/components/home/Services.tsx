import { Car, Clock, Map, Plane, Shield, UserCheck } from 'lucide-react';
import { useLanguage } from '../../i18n';

export function Services() {
  const { t } = useLanguage();
  const services = [
    { icon: Car, title: 'Car Rental', desc: 'Geniş və müasir avtomobil seçimi.' },
    { icon: Plane, title: 'Airport Delivery', desc: 'Heydər Əliyev Aeroportunda 7/24 avtomobil təhvili.' },
    { icon: Clock, title: '24/7 Support', desc: 'Günün istənilən saatında kəsintisiz müştəri dəstəyi.' },
    { icon: Shield, title: 'Insurance', desc: 'Səyahətinizin təhlükəsizliyi üçün tam sığorta paketləri.' },
    { icon: UserCheck, title: 'Chauffeur Service', desc: 'Təcrübəli və professional sürücü xidməti.' },
    { icon: Map, title: 'Long-Term Rental', desc: 'Uzunmüddətli kirayə üçün xüsusi və sərfəli qiymətlər.' },
  ];

  return (
    <section className="py-20 bg-surface border-y border-border-subtle">
      <div className="container mx-auto px-4 md:px-6">
        <div className="mb-10 max-w-2xl">
          <h2 className="text-3xl md:text-4xl font-semibold text-text-main mb-3 tracking-tight">
            {t('Xidmətlərimiz')}
          </h2>
          <p className="text-text-muted">
            {t('Əsas icarəyə əlavə: aeroport, sığorta, uşaq oturacağı, GPS.')}
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {services.map((service) => (
            <div key={service.title} className="bg-background p-6 rounded-2xl border border-border-subtle">
              <service.icon className="w-6 h-6 text-primary mb-4" />
              <h3 className="text-lg font-semibold text-text-main mb-2">{t(service.title)}</h3>
              <p className="text-text-muted text-sm leading-relaxed">{t(service.desc)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
