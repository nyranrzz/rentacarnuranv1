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
  total: number;
  deposit: number;
}

export function calculatePrice(
  car: Car,
  days: number,
  services: ServicesSelection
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

  return {
    days: safeDays,
    dailyRate: car.pricePerDay,
    rentalSubtotal,
    discountPercent,
    discountAmount,
    rentalTotal,
    servicesTotal,
    total: rentalTotal + servicesTotal,
    deposit: car.deposit,
  };
}
