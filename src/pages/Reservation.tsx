import { useMemo, useRef, useState, type FormEvent } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
  comingSoonLocations,
  isBakuLocation,
  isComingSoonLocation,
  locations,
  type HandoverMode,
} from '../data/mockData';
import { HandoverChoice } from '../components/ui/HandoverChoice';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Check, ChevronRight, Download, MessageCircle } from 'lucide-react';
import { DateField } from '../components/ui/DateField';
import { addDaysISO, todayISO } from '../lib/dates';
import { cn } from '../lib/utils';
import { useLanguage } from '../i18n';
import { useCars } from '../hooks/useCars';
import { business } from '../config/business';
import { calculatePrice, calculateRentalDays } from '../lib/pricing';
import { createId } from '../lib/id';
import {
  generateBookingReference,
  isCarAvailableForDates,
  saveBooking,
} from '../lib/bookings';
import {
  hasErrors,
  validateDateStep,
  validatePersonalInfo,
} from '../lib/validation';
import {
  buildWhatsAppBookingMessage,
  openWhatsApp,
  submitToFormspree,
  type BookingPayload,
} from '../lib/whatsapp';

type Step = 1 | 2 | 3 | 4;

export function Reservation() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { t, translate } = useLanguage();
  const cars = useCars();
  const car = cars.find((c) => c.id === id);

  const [step, setStep] = useState<Step>(1);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const bookingReference = useRef(generateBookingReference());
  const lastPayload = useRef<BookingPayload | null>(null);
  // Each date box anchors (and forwards taps from) the calendar it opens.
  const pickupCellRef = useRef<HTMLDivElement>(null);
  const returnCellRef = useRef<HTMLDivElement>(null);

  const [dates, setDates] = useState({
    pickup: searchParams.get('pickup') || '',
    return: searchParams.get('return') || '',
  });
  const [pickupLocation, setPickupLocation] = useState(() => {
    const requested = searchParams.get('location') || '';
    return requested && !isComingSoonLocation(requested) ? requested : locations[0];
  });
  // Baku only: collect at the branch (free) or have the car delivered.
  const [handover, setHandover] = useState<HandoverMode>(() =>
    searchParams.get('handover') === 'address' ? 'address' : 'branch'
  );
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [personalInfo, setPersonalInfo] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    documentId: '',
    age: '',
  });
  const [services, setServices] = useState({
    airportDelivery: false,
    additionalDriver: false,
    childSeat: false,
    fullInsurance: false,
    gps: false,
  });
  const [flightNumber, setFlightNumber] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const days = calculateRentalDays(dates.pickup, dates.return);
  const available = useMemo(() => {
    if (!car || !dates.pickup || !dates.return) return true;
    return car.available && isCarAvailableForDates(car.id, dates.pickup, dates.return);
  }, [car, dates.pickup, dates.return]);

  const isBaku = isBakuLocation(pickupLocation);
  const delivered = isBaku && handover === 'address';
  const price = car
    ? calculatePrice(car, Math.max(days, 1), services, { addressDelivery: delivered })
    : null;

  if (!car || !price) {
    return (
      <div className="pt-32 text-center min-h-[50vh]">
        <p className="mb-4">{t('Avtomobil tapılmadı')}</p>
        <button onClick={() => navigate('/cars')} className="text-primary underline">
          {t('Avtomobillərə qayıt')}
        </button>
      </div>
    );
  }

  const downloadBookingDetails = () => {
    const payload = lastPayload.current;
    const details = payload
      ? buildWhatsAppBookingMessage(payload).replace(/\*/g, '')
      : [
          `Nuran Rent a Car · ${t('Rezervasiya nömrəsi:')} ${bookingReference.current}`,
          `${car.brand} ${car.model}`,
          `${dates.pickup} — ${dates.return}`,
          `${totalLabel()}`,
        ].join('\n');
    const fileUrl = URL.createObjectURL(new Blob([details], { type: 'text/plain;charset=utf-8' }));
    const downloadLink = document.createElement('a');
    downloadLink.href = fileUrl;
    downloadLink.download = `${bookingReference.current}.txt`;
    downloadLink.click();
    window.setTimeout(() => URL.revokeObjectURL(fileUrl), 0);
  };

  const totalLabel = () => `${price.total} ${business.currency}`;

  const resolveError = (msg?: string) => {
    if (!msg) return '';
    if (msg.startsWith('MINIMUM_DAYS:')) {
      return t('Minimum icarə müddəti {days} gündür.', { days: msg.split(':')[1] });
    }
    if (msg.startsWith('MIN_AGE:')) {
      return t('Minimum yaş {age} olmalıdır.', { age: msg.split(':')[1] });
    }
    return t(msg);
  };

  const validateCurrentStep = (): boolean => {
    setFormError('');
    if (step === 1) {
      const errors: Record<string, string | undefined> = {
        ...validateDateStep({
          pickup: dates.pickup,
          return: dates.return,
          location: pickupLocation,
          minimumRentalDays: car.minimumRentalDays,
          isAvailable: available,
        }),
      };
      if (delivered && deliveryAddress.trim().length < 5) {
        errors.address = 'Çatdırılma ünvanı tələb olunur.';
      }
      setFieldErrors(errors);
      return !hasErrors(errors);
    }
    if (step === 2) {
      const errors = validatePersonalInfo(personalInfo);
      setFieldErrors({ ...errors });
      return !hasErrors(errors);
    }
    if (step === 3 && services.airportDelivery && !flightNumber.trim()) {
      setFieldErrors({ flightNumber: t('Uçuş nömrəsi tələb olunur (aeroport çatdırılma üçün).') });
      return false;
    }
    setFieldErrors({});
    return true;
  };

  const finalizeBooking = async () => {
    setIsSubmitting(true);
    setFormError('');
    try {
      if (!isCarAvailableForDates(car.id, dates.pickup, dates.return)) {
        setFormError(t('Bu tarixlərdə avtomobil mövcud deyil.'));
        setStep(1);
        return;
      }

      const payload: BookingPayload = {
        reference: bookingReference.current,
        car,
        pickupLocation,
        handover: isBaku ? handover : undefined,
        deliveryAddress: delivered ? deliveryAddress.trim() : undefined,
        pickupDate: dates.pickup,
        returnDate: dates.return,
        personal: personalInfo,
        services,
        flightNumber: services.airportDelivery ? flightNumber.trim() : undefined,
        price,
      };
      lastPayload.current = payload;

      saveBooking({
        id: createId(),
        reference: payload.reference,
        carId: car.id,
        carLabel: `${car.brand} ${car.model}`,
        pickupLocation,
        handover: isBaku ? handover : undefined,
        deliveryAddress: delivered ? deliveryAddress.trim() : undefined,
        pickupDate: dates.pickup,
        returnDate: dates.return,
        firstName: personalInfo.firstName.trim(),
        lastName: personalInfo.lastName.trim(),
        phone: personalInfo.phone.trim(),
        email: personalInfo.email.trim(),
        documentId: personalInfo.documentId.trim(),
        age: Number(personalInfo.age),
        additionalServices: { ...services },
        flightNumber: payload.flightNumber,
        totalPrice: price.total,
        discountPercent: price.discountPercent,
        discountAmount: price.discountAmount,
        status: 'PENDING',
        createdAt: new Date().toISOString(),
      });

      await submitToFormspree(payload);
      openWhatsApp(buildWhatsAppBookingMessage(payload));
      setIsSuccess(true);
    } catch {
      setFormError(t('Rezervasiya göndərilərkən xəta baş verdi. Zəhmət olmasa yenidən cəhd edin.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNext = async (e: FormEvent) => {
    e.preventDefault();
    if (!validateCurrentStep()) return;
    if (step < 4) {
      setStep((s) => (s + 1) as Step);
      return;
    }
    await finalizeBooking();
  };

  const reopenWhatsApp = () => {
    if (lastPayload.current) {
      openWhatsApp(buildWhatsAppBookingMessage(lastPayload.current));
    }
  };

  if (isSuccess) {
    return (
      <div className="pt-32 pb-20 bg-background min-h-screen flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-surface border border-border-subtle p-8 md:p-12 rounded-3xl max-w-xl w-full text-center"
        >
          <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Check className="w-10 h-10 text-primary" />
          </div>
          <h2 className="text-3xl font-bold text-text-main mb-4">{t('Rezervasiyanız qəbul edildi.')}</h2>
          <p className="text-text-muted mb-4">
            {t('Bizi seçdiyiniz üçün təşəkkür edirik. Mütəxəssislərimiz tezliklə sizinlə əlaqə saxlayacaq.')}
          </p>
          <p className="text-sm text-text-muted mb-8">
            {t('WhatsApp pəncərəsi açılmayıbsa, aşağıdakı düyməyə basın.')}
          </p>
          <div className="bg-background border border-border-subtle p-4 rounded-2xl mb-8">
            <div className="text-sm text-text-muted mb-1">{t('Rezervasiya nömrəsi:')}</div>
            <div className="text-2xl font-bold text-primary tracking-widest">#{bookingReference.current}</div>
            <div className="mt-2 text-sm text-text-muted">{totalLabel()}</div>
          </div>
          <div className="flex flex-col gap-4">
            <button
              onClick={reopenWhatsApp}
              className="w-full bg-[#25D366] text-white flex items-center justify-center gap-2 py-4 rounded-xl font-bold transition-all hover:opacity-90"
            >
              <MessageCircle className="w-5 h-5" /> {t('WhatsApp-a göndər')}
            </button>
            <button
              onClick={downloadBookingDetails}
              className="w-full bg-primary text-background flex items-center justify-center gap-2 py-4 rounded-xl font-bold transition-all hover:bg-primary-hover"
            >
              <Download className="w-5 h-5" /> {t('Rezervasiya məlumatlarını yüklə')}
            </button>
            <button
              onClick={() => navigate('/')}
              className="w-full border border-border-subtle text-text-main flex items-center justify-center gap-2 py-4 rounded-xl font-bold transition-all hover:border-primary"
            >
              {t('Ana səhifəyə qayıt')}
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  const inputClass =
    'w-full bg-background border border-border-subtle rounded-xl p-4 text-text-main focus:border-primary outline-none transition-colors';
  const errorClass = 'mt-1 text-xs text-red-400';

  return (
    <div className="pt-24 pb-12 bg-background min-h-screen md:pb-16">
      <div className="container mx-auto px-4 md:px-6 max-w-6xl">
        <button
          onClick={() => navigate(-1)}
          className="text-text-muted hover:text-text-main flex items-center gap-2 mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> {t('Geri qayıt')}
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-surface border border-border-subtle rounded-3xl p-6 md:p-8">
              <div className="flex items-center justify-between mb-10 relative">
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-px bg-border-subtle -z-10" />
                {[1, 2, 3, 4].map((s) => (
                  <div
                    key={s}
                    className={cn(
                      'w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors',
                      step >= s
                        ? 'bg-primary text-background'
                        : 'bg-background border border-border-subtle text-text-muted'
                    )}
                  >
                    {s}
                  </div>
                ))}
              </div>

              <form onSubmit={handleNext} noValidate>
                <AnimatePresence mode="wait">
                  {step === 1 && (
                    <motion.div
                      key="step1"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                    >
                      <h2 className="text-2xl font-bold mb-6">{t('Tarix və Məkan')}</h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                        <div>
                          <label className="block text-sm font-medium text-text-muted mb-2">
                            {t('Götürmə yeri')}
                          </label>
                          <select
                            value={pickupLocation}
                            onChange={(e) => {
                              setPickupLocation(e.target.value);
                              // Branch vs address only exists in Baku.
                              if (!isBakuLocation(e.target.value)) {
                                setHandover('branch');
                                setDeliveryAddress('');
                              }
                            }}
                            className={inputClass}
                            required
                          >
                            {locations.map((loc) => (
                              <option
                                key={loc}
                                value={loc}
                                disabled={comingSoonLocations.includes(loc)}
                              >
                                {translate(loc)}
                                {comingSoonLocations.includes(loc) ? ` (${t('Tezliklə')})` : ''}
                              </option>
                            ))}
                          </select>
                          {fieldErrors.location && (
                            <p className={errorClass}>{resolveError(fieldErrors.location)}</p>
                          )}
                        </div>
                        <div className="flex items-end">
                          <p className="text-sm text-text-muted pb-4">
                            {t('Minimum icarə müddəti:')}{' '}
                            <span className="text-text-main font-semibold">
                              {car.minimumRentalDays} {t('gün')}
                            </span>
                          </p>
                        </div>

                        {/* Baku handover: free at the branch, or delivered to
                            an address for a flat fee. */}
                        {isBaku && (
                          <div className="md:col-span-2">
                            <HandoverChoice
                              variant="card"
                              value={handover}
                              onChange={setHandover}
                            />
                            {handover === 'address' && (
                              <div className="mt-4">
                                <label className="block text-sm font-medium text-text-muted mb-2">
                                  {t('Çatdırılma ünvanı')}
                                </label>
                                <input
                                  type="text"
                                  value={deliveryAddress}
                                  onChange={(e) => setDeliveryAddress(e.target.value)}
                                  placeholder="Bakı, Nizami küç. 25"
                                  className={inputClass}
                                />
                                {fieldErrors.address && (
                                  <p className={errorClass}>{resolveError(fieldErrors.address)}</p>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                        <div
                          ref={pickupCellRef}
                          onClick={(e) => {
                            if ((e.target as HTMLElement).closest('button')) return;
                            e.currentTarget.querySelector('button')?.click();
                          }}
                          className={cn(inputClass, 'relative cursor-pointer')}
                        >
                          <DateField
                            label={t('Götürmə tarixi')}
                            value={dates.pickup}
                            onChange={(pickup) =>
                              setDates({
                                pickup,
                                return: dates.return && dates.return <= pickup ? '' : dates.return,
                              })
                            }
                            min={todayISO()}
                            anchorRef={pickupCellRef}
                            required
                          />
                          {fieldErrors.pickup && (
                            <p className={errorClass}>{resolveError(fieldErrors.pickup)}</p>
                          )}
                        </div>
                        <div
                          ref={returnCellRef}
                          onClick={(e) => {
                            if ((e.target as HTMLElement).closest('button')) return;
                            e.currentTarget.querySelector('button')?.click();
                          }}
                          className={cn(inputClass, 'relative cursor-pointer')}
                        >
                          <DateField
                            label={t('Qaytarma tarixi')}
                            value={dates.return}
                            onChange={(value) => setDates({ ...dates, return: value })}
                            min={dates.pickup ? addDaysISO(dates.pickup, 1) : todayISO()}
                            anchorRef={returnCellRef}
                            required
                          />
                          {fieldErrors.return && (
                            <p className={errorClass}>{resolveError(fieldErrors.return)}</p>
                          )}
                        </div>
                      </div>
                      {fieldErrors.availability && (
                        <p className="mb-4 text-sm text-red-400">{resolveError(fieldErrors.availability)}</p>
                      )}
                      {dates.pickup && dates.return && !available && (
                        <p className="mb-4 text-sm text-red-400">
                          {t('Bu tarixlərdə avtomobil mövcud deyil.')}
                        </p>
                      )}
                    </motion.div>
                  )}

                  {step === 2 && (
                    <motion.div
                      key="step2"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                    >
                      <h2 className="text-2xl font-bold mb-6">{t('Şəxsi Məlumatlar')}</h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                        {(
                          [
                            ['firstName', 'Ad', 'text'],
                            ['lastName', 'Soyad', 'text'],
                            ['phone', 'Telefon', 'tel'],
                            ['email', 'Email', 'email'],
                            ['documentId', 'Sürücülük vəsiqəsi / FİN', 'text'],
                            ['age', 'Yaş', 'number'],
                          ] as const
                        ).map(([key, label, type]) => (
                          <div key={key}>
                            <label className="block text-sm font-medium text-text-muted mb-2">
                              {t(label)}
                            </label>
                            <input
                              type={type}
                              min={key === 'age' ? business.minDriverAge : undefined}
                              placeholder={
                                key === 'phone' ? '+994 50 123 45 67' : undefined
                              }
                              value={personalInfo[key]}
                              onChange={(e) =>
                                setPersonalInfo({ ...personalInfo, [key]: e.target.value })
                              }
                              className={inputClass}
                              required
                            />
                            {fieldErrors[key] && (
                              <p className={errorClass}>{resolveError(fieldErrors[key])}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {step === 3 && (
                    <motion.div
                      key="step3"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                    >
                      <h2 className="text-2xl font-bold mb-6">{t('Əlavə Xidmətlər')}</h2>
                      <div className="flex flex-col gap-4 mb-6">
                        {(
                          [
                            [
                              'airportDelivery',
                              'Aeroport çatdırılma',
                              'Heydər Əliyev Aeroportunda təhvil',
                              `+${business.servicePrices.airportDelivery} AZN`,
                            ],
                            [
                              'fullInsurance',
                              'Tam sığorta (Günlük)',
                              'Sıfır məsuliyyət',
                              `+${business.servicePrices.fullInsurancePerDay} AZN/${t('gün')}`,
                            ],
                            [
                              'additionalDriver',
                              'Əlavə sürücü (Günlük)',
                              'İkinci sürücü icazəsi',
                              `+${business.servicePrices.additionalDriverPerDay} AZN/${t('gün')}`,
                            ],
                            [
                              'childSeat',
                              'Uşaq oturacağı (Günlük)',
                              '',
                              `+${business.servicePrices.childSeatPerDay} AZN/${t('gün')}`,
                            ],
                            [
                              'gps',
                              'GPS naviqasiya (Günlük)',
                              'Portativ GPS cihazı',
                              `+${business.servicePrices.gpsPerDay} AZN/${t('gün')}`,
                            ],
                          ] as const
                        ).map(([key, title, desc, priceLabel]) => (
                          <label
                            key={key}
                            className="flex items-center justify-between p-4 border border-border-subtle rounded-xl cursor-pointer hover:border-primary transition-colors bg-background gap-4"
                          >
                            <div className="flex items-center gap-3">
                              <input
                                type="checkbox"
                                checked={services[key]}
                                onChange={(e) =>
                                  setServices({ ...services, [key]: e.target.checked })
                                }
                                className="w-5 h-5 accent-primary"
                              />
                              <div>
                                <div className="font-bold text-text-main">{t(title)}</div>
                                {desc ? (
                                  <div className="text-sm text-text-muted">{t(desc)}</div>
                                ) : null}
                              </div>
                            </div>
                            <div className="font-bold shrink-0">{priceLabel}</div>
                          </label>
                        ))}
                      </div>

                      {services.airportDelivery && (
                        <div className="mb-8">
                          <label className="block text-sm font-medium text-text-muted mb-2">
                            {t('Uçuş nömrəsi')}
                          </label>
                          <input
                            type="text"
                            value={flightNumber}
                            onChange={(e) => setFlightNumber(e.target.value.toUpperCase())}
                            placeholder="J2 123"
                            className={inputClass}
                          />
                          {fieldErrors.flightNumber && (
                            <p className={errorClass}>{fieldErrors.flightNumber}</p>
                          )}
                          <p className="mt-2 text-xs text-text-muted">
                            {t('Uçuş nömrənizi daxil edin ki, sizi aeroportda qarşılaya bilək.')}
                          </p>
                        </div>
                      )}
                    </motion.div>
                  )}

                  {step === 4 && (
                    <motion.div
                      key="step4"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                    >
                      <h2 className="text-2xl font-bold mb-6">{t('Xülasə və Təsdiq')}</h2>
                      <div className="bg-background border border-border-subtle rounded-xl p-6 mb-8 flex flex-col gap-4">
                        <div>
                          <div className="text-sm text-text-muted mb-1">{t('Müştəri')}</div>
                          <div className="font-bold">
                            {personalInfo.firstName} {personalInfo.lastName} (
                            {personalInfo.phone})
                          </div>
                        </div>
                        <div className="h-px bg-border-subtle" />
                        <div>
                          <div className="text-sm text-text-muted mb-1">{t('Tarixlər')}</div>
                          <div className="font-bold">
                            {dates.pickup} - {dates.return} ({days} {t('gün')})
                          </div>
                        </div>
                        <div className="h-px bg-border-subtle" />
                        <div>
                          <div className="text-sm text-text-muted mb-1">{t('Məkan')}</div>
                          <div className="font-bold">{translate(pickupLocation)}</div>
                          {isBaku && (
                            <div className="mt-1 text-sm text-text-muted">
                              {t(
                                handover === 'address' ? 'Ünvana təslim' : 'Filialdan götürmə'
                              )}
                              {delivered && deliveryAddress ? ` · ${deliveryAddress}` : ''}
                            </div>
                          )}
                        </div>
                        {flightNumber && (
                          <>
                            <div className="h-px bg-border-subtle" />
                            <div>
                              <div className="text-sm text-text-muted mb-1">{t('Uçuş nömrəsi')}</div>
                              <div className="font-bold">{flightNumber}</div>
                            </div>
                          </>
                        )}
                      </div>
                      <p className="text-sm text-text-muted mb-4">
                        {t('Təsdiq etdikdə rezervasiya yadda saxlanılacaq və WhatsApp açılacaq.')}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

                {formError && <p className="mb-4 text-sm text-red-400">{formError}</p>}

                <div className="flex gap-4 mt-8 pt-6 border-t border-border-subtle">
                  {step > 1 && (
                    <button
                      type="button"
                      onClick={() => setStep((s) => (s - 1) as Step)}
                      className="px-6 py-3 border border-border-subtle rounded-xl text-text-main font-bold hover:border-text-muted transition-colors"
                    >
                      {t('Geri')}
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 bg-primary text-background py-3 rounded-xl font-bold hover:bg-primary-hover transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {isSubmitting
                      ? t('Göndərilir...')
                      : step === 4
                        ? t('Rezervasiyanı Təsdiqlə')
                        : t('Davam et')}
                    {step < 4 && !isSubmitting && <ChevronRight className="w-5 h-5" />}
                  </button>
                </div>
              </form>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-surface border border-border-subtle rounded-3xl p-6 sticky top-28">
              <h3 className="text-lg font-bold mb-4">{t('Sifariş Detalları')}</h3>
              <div className="aspect-[4/3] rounded-xl overflow-hidden mb-4 border border-border-subtle">
                <img src={car.images[0]} alt={car.model} className="w-full h-full object-cover" />
              </div>
              <div className="font-bold text-xl mb-1">
                {car.brand} {car.model}
              </div>
              <div className="text-text-muted text-sm mb-6">{t(car.category)}</div>

              <div className="flex flex-col gap-3 text-sm mb-6 pb-6 border-b border-border-subtle">
                <div className="flex justify-between">
                  <span className="text-text-muted">
                    {t('İcarə')} ({Math.max(days, 1)} {t('gün')})
                  </span>
                  <span className="font-bold">{price.rentalSubtotal} AZN</span>
                </div>
                {price.discountPercent > 0 && (
                  <div className="flex justify-between text-primary">
                    <span>
                      {t('Endirim')} ({price.discountPercent}%)
                    </span>
                    <span className="font-bold">−{price.discountAmount} AZN</span>
                  </div>
                )}
                {price.servicesTotal > 0 && (
                  <div className="flex justify-between">
                    <span className="text-text-muted">{t('Əlavə xidmətlər')}</span>
                    <span className="font-bold">{price.servicesTotal} AZN</span>
                  </div>
                )}
                {price.deliveryFee > 0 && (
                  <div className="flex justify-between">
                    <span className="text-text-muted">{t('Ünvana təslim haqqı')}</span>
                    <span className="font-bold">{price.deliveryFee} AZN</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-text-muted">{t('Depozit:')}</span>
                  <span className="font-bold">{car.deposit} AZN</span>
                </div>
              </div>

              <div className="flex justify-between items-end mb-4">
                <span className="text-lg font-bold text-text-main">{t('Cəmi:')}</span>
                <span className="text-3xl font-bold text-primary">{price.total} AZN</span>
              </div>

              <p className="text-xs text-text-muted text-center leading-relaxed mb-3">
                {t('3+ gün 5%, 7+ gün 10%, 30+ gün 20% endirim.')}
              </p>

              <div className="text-xs text-text-muted text-center leading-relaxed">
                {t('Təsdiq etməklə')}{' '}
                <a href="/terms" className="text-primary hover:underline">
                  {t('İcarə Şərtləri')}
                </a>
                {t(
                  'ilə razılaşmış olursunuz. (Depozit məbləği yekun qiymətə daxil deyil və avtomobili götürəndə ödənilir).'
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
