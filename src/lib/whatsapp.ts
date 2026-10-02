import { business } from '../config/business';
import { handoverOptions, type HandoverMode } from '../data/mockData';
import type { Car } from '../types';
import type { PriceBreakdown, ServicesSelection } from './pricing';

export interface BookingPayload {
  reference: string;
  car: Car;
  pickupLocation: string;
  /** Only set for Baku: branch pick-up (free) or delivery to an address. */
  handover?: HandoverMode;
  deliveryAddress?: string;
  pickupDate: string;
  returnDate: string;
  personal: {
    firstName: string;
    lastName: string;
    phone: string;
    email: string;
    documentId: string;
    age: string;
  };
  services: ServicesSelection;
  flightNumber?: string;
  price: PriceBreakdown;
}

export function buildWhatsAppBookingMessage(payload: BookingPayload): string {
  const extras: string[] = [];
  if (payload.services.airportDelivery) extras.push('Aeroport çatdırılma');
  if (payload.services.fullInsurance) extras.push('Tam sığorta');
  if (payload.services.additionalDriver) extras.push('Əlavə sürücü');
  if (payload.services.childSeat) extras.push('Uşaq oturacağı');
  if (payload.services.gps) extras.push('GPS');

  const lines = [
    `🚗 *Yeni rezervasiya — ${business.name}*`,
    `№ ${payload.reference}`,
    '',
    `*Avtomobil:* ${payload.car.brand} ${payload.car.model} (${payload.car.year})`,
    `*Tarixlər:* ${payload.pickupDate} → ${payload.returnDate} (${payload.price.days} gün)`,
    `*Məkan:* ${payload.pickupLocation}`,
    payload.handover
      ? `*Təhvil:* ${handoverOptions.find((option) => option.id === payload.handover)?.label}`
      : null,
    payload.deliveryAddress ? `*Ünvan:* ${payload.deliveryAddress}` : null,
    payload.flightNumber ? `*Uçuş №:* ${payload.flightNumber}` : null,
    '',
    `*Müştəri:* ${payload.personal.firstName} ${payload.personal.lastName}`,
    `*Telefon:* ${payload.personal.phone}`,
    `*Email:* ${payload.personal.email}`,
    `*Vəsiqə/FİN:* ${payload.personal.documentId}`,
    `*Yaş:* ${payload.personal.age}`,
    '',
    extras.length ? `*Əlavələr:* ${extras.join(', ')}` : '*Əlavələr:* yox',
    payload.price.discountPercent
      ? `*Endirim:* ${payload.price.discountPercent}% (−${payload.price.discountAmount} AZN)`
      : null,
    `*İcarə:* ${payload.price.rentalTotal} AZN`,
    `*Əlavə xidmətlər:* ${payload.price.servicesTotal} AZN`,
    payload.price.deliveryFee ? `*Ünvana təslim:* ${payload.price.deliveryFee} AZN` : null,
    `*Cəmi:* ${payload.price.total} AZN`,
    `*Depozit:* ${payload.price.deposit} AZN (götürəndə)`,
  ];

  return lines.filter((line) => line !== null).join('\n');
}

export function openWhatsApp(message: string, phone = business.whatsappPhone): void {
  const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

export async function submitToFormspree(payload: BookingPayload): Promise<boolean> {
  if (!business.formspreeEndpoint) return false;
  try {
    const res = await fetch(business.formspreeEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        _subject: `Rezervasiya ${payload.reference} — ${payload.car.brand} ${payload.car.model}`,
        reference: payload.reference,
        car: `${payload.car.brand} ${payload.car.model}`,
        pickupDate: payload.pickupDate,
        returnDate: payload.returnDate,
        location: payload.pickupLocation,
        handover: payload.handover
          ? handoverOptions.find((option) => option.id === payload.handover)?.label
          : '',
        deliveryAddress: payload.deliveryAddress || '',
        flightNumber: payload.flightNumber || '',
        name: `${payload.personal.firstName} ${payload.personal.lastName}`,
        phone: payload.personal.phone,
        email: payload.personal.email,
        documentId: payload.personal.documentId,
        age: payload.personal.age,
        total: `${payload.price.total} AZN`,
        deposit: `${payload.price.deposit} AZN`,
        message: buildWhatsAppBookingMessage(payload),
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
