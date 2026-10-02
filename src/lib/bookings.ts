import type { Car, ReservationDetails } from '../types';
import { mockCars, type HandoverMode } from '../data/mockData';

const BOOKINGS_KEY = 'nuran-bookings';
const CARS_KEY = 'nuran-cars-v2';
const BOOKINGS_EVENT = 'nuran-bookings-changed';
const CARS_EVENT = 'nuran-cars-changed';

/**
 * A booking as kept in this browser's localStorage. It holds personal data
 * (name, phone, email, licence/ID), so it must stay on the customer's device —
 * nothing here is ever uploaded, and the admin panel only sees its own browser.
 * A server-side store with real access control is the next step.
 */
export interface StoredBooking extends ReservationDetails {
  id: string;
  reference: string;
  createdAt: string;
  carLabel: string;
  flightNumber?: string;
  /** Baku only: `branch` (free) or `address` (flat delivery fee). */
  handover?: HandoverMode;
  deliveryAddress?: string;
  discountPercent?: number;
  discountAmount?: number;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown, event: string) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Quota exceeded, or storage blocked (private mode / hardened browser).
    // Never let a persistence failure break the booking flow — the WhatsApp
    // and Formspree paths still carry the booking to the team.
  }
  window.dispatchEvent(new Event(event));
}

export function getBookings(): StoredBooking[] {
  return readJson<StoredBooking[]>(BOOKINGS_KEY, []);
}

export function saveBooking(booking: StoredBooking): void {
  const all = getBookings();
  all.unshift(booking);
  writeJson(BOOKINGS_KEY, all, BOOKINGS_EVENT);
}

export function updateBookingStatus(id: string, status: StoredBooking['status']): void {
  const all = getBookings().map((b) => (b.id === id ? { ...b, status } : b));
  writeJson(BOOKINGS_KEY, all, BOOKINGS_EVENT);
}

export function deleteBooking(id: string): void {
  writeJson(BOOKINGS_KEY, getBookings().filter((b) => b.id !== id), BOOKINGS_EVENT);
}

export function datesOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string
): boolean {
  // Ranges [start, end) — return day is free for next pickup
  return aStart < bEnd && bStart < aEnd;
}

export function isCarAvailableForDates(
  carId: string,
  pickup: string,
  returnDate: string,
  excludeBookingId?: string
): boolean {
  if (!pickup || !returnDate) return true;
  const active = getBookings().filter(
    (b) =>
      b.carId === carId &&
      b.id !== excludeBookingId &&
      (b.status === 'PENDING' || b.status === 'CONFIRMED' || b.status === 'PAID' || b.status === 'ACTIVE')
  );
  return !active.some((b) => datesOverlap(pickup, returnDate, b.pickupDate, b.returnDate));
}

export function getCars(): Car[] {
  const stored = readJson<Car[] | null>(CARS_KEY, null);
  if (!stored || stored.length === 0) return [...mockCars];
  return stored;
}

export function saveCars(cars: Car[]): void {
  writeJson(CARS_KEY, cars, CARS_EVENT);
}

export function upsertCar(car: Car): void {
  const cars = getCars();
  const idx = cars.findIndex((c) => c.id === car.id);
  if (idx >= 0) cars[idx] = car;
  else cars.push(car);
  saveCars(cars);
}

export function deleteCar(id: string): void {
  saveCars(getCars().filter((c) => c.id !== id));
}

export function resetCarsToDefault(): void {
  saveCars([...mockCars]);
}

export function subscribeBookings(cb: () => void): () => void {
  window.addEventListener(BOOKINGS_EVENT, cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener(BOOKINGS_EVENT, cb);
    window.removeEventListener('storage', cb);
  };
}

export function subscribeCars(cb: () => void): () => void {
  window.addEventListener(CARS_EVENT, cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener(CARS_EVENT, cb);
    window.removeEventListener('storage', cb);
  };
}

export function generateBookingReference(): string {
  const n = Math.floor(100000 + Math.random() * 900000);
  return `AZR-${n}`;
}
