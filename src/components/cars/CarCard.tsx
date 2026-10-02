import { memo } from 'react';
import { MediaImage } from '../../components/ui/MediaImage';
import { useLocation } from 'react-router-dom';
import { Car } from '../../types';
import { Settings, Users, Fuel, ArrowRight } from 'lucide-react';
import { useLanguage } from '../../i18n';
import { PrefetchLink } from '../ui/PrefetchLink';

interface CarCardProps {
  car: Car;
}

// memo: re-rendering N cards when a filter chip changes is wasteful when only
// the filtered list order changed — props rarely do.
export const CarCard = memo(function CarCard({ car }: CarCardProps) {
  const { t } = useLanguage();
  const location = useLocation();
  const search = location.search;
  return (
    <div className="group bg-surface rounded-2xl border border-border-subtle overflow-hidden hover:border-primary/40 transition-colors flex flex-col h-full">
      <div className="relative aspect-[4/3] overflow-hidden bg-surface-light">
        <MediaImage
          src={car.images[0]}
          alt={`${car.brand} ${car.model}`}
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
        />
        <div className="absolute top-4 left-4">
          <span className="bg-background/90 text-text-main text-xs font-semibold px-3 py-1.5 rounded-full border border-border-subtle">
            {t(car.category)}
          </span>
        </div>
      </div>

      <div className="p-6 flex flex-col flex-1">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-xl font-bold text-text-main group-hover:text-primary transition-colors">
              {car.brand} {car.model}
            </h3>
            <p className="text-sm text-text-muted">{car.year}</p>
          </div>
          <div className="text-right">
            <div className="text-xl font-bold text-text-main">{car.pricePerDay} AZN</div>
            <div className="text-xs text-text-muted">/ {t('gün')}</div>
          </div>
        </div>

        <div className="flex items-center gap-4 py-4 border-y border-border-subtle mb-6">
          <div className="flex items-center gap-1.5 text-sm text-text-muted">
            <Settings className="w-4 h-4 text-primary" />
            <span>{t(car.transmission === 'Automatic' ? 'Auto' : 'Man')}</span>
          </div>
          <div className="flex items-center gap-1.5 text-sm text-text-muted">
            <Fuel className="w-4 h-4 text-primary" />
            <span>{t(car.fuel)}</span>
          </div>
          <div className="flex items-center gap-1.5 text-sm text-text-muted">
            <Users className="w-4 h-4 text-primary" />
            <span>{car.seats} {t('st')}</span>
          </div>
        </div>

        <div className="mt-auto flex gap-3">
          <PrefetchLink
            to={`/cars/${car.id}${search}`}
            className="flex-1 border border-border-subtle hover:border-text-main text-text-main text-center py-3 rounded-xl text-sm font-medium transition-colors"
          >
            {t('Ətraflı')}
          </PrefetchLink>
          <PrefetchLink
            to={`/reservation/${car.id}${search}`}
            className="flex-[2] bg-primary text-background hover:bg-primary-hover flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-colors"
          >
            <span>{t('Rezervasiya')}</span>
            <ArrowRight className="w-4 h-4" />
          </PrefetchLink>
        </div>
      </div>
    </div>
  );
});
