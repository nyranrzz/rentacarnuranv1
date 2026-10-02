import { Car } from '../types';
import { business } from '../config/business';

const img = (id: number, extra = '') =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1200${extra}`;

export const mockCars: Car[] = [
  {
    id: '1',
    brand: 'BMW',
    model: '5 Series',
    year: 2025,
    category: 'Sedan',
    transmission: 'Automatic',
    fuel: 'Petrol',
    seats: 5,
    engine: '2.0L TwinPower Turbo',
    pricePerDay: 180,
    images: [img(170811), img(244206), img(112460)],
    features: ['Bluetooth', 'Apple CarPlay', 'Android Auto', 'Cruise Control', 'Parking Sensors', 'Rear Camera', 'Climate Control', 'Navigation', 'Leather Seats'],
    minimumRentalDays: 1,
    deposit: 500,
    mileageLimit: 250,
    extraKmPrice: 0.30,
    available: true,
  },
  {
    id: '2',
    brand: 'Mercedes-Benz',
    model: 'E-Class',
    year: 2024,
    category: 'Luxury',
    transmission: 'Automatic',
    fuel: 'Petrol',
    seats: 5,
    engine: '2.0L Turbo',
    pricePerDay: 200,
    images: [img(120049)],
    features: ['Burmester Audio', 'Apple CarPlay', 'Ambient Lighting', 'Cruise Control', '360 Camera', 'Climate Control', 'Navigation'],
    minimumRentalDays: 2,
    deposit: 600,
    mileageLimit: 250,
    extraKmPrice: 0.40,
    available: true,
  },
  {
    id: '3',
    brand: 'Mercedes-Benz',
    model: 'G-Class',
    year: 2024,
    category: 'SUV',
    transmission: 'Automatic',
    fuel: 'Petrol',
    seats: 5,
    engine: '4.0L V8 Biturbo',
    pricePerDay: 450,
    images: [img(116675)],
    features: ['4x4', 'Premium Audio', 'Apple CarPlay', 'Sunroof', '360 Camera', 'Leather Seats', 'Navigation'],
    minimumRentalDays: 3,
    deposit: 1500,
    mileageLimit: 200,
    extraKmPrice: 1.00,
    available: true,
  },
  {
    id: '4',
    brand: 'Toyota',
    model: 'Land Cruiser',
    year: 2023,
    category: 'SUV',
    transmission: 'Automatic',
    fuel: 'Petrol',
    seats: 7,
    engine: '3.5L V6 Twin Turbo',
    pricePerDay: 300,
    images: [img(1638459)],
    features: ['7 Seats', '4WD', 'Rear Camera', 'Cruise Control', 'Climate Control', 'Off-road modes'],
    minimumRentalDays: 2,
    deposit: 800,
    mileageLimit: 300,
    extraKmPrice: 0.50,
    available: true,
  },
  {
    id: '5',
    brand: 'Porsche',
    model: '911 Carrera',
    year: 2023,
    category: 'Sport',
    transmission: 'Automatic',
    fuel: 'Petrol',
    seats: 2,
    engine: '3.0L Twin-Turbo Flat-6',
    pricePerDay: 600,
    images: [img(3802510)],
    features: ['Sport Chrono', 'Bose Audio', 'Apple CarPlay', 'Rear Camera', 'Navigation', 'Leather Seats'],
    minimumRentalDays: 2,
    deposit: 2000,
    mileageLimit: 150,
    extraKmPrice: 2.00,
    available: true,
  },
  {
    id: '6',
    brand: 'Tesla',
    model: 'Model 3',
    year: 2024,
    category: 'Electric',
    transmission: 'Automatic',
    fuel: 'Electric',
    seats: 5,
    engine: 'Dual Motor',
    pricePerDay: 150,
    images: [img(3729464)],
    features: ['Autopilot', 'Premium Connectivity', 'Glass Roof', 'Wireless Charging', 'Navigation', 'Heated Seats'],
    minimumRentalDays: 1,
    deposit: 400,
    mileageLimit: 250,
    extraKmPrice: 0.30,
    available: true,
  },
  {
    id: '7',
    brand: 'Hyundai',
    model: 'Elantra',
    year: 2023,
    category: 'Economy',
    transmission: 'Automatic',
    fuel: 'Petrol',
    seats: 5,
    engine: '1.6L',
    pricePerDay: 70,
    images: [img(210019)],
    features: ['Bluetooth', 'Apple CarPlay', 'Rear Camera', 'Cruise Control', 'Climate Control'],
    minimumRentalDays: 1,
    deposit: 300,
    mileageLimit: 250,
    extraKmPrice: 0.20,
    available: true,
  },
  {
    id: '8',
    brand: 'Kia',
    model: 'Sportage',
    year: 2024,
    category: 'SUV',
    transmission: 'Automatic',
    fuel: 'Petrol',
    seats: 5,
    engine: '2.0L',
    pricePerDay: 110,
    images: [img(1006563)],
    features: ['Panoramic Sunroof', 'Apple CarPlay', 'Android Auto', 'Rear Camera', 'Cruise Control', 'Climate Control'],
    minimumRentalDays: 1,
    deposit: 400,
    mileageLimit: 250,
    extraKmPrice: 0.25,
    available: true,
  },
];

export const locations = [
  'Bakı şəhəri',
  'Heydər Əliyev Beynəlxalq Aeroportu',
  'Gəncə şəhəri',
  'Qəbələ şəhəri',
];

/**
 * Pick-up points that are not serving yet but will open in the future. Kept
 * visible in the selector so customers can see they are coming, but they can
 * never be chosen.
 */
export const comingSoonLocations = ['Gəncə şəhəri', 'Qəbələ şəhəri'];

export const isComingSoonLocation = (name: string) => comingSoonLocations.includes(name);

/**
 * Baku is the only city where the customer can choose *how* the car reaches
 * them: collect it at the branch for free, or have it delivered to an address
 * for a flat fee.
 */
export const BAKU_LOCATION = 'Bakı şəhəri';

export const isBakuLocation = (name: string) => name === BAKU_LOCATION;

export type HandoverMode = 'branch' | 'address';

export interface HandoverOption {
  id: HandoverMode;
  /** Azerbaijani source label — translate with `t()` where it is rendered. */
  label: string;
  /** One-line sales pitch shown in the roomier variant. */
  description: string;
  fee: number;
}

export const handoverOptions: HandoverOption[] = [
  {
    id: 'branch',
    label: 'Filialdan götürmə',
    description: 'Filialımızdan götürün — əlavə ödəniş yoxdur.',
    fee: 0,
  },
  {
    id: 'address',
    label: 'Ünvana təslim',
    description: 'Avtomobili göstərdiyiniz ünvana çatdırırıq.',
    fee: business.servicePrices.addressDelivery,
  },
];

// The old photo-card destination list is gone: the destinations section now
// renders the map (see AzerbaijanMap), so those image URLs were dead weight.

export const HERO_IMAGE =
  'https://images.pexels.com/photos/3802510/pexels-photo-3802510.jpeg?auto=compress&cs=tinysrgb&w=2000';
export const CTA_IMAGE =
  'https://images.pexels.com/photos/244206/pexels-photo-244206.jpeg?auto=compress&cs=tinysrgb&w=1600';
