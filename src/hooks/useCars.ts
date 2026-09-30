import { useEffect, useState } from 'react';
import type { Car } from '../types';
import { getCars, subscribeCars } from '../lib/bookings';

export function useCars(): Car[] {
  const [cars, setCars] = useState<Car[]>(() => getCars());

  useEffect(() => {
    const sync = () => setCars(getCars());
    return subscribeCars(sync);
  }, []);

  return cars;
}
