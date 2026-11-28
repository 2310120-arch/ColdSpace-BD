import {
  DEMO_CREDENTIALS,
  SEED_ALERTS,
  SEED_BOOKINGS,
  SEED_FACILITIES,
  SEED_LOGISTICS,
  SEED_NOTIFICATIONS,
  SEED_SENSORS,
  generateSimulatedReadings,
} from '../../data/seed';
import {
  Booking,
  BookingStatus,
  ConditionAlert,
  Facility,
  LogisticsRequest,
  NotificationItem,
  SensorDevice,
  SensorReading,
  UserProfile,
} from '../../types/coldspace';

const STORAGE_KEY = 'coldspace_bd_state_v1';

interface ColdSpaceStoreState {
  facilities: Facility[];
  bookings: Booking[];
  sensors: SensorDevice[];
  readings: SensorReading[];
  alerts: ConditionAlert[];
  logistics: LogisticsRequest[];
  notifications: NotificationItem[];
  currentUser: UserProfile | null;
}

function createInitialState(): ColdSpaceStoreState {
  return {
    facilities: structuredClone(SEED_FACILITIES),
    bookings: structuredClone(SEED_BOOKINGS),
    sensors: structuredClone(SEED_SENSORS),
    readings: generateSimulatedReadings(),
    alerts: structuredClone(SEED_ALERTS),
    logistics: structuredClone(SEED_LOGISTICS),
    notifications: structuredClone(SEED_NOTIFICATIONS),
    currentUser: null,
  };
}

function loadState(): ColdSpaceStoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as ColdSpaceStoreState;
    if (!parsed.facilities || !parsed.sensors || !parsed.readings) {
      throw new Error('Incomplete store');
    }
    return parsed;
  } catch {
    const initial = createInitialState();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    } catch {
      // ignore storage quota errors
    }
    return initial;
  }
}

function saveState(state: ColdSpaceStoreState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

type Listener = () => void;
const listeners = new Set<Listener>();

function notifyListeners() {
  listeners.forEach((fn) => fn());
}

export function subscribeStore(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Repository interfaces (allows swapping seed store for Supabase/API seamlessly)
export const FacilityRepo = {
  getAll(): Facility[] {
    return loadState().facilities;
  },
  getById(id: string): Facility | undefined {
    return loadState().facilities.find((f) => f.id === id || f.slug === id);
  },
  getByOwner(ownerId: string): Facility[] {
    const state = loadState();
    return state.facilities.filter((f) => f.ownerId === ownerId || ownerId === 'usr-adm-01');
  },
};

export const AuthRepo = {
  getCurrentUser(): UserProfile | null {
    return loadState().currentUser;
  },
  loginWithEmail(email: string, password: string): { ok: true; user: UserProfile } | { ok: false; error: string } {
    const normalized = email.trim().toLowerCase();
    const record = DEMO_CREDENTIALS[normalized];
    if (record) {
      if (password !== record.password) {
        return { ok: false, error: 'Incorrect password for demo account. Use "demo-coldspace".' };
      }
      const state = loadState();
      state.currentUser = record.profile;
      saveState(state);
      notifyListeners();
      return { ok: true, user: record.profile };
    }
    return { ok: false, error: 'No demo account matched that email. Choose one of the documented demo credentials below.' };
  },
  loginDemoRole(email: string): UserProfile | null {
    const record = DEMO_CREDENTIALS[email];
    if (!record) return null;
    const state = loadState();
    state.currentUser = record.profile;
    saveState(state);
    notifyListeners();
    return record.profile;
  },
  signupDemoUser(payload: { name: string; email: string; phone: string; organization: string; district: string; role: 'customer' | 'owner' }): UserProfile {
    const state = loadState();
    const user: UserProfile = {
      id: `usr-${Date.now()}`,
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      organization: payload.organization || 'Independent Business',
      district: payload.district || 'Dhaka',
      role: payload.role,
      isDemo: true,
    };
    state.currentUser = user;
    saveState(state);
    notifyListeners();
    return user;
  },
  updateProfile(updates: Partial<UserProfile>): UserProfile | null {
    const state = loadState();
    if (!state.currentUser) return null;
    state.currentUser = { ...state.currentUser, ...updates };
    saveState(state);
    notifyListeners();
    return state.currentUser;
  },
  logout() {
    const state = loadState();
    state.currentUser = null;
    saveState(state);
    notifyListeners();
  },
};

export const BookingRepo = {
  getAll(): Booking[] {
    return loadState().bookings;
  },
  getForUser(userId: string): Booking[] {
    return loadState().bookings.filter((b) => b.userId === userId);
  },
  getForOwner(ownerId: string): Booking[] {
    const state = loadState();
    const ownedFacilityIds = new Set(
      state.facilities.filter((f) => f.ownerId === ownerId || ownerId === 'usr-adm-01').map((f) => f.id)
    );
    return state.bookings.filter((b) => ownedFacilityIds.has(b.facilityId));
  },
  create(input: Omit<Booking, 'id' | 'reference' | 'status' | 'createdAt' | 'events' | 'isDemo'>): Booking {
    const state = loadState();
    const refNum = Math.floor(100 + Math.random() * 899);
    const booking: Booking = {
      ...input,
      id: `bk-${Date.now()}`,
      reference: `CS-2611-${refNum}`,
      status: 'pending',
      createdAt: new Date().toISOString(),
      isDemo: true,
      events: [
        {
          id: `ev-${Date.now()}`,
          label: 'Booking request submitted (Demo)',
          timestamp: new Date().toISOString(),
          actor: input.customerName,
        },
      ],
    };

    // Reserve capacity on the selected unit
    const fac = state.facilities.find((f) => f.id === input.facilityId);
    const unit = fac?.units.find((u) => u.id === input.unitId);
    if (unit) {
      unit.capacityAvailable = Math.max(0, unit.capacityAvailable - input.quantity);
    }

    state.bookings = [booking, ...state.bookings];
    state.notifications = [
      {
        id: `not-${Date.now()}`,
        userId: input.userId,
        title: `Booking ${booking.reference} Submitted`,
        body: `Reserved ${input.quantity} ${input.unitLabel} at ${input.facilityName}. Pending facility confirmation.`,
        category: 'booking',
        createdAt: new Date().toISOString(),
        read: false,
      },
      ...state.notifications,
    ];
    saveState(state);
    notifyListeners();
    return booking;
  },
  updateStatus(bookingId: string, status: BookingStatus, actorName: string): Booking | undefined {
    const state = loadState();
    const booking = state.bookings.find((b) => b.id === bookingId);
    if (!booking) return undefined;

    const previousStatus = booking.status;
    booking.status = status;
    booking.events.push({
      id: `ev-${Date.now()}`,
      label: status === 'approved' ? 'Approved by facility owner' : status === 'declined' ? 'Declined by facility owner' : `Updated to ${status}`,
      timestamp: new Date().toISOString(),
      actor: actorName,
    });

    // If declined from pending/active, restore capacity
    if (status === 'declined' && previousStatus !== 'declined') {
      const fac = state.facilities.find((f) => f.id === booking.facilityId);
      const unit = fac?.units.find((u) => u.id === booking.unitId);
      if (unit) {
        unit.capacityAvailable = Math.min(unit.capacityTotal, unit.capacityAvailable + booking.quantity);
      }
    }

    saveState(state);
    notifyListeners();
    return booking;
  },
};

export const SensorRepo = {
  getSensors(facilityId?: string): SensorDevice[] {
    const sensors = loadState().sensors;
    return facilityId ? sensors.filter((s) => s.facilityId === facilityId) : sensors;
  },
  getReadings(deviceId: string): SensorReading[] {
    return loadState()
      .readings.filter((r) => r.deviceId === deviceId)
      .sort((a, b) => new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime());
  },
  getLatestReading(deviceId: string): SensorReading | undefined {
    const list = this.getReadings(deviceId);
    return list[list.length - 1];
  },
  getAlerts(facilityId?: string): ConditionAlert[] {
    const alerts = loadState().alerts;
    return facilityId ? alerts.filter((a) => a.facilityId === facilityId) : alerts;
  },
  acknowledgeAlert(alertId: string) {
    const state = loadState();
    const alert = state.alerts.find((a) => a.id === alertId);
    if (alert) {
      alert.acknowledged = true;
      saveState(state);
      notifyListeners();
    }
  },
  appendSimulatedTick(triggerExcursionForDeviceId?: string): SensorReading[] {
    const state = loadState();
    const now = new Date().toISOString();
    const newReadings: SensorReading[] = [];

    for (const sensor of state.sensors) {
      if (sensor.status === 'offline' && !triggerExcursionForDeviceId) continue;

      const midTemp = (sensor.targetTempMin + sensor.targetTempMax) / 2;
      const midHum = (sensor.targetHumidityMin + sensor.targetHumidityMax) / 2;
      const jitterT = (Math.random() - 0.5) * 1.1;
      const jitterH = (Math.random() - 0.5) * 3.0;
      const excursionBump = triggerExcursionForDeviceId === sensor.id ? 3.8 : 0;

      const temperature = Number((midTemp + jitterT + excursionBump).toFixed(1));
      const humidity = Number(Math.min(98, Math.max(40, midHum + jitterH)).toFixed(1));

      const reading: SensorReading = {
        id: `rd-${sensor.id}-${Date.now()}`,
        deviceId: sensor.id,
        facilityId: sensor.facilityId,
        temperature,
        humidity,
        recordedAt: now,
        isSimulated: true,
      };
      state.readings.push(reading);
      newReadings.push(reading);

      if (temperature > sensor.targetTempMax || temperature < sensor.targetTempMin) {
        const fac = state.facilities.find((f) => f.id === sensor.facilityId);
        state.alerts.unshift({
          id: `alt-${Date.now()}-${sensor.code}`,
          deviceId: sensor.id,
          facilityId: sensor.facilityId,
          facilityName: fac?.name ?? 'ColdSpace Facility',
          zoneLabel: sensor.zoneLabel,
          severity: temperature > sensor.targetTempMax + 2 ? 'critical' : 'warning',
          message: `Simulated reading ${temperature}°C crossed target band (${sensor.targetTempMin}°C to ${sensor.targetTempMax}°C).`,
          recordedAt: now,
          acknowledged: false,
          isSimulated: true,
        });
      }
    }

    // Cap reading history per device to keep localStorage lightweight
    if (state.readings.length > 900) {
      state.readings = state.readings.slice(-700);
    }

    saveState(state);
    notifyListeners();
    return newReadings;
  },
};

export const LogisticsRepo = {
  getAll(): LogisticsRequest[] {
    return loadState().logistics;
  },
  getForUser(userId: string): LogisticsRequest[] {
    return loadState().logistics.filter((l) => l.userId === userId);
  },
  create(input: Omit<LogisticsRequest, 'id' | 'status' | 'isDemo'>): LogisticsRequest {
    const state = loadState();
    const request: LogisticsRequest = {
      ...input,
      id: `log-${Date.now()}`,
      status: 'requested',
      isDemo: true,
    };
    state.logistics = [request, ...state.logistics];
    state.notifications = [
      {
        id: `not-${Date.now()}`,
        userId: input.userId,
        title: `MoveSmart Pickup Requested (${input.bookingReference})`,
        body: `${input.vehicleType} scheduled for ${input.scheduledDate} from ${input.pickupLocation}.`,
        category: 'logistics',
        createdAt: new Date().toISOString(),
        read: false,
      },
      ...state.notifications,
    ];
    saveState(state);
    notifyListeners();
    return request;
  },
  getNotifications(userId?: string): NotificationItem[] {
    const all = loadState().notifications;
    return userId ? all.filter((n) => n.userId === userId) : all;
  },
  markAllNotificationsRead(userId: string) {
    const state = loadState();
    state.notifications = state.notifications.map((n) => (n.userId === userId ? { ...n, read: true } : n));
    saveState(state);
    notifyListeners();
  },
  resetDemoState() {
    const initial = createInitialState();
    saveState(initial);
    notifyListeners();
  },
};
