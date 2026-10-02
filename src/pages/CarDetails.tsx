import { useState } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { CheckCircle2, Settings, Users, Fuel, ArrowRight, ArrowLeft } from 'lucide-react';
import { useLanguage } from '../i18n';
import { useCars } from '../hooks/useCars';
import { isCarAvailableForDates } from '../lib/bookings';
import { CtaLink } from '../components/ui/Button';

export function CarDetails() {
  const { t } = useLanguage();
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const cars = useCars();
  const car = cars.find(c => c.id === id);
  // Stored as "which image did the user pick", not as the image itself: moving
  // from /cars/1 to /cars/2 reuses this component, and a copied URL would then
  // show the previous car's photo.
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const mainImage = selectedImage ?? car?.images[0] ?? '';
  const params = new URLSearchParams(location.search);
  const pickup = params.get('pickup') || '';
  const returnDate = params.get('return') || '';
  const dateAvailable =
    !pickup || !returnDate || (car ? isCarAvailableForDates(car.id, pickup, returnDate) : false);

  if (!car) {
    return (
      <div className="pt-32 pb-20 text-center min-h-screen flex flex-col items-center justify-center">
        <h2 className="text-3xl font-bold mb-4">{t('Avtomobil tapılmadı')}</h2>
        <button onClick={() => navigate('/cars')} className="text-primary flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" /> {t('Avtomobillərə qayıt')}
        </button>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-36 bg-background min-h-screen md:pb-16">
      <div className="container mx-auto px-4 md:px-6">
        <button onClick={() => navigate('/cars')} className="text-text-muted hover:text-text-main flex items-center gap-2 mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" /> {t('Avtomobillərə qayıt')}
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Gallery */}
          <div className="flex flex-col gap-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="aspect-[4/3] rounded-3xl overflow-hidden bg-surface border border-border-subtle"
            >
              <img src={mainImage} alt={car.model} className="w-full h-full object-cover" />
            </motion.div>
            <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
              {car.images.map((img, idx) => (
                <button 
                  key={idx}
                  onClick={() => setSelectedImage(img)}
                  className={`relative w-24 md:w-32 aspect-[4/3] rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                    mainImage === img ? 'border-primary' : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Info */}
          <div className="flex flex-col">
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-2">
                <span className="bg-surface border border-border-subtle text-text-muted text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">
                  {t(car.category)}
                </span>
                {car.available && dateAvailable ? (
                  <span className="bg-green-500/10 border border-green-500/30 text-green-500 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
                    {t('Mövcuddur')}
                  </span>
                ) : (
                  <span className="bg-red-500/10 border border-red-500/30 text-red-500 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">
                    {t('Mövcud deyil')}
                  </span>
                )}
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-text-main mb-2 tracking-tight">
                {car.brand} {car.model} <span className="text-text-muted font-normal">{car.year}</span>
              </h1>
              <div className="text-3xl font-bold text-primary mt-4">
                {car.pricePerDay} AZN <span className="text-lg text-text-muted font-normal">/ {t('gün')}</span>
              </div>
              <p className="text-sm text-text-muted mt-2">
                {t('3+ gün 5%, 7+ gün 10%, 30+ gün 20% endirim.')}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6 border-y border-border-subtle mb-8">
              <div className="flex flex-col items-center justify-center p-4 bg-surface rounded-2xl">
                <Settings className="w-6 h-6 text-primary mb-2" />
                <span className="text-sm font-medium text-text-main">{t(car.transmission)}</span>
                <span className="text-xs text-text-muted">{t('Sürətlər qutusu')}</span>
              </div>
              <div className="flex flex-col items-center justify-center p-4 bg-surface rounded-2xl">
                <Fuel className="w-6 h-6 text-primary mb-2" />
                <span className="text-sm font-medium text-text-main">{t(car.fuel)}</span>
                <span className="text-xs text-text-muted">{t('Yanacaq')}</span>
              </div>
              <div className="flex flex-col items-center justify-center p-4 bg-surface rounded-2xl">
                <Users className="w-6 h-6 text-primary mb-2" />
                <span className="text-sm font-medium text-text-main">{car.seats}</span>
                <span className="text-xs text-text-muted">{t('Oturacaq')}</span>
              </div>
              <div className="flex flex-col items-center justify-center p-4 bg-surface rounded-2xl">
                <span className="text-xl font-bold text-primary mb-1">{car.engine.split(' ')[0]}</span>
                <span className="text-sm font-medium text-text-main truncate w-full text-center" title={car.engine}>{car.engine}</span>
                <span className="text-xs text-text-muted">{t('Mühərrik')}</span>
              </div>
            </div>

            <div className="mb-8">
              <h3 className="text-xl font-bold text-text-main mb-4">{t('Özəlliklər')}</h3>
              <div className="grid grid-cols-2 gap-y-3 gap-x-6">
                {car.features.map(feature => (
                  <div key={feature} className="flex items-center gap-2 text-text-muted">
                    <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
                    <span>{t(feature)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mb-8 bg-surface-light p-6 rounded-3xl border border-border-subtle">
              <h3 className="text-xl font-bold text-text-main mb-4">{t('İcarə Məlumatları')}</h3>
              <div className="flex flex-col gap-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-text-muted">{t('Minimum icarə müddəti:')}</span>
                  <span className="font-bold text-text-main">{car.minimumRentalDays} {t('gün')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">{t('Depozit:')}</span>
                  <span className="font-bold text-text-main">{car.deposit} AZN</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">{t('Günlük limit:')}</span>
                  <span className="font-bold text-text-main">{car.mileageLimit} km</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">{t('Əlavə hər km üçün:')}</span>
                  <span className="font-bold text-text-main">{car.extraKmPrice.toFixed(2)} AZN</span>
                </div>
              </div>
            </div>

            <Link
              to={`/reservation/${car.id}${location.search}`}
              className="w-full bg-primary text-background hover:bg-primary-hover flex items-center justify-center gap-2 py-4 rounded-2xl font-bold transition-all hover:scale-[1.02] active:scale-95 text-lg shadow-[0_0_30px_rgba(212,175,55,0.2)]"
            >
              <span>{t('Bu avtomobili rezervasiya et')}</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Sticky booking bar (mobile only): once the thumb has scrolled past the
          main button, price and action stay within reach. `data-sticky-cta`
          also nudges the floating WhatsApp button up so they never overlap. */}
      <div
        data-sticky-cta=""
        className="sticky-cta fixed inset-x-0 bottom-0 z-40 border-t border-border-subtle bg-background/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-md md:hidden"
      >
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="text-lg font-bold leading-tight text-primary">
              {car.pricePerDay} AZN
              <span className="ml-1 text-xs font-normal text-text-muted">/ {t('gün')}</span>
            </div>
            <div className="truncate text-[11px] text-text-muted">
              {car.brand} {car.model}
            </div>
          </div>
          <CtaLink
            to={`/reservation/${car.id}${location.search}`}
            className="!px-5 !py-3 text-[13px]"
            event="reserve_from_sticky_bar"
          >
            {t('Rezervasiya et')}
          </CtaLink>
        </div>
      </div>
    </div>
  );
}
