import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { CarCard } from '../components/cars/CarCard';
import { Filter, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { useLanguage } from '../i18n';
import { useSearchParams } from 'react-router-dom';
import { useCars } from '../hooks/useCars';
import { isCarAvailableForDates } from '../lib/bookings';
import { calculateRentalDays, getDiscountPercent } from '../lib/pricing';
import { business } from '../config/business';
import type { Car } from '../types';

const ALL = 'Hamısı';

/** Category order is curated, not alphabetical — the rail reads as a story. */
const CATEGORY_ORDER = ['Economy', 'Sedan', 'SUV', 'Luxury', 'Sport', 'Electric'];

type SortKey = 'default' | 'price-asc' | 'price-desc';

const SORTS: Array<{ id: SortKey; label: string }> = [
  { id: 'default', label: 'Tövsiyə olunan' },
  { id: 'price-asc', label: 'Ən ucuz əvvəl' },
  { id: 'price-desc', label: 'Ən bahalı əvvəl' },
];

/** How many cars each facet value would leave, given the other filters. */
function countBy(cars: Car[], key: (car: Car) => string) {
  return cars.reduce<Record<string, number>>((acc, car) => {
    const value = key(car);
    acc[value] = (acc[value] ?? 0) + 1;
    return acc;
  }, {});
}

interface FilterControlsProps {
  categories: string[];
  categoryCounts: Record<string, number>;
  activeCategory: string;
  onCategory: (value: string) => void;
  brands: string[];
  brandCounts: Record<string, number>;
  activeBrand: string;
  onBrand: (value: string) => void;
  hideUnavailable: boolean;
  onHideUnavailable: (value: boolean) => void;
  hasActiveFilters: boolean;
  onReset: () => void;
  /** Wired to the sheet's close button; omitted on the desktop sidebar. */
  onClose?: () => void;
  totalCount: number;
}

/**
 * The filter controls themselves, shared by the desktop sidebar and the mobile
 * bottom sheet so the two can never drift apart. Facet counts sit next to every
 * option, which is what turns a list of radios into a usable filter.
 */
function FilterControls({
  categories,
  categoryCounts,
  activeCategory,
  onCategory,
  brands,
  brandCounts,
  activeBrand,
  onBrand,
  hideUnavailable,
  onHideUnavailable,
  hasActiveFilters,
  onReset,
  onClose,
  totalCount,
}: FilterControlsProps) {
  const { t } = useLanguage();

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="relative flex flex-col items-center gap-3 px-5 pb-4 pt-3 md:hidden">
        <span className="h-1 w-10 rounded-full bg-border-subtle" aria-hidden="true" />
        <h2 className="text-base font-semibold text-text-main">{t('Filterlər')}</h2>
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-2 rounded-full p-2 text-text-muted transition-colors hover:text-text-main"
          aria-label={t('Bağla')}
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-4 md:px-0 md:overflow-visible">
        <div className="mb-6 hidden items-center gap-2 md:flex">
          <SlidersHorizontal className="h-4 w-4 text-primary" aria-hidden="true" />
          <h2 className="text-sm font-semibold tracking-wide text-text-main">
            {t('Filterlər')}
          </h2>
        </div>

        <fieldset className="mb-6">
          <legend className="mb-3 text-xs font-semibold uppercase tracking-wider text-text-muted">
            {t('Kateqoriya')}
          </legend>
          <div className="grid grid-cols-2 gap-2">
            {categories.map((category) => {
              const count = category === ALL ? totalCount : (categoryCounts[category] ?? 0);
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onCategory(category)}
                  className={cn(
                    'flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium transition-colors',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60',
                    active
                      ? 'border-primary/60 bg-primary/[0.12] text-primary'
                      : 'border-border-subtle bg-background text-text-muted hover:border-primary/35 hover:text-text-main',
                    count === 0 && !active && 'opacity-45'
                  )}
                >
                  <span className="truncate">{t(category)}</span>
                  <span className="shrink-0 tabular-nums opacity-70">{count}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="mb-6">
          <legend className="mb-3 text-xs font-semibold uppercase tracking-wider text-text-muted">
            {t('Brend')}
          </legend>
          <div className="flex flex-wrap gap-2">
            {brands.map((brand) => {
              const count = brand === ALL ? totalCount : (brandCounts[brand] ?? 0);
              const active = activeBrand === brand;
              return (
                <button
                  key={brand}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onBrand(brand)}
                  className={cn(
                    'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60',
                    active
                      ? 'border-primary bg-primary text-background'
                      : 'border-border-subtle bg-background text-text-muted hover:border-primary/35 hover:text-text-main',
                    count === 0 && !active && 'opacity-45'
                  )}
                >
                  {brand === ALL ? t(brand) : brand}
                  <span className="ml-1.5 tabular-nums opacity-70">{count}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-border-subtle bg-background px-3 py-3">
          <span className="text-xs font-medium text-text-muted">{t('Yalnız mövcud olanlar')}</span>
          <input
            type="checkbox"
            role="switch"
            checked={hideUnavailable}
            onChange={(event) => onHideUnavailable(event.target.checked)}
            className="peer sr-only"
          />
          <span
            aria-hidden="true"
            className={cn(
              'relative h-5 w-9 shrink-0 rounded-full transition-colors',
              'peer-focus-visible:ring-2 peer-focus-visible:ring-primary/70 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background',
              hideUnavailable ? 'bg-primary' : 'bg-surface-light ring-1 ring-inset ring-border-subtle'
            )}
          >
            <span
              className={cn(
                'absolute top-0.5 h-4 w-4 rounded-full transition-transform',
                hideUnavailable ? 'translate-x-[1.15rem] bg-background' : 'translate-x-0.5 bg-text-muted'
              )}
            />
          </span>
        </label>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="mt-5 flex items-center gap-2 text-xs font-medium text-text-muted transition-colors hover:text-primary"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            {t('Filterləri sıfırla')}
          </button>
        )}
      </div>
    </div>
  );
}

export function Cars() {
  const { t, translate } = useLanguage();
  const cars = useCars();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchLocation = searchParams.get('location');
  const searchPickup = searchParams.get('pickup');
  const searchReturn = searchParams.get('return');
  const searchHandover = searchParams.get('handover');

  const [activeCategory, setActiveCategory] = useState(ALL);
  const [activeBrand, setActiveBrand] = useState(ALL);
  const [hideUnavailable, setHideUnavailable] = useState(true);
  const [sort, setSort] = useState<SortKey>('default');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const categories = useMemo(() => {
    const present = new Set(cars.map((car) => car.category));
    return [ALL, ...CATEGORY_ORDER.filter((category) => present.has(category))];
  }, [cars]);

  const brands = useMemo(
    () => [ALL, ...Array.from(new Set(cars.map((car) => car.brand))).sort()],
    [cars]
  );

  const hasDateSearch = Boolean(searchPickup && searchReturn);
  const searchDays = hasDateSearch ? calculateRentalDays(searchPickup!, searchReturn!) : 0;
  const searchDiscount = getDiscountPercent(searchDays);

  // Availability first: every facet count is measured against the cars that
  // actually survive the "available only" switch.
  const baseList = useMemo(
    () => cars.filter((car) => car.available || !hideUnavailable),
    [cars, hideUnavailable]
  );

  const availabilityFiltered = useMemo(() => {
    if (!hasDateSearch) return baseList;
    return baseList.filter(
      (car) =>
        searchDays >= car.minimumRentalDays &&
        isCarAvailableForDates(car.id, searchPickup!, searchReturn!)
    );
  }, [baseList, hasDateSearch, searchPickup, searchReturn, searchDays]);

  const categoryCounts = useMemo(
    () =>
      countBy(
        activeBrand === ALL
          ? availabilityFiltered
          : availabilityFiltered.filter((car) => car.brand === activeBrand),
        (car) => car.category
      ),
    [availabilityFiltered, activeBrand]
  );

  const brandCounts = useMemo(
    () =>
      countBy(
        activeCategory === ALL
          ? availabilityFiltered
          : availabilityFiltered.filter((car) => car.category === activeCategory),
        (car) => car.brand
      ),
    [availabilityFiltered, activeCategory]
  );

  const filteredCars = useMemo(() => {
    let list = availabilityFiltered;
    if (activeCategory !== ALL) list = list.filter((car) => car.category === activeCategory);
    if (activeBrand !== ALL) list = list.filter((car) => car.brand === activeBrand);
    if (sort === 'price-asc') list = [...list].sort((a, b) => a.pricePerDay - b.pricePerDay);
    if (sort === 'price-desc') list = [...list].sort((a, b) => b.pricePerDay - a.pricePerDay);
    return list;
  }, [availabilityFiltered, activeCategory, activeBrand, sort]);

  const hasActiveFilters =
    activeCategory !== ALL || activeBrand !== ALL || !hideUnavailable || sort !== 'default';

  const resetFilters = () => {
    setActiveCategory(ALL);
    setActiveBrand(ALL);
    setHideUnavailable(true);
    setSort('default');
  };

  // The sheet is a modal: lock the page behind it and let Escape close it.
  useEffect(() => {
    if (!isFilterOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsFilterOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isFilterOpen]);

  const filterProps: FilterControlsProps = {
    categories,
    categoryCounts,
    activeCategory,
    onCategory: setActiveCategory,
    brands,
    brandCounts,
    activeBrand,
    onBrand: setActiveBrand,
    hideUnavailable,
    onHideUnavailable: setHideUnavailable,
    hasActiveFilters,
    onReset: resetFilters,
    totalCount: filteredCars.length,
  };

  return (
    <div className="pt-24 pb-12 bg-background min-h-screen md:pb-16">
      <div className="container mx-auto px-4 md:px-6">
        <div className="mb-8 flex items-end justify-between gap-4 border-b border-border-subtle pb-6">
          <div>
            <h1 className="mb-3 text-3xl font-bold tracking-tight text-text-main md:text-5xl">
              {t('Avtomobillər')}
            </h1>
            <p className="max-w-xl text-text-muted md:text-lg">
              {t('Sizə ən uyğun avtomobili tapmaq üçün filterlərdən istifadə edin.')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsFilterOpen(true)}
            className="relative flex shrink-0 items-center gap-2 rounded-full border border-border-subtle bg-surface px-4 py-2.5 text-sm font-medium text-text-main transition-colors hover:border-primary/40 md:hidden"
            aria-haspopup="dialog"
            aria-expanded={isFilterOpen}
          >
            <Filter className="h-4 w-4" aria-hidden="true" />
            {t('Filter')}
            {hasActiveFilters && (
              <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-primary" />
            )}
          </button>
        </div>

        <div className="flex flex-col gap-8 md:flex-row">
          {/* Desktop sidebar */}
          <aside className="hidden w-64 shrink-0 md:block">
            <div className="sticky top-28 rounded-2xl border border-border-subtle bg-surface p-5">
              <FilterControls {...filterProps} />
            </div>
          </aside>

          <div className="min-w-0 flex-1">
            {searchLocation && searchPickup && searchReturn && (
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/25 bg-primary/5 px-5 py-4">
                <div>
                  <p className="text-sm font-semibold text-primary">{t('Axtarış detalları')}</p>
                  <p className="mt-1 text-sm text-text-muted">
                    {translate(searchLocation)} · {searchPickup} — {searchReturn}
                    {searchDays > 0 ? ` · ${searchDays} ${t('gün')}` : ''}
                    {searchDiscount > 0 ? ` · ${searchDiscount}% ${t('Endirim')}` : ''}
                    {searchHandover === 'address'
                      ? ` · ${t('Ünvana təslim')} +${business.servicePrices.addressDelivery} AZN`
                      : ''}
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

            <div className="mb-5 flex items-center justify-between gap-4">
              <p className="text-sm text-text-muted">
                <span className="font-semibold text-text-main">{filteredCars.length}</span>{' '}
                {t('nəticə')}
              </p>

              <label className="flex items-center gap-2 text-sm text-text-muted">
                <span className="hidden sm:inline">{t('Sıralama')}</span>
                <select
                  value={sort}
                  onChange={(event) => setSort(event.target.value as SortKey)}
                  className="rounded-full border border-border-subtle bg-surface px-3 py-2 text-sm text-text-main outline-none transition-colors focus:border-primary"
                >
                  {SORTS.map((option) => (
                    <option key={option.id} value={option.id}>
                      {t(option.label)}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Active filters, individually removable. */}
            {(activeCategory !== ALL || activeBrand !== ALL || !hideUnavailable) && (
              <div className="mb-5 flex flex-wrap items-center gap-2">
                {activeCategory !== ALL && (
                  <FilterChip label={t(activeCategory)} onRemove={() => setActiveCategory(ALL)} />
                )}
                {activeBrand !== ALL && (
                  <FilterChip label={activeBrand} onRemove={() => setActiveBrand(ALL)} />
                )}
                {!hideUnavailable && (
                  <FilterChip
                    label={t('Mövcud olmayanlar da')}
                    onRemove={() => setHideUnavailable(true)}
                  />
                )}
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-medium text-text-muted underline-offset-4 hover:text-primary hover:underline"
                >
                  {t('Təmizlə')}
                </button>
              </div>
            )}

            {filteredCars.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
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
              <div className="rounded-3xl border border-border-subtle bg-surface py-14 text-center">
                <h3 className="mb-2 text-2xl font-bold text-text-main">{t('Avtomobil tapılmadı')}</h3>
                <p className="text-text-muted">
                  {t(
                    'Seçdiyiniz meyarlara uyğun avtomobil yoxdur. Zəhmət olmasa filterləri dəyişdirin.'
                  )}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    resetFilters();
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

      {/* Mobile bottom sheet. Rendered only while open, so the desktop sidebar
          above never has to fight it for space. */}
      {/* z-60 keeps the sheet (and its backdrop) above the floating WhatsApp
          button, so the two never fight over the same corner. */}
      {isFilterOpen && (
        <div className="fixed inset-0 z-[60] md:hidden">
          <button
            type="button"
            aria-label={t('Bağla')}
            onClick={() => setIsFilterOpen(false)}
            className="sheet-backdrop absolute inset-0 h-full w-full cursor-default bg-background/70 backdrop-blur-sm"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t('Filterlər')}
            className="filter-sheet absolute inset-x-0 bottom-0 flex max-h-[86vh] flex-col rounded-t-3xl border-t border-border-subtle bg-surface"
          >
            <FilterControls {...filterProps} onClose={() => setIsFilterOpen(false)} />
            <div className="border-t border-border-subtle px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-4">
              <button
                type="button"
                onClick={() => setIsFilterOpen(false)}
                className="w-full rounded-xl bg-primary py-3.5 font-semibold text-background transition-colors hover:bg-primary-hover"
              >
                {filteredCars.length} {t('nəticə')} · {t('Göstər')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  const { t } = useLanguage();
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/35 bg-primary/10 py-1 pl-3 pr-2 text-xs font-medium text-primary">
      {label}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`${label} — ${t('Təmizlə')}`}
        className="rounded-full p-0.5 transition-colors hover:bg-primary/20"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </span>
  );
}
