import { AvailabilityStatus, Facility, ProductCategory, StorageUnit } from '../types/coldspace';

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  fish: 'Fish & Seafood',
  vegetables: 'Vegetables & Potatoes',
  fruits: 'Fruits & Produce',
  dairy: 'Dairy & Beverages',
  frozen: 'Deep Frozen Goods',
  other: 'Processed & Other',
};

export function calculateDaysBetween(startDate: string, endDate: string): number {
  if (!startDate || !endDate) return 0;
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffMs = end.getTime() - start.getTime();
  if (Number.isNaN(diffMs) || diffMs <= 0) return 0;
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export interface PriceBreakdown {
  days: number;
  unitRate: number;
  baseStorageCost: number;
  handlingFee: number;
  platformFee: number;
  totalBdt: number;
}

export function estimateBookingPrice(
  unit: Pick<StorageUnit, 'pricePerUnitPerDay'>,
  quantity: number,
  startDate: string,
  endDate: string
): PriceBreakdown {
  const days = Math.max(0, calculateDaysBetween(startDate, endDate));
  const safeQty = Math.max(0, quantity);
  const baseStorageCost = Math.round(unit.pricePerUnitPerDay * safeQty * days);
  const handlingFee = safeQty > 0 && days > 0 ? Math.round(safeQty * 180) : 0;
  const platformFee = Math.round(baseStorageCost * 0.04);
  const totalBdt = baseStorageCost + handlingFee + platformFee;

  return {
    days,
    unitRate: unit.pricePerUnitPerDay,
    baseStorageCost,
    handlingFee,
    platformFee,
    totalBdt,
  };
}

export function formatBdt(amount: number): string {
  return `৳${amount.toLocaleString('en-BD')}`;
}

export function getFacilityCapacitySummary(facility: Facility) {
  const total = facility.units.reduce((acc, u) => acc + u.capacityTotal, 0);
  const available = facility.units.reduce((acc, u) => acc + u.capacityAvailable, 0);
  const occupied = Math.max(0, total - available);
  const occupancyPct = total > 0 ? Math.round((occupied / total) * 100) : 0;

  let status: AvailabilityStatus = 'available';
  if (available <= 0) status = 'full';
  else if (available / total <= 0.22) status = 'limited';

  const minTemp = Math.min(...facility.units.map((u) => u.tempMin));
  const maxTemp = Math.max(...facility.units.map((u) => u.tempMax));
  const minPrice = Math.min(...facility.units.map((u) => u.pricePerUnitPerDay));

  return {
    total,
    available,
    occupied,
    occupancyPct,
    status,
    minTemp,
    maxTemp,
    minPrice,
  };
}
