import { business } from '../config/business';
import type { Car } from '../types';

export function calculateRentalDays(pickup: string, returnDate: string): number {
  if (!pickup || !returnDate) return 0;
  const start = new Date(pickup);
  const end = new Date(returnDate);
  const diff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 0;
}

export function getDiscountPercent(days: number): number {
  for (const tier of business.discountTiers) {
    if (days >= tier.minDays) return tier.percent;
  }
  return 0;
}

export interface ServicesSelection {
  airportDelivery: boolean;
  additionalDriver: boolean;
  childSeat: boolean;
  fullInsurance: boolean;
  gps: boolean;
}

export interface PriceBreakdown {
  days: number;
  dailyRate: number;
  rentalSubtotal: number;
  discountPercent: number;
  discountAmount: number;
  rentalTotal: number;
  servicesTotal: number;
  /** Flat fee for delivering the car to an address instead of the branch. */
  deliveryFee: number;
  total: number;
  deposit: number;
}

/**
 * Extra, non-optional charges that depend on where the car is handed over.
 * Collecting the car from the branch is always free, so only the address
 * delivery needs to be modelled.
 */
export interface RentalOptions {
  addressDelivery?: boolean;
}

export function calculatePrice(
  car: Car,
  days: number,
  services: ServicesSelection,
  options: RentalOptions = {}
): PriceBreakdown {
  const safeDays = Math.max(days, 1);
  const rentalSubtotal = car.pricePerDay * safeDays;
  const discountPercent = getDiscountPercent(safeDays);
  const discountAmount = Math.round((rentalSubtotal * discountPercent) / 100);
  const rentalTotal = rentalSubtotal - discountAmount;

  const sp = business.servicePrices;
  let servicesTotal = 0;
  if (services.airportDelivery) servicesTotal += sp.airportDelivery;
  if (services.additionalDriver) servicesTotal += sp.additionalDriverPerDay * safeDays;
  if (services.childSeat) servicesTotal += sp.childSeatPerDay * safeDays;
  if (services.fullInsurance) servicesTotal += sp.fullInsurancePerDay * safeDays;
  if (services.gps) servicesTotal += sp.gpsPerDay * safeDays;

  const deliveryFee = options.addressDelivery ? sp.addressDelivery : 0;

  return {
    days: safeDays,
    dailyRate: car.pricePerDay,
    rentalSubtotal,
    discountPercent,
    discountAmount,
    rentalTotal,
    servicesTotal,
    deliveryFee,
    total: rentalTotal + servicesTotal + deliveryFee,
    deposit: car.deposit,
  };
}
