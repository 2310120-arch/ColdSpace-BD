export type UserRole = 'customer' | 'owner' | 'admin';

export type ProductCategory = 'fish' | 'vegetables' | 'fruits' | 'dairy' | 'frozen' | 'other';

export type AvailabilityStatus = 'available' | 'limited' | 'full';

export type BookingStatus = 'pending' | 'approved' | 'active' | 'completed' | 'declined';

export type SensorStatus = 'online' | 'offline' | 'low_battery';

export type AlertSeverity = 'warning' | 'critical' | 'info';

export type LogisticsStatus = 'requested' | 'assigned' | 'in_transit' | 'delivered';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  organization: string;
  district: string;
  isDemo: boolean;
}

export interface StorageUnit {
  id: string;
  facilityId: string;
  name: string;
  category: ProductCategory;
  capacityTotal: number;
  capacityAvailable: number;
  unit: 'MT' | 'Pallet' | 'Crate';
  tempMin: number;
  tempMax: number;
  humidityMin: number;
  humidityMax: number;
  pricePerUnitPerDay: number;
}

export interface Facility {
  id: string;
  name: string;
  slug: string;
  district: string;
  division: string;
  address: string;
  lat: number;
  lng: number;
  description: string;
  ownerId: string;
  isDemo: boolean;
  heroImage: string;
  gallery: string[];
  accessHours: string;
  backupPower: string;
  certificationsDemo: string[];
  amenities: string[];
  units: StorageUnit[];
}

export interface BookingEvent {
  id: string;
  label: string;
  timestamp: string;
  actor: string;
}

export interface Booking {
  id: string;
  reference: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  facilityId: string;
  facilityName: string;
  unitId: string;
  unitName: string;
  category: ProductCategory;
  quantity: number;
  unitLabel: string;
  startDate: string;
  endDate: string;
  days: number;
  estimatedPrice: number;
  notes?: string;
  status: BookingStatus;
  createdAt: string;
  events: BookingEvent[];
  isDemo: boolean;
}

export interface SensorDevice {
  id: string;
  facilityId: string;
  unitId: string;
  code: string;
  zoneLabel: string;
  status: SensorStatus;
  batteryPct: number;
  targetTempMin: number;
  targetTempMax: number;
  targetHumidityMin: number;
  targetHumidityMax: number;
}

export interface SensorReading {
  id: string;
  deviceId: string;
  facilityId: string;
  temperature: number;
  humidity: number;
  recordedAt: string;
  isSimulated: true;
}

export interface ConditionAlert {
  id: string;
  deviceId: string;
  facilityId: string;
  facilityName: string;
  zoneLabel: string;
  severity: AlertSeverity;
  message: string;
  recordedAt: string;
  acknowledged: boolean;
  isSimulated: true;
}

export interface LogisticsRequest {
  id: string;
  bookingId: string;
  bookingReference: string;
  userId: string;
  type: 'pickup' | 'delivery' | 'round_trip';
  pickupLocation: string;
  destinationLocation: string;
  scheduledDate: string;
  cargoSummary: string;
  vehicleType: 'Chilled Van (2°C–8°C)' | 'Reefer Truck (-18°C)' | 'Insulated Crate Carrier';
  status: LogisticsStatus;
  estimatedFeeBdt: number;
  isDemo: boolean;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  body: string;
  category: 'booking' | 'telemetry' | 'logistics';
  createdAt: string;
  read: boolean;
}
