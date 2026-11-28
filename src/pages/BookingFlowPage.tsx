import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Truck } from 'lucide-react';
import { CATEGORY_LABELS, estimateBookingPrice, formatBdt } from '../lib/pricing';
import { BookingRepo, LogisticsRepo } from '../lib/repo/coldspaceRepo';
import { useColdSpaceStore } from '../lib/useColdSpaceStore';
import { Booking, ProductCategory } from '../types/coldspace';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';
import { Button, EmptyState, FormField, Input, Select, Stepper, useToast } from '../components/ui/Primitives';

export const BookingFlowPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { facilities, currentUser } = useColdSpaceStore();
  const { pushToast } = useToast();

  const facility = facilities.find((f) => f.id === id || f.slug === id);

  const initialUnitId =
    searchParams.get('unitId') ||
    facility?.units.find((u) => u.capacityAvailable > 0)?.id ||
    facility?.units[0]?.id ||
    '';

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [unitId, setUnitId] = useState(initialUnitId);
  const [category, setCategory] = useState<ProductCategory>(
    facility?.units.find((u) => u.id === initialUnitId)?.category || 'vegetables'
  );
  const [quantity, setQuantity] = useState(Math.max(1, Number(searchParams.get('qty')) || 5));
  const [startDate, setStartDate] = useState(searchParams.get('start') || '2026-12-01');
  const [endDate, setEndDate] = useState(searchParams.get('end') || '2026-12-15');

  const [customerName, setCustomerName] = useState(currentUser?.name || 'Tariqul Islam');
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone || '+880 1711-004821');
  const [customerEmail, setCustomerEmail] = useState(currentUser?.email || 'customer@coldspace.bd');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [logisticsRequested, setLogisticsRequested] = useState(false);

  const selectedUnit = useMemo(
    () => facility?.units.find((u) => u.id === unitId) || facility?.units[0],
    [facility, unitId]
  );

  if (!facility || !selectedUnit) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F4F8FB]">
        <Navbar />
        <main className="flex-1 max-w-[900px] w-full mx-auto px-4 py-16">
          <EmptyState
            title="Storage facility not found"
            description="Select a valid facility from the directory before starting a reservation."
            actionLabel="Browse Storage"
            onAction={() => navigate('/storage')}
          />
        </main>
        <Footer />
      </div>
    );
  }

  const estimate = estimateBookingPrice(selectedUnit, quantity, startDate, endDate);

  const validateStep1 = () => {
    const nextErrors: Record<string, string> = {};
    if (quantity < 1) nextErrors.quantity = 'Enter at least 1 unit.';
    if (quantity > selectedUnit.capacityAvailable) {
      nextErrors.quantity = `Only ${selectedUnit.capacityAvailable} ${selectedUnit.unit} available in this chamber.`;
    }
    if (!startDate) nextErrors.startDate = 'Select a check-in date.';
    if (!endDate) nextErrors.endDate = 'Select a release date.';
    if (startDate && endDate && estimate.days <= 0) {
      nextErrors.endDate = 'End date must be at least 1 day after start date.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const validateStep2 = () => {
    const nextErrors: Record<string, string> = {};
    if (!customerName.trim()) nextErrors.customerName = 'Contact name is required.';
    if (!customerPhone.trim() || customerPhone.trim().length < 8) {
      nextErrors.customerPhone = 'Valid Bangladesh phone number is required.';
    }
    if (!customerEmail.trim() || !customerEmail.includes('@')) {
      nextErrors.customerEmail = 'Valid email address is required.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleConfirmBooking = () => {
    if (!validateStep2()) return;
    const created = BookingRepo.create({
      userId: currentUser?.id || 'usr-cust-01',
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail: customerEmail.trim(),
      facilityId: facility.id,
      facilityName: facility.name,
      unitId: selectedUnit.id,
      unitName: selectedUnit.name,
      category,
      quantity,
      unitLabel: selectedUnit.unit,
      startDate,
      endDate,
      days: estimate.days,
      estimatedPrice: estimate.totalBdt,
      notes: notes.trim() || undefined,
    });
    setConfirmedBooking(created);
    setStep(3);
    pushToast(`Booking ${created.reference} confirmed (Demo)`, 'success');
  };

  const handleRequestLogistics = () => {
    if (!confirmedBooking || logisticsRequested) return;
    LogisticsRepo.create({
      bookingId: confirmedBooking.id,
      bookingReference: confirmedBooking.reference,
      userId: confirmedBooking.userId,
      type: 'pickup',
      pickupLocation: `${currentUser?.district || 'Regional'} Collection Hub`,
      destinationLocation: facility.name,
      scheduledDate: confirmedBooking.startDate,
      cargoSummary: `${confirmedBooking.quantity} ${confirmedBooking.unitLabel} ${CATEGORY_LABELS[confirmedBooking.category]}`,
      vehicleType: selectedUnit.tempMax <= -10 ? 'Reefer Truck (-18°C)' : 'Chilled Van (2°C–8°C)',
      estimatedFeeBdt: 9500 + confirmedBooking.quantity * 350,
    });
    setLogisticsRequested(true);
    pushToast('MoveSmart pickup request submitted', 'success');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F8FB]">
      <Navbar />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        <div className="mb-6 flex items-center justify-between gap-4">
          <Link
            to={`/storage/${facility.id}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#142B45]"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Facility
          </Link>
          <span className="text-xs font-medium text-[#64748B]">Demo booking flow · No real payment charged</span>
        </div>

        {/* Stepper Header */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 mb-8">
          <div className="grid grid-cols-3 gap-4">
            {[
              { num: 1, title: '1. Storage Details' },
              { num: 2, title: '2. Contact & Review' },
              { num: 3, title: '3. Confirmation' },
            ].map((s) => {
              const active = step === s.num;
              const done = step > s.num;
              return (
                <div key={s.num} className="flex items-center gap-2.5">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      done
                        ? 'bg-[#0F766E] text-white'
                        : active
                        ? 'bg-[#142B45] text-white'
                        : 'bg-[#E2E8F0] text-[#64748B]'
                    }`}
                  >
                    {done ? '✓' : s.num}
                  </div>
                  <span
                    className={`text-xs sm:text-sm font-semibold truncate ${
                      active || done ? 'text-[#142B45]' : 'text-[#64748B]'
                    }`}
                  >
                    {s.title}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Form / Confirmation Column */}
          <div className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-card">
            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <h1 className="font-display text-2xl font-bold text-[#142B45]">
                    Configure Storage Reservation
                  </h1>
                  <p className="text-sm text-[#64748B] mt-1">
                    Choose your chamber zone, cargo category, quantity, and reservation window.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <FormField label="Chamber Unit" htmlFor="bk-unit" required>
                    <Select
                      id="bk-unit"
                      value={unitId}
                      onChange={(e) => {
                        const nextId = e.target.value;
                        setUnitId(nextId);
                        const found = facility.units.find((u) => u.id === nextId);
                        if (found) setCategory(found.category);
                      }}
                    >
                      {facility.units.map((u) => (
                        <option key={u.id} value={u.id} disabled={u.capacityAvailable <= 0}>
                          {u.name} ({u.capacityAvailable} {u.unit} free · {formatBdt(u.pricePerUnitPerDay)}/day)
                        </option>
                      ))}
                    </Select>
                  </FormField>

                  <FormField label="Product Category" htmlFor="bk-category" required>
                    <Select
                      id="bk-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as ProductCategory)}
                    >
                      {(Object.keys(CATEGORY_LABELS) as ProductCategory[]).map((cat) => (
                        <option key={cat} value={cat}>
                          {CATEGORY_LABELS[cat]}
                        </option>
                      ))}
                    </Select>
                  </FormField>
                </div>

                <FormField
                  label={`Quantity (${selectedUnit.unit})`}
                  htmlFor="bk-qty"
                  error={errors.quantity}
                  helperText={`Maximum available in this chamber: ${selectedUnit.capacityAvailable} ${selectedUnit.unit}`}
                  required
                >
                  <Stepper
                    id="bk-qty"
                    value={quantity}
                    min={1}
                    max={Math.max(1, selectedUnit.capacityAvailable)}
                    unit={selectedUnit.unit}
                    onChange={(val) => {
                      setQuantity(val);
                      setErrors((prev) => ({ ...prev, quantity: '' }));
                    }}
                  />
                </FormField>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <FormField label="Check-In Date" htmlFor="bk-start" error={errors.startDate} required>
                    <Input
                      id="bk-start"
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                    />
                  </FormField>
                  <FormField label="Release Date" htmlFor="bk-end" error={errors.endDate} required>
                    <Input
                      id="bk-end"
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                    />
                  </FormField>
                </div>

                <div className="pt-4 border-t border-[#E2E8F0] flex justify-end">
                  <Button
                    type="button"
                    variant="primary"
                    size="lg"
                    onClick={() => {
                      if (validateStep1()) setStep(2);
                    }}
                  >
                    Continue to Contact &amp; Review
                  </Button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <h1 className="font-display text-2xl font-bold text-[#142B45]">
                    Customer Details &amp; Review
                  </h1>
                  <p className="text-sm text-[#64748B] mt-1">
                    Provide receiving contact info for gate check-in and ColdTrack notifications.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <FormField label="Full Name" htmlFor="bk-name" error={errors.customerName} required>
                    <Input
                      id="bk-name"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g., Tariqul Islam"
                    />
                  </FormField>
                  <FormField label="Mobile Number" htmlFor="bk-phone" error={errors.customerPhone} required>
                    <Input
                      id="bk-phone"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+880 17XX-XXXXXX"
                    />
                  </FormField>
                </div>

                <FormField label="Email Address" htmlFor="bk-email" error={errors.customerEmail} required>
                  <Input
                    id="bk-email"
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="name@company.com"
                  />
                </FormField>

                <FormField
                  label="Packaging & Handling Notes (Optional)"
                  htmlFor="bk-notes"
                  helperText="Mention palletization, ventilated crates, or morning dock preferences."
                >
                  <textarea
                    id="bk-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g., 400 ventilated 25kg crates requiring pre-cooling dock"
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white p-3 text-sm text-[#1E293B] focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#38BDF8]/25"
                  />
                </FormField>

                <div className="bg-[#F4F8FB] border border-[#E2E8F0] rounded-xl p-4 text-sm space-y-1.5">
                  <div className="font-semibold text-[#142B45]">Reservation Review</div>
                  <div className="text-[#475569]">
                    {facility.name} · {selectedUnit.name}
                  </div>
                  <div className="text-[#475569] tabular-nums">
                    {quantity} {selectedUnit.unit} of {CATEGORY_LABELS[category]} · {startDate} to {endDate} ({estimate.days} days)
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
                  <Button type="button" variant="ghost" size="lg" onClick={() => setStep(1)}>
                    Back to Details
                  </Button>
                  <Button type="button" variant="primary" size="lg" onClick={handleConfirmBooking}>
                    Confirm Demo Booking
                  </Button>
                </div>
              </div>
            )}

            {step === 3 && confirmedBooking && (
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#CCFBF1] text-[#0F766E] flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
                      Demo Booking Confirmed
                    </p>
                    <h1 className="font-display text-2xl font-bold text-[#142B45] mt-1">
                      Reference {confirmedBooking.reference}
                    </h1>
                    <p className="text-sm text-[#475569] mt-1">
                      Your reservation is saved in the demo workspace and visible to the facility owner console.
                    </p>
                  </div>
                </div>

                <div className="bg-[#F4F8FB] border border-[#E2E8F0] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="text-xs text-[#64748B]">Facility &amp; Chamber</div>
                    <div className="font-semibold text-[#142B45] mt-0.5">{confirmedBooking.facilityName}</div>
                    <div className="text-xs text-[#475569]">{confirmedBooking.unitName}</div>
                  </div>
                  <div>
                    <div className="text-xs text-[#64748B]">Reserved Space</div>
                    <div className="font-semibold text-[#142B45] tabular-nums mt-0.5">
                      {confirmedBooking.quantity} {confirmedBooking.unitLabel} · {CATEGORY_LABELS[confirmedBooking.category]}
                    </div>
                    <div className="text-xs text-[#475569] tabular-nums">
                      {confirmedBooking.startDate} to {confirmedBooking.endDate} ({confirmedBooking.days} days)
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#64748B]">Estimated Total (Demo)</div>
                    <div className="font-mono font-bold text-[#142B45] text-base tabular-nums mt-0.5">
                      {formatBdt(confirmedBooking.estimatedPrice)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#64748B]">Status</div>
                    <div className="font-semibold text-[#B45309] mt-0.5">Pending Facility Approval</div>
                  </div>
                </div>

                <div className="border border-[#E2E8F0] rounded-xl p-5 space-y-2">
                  <h2 className="font-display text-base font-bold text-[#142B45]">Next Steps</h2>
                  <ol className="list-decimal list-inside text-sm text-[#475569] space-y-1.5">
                    <li>Facility manager reviews and approves chamber allocation in the Owner Console.</li>
                    <li>Optional: request MoveSmart refrigerated transport from your collection point.</li>
                    <li>Track simulated chamber temperature and humidity inside ColdTrack.</li>
                  </ol>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Button
                    type="button"
                    variant={logisticsRequested ? 'teal' : 'ghost'}
                    size="lg"
                    disabled={logisticsRequested}
                    onClick={handleRequestLogistics}
                  >
                    <Truck className="w-4 h-4" />
                    {logisticsRequested ? 'MoveSmart Pickup Requested' : 'Request Logistics'}
                  </Button>
                  <Button type="button" variant="primary" size="lg" onClick={() => navigate('/dashboard/bookings')}>
                    Go to Dashboard
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Persistent Summary Sidebar */}
          <aside className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-card space-y-4 lg:sticky lg:top-24">
            <div className="flex items-center justify-between text-xs text-[#64748B]">
              <span>Booking Summary</span>
              <span className="font-semibold text-[#0F766E]">Demo listing</span>
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#142B45]">{facility.name}</h2>
              <p className="text-xs text-[#64748B] mt-0.5">{selectedUnit.name}</p>
            </div>

            <div className="pt-3 border-t border-[#E2E8F0] space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Temperature Band</span>
                <span className="font-medium text-[#142B45] tabular-nums">
                  {selectedUnit.tempMin}°C to {selectedUnit.tempMax}°C
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Quantity</span>
                <span className="font-medium text-[#142B45] tabular-nums">
                  {quantity} {selectedUnit.unit}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Duration</span>
                <span className="font-medium text-[#142B45] tabular-nums">{estimate.days} days</span>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E2E8F0] space-y-2 text-xs bg-[#F4F8FB] p-4 rounded-xl">
              <div className="flex justify-between text-[#475569]">
                <span>Storage base</span>
                <span className="tabular-nums font-medium">{formatBdt(estimate.baseStorageCost)}</span>
              </div>
              <div className="flex justify-between text-[#475569]">
                <span>Handling fee</span>
                <span className="tabular-nums font-medium">{formatBdt(estimate.handlingFee)}</span>
              </div>
              <div className="flex justify-between text-[#475569]">
                <span>Platform fee (4%)</span>
                <span className="tabular-nums font-medium">{formatBdt(estimate.platformFee)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-[#142B45] pt-2 border-t border-[#E2E8F0]">
                <span>Estimated Total</span>
                <span className="tabular-nums">{formatBdt(estimate.totalBdt)}</span>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
};
