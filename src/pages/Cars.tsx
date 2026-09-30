import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { CarCard } from '../components/cars/CarCard';
import { Filter, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { useLanguage } from '../i18n';
import { useSearchParams } from 'react-router-dom';
import { useCars } from '../hooks/useCars';
import { isCarAvailableForDates } from '../lib/bookings';
import { calculateRentalDays, getDiscountPercent } from '../lib/pricing';

export function Cars() {
  const { t, translate } = useLanguage();
  const cars = useCars();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchLocation = searchParams.get('location');
  const searchPickup = searchParams.get('pickup');
  const searchReturn = searchParams.get('return');
  const [activeCategory, setActiveCategory] = useState('Hamısı');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const categories = ['Hamısı', 'Economy', 'Sedan', 'SUV', 'Luxury', 'Sport', 'Electric'];
  const brands = useMemo(
    () => ['Hamısı', ...Array.from(new Set(cars.map((c) => c.brand))).sort()],
    [cars]
  );
  const [activeBrand, setActiveBrand] = useState('Hamısı');
  const [hideUnavailable, setHideUnavailable] = useState(true);

  const hasDateSearch = Boolean(searchPickup && searchReturn);
  const searchDays = hasDateSearch ? calculateRentalDays(searchPickup!, searchReturn!) : 0;
  const searchDiscount = getDiscountPercent(searchDays);

  const filteredCars = useMemo(() => {
    let list = cars.filter((c) => c.available || !hideUnavailable);

    if (activeCategory !== 'Hamısı') {
      list = list.filter((c) => c.category === activeCategory);
    }
    if (activeBrand !== 'Hamısı') {
      list = list.filter((c) => c.brand === activeBrand);
    }

    if (hasDateSearch) {
      list = list.filter((c) => {
        if (searchDays < c.minimumRentalDays) return false;
        return isCarAvailableForDates(c.id, searchPickup!, searchReturn!);
      });
    }

    return list;
  }, [
    cars,
    activeCategory,
    activeBrand,
    hideUnavailable,
    hasDateSearch,
    searchPickup,
    searchReturn,
    searchDays,
  ]);

  return (
    <div className="pt-24 pb-20 bg-background min-h-screen">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex justify-between items-end mb-10 border-b border-border-subtle pb-6">
          <div>
            <h1 className="text-3xl md:text-5xl font-bold text-text-main mb-4 tracking-tight">
              {t('Avtomobillər')}
            </h1>
            <p className="text-text-muted text-lg max-w-xl">
              {t('Sizə ən uyğun avtomobili tapmaq üçün filterlərdən istifadə edin.')}
            </p>
          </div>
          <button
            onClick={() => setIsFilterOpen(true)}
            className="md:hidden flex items-center gap-2 bg-surface border border-border-subtle px-4 py-2 rounded-xl text-text-main"
          >
            <Filter className="w-4 h-4" />
            <span>{t('Filter')}</span>
          </button>
        </div>

        <div className="flex flex-col md:flex-row gap-8">
          <div
            className={cn(
              'fixed inset-0 z-50 bg-background/95 backdrop-blur flex flex-col md:static md:bg-transparent md:w-64 shrink-0 transition-transform duration-300 md:translate-x-0 overflow-y-auto',
              isFilterOpen ? 'translate-x-0' : '-translate-x-full'
            )}
          >
            <div className="p-6 md:p-0">
              <div className="flex justify-between items-center mb-8 md:hidden">
                <h2 className="text-xl font-bold">{t('Filterlər')}</h2>
                <button onClick={() => setIsFilterOpen(false)} className="p-2">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="mb-8">
                <h3 className="text-sm font-bold text-text-main uppercase tracking-wider mb-4">
                  {t('Kateqoriya')}
                </h3>
                <div className="flex flex-col gap-2">
                  {categories.map((cat) => (
                    <label key={cat} className="flex items-center gap-3 cursor-pointer group">
                      <input
                        type="radio"
                        name="category"
                        checked={activeCategory === cat}
                        onChange={() => setActiveCategory(cat)}
                        className="w-4 h-4 accent-primary"
                      />
                      <span className="text-text-muted group-hover:text-text-main transition-colors">
                        {t(cat)}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="mb-8">
                <h3 className="text-sm font-bold text-text-main uppercase tracking-wider mb-4">
                  {t('Brend')}
                </h3>
                <div className="flex flex-col gap-2">
                  {brands.map((brand) => (
                    <label key={brand} className="flex items-center gap-3 cursor-pointer group">
                      <input
                        type="radio"
                        name="brand"
                        checked={activeBrand === brand}
                        onChange={() => setActiveBrand(brand)}
                        className="w-4 h-4 accent-primary"
                      />
                      <span className="text-text-muted group-hover:text-text-main transition-colors">
                        {brand === 'Hamısı' ? t(brand) : brand}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-3 cursor-pointer mb-4">
                <input
                  type="checkbox"
                  checked={hideUnavailable}
                  onChange={(e) => setHideUnavailable(e.target.checked)}
                  className="w-4 h-4 accent-primary"
                />
                <span className="text-sm text-text-muted">{t('Yalnız mövcud olanlar')}</span>
              </label>
            </div>
          </div>

          <div className="flex-1">
            {searchLocation && searchPickup && searchReturn && (
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/25 bg-primary/5 px-5 py-4">
                <div>
                  <p className="text-sm font-semibold text-primary">{t('Axtarış detalları')}</p>
                  <p className="mt-1 text-sm text-text-muted">
                    {translate(searchLocation)} · {searchPickup} — {searchReturn}
                    {searchDays > 0 ? ` · ${searchDays} ${t('gün')}` : ''}
                    {searchDiscount > 0 ? ` · ${searchDiscount}% ${t('Endirim')}` : ''}
                  </p>
                  <p className="mt-1 text-xs text-text-muted">
                    {t('Yalnız seçilmiş tarixlərdə boş olan avtomobillər göstərilir.')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSearchParams({})}
                  className="text-sm font-medium text-text-main underline-offset-4 hover:underline"
                >
                  {t('Təmizlə')}
                </button>
              </div>
            )}

            <p className="text-sm text-text-muted mb-4">
              {filteredCars.length} {t('nəticə')}
            </p>

            {filteredCars.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredCars.map((car) => (
                  <motion.div
                    key={car.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    // One-shot fade: no per-item stagger or y-transform, which
                    // forced layout on the whole grid during scroll.
                    transition={{ duration: 0.3 }}
                  >
                    <CarCard car={car} />
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-surface rounded-3xl border border-border-subtle">
                <h3 className="text-2xl font-bold text-text-main mb-2">{t('Avtomobil tapılmadı')}</h3>
                <p className="text-text-muted">
                  {t(
                    'Seçdiyiniz meyarlara uyğun avtomobil yoxdur. Zəhmət olmasa filterləri dəyişdirin.'
                  )}
                </p>
                <button
                  onClick={() => {
                    setActiveCategory('Hamısı');
                    setActiveBrand('Hamısı');
                    setSearchParams({});
                  }}
                  className="mt-6 text-primary hover:underline"
                >
                  {t('Filterləri sıfırla')}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
