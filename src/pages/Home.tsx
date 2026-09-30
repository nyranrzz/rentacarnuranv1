import { Hero } from '../components/home/Hero';
import { Stats } from '../components/home/Stats';
import { FeaturedCars } from '../components/home/FeaturedCars';
import { Services } from '../components/home/Services';
import { Destinations } from '../components/home/Destinations';
import { HowItWorks } from '../components/home/HowItWorks';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n';
import { CTA_IMAGE } from '../data/mockData';
import { MediaImage } from '../components/ui/MediaImage';

export function Home() {
  const { t } = useLanguage();
  return (
    <div className="flex flex-col">
      <Hero />
      <Stats />
      <FeaturedCars />
      <Services />
      <Destinations />
      <HowItWorks />

      <section className="relative py-24 overflow-hidden bg-background">
        <div className="absolute inset-0 z-0">
          <MediaImage
            src={CTA_IMAGE}
            alt=""
            className="w-full h-full object-cover opacity-25"
          />
          <div className="absolute inset-0 bg-background/70" />
        </div>
        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <h2 className="text-3xl md:text-4xl font-semibold text-white mb-4 tracking-tight max-w-xl">
            {t('Bu həftə üçün maşın lazımdır?')}
          </h2>
          <p className="text-text-muted mb-8 max-w-lg">
            {t('Siyahıdan seçin və rezervasiyanı WhatsApp-a göndərin. Komanda tez cavab verir.')}
          </p>
          <Link
            to="/cars"
            className="inline-flex bg-primary text-background px-7 py-3.5 rounded-full font-semibold hover:bg-primary-hover transition-colors"
          >
            {t('Avtomobillərə bax')}
          </Link>
        </div>
      </section>
    </div>
  );
}
