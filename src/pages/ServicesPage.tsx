import { Link } from 'react-router-dom';
import { Car, Plane, Clock, Shield, UserCheck, Map, Navigation } from 'lucide-react';
import { useLanguage } from '../i18n';
import { business } from '../config/business';

export function ServicesPage() {
  const { t } = useLanguage();
  const items = [
    { icon: Car, title: 'Car Rental', desc: 'Geniş və müasir avtomobil seçimi.' },
    { icon: Plane, title: 'Airport Delivery', desc: 'Heydər Əliyev Aeroportunda 7/24 avtomobil təhvili.' },
    { icon: Clock, title: '24/7 Support', desc: 'Günün istənilən saatında kəsintisiz müştəri dəstəyi.' },
    { icon: Shield, title: 'Insurance', desc: 'Səyahətinizin təhlükəsizliyi üçün tam sığorta paketləri.' },
    { icon: UserCheck, title: 'Chauffeur Service', desc: 'Təcrübəli və professional sürücü xidməti.' },
    { icon: Map, title: 'Long-Term Rental', desc: 'Uzunmüddətli kirayə üçün xüsusi və sərfəli qiymətlər.' },
    { icon: Navigation, title: 'GPS naviqasiya', desc: 'Portativ GPS cihazı — gündəlik əlavə xidmət.' },
  ];

  return (
    <div className="pt-24 pb-12 bg-background min-h-screen md:pb-16">
      <div className="container mx-auto px-4 md:px-6 max-w-5xl">
        <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">{t('Xidmətlər')}</h1>
        <p className="text-lg text-text-muted mb-10 max-w-2xl">
          {t('Müştərilərimizin rahatlığı üçün ən yüksək keyfiyyətli xidmətləri təqdim edirik.')}
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          {items.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-3xl border border-border-subtle bg-surface p-6">
              <Icon className="w-7 h-7 text-primary mb-4" />
              <h2 className="text-xl font-bold mb-2">{t(title)}</h2>
              <p className="text-text-muted text-sm leading-relaxed">{t(desc)}</p>
            </div>
          ))}
        </div>
        <p className="text-sm text-text-muted mb-6">
          {t('Çoxgünlük endirim')}: 3+ → 5%, 7+ → 10%, 30+ → 20%. {t('Aeroport çatdırılma')}:{' '}
          {business.servicePrices.airportDelivery} AZN.
        </p>
        <Link to="/cars" className="inline-flex rounded-full bg-primary text-background px-7 py-3 font-bold hover:bg-primary-hover">
          {t('Rezervasiya et')}
        </Link>
      </div>
    </div>
  );
}
