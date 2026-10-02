import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Search } from 'lucide-react';
import { locations, HERO_IMAGE } from '../../data/mockData';
import { useRef, useState, type FormEvent } from 'react';
import { useLanguage } from '../../i18n';
import { DateRangeFields } from '../ui/DateField';
import { SelectField } from '../ui/SelectField';
import { MediaImage } from '../ui/MediaImage';

export function Hero() {
  const navigate = useNavigate();
  // The list is anchored to the whole field cell (icon included) so the panel
  // is exactly as wide as the box the user tapped.
  const locationCellRef = useRef<HTMLDivElement>(null);
  const [pickup, setPickup] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const { t, translate } = useLanguage();

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams({ location: pickup, pickup: pickupDate, return: returnDate });
    navigate(`/cars?${params.toString()}`);
  };

  return (
    // z-index lifts the whole hero (including its open dropdown/calendar
    // panels) above the sections that follow it in document order.
    <section className="relative z-30 min-h-[88vh] flex items-center pt-24 pb-12 overflow-hidden">
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-background/70 z-10" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/40 z-10" />
        <MediaImage
          src={HERO_IMAGE}
          alt=""
          loading="eager"
          fetchPriority="high"
          className="w-full h-full object-cover object-center"
        />
      </div>

      <div className="container mx-auto px-4 md:px-6 relative z-20">
        <div className="max-w-2xl">
          <p className="text-sm text-primary mb-4">{t('Bakı · Aeroport · Gəncə · Qəbələ')}</p>
          <h1 className="text-4xl md:text-5xl lg:text-[3.5rem] font-semibold tracking-tight text-white leading-[1.15] mb-5">
            {t('Bakıda avtomobil icarəsi')}
          </h1>
          <p className="text-base md:text-lg text-text-muted mb-8 max-w-lg">
            {t('Tarixi seçin, maşını baxın, WhatsApp ilə rezervasiyanı tamamlayın.')}
          </p>
          <Link
            to="/cars"
            className="inline-flex bg-primary text-background px-7 py-3.5 rounded-full font-semibold text-sm hover:bg-primary-hover transition-colors"
          >
            {t('Avtomobillərə bax')}
          </Link>
        </div>

        <form
          onSubmit={handleSearch}
          className="mt-12 max-w-5xl bg-surface border border-border-subtle p-3 md:p-4 rounded-2xl flex flex-col lg:flex-row gap-3"
        >
          <div
            ref={locationCellRef}
            className="flex-1 bg-surface-light border border-border-subtle rounded-xl p-3.5 flex items-center gap-3 focus-within:border-primary/40"
          >
            <MapPin className="text-primary w-5 h-5 shrink-0" />
            <SelectField
              className="flex-1 min-w-0"
              anchorRef={locationCellRef}
              label={t('Götürmə yeri')}
              value={pickup}
              onChange={setPickup}
              options={locations}
              placeholder={t('Seçin')}
              required
            />
          </div>

          <div className="flex-[1.4] flex">
            <DateRangeFields
              pickup={pickupDate}
              returnDate={returnDate}
              onPickup={setPickupDate}
              onReturn={setReturnDate}
            />
          </div>

          <button
            type="submit"
            className="bg-primary text-background px-7 py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-primary-hover transition-colors lg:w-40"
          >
            <Search className="w-5 h-5" />
            <span>{t('Axtar')}</span>
          </button>
        </form>
      </div>
    </section>
  );
}
