import { destinations } from '../../data/mockData';
import { useLanguage } from '../../i18n';
import { MediaImage } from '../ui/MediaImage';

export function Destinations() {
  const { t } = useLanguage();

  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4 md:px-6">
        <div className="mb-10">
          <h2 className="text-3xl md:text-4xl font-semibold text-text-main mb-3 tracking-tight">
            {t('Haraya gedirsiniz?')}
          </h2>
          <p className="text-text-muted max-w-xl">
            {t('Bakıdan Qəbələyə, Şəkidən Qubaya — eyni şərtlərlə, öz tempinizlə.')}
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-5">
          {destinations.map((dest) => (
            <article key={dest.name} className="relative aspect-[3/4] rounded-2xl overflow-hidden group">
              <MediaImage
                src={dest.image}
                alt={t(dest.name)}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent flex items-end p-5">
                <h3 className="text-lg md:text-xl font-semibold text-white">{t(dest.name)}</h3>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
