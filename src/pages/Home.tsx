import { Hero } from '../components/home/Hero';
import { Stats } from '../components/home/Stats';
import { FeaturedCars } from '../components/home/FeaturedCars';
import { Services } from '../components/home/Services';
import { Destinations } from '../components/home/Destinations';
import { HowItWorks } from '../components/home/HowItWorks';
import { useLanguage } from '../i18n';
import { CTA_IMAGE } from '../data/mockData';
import { MediaImage } from '../components/ui/MediaImage';
import { CtaLink } from '../components/ui/Button';
import { Reveal } from '../components/ui/Reveal';

export function Home() {
  const { t } = useLanguage();
  return (
    <div className="flex flex-col">
      <Hero />
      {/* Each block lifts gently into view as it is scrolled to, so the page
          unfolds instead of dumping every section at once. */}
      <Reveal>
        <Stats />
      </Reveal>
      <Reveal>
        <FeaturedCars />
      </Reveal>
      <Reveal>
        <Services />
      </Reveal>
      <Reveal>
        <Destinations />
      </Reveal>
      <Reveal>
        <HowItWorks />
      </Reveal>

      <Reveal>
        <section className="relative py-16 overflow-hidden bg-background md:py-20">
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
              {t('Bu həftə üçün avtomobil lazımdır?')}
            </h2>
            <p className="text-text-muted mb-6 max-w-lg">
              {t(
                'Avtomobilinizi seçin, tarixləri qeyd edin və rezervasiyanı bir neçə dəqiqə ərzində onlayn tamamlayın. Komandamız qısa müddətdə sizinlə əlaqə saxlayacaq.'
              )}
            </p>
            <CtaLink to="/cars">{t('Avtomobilinizi tapın')}</CtaLink>
          </div>
        </section>
      </Reveal>
    </div>
  );
}
