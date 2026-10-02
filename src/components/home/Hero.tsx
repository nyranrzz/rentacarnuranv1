import { useNavigate } from 'react-router-dom';
import { MapPin, Search, Sparkles } from 'lucide-react';
import {
  comingSoonLocations,
  isBakuLocation,
  locations,
  HERO_IMAGE,
  type HandoverMode,
} from '../../data/mockData';
import { useRef, useState, type FormEvent } from 'react';
import { useLanguage } from '../../i18n';
import { DateRangeFields } from '../ui/DateField';
import { SelectField } from '../ui/SelectField';
import { MediaImage } from '../ui/MediaImage';
import { CtaLink } from '../ui/Button';
import { HandoverChoice } from '../ui/HandoverChoice';

export function Hero() {
  const navigate = useNavigate();
  // The list is anchored to the whole field cell (icon included) so the panel
  // is exactly as wide as the box the user tapped.
  const locationCellRef = useRef<HTMLDivElement>(null);
  const [pickup, setPickup] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [handover, setHandover] = useState<HandoverMode>('branch');
  const { t } = useLanguage();

  const changeLocation = (next: string) => {
    setPickup(next);
    // Branch vs address only exists while Baku is selected.
    if (!isBakuLocation(next)) setHandover('branch');
  };

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams({ location: pickup, pickup: pickupDate, return: returnDate });
    if (isBakuLocation(pickup)) params.set('handover', handover);
    navigate(`/cars?${params.toString()}`);
  };

  return (
    // z-index lifts the whole hero (including its open dropdown/calendar
    // panels) above the sections that follow it in document order.
    <section className="relative z-30 flex min-h-[86vh] items-center overflow-hidden pt-20 pb-10 md:min-h-[88vh] md:pt-24 md:pb-12">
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
          <span className="neon-badge mb-3 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1.5 text-xs font-medium tracking-wide text-primary backdrop-blur-sm md:mb-5">
            <Sparkles className="neon-spark h-3.5 w-3.5" aria-hidden="true" />
            <span className="neon-text">{t('Premium avtomobil icarəsi · 7/24 dəstək')}</span>
          </span>
          <h1 className="mb-3 text-[1.9rem] font-semibold leading-[1.14] tracking-tight text-white md:mb-5 md:text-5xl lg:text-[3.5rem]">
            {t('Yol sizin,')}{' '}
            <span className="text-primary whitespace-nowrap">{t('avtomobil bizim')}</span>
          </h1>
          <p className="mb-5 max-w-lg text-[15px] leading-relaxed text-text-muted md:mb-8 md:text-lg">
            {t(
              'Bakıda premium avtomobil icarəsi. Avtomobilinizi seçin, tarixləri qeyd edin və səyahətinizi indi rezerv edin.'
            )}
          </p>
          <CtaLink to="/cars">{t('Avtomobilinizi tapın')}</CtaLink>
        </div>

        {/* Tighter rhythm on phones so the whole bar — including Axtar — sits
            above the fold on first load, without shrinking the tap targets. */}
        <form
          onSubmit={handleSearch}
          className="mt-6 flex max-w-5xl flex-col gap-2.5 rounded-2xl border border-border-subtle bg-surface p-2.5 md:mt-10 md:gap-3 md:p-4 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_10rem]"
        >
          <div
            ref={locationCellRef}
            className="order-1 flex items-center gap-2.5 rounded-xl border border-border-subtle bg-surface-light p-3 focus-within:border-primary/40 md:gap-3 md:p-3.5 lg:col-start-1 lg:row-start-1"
          >
            <MapPin className="text-primary w-5 h-5 shrink-0" />
            <SelectField
              className="flex-1 min-w-0"
              anchorRef={locationCellRef}
              label={t('Götürmə yeri')}
              value={pickup}
              onChange={changeLocation}
              options={locations}
              disabledOptions={comingSoonLocations}
              placeholder={t('Seçin')}
              required
            />
          </div>

          <div className="order-2 lg:col-start-2 lg:row-start-1">
            <DateRangeFields
              pickup={pickupDate}
              returnDate={returnDate}
              onPickup={setPickupDate}
              onReturn={setReturnDate}
            />
          </div>

          <button
            type="submit"
            className="order-4 bg-primary text-background px-7 py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-primary-hover transition-colors lg:col-start-3 lg:row-start-1"
          >
            <Search className="w-5 h-5" />
            <span>{t('Axtar')}</span>
          </button>

          {/* A refinement of the pick-up city, so it sits right under the
              fields that produce it — not after the search button. */}
          {isBakuLocation(pickup) && (
            <HandoverChoice
              value={handover}
              onChange={setHandover}
              className="order-3 lg:col-span-3 lg:col-start-1 lg:row-start-2"
            />
          )}
        </form>
      </div>
    </section>
  );
}
