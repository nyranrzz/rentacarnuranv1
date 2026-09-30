export interface Car {
  id: string;
  brand: string;
  model: string;
  year: number;
  category: string;
  transmission: 'Automatic' | 'Manual';
  fuel: 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid';
  seats: number;
  engine: string;
  pricePerDay: number;
  images: string[];
  features: string[];
  minimumRentalDays: number;
  deposit: number;
  mileageLimit: number;
  extraKmPrice: number;
  available: boolean;
}

export interface ReservationDetails {
  carId: string;
  pickupLocation: string;
  pickupDate: string;
  returnDate: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  documentId: string;
  age: number;
  additionalServices: {
    airportDelivery: boolean;
    additionalDriver: boolean;
    childSeat: boolean;
    fullInsurance: boolean;
    gps: boolean;
  };
  flightNumber?: string;
  totalPrice: number;
  status: 'PENDING' | 'CONFIRMED' | 'PAID' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
}
