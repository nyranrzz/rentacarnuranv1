import { FormEvent, useEffect, useState } from 'react';
import type { Car } from '../types';
import { business } from '../config/business';
import {
  deleteBooking,
  deleteCar,
  getBookings,
  getCars,
  resetCarsToDefault,
  saveCars,
  subscribeBookings,
  subscribeCars,
  updateBookingStatus,
  type StoredBooking,
} from '../lib/bookings';
import { useLanguage } from '../i18n';
import { createId } from '../lib/id';

const AUTH_KEY = 'nuran-admin-auth';

const emptyCar = (): Car => ({
  id: createId(),
  brand: '',
  model: '',
  year: new Date().getFullYear(),
  category: 'Sedan',
  transmission: 'Automatic',
  fuel: 'Petrol',
  seats: 5,
  engine: '',
  pricePerDay: 100,
  images: ['https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&q=80&w=1200'],
  features: [],
  minimumRentalDays: 1,
  deposit: 300,
  mileageLimit: 250,
  extraKmPrice: 0.3,
  available: true,
});

export function Admin() {
  const { t } = useLanguage();
  const [authed, setAuthed] = useState(() => sessionStorage.getItem(AUTH_KEY) === '1');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [tab, setTab] = useState<'bookings' | 'cars'>('bookings');
  const [bookings, setBookings] = useState<StoredBooking[]>([]);
  const [cars, setCars] = useState<Car[]>([]);
  const [editing, setEditing] = useState<Car | null>(null);
  const [featuresText, setFeaturesText] = useState('');

  useEffect(() => {
    const sync = () => {
      setBookings(getBookings());
      setCars(getCars());
    };
    sync();
    const offB = subscribeBookings(sync);
    const offC = subscribeCars(sync);
    return () => {
      offB();
      offC();
    };
  }, []);

  const login = (e: FormEvent) => {
    e.preventDefault();
    // The password arrives as a build-time env var and is compared in the
    // browser: a gate for the owner, not authentication. See business.admin.
    if (business.admin.password && password === business.admin.password) {
      sessionStorage.setItem(AUTH_KEY, '1');
      setAuthed(true);
      setAuthError('');
    } else {
      setAuthError(t('Şifrə yanlışdır.'));
    }
  };

  const logout = () => {
    sessionStorage.removeItem(AUTH_KEY);
    setAuthed(false);
  };

  const startEdit = (car?: Car) => {
    const next = car ? { ...car, images: [...car.images], features: [...car.features] } : emptyCar();
    setEditing(next);
    setFeaturesText(next.features.join(', '));
  };

  const saveCar = (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const next: Car = {
      ...editing,
      features: featuresText
        .split(',')
        .map((f) => f.trim())
        .filter(Boolean),
      images: editing.images.filter(Boolean).length
        ? editing.images
        : emptyCar().images,
    };
    const list = getCars();
    const idx = list.findIndex((c) => c.id === next.id);
    if (idx >= 0) list[idx] = next;
    else list.push(next);
    saveCars(list);
    setEditing(null);
  };

  if (!business.admin.enabled) {
    return (
      <div className="pt-32 pb-16 min-h-screen flex items-center justify-center px-4">
        <meta name="robots" content="noindex" />
        <div className="w-full max-w-md rounded-3xl border border-border-subtle bg-surface p-8 text-center">
          <h1 className="text-2xl font-bold mb-2">{t('Admin panel')}</h1>
          <p className="text-sm text-text-muted">
            {t(
              'Admin panel hazırda deaktivdir. Aktivləşdirmək üçün VITE_ADMIN_ENABLED=true və VITE_ADMIN_PASSWORD təyin edin.'
            )}
          </p>
        </div>
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="pt-32 pb-16 min-h-screen flex items-center justify-center px-4">
        <meta name="robots" content="noindex" />
        <form onSubmit={login} className="w-full max-w-md rounded-3xl border border-border-subtle bg-surface p-8">
          <h1 className="text-2xl font-bold mb-2">{t('Admin panel')}</h1>
          <p className="text-sm text-text-muted mb-6">
            {t('Rezervasiyaları və avtomobil parkını idarə edin.')}
          </p>
          <label className="block text-sm text-text-muted mb-2">{t('Şifrə')}</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-background border border-border-subtle rounded-xl p-3 mb-3 outline-none focus:border-primary"
          />
          {authError && <p className="text-sm text-red-400 mb-3">{authError}</p>}
          <button type="submit" className="w-full rounded-xl bg-primary text-background py-3 font-bold">
            {t('Daxil ol')}
          </button>
          <p className="mt-4 text-xs leading-relaxed text-text-muted">
            {t(
              'Bu panel yalnız bu brauzerdəki məlumatları göstərir. Server tərəfli giriş nəzarəti hələ qurulmayıb.'
            )}
          </p>
        </form>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-16 bg-background min-h-screen">
      <meta name="robots" content="noindex" />
      <div className="container mx-auto px-4 md:px-6 max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold">{t('Admin panel')}</h1>
            <p className="text-sm text-text-muted mt-1">
              {bookings.length} {t('rezervasiya')} · {cars.length} {t('avtomobil')}
            </p>
          </div>
          <button onClick={logout} className="text-sm text-text-muted underline hover:text-text-main">
            {t('Çıxış')}
          </button>
        </div>

        <div className="flex gap-2 mb-8">
          <button
            onClick={() => setTab('bookings')}
            className={`px-4 py-2 rounded-full text-sm font-semibold ${tab === 'bookings' ? 'bg-primary text-background' : 'border border-border-subtle text-text-muted'}`}
          >
            {t('Rezervasiyalar')}
          </button>
          <button
            onClick={() => setTab('cars')}
            className={`px-4 py-2 rounded-full text-sm font-semibold ${tab === 'cars' ? 'bg-primary text-background' : 'border border-border-subtle text-text-muted'}`}
          >
            {t('Avtomobillər')}
          </button>
        </div>

        {tab === 'bookings' && (
          <div className="overflow-x-auto rounded-2xl border border-border-subtle">
            <table className="w-full text-sm text-left min-w-[800px]">
              <thead className="bg-surface text-text-muted">
                <tr>
                  <th className="p-3">{t('№')}</th>
                  <th className="p-3">{t('Avtomobil')}</th>
                  <th className="p-3">{t('Müştəri')}</th>
                  <th className="p-3">{t('Tarixlər')}</th>
                  <th className="p-3">{t('Cəmi:')}</th>
                  <th className="p-3">{t('Status')}</th>
                  <th className="p-3" />
                </tr>
              </thead>
              <tbody>
                {bookings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-text-muted">
                      {t('Hələ rezervasiya yoxdur.')}
                    </td>
                  </tr>
                ) : (
                  bookings.map((b) => (
                    <tr key={b.id} className="border-t border-border-subtle">
                      <td className="p-3 font-mono text-primary">{b.reference}</td>
                      <td className="p-3">{b.carLabel}</td>
                      <td className="p-3">
                        <div>{b.firstName} {b.lastName}</div>
                        <div className="text-text-muted text-xs">{b.phone}</div>
                      </td>
                      <td className="p-3 whitespace-nowrap">
                        {b.pickupDate} → {b.returnDate}
                      </td>
                      <td className="p-3 font-semibold">{b.totalPrice} AZN</td>
                      <td className="p-3">
                        <select
                          value={b.status}
                          onChange={(e) =>
                            updateBookingStatus(b.id, e.target.value as StoredBooking['status'])
                          }
                          className="bg-background border border-border-subtle rounded-lg px-2 py-1"
                        >
                          {['PENDING', 'CONFIRMED', 'PAID', 'ACTIVE', 'COMPLETED', 'CANCELLED'].map(
                            (s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            )
                          )}
                        </select>
                      </td>
                      <td className="p-3">
                        <button
                          onClick={() => deleteBooking(b.id)}
                          className="text-red-400 text-xs hover:underline"
                        >
                          {t('Sil')}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'cars' && (
          <div>
            <div className="flex flex-wrap gap-3 mb-6">
              <button
                onClick={() => startEdit()}
                className="rounded-xl bg-primary text-background px-4 py-2 text-sm font-bold"
              >
                {t('Yeni avtomobil')}
              </button>
              <button
                onClick={() => {
                  if (confirm(t('Defolt parkı bərpa etmək istəyirsiniz?'))) resetCarsToDefault();
                }}
                className="rounded-xl border border-border-subtle px-4 py-2 text-sm"
              >
                {t('Defoltu bərpa et')}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              {cars.map((car) => (
                <div key={car.id} className="rounded-2xl border border-border-subtle bg-surface p-4 flex gap-4">
                  <img src={car.images[0]} alt="" className="w-24 h-20 object-cover rounded-xl" />
                  <div className="flex-1 min-w-0">
                    <div className="font-bold truncate">
                      {car.brand} {car.model}
                    </div>
                    <div className="text-sm text-text-muted">
                      {car.pricePerDay} AZN / {t('gün')} · {car.available ? t('Mövcuddur') : t('Mövcud deyil')}
                    </div>
                    <div className="flex gap-3 mt-2">
                      <button onClick={() => startEdit(car)} className="text-xs text-primary hover:underline">
                        {t('Redaktə')}
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(t('Bu avtomobili silmək istəyirsiniz?'))) deleteCar(car.id);
                        }}
                        className="text-xs text-red-400 hover:underline"
                      >
                        {t('Sil')}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {editing && (
              <form onSubmit={saveCar} className="rounded-3xl border border-border-subtle bg-surface p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                <h2 className="md:col-span-2 text-xl font-bold">
                  {t('Avtomobil redaktəsi')}
                </h2>
                {(
                  [
                    ['brand', 'Brend'],
                    ['model', 'Model'],
                    ['category', 'Kateqoriya'],
                    ['engine', 'Mühərrik'],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key}>
                    <label className="text-xs text-text-muted">{t(label)}</label>
                    <input
                      required
                      value={String(editing[key])}
                      onChange={(e) => setEditing({ ...editing, [key]: e.target.value })}
                      className="w-full bg-background border border-border-subtle rounded-xl p-2 mt-1"
                    />
                  </div>
                ))}
                <div>
                  <label className="text-xs text-text-muted">{t('İl')}</label>
                  <input
                    type="number"
                    value={editing.year}
                    onChange={(e) => setEditing({ ...editing, year: Number(e.target.value) })}
                    className="w-full bg-background border border-border-subtle rounded-xl p-2 mt-1"
                  />
                </div>
                <div>
                  <label className="text-xs text-text-muted">{t('Günlük qiymət')}</label>
                  <input
                    type="number"
                    value={editing.pricePerDay}
                    onChange={(e) => setEditing({ ...editing, pricePerDay: Number(e.target.value) })}
                    className="w-full bg-background border border-border-subtle rounded-xl p-2 mt-1"
                  />
                </div>
                <div>
                  <label className="text-xs text-text-muted">{t('Depozit:')}</label>
                  <input
                    type="number"
                    value={editing.deposit}
                    onChange={(e) => setEditing({ ...editing, deposit: Number(e.target.value) })}
                    className="w-full bg-background border border-border-subtle rounded-xl p-2 mt-1"
                  />
                </div>
                <div>
                  <label className="text-xs text-text-muted">{t('Minimum icarə müddəti:')}</label>
                  <input
                    type="number"
                    min={1}
                    value={editing.minimumRentalDays}
                    onChange={(e) =>
                      setEditing({ ...editing, minimumRentalDays: Number(e.target.value) })
                    }
                    className="w-full bg-background border border-border-subtle rounded-xl p-2 mt-1"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="text-xs text-text-muted">{t('Şəkil URL')}</label>
                  <input
                    value={editing.images[0] || ''}
                    onChange={(e) => setEditing({ ...editing, images: [e.target.value] })}
                    className="w-full bg-background border border-border-subtle rounded-xl p-2 mt-1"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="text-xs text-text-muted">{t('Özəlliklər')} (comma)</label>
                  <input
                    value={featuresText}
                    onChange={(e) => setFeaturesText(e.target.value)}
                    className="w-full bg-background border border-border-subtle rounded-xl p-2 mt-1"
                  />
                </div>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={editing.available}
                    onChange={(e) => setEditing({ ...editing, available: e.target.checked })}
                  />
                  {t('Mövcuddur')}
                </label>
                <div className="md:col-span-2 flex gap-3">
                  <button type="submit" className="rounded-xl bg-primary text-background px-5 py-2 font-bold">
                    {t('Yadda saxla')}
                  </button>
                  <button type="button" onClick={() => setEditing(null)} className="rounded-xl border border-border-subtle px-5 py-2">
                    {t('Ləğv et')}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
