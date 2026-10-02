import { useState } from 'react';
import { CarCard } from '../cars/CarCard';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../../i18n';
import { useCars } from '../../hooks/useCars';
import { PrefetchLink } from '../ui/PrefetchLink';

const categories = ['Hamısı', 'Economy', 'Sedan', 'SUV', 'Luxury', 'Sport', 'Electric'];

export function FeaturedCars() {
  const [activeCategory, setActiveCategory] = useState('Hamısı');
  const { t } = useLanguage();
  const cars = useCars().filter((c) => c.available);
  const filteredCars =
    activeCategory === 'Hamısı'
      ? cars.slice(0, 6)
      : cars.filter((car) => car.category === activeCategory).slice(0, 6);

  return (
    <section className="py-14 bg-background md:py-16">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col md:flex-row justify-between items-end mb-6 gap-4">
          <div>
            <h2 className="text-3xl md:text-4xl font-semibold text-text-main mb-2 tracking-tight">
              {t('Seçilmiş avtomobillər')}
            </h2>
            <p className="text-text-muted max-w-xl">
              {t('Qiymətlər günlükdür. 3 gündən çox icarələrdə endirim avtomatik tətbiq olunur.')}
            </p>
          </div>
          <PrefetchLink
            to="/cars"
            className="flex items-center gap-2 text-primary font-medium hover:text-primary-hover"
          >
            <span>{t('Bütün avtomobillər')}</span>
            <ArrowRight className="w-4 h-4" />
          </PrefetchLink>
        </div>

        <div className="flex overflow-x-auto pb-3 mb-6 -mx-4 px-4 md:mx-0 md:px-0 gap-2 no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`whitespace-nowrap px-5 py-2 rounded-full text-sm font-medium ${
                activeCategory === cat
                  ? 'bg-primary text-background'
                  : 'bg-surface border border-border-subtle text-text-muted hover:text-text-main'
              }`}
            >
              {t(cat)}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCars.map((car) => (
            <CarCard key={car.id} car={car} />
          ))}
        </div>
      </div>
    </section>
  );
}
