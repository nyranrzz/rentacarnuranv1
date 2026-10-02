import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n';
import { business } from '../config/business';
import { Shield, Award, Users, MapPin } from 'lucide-react';

export function About() {
  const { t } = useLanguage();
  const points = [
    { icon: Shield, title: t('Etibarlı park'), text: t('Mütəmadi servis edilən, sığortalı avtomobillər.') },
    { icon: Award, title: t('Premium xidmət'), text: t('Havaalanı təhvili, 24/7 dəstək və şəffaf qiymətlər.') },
    { icon: Users, title: t('Müştəri yönümlü'), text: t('Turistlər və yerli müştərilər üçün rahat rezervasiya.') },
    { icon: MapPin, title: t('Bakı və regionlar'), text: t('Bakı, aeroport, Gəncə və Qəbələ təhvil nöqtələri.') },
  ];

  return (
    <div className="pt-24 pb-12 bg-background min-h-screen md:pb-16">
      <div className="container mx-auto px-4 md:px-6 max-w-5xl">
        <p className="text-primary text-sm font-semibold uppercase tracking-widest mb-3">{business.name}</p>
        <h1 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">{t('Haqqımızda')}</h1>
        <p className="text-lg text-text-muted leading-relaxed mb-6 max-w-3xl">
          {t('Nuran Rent a Car Bakıda və Azərbaycanda premium, təhlükəsiz və rahat avtomobil kirayəsi təklif edir. Məqsədimiz səyahətinizi sadə, şəffaf və rahat etməkdir.')}
        </p>
        <p className="text-text-muted leading-relaxed mb-12 max-w-3xl">
          {t('Geniş avtomobil seçimi, çevik icarə şərtləri və peşəkar komandamızla həm qısa, həm də uzunmüddətli ehtiyaclarınızı qarşılayırıq.')}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {points.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-3xl border border-border-subtle bg-surface p-6">
              <Icon className="w-8 h-8 text-primary mb-4" />
              <h2 className="text-xl font-bold mb-2">{title}</h2>
              <p className="text-text-muted text-sm leading-relaxed">{text}</p>
            </div>
          ))}
        </div>

        <Link to="/cars" className="inline-flex rounded-full bg-primary text-background px-7 py-3 font-bold hover:bg-primary-hover">
          {t('Avtomobillərə bax')}
        </Link>
      </div>
    </div>
  );
}
