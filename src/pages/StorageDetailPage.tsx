import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldAlert,
  ThermometerSnowflake,
  X,
  Zap,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  estimateBookingPrice,
  formatBdt,
  getFacilityCapacitySummary,
} from '../lib/pricing';
import { SensorRepo } from '../lib/repo/coldspaceRepo';
import { useColdSpaceStore } from '../lib/useColdSpaceStore';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';
import { BangladeshMap } from '../components/ui/BangladeshMap';
import { Button, EmptyState, FacilityImage, Stepper } from '../components/ui/Primitives';

export const StorageDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { facilities } = useColdSpaceStore();

  const facility = facilities.find((f) => f.id === id || f.slug === id);

  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const defaultUnit = facility?.units.find((u) => u.capacityAvailable > 0) || facility?.units[0];
  const [selectedUnitId, setSelectedUnitId] = useState(defaultUnit?.id || '');
  const [quantity, setQuantity] = useState(5);
  const [startDate, setStartDate] = useState('2026-12-01');
  const [endDate, setEndDate] = useState('2026-12-15');

  const selectedUnit = useMemo(() => {
    if (!facility) return undefined;
    return facility.units.find((u) => u.id === selectedUnitId) || facility.units[0];
  }, [facility, selectedUnitId]);

  if (!facility || !selectedUnit) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F4F8FB]">
        <Navbar />
        <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 py-16">
          <EmptyState
            title="Facility not found"
            description="This cold-storage listing may have moved or is unavailable."
            actionLabel="Browse All Facilities"
            onAction={() => navigate('/storage')}
          />
        </main>
        <Footer />
      </div>
    );
  }

  const summary = getFacilityCapacitySummary(facility);
  const sensors = SensorRepo.getSensors(facility.id);
  const primarySensor = sensors[0];
  const latestReading = primarySensor ? SensorRepo.getLatestReading(primarySensor.id) : undefined;
  const estimate = estimateBookingPrice(selectedUnit, quantity, startDate, endDate);
  const dateInvalid = estimate.days <= 0;
  const overCapacity = quantity > selectedUnit.capacityAvailable;

  const handleBookNow = () => {
    if (dateInvalid || overCapacity || selectedUnit.capacityAvailable <= 0) return;
    const params = new URLSearchParams({
      unitId: selectedUnit.id,
      qty: String(quantity),
      start: startDate,
      end: endDate,
    });
    navigate(`/book/${facility.id}?${params.toString()}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F8FB] pb-20 lg:pb-0">
      <Navbar />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-5">
          <Link
            to="/storage"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#142B45]"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Storage Discovery
          </Link>
        </div>

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
              <span className="font-semibold text-[#0F766E]">Demo listing</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#0284C7]" />
                {facility.address}
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#142B45] mt-1.5">
              {facility.name}
            </h1>
          </div>
          <div className="text-left md:text-right">
            <div className="text-xs text-[#64748B]">Total Facility Availability</div>
            <div className="font-display text-lg font-bold text-[#142B45] tabular-nums">
              {summary.available} / {summary.total} MT Available
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8 items-start">
          {/* Left 8 Columns: Gallery, Specs, Pricing, Map, Simulated Live Conditions */}
          <div className="lg:col-span-8 space-y-8">
            {/* Gallery */}
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="w-full aspect-[16/9] rounded-2xl overflow-hidden border border-[#E2E8F0] bg-[#142B45] block cursor-zoom-in"
              >
                <FacilityImage
                  src={facility.gallery[activePhotoIndex] || facility.heroImage}
                  alt={`${facility.name} view ${activePhotoIndex + 1}`}
                  title={facility.name}
                  className="w-full h-full object-cover"
                />
              </button>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {facility.gallery.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setActivePhotoIndex(idx)}
                    className={`aspect-[4/3] rounded-xl overflow-hidden border-2 cursor-pointer ${
                      activePhotoIndex === idx ? 'border-[#0284C7]' : 'border-[#E2E8F0]'
                    }`}
                  >
                    <FacilityImage
                      src={img}
                      alt={`${facility.name} thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Facility Description */}
            <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-card">
              <h2 className="font-display text-xl font-bold text-[#142B45]">Facility Overview</h2>
              <p className="text-sm sm:text-base text-[#475569] leading-relaxed mt-3">{facility.description}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 pt-5 border-t border-[#E2E8F0]">
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#0284C7] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-xs font-semibold text-[#142B45]">Access Hours</div>
                    <div className="text-sm text-[#475569]">{facility.accessHours}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Zap className="w-4 h-4 text-[#0F766E] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-xs font-semibold text-[#142B45]">Backup Power</div>
                    <div className="text-sm text-[#475569]">{facility.backupPower}</div>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-5 border-t border-[#E2E8F0]">
                <div className="text-xs font-semibold text-[#142B45] mb-2">
                  Amenities &amp; Demo Compliance Placeholders
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#475569]">
                  {facility.amenities.map((a) => (
                    <span key={a} className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#0F766E]" />
                      {a}
                    </span>
                  ))}
                  {facility.certificationsDemo.map((c) => (
                    <span key={c} className="inline-flex items-center gap-1.5 text-[#64748B]">
                      <ShieldAlert className="w-3.5 h-3.5 text-[#0284C7]" />
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </section>

            {/* Chamber Specifications & Pricing Table */}
            <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-card">
              <h2 className="font-display text-xl font-bold text-[#142B45] mb-4">
                Storage Chambers &amp; Pricing Table
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-xs font-semibold text-[#64748B]">
                      <th className="py-3 pr-4">Chamber</th>
                      <th className="py-3 pr-4">Category</th>
                      <th className="py-3 pr-4">Temp / RH</th>
                      <th className="py-3 pr-4">Available</th>
                      <th className="py-3 text-right">Rate / Day</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {facility.units.map((unit) => {
                      const isSelected = unit.id === selectedUnit.id;
                      return (
                        <tr
                          key={unit.id}
                          onClick={() => setSelectedUnitId(unit.id)}
                          className={`cursor-pointer transition-colors ${
                            isSelected ? 'bg-[#F0F9FF]' : 'hover:bg-[#F8FAFC]'
                          }`}
                        >
                          <td className="py-3.5 pr-4 font-semibold text-[#142B45]">{unit.name}</td>
                          <td className="py-3.5 pr-4 text-[#475569]">{CATEGORY_LABELS[unit.category]}</td>
                          <td className="py-3.5 pr-4 tabular-nums text-[#1E293B]">
                            {unit.tempMin}°C to {unit.tempMax}°C · {unit.humidityMin}–{unit.humidityMax}%
                          </td>
                          <td className="py-3.5 pr-4 tabular-nums font-medium text-[#0F766E]">
                            {unit.capacityAvailable} / {unit.capacityTotal} {unit.unit}
                          </td>
                          <td className="py-3.5 text-right font-bold text-[#142B45] tabular-nums">
                            {formatBdt(unit.pricePerUnitPerDay)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Simulated Live Conditions + Location */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-card flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-lg font-bold text-[#142B45]">Simulated Live Conditions</h2>
                    <span className="text-[11px] font-medium text-[#0284C7] bg-[#F0F9FF] px-2 py-0.5 rounded">
                      Simulated data
                    </span>
                  </div>
                  {primarySensor && latestReading ? (
                    <div className="mt-5 grid grid-cols-2 gap-4">
                      <div className="bg-[#F4F8FB] border border-[#E2E8F0] rounded-xl p-4">
                        <div className="text-xs text-[#64748B]">Temperature</div>
                        <div className="font-mono text-2xl font-bold text-[#142B45] tabular-nums mt-1">
                          {latestReading.temperature}°C
                        </div>
                      </div>
                      <div className="bg-[#F4F8FB] border border-[#E2E8F0] rounded-xl p-4">
                        <div className="text-xs text-[#64748B]">Humidity</div>
                        <div className="font-mono text-2xl font-bold text-[#0F766E] tabular-nums mt-1">
                          {latestReading.humidity}%
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-[#64748B] mt-4">Sensor node telemetry preview unavailable.</p>
                  )}
                </div>
                <Link
                  to={`/monitoring?facility=${facility.id}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0284C7] hover:underline mt-5"
                >
                  <Activity className="w-3.5 h-3.5" />
                  Inspect full ColdTrack history
                </Link>
              </section>

              <section className="bg-white border border-[#E2E8F0] rounded-2xl p-4 shadow-card">
                <BangladeshMap
                  facilities={[facility]}
                  selectedFacilityId={facility.id}
                  heightClass="h-56"
                />
              </section>
            </div>
          </div>

          {/* Right 4 Columns: Sticky Booking Summary Panel */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-elevated space-y-5">
            <div>
              <div className="flex items-center justify-between text-xs text-[#64748B]">
                <span>Selected Chamber</span>
                <span className="font-semibold text-[#0F766E]">Demo listing</span>
              </div>
              <div className="font-display text-lg font-bold text-[#142B45] mt-1">{selectedUnit.name}</div>
              <div className="flex items-center gap-2 text-xs text-[#475569] mt-1">
                <ThermometerSnowflake className="w-3.5 h-3.5 text-[#0284C7]" />
                <span className="tabular-nums">
                  {selectedUnit.tempMin}°C to {selectedUnit.tempMax}°C
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums font-semibold text-[#142B45]">
                  {selectedUnit.capacityAvailable} {selectedUnit.unit} free
                </span>
              </div>
            </div>

            <div className="space-y-4 pt-3 border-t border-[#E2E8F0]">
              <div>
                <label htmlFor="detail-unit" className="block text-xs font-semibold text-[#142B45] mb-1.5">
                  Chamber Zone
                </label>
                <select
                  id="detail-unit"
                  value={selectedUnit.id}
                  onChange={(e) => setSelectedUnitId(e.target.value)}
                  className="h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm"
                >
                  {facility.units.map((u) => (
                    <option key={u.id} value={u.id} disabled={u.capacityAvailable <= 0}>
                      {u.name} ({u.capacityAvailable} {u.unit} free)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="detail-qty" className="block text-xs font-semibold text-[#142B45] mb-1.5">
                  Quantity ({selectedUnit.unit})
                </label>
                <Stepper
                  id="detail-qty"
                  value={quantity}
                  min={1}
                  max={Math.max(1, selectedUnit.capacityAvailable)}
                  unit={selectedUnit.unit}
                  onChange={setQuantity}
                />
                {overCapacity && (
                  <p className="text-xs text-[#DC2626] mt-1">
                    Exceeds available chamber capacity ({selectedUnit.capacityAvailable} {selectedUnit.unit}).
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="detail-start" className="block text-xs font-semibold text-[#142B45] mb-1.5">
                    Start Date
                  </label>
                  <input
                    id="detail-start"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="h-11 w-full rounded-lg border border-[#CBD5E1] px-2.5 text-xs text-[#1E293B]"
                  />
                </div>
                <div>
                  <label htmlFor="detail-end" className="block text-xs font-semibold text-[#142B45] mb-1.5">
                    End Date
                  </label>
                  <input
                    id="detail-end"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="h-11 w-full rounded-lg border border-[#CBD5E1] px-2.5 text-xs text-[#1E293B]"
                  />
                </div>
              </div>
              {dateInvalid && (
                <p className="text-xs text-[#DC2626]">End date must be after start date.</p>
              )}
            </div>

            <div className="bg-[#F4F8FB] border border-[#E2E8F0] rounded-xl p-4 space-y-2 text-xs">
              <div className="flex justify-between text-[#475569]">
                <span>
                  {formatBdt(estimate.unitRate)} × {quantity} {selectedUnit.unit} × {estimate.days} days
                </span>
                <span className="tabular-nums font-medium">{formatBdt(estimate.baseStorageCost)}</span>
              </div>
              <div className="flex justify-between text-[#475569]">
                <span>Intake handling</span>
                <span className="tabular-nums font-medium">{formatBdt(estimate.handlingFee)}</span>
              </div>
              <div className="flex justify-between text-[#475569]">
                <span>Platform service (4%)</span>
                <span className="tabular-nums font-medium">{formatBdt(estimate.platformFee)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-[#142B45] pt-2 border-t border-[#E2E8F0]">
                <span>Estimated Total</span>
                <span className="tabular-nums">{formatBdt(estimate.totalBdt)}</span>
              </div>
            </div>

            <Button
              type="button"
              variant="primary"
              size="lg"
              className="w-full"
              disabled={dateInvalid || overCapacity || selectedUnit.capacityAvailable <= 0}
              onClick={handleBookNow}
            >
              {selectedUnit.capacityAvailable <= 0 ? 'Chamber Full' : 'Book Now'}
            </Button>
          </aside>
        </div>
      </main>

      {/* Mobile Sticky Bottom Booking Bar (kept compact <= 15% viewport height) */}
      <div className="fixed bottom-0 inset-x-0 z-30 lg:hidden bg-white border-t border-[#E2E8F0] px-4 py-3 flex items-center justify-between gap-3 shadow-elevated">
        <div>
          <div className="text-[11px] text-[#64748B]">Estimated ({estimate.days} days)</div>
          <div className="text-base font-bold text-[#142B45] tabular-nums">{formatBdt(estimate.totalBdt)}</div>
        </div>
        <Button
          type="button"
          variant="primary"
          size="md"
          disabled={dateInvalid || overCapacity || selectedUnit.capacityAvailable <= 0}
          onClick={handleBookNow}
        >
          Book Now
        </Button>
      </div>

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0C1B2E]/90 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Facility photo lightbox"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close lightbox"
            className="absolute top-4 right-4 w-11 h-11 rounded-lg bg-white/10 text-white flex items-center justify-center hover:bg-white/20 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="max-w-4xl w-full aspect-[16/10] rounded-2xl overflow-hidden bg-[#142B45]">
            <FacilityImage
              src={facility.gallery[activePhotoIndex] || facility.heroImage}
              alt={facility.name}
              className="w-full h-full object-contain"
            />
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};
