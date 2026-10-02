import { useLanguage } from '../../i18n';
import { AzerbaijanMap } from './AzerbaijanMap';
import { CtaLink } from '../ui/Button';

export function Destinations() {
  const { t } = useLanguage();

  return (
    <section className="py-14 bg-background md:py-16">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
          <div>
            <h2 className="text-3xl md:text-4xl font-semibold text-text-main mb-4 tracking-tight">
              {t('Bakıdan bütün Azərbaycana')}
            </h2>
            <p className="text-text-muted max-w-lg mb-6">
              {t(
                'Bir avtomobil, saysız istiqamət. Bölgəni seçin — yola çıxmağınız üçün qalanını biz hazırlayırıq.'
              )}
            </p>

            <div className="mb-8 flex flex-wrap gap-x-6 gap-y-3 text-xs text-text-muted">
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-primary" aria-hidden="true" />
                {t('Bakı — təhvil mərkəzi')}
              </span>
              <span className="inline-flex items-center gap-2">
                <span
                  className="w-7 border-t border-dashed border-primary/70"
                  aria-hidden="true"
                />
                {t('Bölgələrə marşrutlar')}
              </span>
            </div>

            <CtaLink to="/cars">{t('Avtomobilinizi tapın')}</CtaLink>
          </div>

          <AzerbaijanMap />
        </div>
      </div>
    </section>
  );
}
