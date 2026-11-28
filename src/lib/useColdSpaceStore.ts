import { useEffect, useState } from 'react';
import {
  AuthRepo,
  BookingRepo,
  FacilityRepo,
  LogisticsRepo,
  SensorRepo,
  subscribeStore,
} from './repo/coldspaceRepo';

export function useColdSpaceStore() {
  const [, setTick] = useState(0);

  useEffect(() => {
    return subscribeStore(() => setTick((n) => n + 1));
  }, []);

  return {
    facilities: FacilityRepo.getAll(),
    bookings: BookingRepo.getAll(),
    sensors: SensorRepo.getSensors(),
    alerts: SensorRepo.getAlerts(),
    logistics: LogisticsRepo.getAll(),
    notifications: LogisticsRepo.getNotifications(),
    currentUser: AuthRepo.getCurrentUser(),
  };
}
