import { business } from '../config/business';
import { calculateRentalDays } from './pricing';

export function normalizePhone(phone: string): string {
  return phone.replace(/[\s\-()]/g, '');
}

export function isValidAzerbaijanPhone(phone: string): boolean {
  const cleaned = normalizePhone(phone);
  // +994XXXXXXXXX or 994XXXXXXXXX or 0XXXXXXXXX (local mobile)
  return /^(\+?994|0)?(50|51|55|70|77|99|10)\d{7}$/.test(cleaned);
}

export function formatPhoneForDisplay(phone: string): string {
  const cleaned = normalizePhone(phone).replace(/^\+/, '');
  if (cleaned.startsWith('994') && cleaned.length === 12) {
    return `+${cleaned.slice(0, 3)} ${cleaned.slice(3, 5)} ${cleaned.slice(5, 8)} ${cleaned.slice(8, 10)} ${cleaned.slice(10)}`;
  }
  return phone;
}

export function toWhatsAppDigits(phone: string): string {
  let cleaned = normalizePhone(phone).replace(/^\+/, '');
  if (cleaned.startsWith('0') && cleaned.length === 10) {
    cleaned = `994${cleaned.slice(1)}`;
  }
  return cleaned;
}

export interface DateStepErrors extends Record<string, string | undefined> {
  pickup?: string;
  return?: string;
  location?: string;
  availability?: string;
}

export function validateDateStep(input: {
  pickup: string;
  return: string;
  location: string;
  minimumRentalDays: number;
  isAvailable: boolean;
}): DateStepErrors {
  const errors: DateStepErrors = {};
  const today = new Date().toISOString().slice(0, 10);

  if (!input.location) errors.location = 'Götürmə yeri seçilməlidir.';
  if (!input.pickup) errors.pickup = 'Götürmə tarixi tələb olunur.';
  else if (input.pickup < today) errors.pickup = 'Götürmə tarixi keçmiş ola bilməz.';

  if (!input.return) errors.return = 'Qaytarma tarixi tələb olunur.';
  else if (input.pickup && input.return <= input.pickup) {
    errors.return = 'Qaytarma tarixi götürmə tarixindən sonra olmalıdır.';
  }

  if (input.pickup && input.return && !errors.pickup && !errors.return) {
    const days = calculateRentalDays(input.pickup, input.return);
    if (days < input.minimumRentalDays) {
      errors.return = `MINIMUM_DAYS:${input.minimumRentalDays}`;
    }
  }

  if (!input.isAvailable) {
    errors.availability = 'Bu tarixlərdə avtomobil mövcud deyil.';
  }

  return errors;
}

export interface PersonalErrors extends Record<string, string | undefined> {
  firstName?: string;
  lastName?: string;
  phone?: string;
  email?: string;
  documentId?: string;
  age?: string;
}

export function validatePersonalInfo(info: {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  documentId: string;
  age: string;
}): PersonalErrors {
  const errors: PersonalErrors = {};
  if (!info.firstName.trim() || info.firstName.trim().length < 2) {
    errors.firstName = 'Ad ən azı 2 simvol olmalıdır.';
  }
  if (!info.lastName.trim() || info.lastName.trim().length < 2) {
    errors.lastName = 'Soyad ən azı 2 simvol olmalıdır.';
  }
  if (!isValidAzerbaijanPhone(info.phone)) {
    errors.phone = 'Düzgün Azərbaycan mobil nömrəsi daxil edin (məs: +994 50 123 45 67).';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(info.email.trim())) {
    errors.email = 'Düzgün email daxil edin.';
  }
  if (!info.documentId.trim() || info.documentId.trim().length < 5) {
    errors.documentId = 'Sürücülük vəsiqəsi / FİN tələb olunur.';
  }
  const age = Number(info.age);
  if (!info.age || Number.isNaN(age) || age < business.minDriverAge) {
    errors.age = `MIN_AGE:${business.minDriverAge}`;
  }
  return errors;
}

export function hasErrors(errors: Record<string, string | undefined>): boolean {
  return Object.values(errors).some(Boolean);
}
