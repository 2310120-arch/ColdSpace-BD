import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, CheckCircle2, ClipboardCheck, Plus, ThermometerSnowflake, Truck } from 'lucide-react';
import { CATEGORY_LABELS, formatBdt } from '../lib/pricing';
import { AuthRepo, LogisticsRepo, SensorRepo } from '../lib/repo/coldspaceRepo';
import { useColdSpaceStore } from '../lib/useColdSpaceStore';
import { DashboardShell } from '../components/layout/DashboardShell';
import { Button, EmptyState, FormField, Input, Select, useToast } from '../components/ui/Primitives';

export const CustomerDashboardPage: React.FC = () => {
  const location = useLocation();
  const { bookings, logistics, notifications, facilities, currentUser } = useColdSpaceStore();
  const { pushToast } = useToast();

  const activeUser = currentUser || {
    id: 'usr-cust-01',
    name: 'Tariqul Islam',
    email: 'customer@coldspace.bd',
    phone: '+880 1711-004821',
    role: 'customer' as const,
    organization: 'Padma Fresh Agro Traders',
    district: 'Bogura',
    isDemo: true,
  };

  const userBookings = bookings.filter((b) => b.userId === activeUser.id || b.customerEmail === activeUser.email);
  const userLogistics = logistics.filter((l) => l.userId === activeUser.id);
  const userNotifications = notifications.filter((n) => n.userId === activeUser.id);

  const subSection = location.pathname.replace('/dashboard', '').replace('/', '') || 'overview';

  // Logistics quick form state
  const [pickupLoc, setPickupLoc] = useState('Bogura Collection Center');
  const [destLoc, setDestLoc] = useState(facilities[0]?.name || 'Savar Multi-Chamber Cold Hub');
  const [schedDate, setSchedDate] = useState('2026-12-03');
  const [vehicleType, setVehicleType] = useState<'Chilled Van (2°C–8°C)' | 'Reefer Truck (-18°C)' | 'Insulated Crate Carrier'>(
    'Chilled Van (2°C–8°C)'
  );
  const [cargoSummary, setCargoSummary] = useState('8 MT Fresh Vegetables');

  // Profile form state
  const [profileName, setProfileName] = useState(activeUser.name);
  const [profileOrg, setProfileOrg] = useState(activeUser.organization);
  const [profilePhone, setProfilePhone] = useState(activeUser.phone);
  const [profileDistrict, setProfileDistrict] = useState(activeUser.district);

  const boguraSensorReading = SensorRepo.getLatestReading('sen-bogura-01');

  const handleCreateLogistics = (e: React.FormEvent) => {
    e.preventDefault();
    LogisticsRepo.create({
      bookingId: userBookings[0]?.id || 'bk-custom',
      bookingReference: userBookings[0]?.reference || 'CS-NEW-REQ',
      userId: activeUser.id,
      type: 'pickup',
      pickupLocation: pickupLoc,
      destinationLocation: destLoc,
      scheduledDate: schedDate,
      cargoSummary,
      vehicleType,
      estimatedFeeBdt: 11200,
    });
    pushToast('MoveSmart transport request submitted (Demo)', 'success');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    AuthRepo.updateProfile({
      name: profileName,
      organization: profileOrg,
      phone: profilePhone,
      district: profileDistrict,
    });
    pushToast('Demo profile updated', 'success');
  };

  const statusTone = (status: string) => {
    if (status === 'active' || status === 'approved' || status === 'delivered') return 'text-[#0F766E]';
    if (status === 'pending' || status === 'requested' || status === 'in_transit') return 'text-[#B45309]';
    if (status === 'declined') return 'text-[#DC2626]';
    return 'text-[#64748B]';
  };

  return (
    <DashboardShell mode="customer" breadcrumb={`Customer / ${subSection}`}>
      <div className="space-y-8">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#142B45]">
              Welcome, {activeUser.name}
            </h1>
            <p className="text-sm text-[#64748B] mt-0.5">
              {activeUser.organization} · {activeUser.district} · Demo customer workspace
            </p>
          </div>
          <Link
            to="/storage"
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[#142B45] text-white text-sm font-medium hover:bg-[#1E3A5F] whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            New Storage Booking
          </Link>
        </div>

        {/* OVERVIEW */}
        {subSection === 'overview' && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5">
                <div className="text-xs text-[#64748B]">Active &amp; Pending Bookings</div>
                <div className="font-display text-2xl font-bold text-[#142B45] tabular-nums mt-1">
                  {userBookings.filter((b) => b.status === 'active' || b.status === 'pending' || b.status === 'approved').length}
                </div>
                <div className="text-xs text-[#0F766E] mt-1">Demo records</div>
              </div>
              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5">
                <div className="text-xs text-[#64748B]">Stored Volume</div>
                <div className="font-display text-2xl font-bold text-[#142B45] tabular-nums mt-1">
                  {userBookings
                    .filter((b) => b.status === 'active' || b.status === 'approved')
                    .reduce((acc, b) => acc + b.quantity, 0)}{' '}
                  MT
                </div>
                <div className="text-xs text-[#64748B] mt-1">Across regional chambers</div>
              </div>
              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5">
                <div className="text-xs text-[#64748B]">MoveSmart Shipments</div>
                <div className="font-display text-2xl font-bold text-[#142B45] tabular-nums mt-1">
                  {userLogistics.length}
                </div>
                <div className="text-xs text-[#0284C7] mt-1">Pickup &amp; delivery jobs</div>
              </div>
              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5">
                <div className="text-xs text-[#64748B]">Chamber Condition (Simulated)</div>
                <div className="font-mono text-2xl font-bold text-[#0F766E] tabular-nums mt-1">
                  +{boguraSensorReading?.temperature ?? 3.4}°C
                </div>
                <div className="text-xs text-[#64748B] mt-1">
                  {boguraSensorReading?.humidity ?? 89}% RH · Simulated data
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Active Bookings Card */}
              <div className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-lg font-bold text-[#142B45]">Recent Bookings</h2>
                  <Link to="/dashboard/bookings" className="text-xs font-semibold text-[#0284C7] hover:underline">
                    View all
                  </Link>
                </div>
                {userBookings.length === 0 ? (
                  <EmptyState
                    title="No bookings yet"
                    description="Explore cold-storage facilities across Bangladesh to reserve space."
                    actionLabel="Find Storage"
                    onAction={() => {}}
                  />
                ) : (
                  <div className="divide-y divide-[#E2E8F0]">
                    {userBookings.slice(0, 4).map((b) => (
                      <div key={b.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 text-xs">
                            <span className="font-mono font-semibold text-[#142B45]">{b.reference}</span>
                            <span aria-hidden="true">·</span>
                            <span className={`font-semibold capitalize ${statusTone(b.status)}`}>{b.status}</span>
                          </div>
                          <div className="font-semibold text-sm text-[#1E293B] mt-0.5">{b.facilityName}</div>
                          <div className="text-xs text-[#64748B] tabular-nums">
                            {b.quantity} {b.unitLabel} ({CATEGORY_LABELS[b.category]}) · {b.startDate} to {b.endDate}
                          </div>
                        </div>
                        <div className="text-left sm:text-right">
                          <div className="font-mono text-sm font-bold text-[#142B45] tabular-nums">
                            {formatBdt(b.estimatedPrice)}
                          </div>
                          <div className="text-[11px] text-[#64748B]">Demo estimate</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Mini Condition Card */}
              <div className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-2xl p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs mb-3">
                    <span className="font-semibold text-[#142B45] inline-flex items-center gap-1.5">
                      <ThermometerSnowflake className="w-4 h-4 text-[#0284C7]" />
                      ColdTrack Snapshot
                    </span>
                    <span className="text-[#0284C7] font-medium">Simulated data</span>
                  </div>
                  <div className="bg-[#F4F8FB] border border-[#E2E8F0] rounded-xl p-4 space-y-2">
                    <div className="text-xs text-[#64748B]">Bogura Northern Agro Cold Hub</div>
                    <div className="font-mono text-2xl font-bold text-[#142B45] tabular-nums">
                      +{boguraSensorReading?.temperature ?? 3.4}°C / {boguraSensorReading?.humidity ?? 89}% RH
                    </div>
                    <div className="text-xs text-[#0F766E] font-medium">Zone 1 within +2°C to +5°C target</div>
                  </div>
                </div>
                <Link
                  to="/monitoring"
                  className="inline-flex items-center justify-center h-10 rounded-lg border border-[#CBD5E1] text-xs font-semibold text-[#142B45] hover:bg-[#F4F8FB] mt-5"
                >
                  Open Live ColdTrack Monitor
                </Link>
              </div>
            </div>
          </>
        )}

        {/* BOOKINGS HISTORY TABLE */}
        {subSection === 'bookings' && (
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6">
            <h2 className="font-display text-lg font-bold text-[#142B45] mb-4">All Bookings (Demo Data)</h2>
            {userBookings.length === 0 ? (
              <EmptyState
                title="No bookings found"
                description="Once you submit a reservation, it will appear here with reference tracking."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-xs font-semibold text-[#64748B]">
                      <th className="py-3 pr-4">Reference</th>
                      <th className="py-3 pr-4">Facility &amp; Chamber</th>
                      <th className="py-3 pr-4">Category</th>
                      <th className="py-3 pr-4">Quantity</th>
                      <th className="py-3 pr-4">Dates</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3 text-right">Estimate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {userBookings.map((b) => (
                      <tr key={b.id} className="hover:bg-[#F8FAFC]">
                        <td className="py-3.5 pr-4 font-mono text-xs font-semibold text-[#142B45]">{b.reference}</td>
                        <td className="py-3.5 pr-4">
                          <div className="font-semibold text-[#142B45]">{b.facilityName}</div>
                          <div className="text-xs text-[#64748B]">{b.unitName}</div>
                        </td>
                        <td className="py-3.5 pr-4 text-[#475569]">{CATEGORY_LABELS[b.category]}</td>
                        <td className="py-3.5 pr-4 tabular-nums font-medium">
                          {b.quantity} {b.unitLabel}
                        </td>
                        <td className="py-3.5 pr-4 tabular-nums text-xs text-[#475569]">
                          {b.startDate} → {b.endDate}
                        </td>
                        <td className={`py-3.5 pr-4 text-xs font-semibold capitalize ${statusTone(b.status)}`}>
                          {b.status}
                        </td>
                        <td className="py-3.5 text-right font-mono font-semibold text-[#142B45] tabular-nums">
                          {formatBdt(b.estimatedPrice)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* LOGISTICS REQUESTS */}
        {subSection === 'logistics' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-[#142B45]">MoveSmart Transport Requests</h2>
                <span className="text-xs text-[#64748B]">Demo logistics queue</span>
              </div>
              {userLogistics.length === 0 ? (
                <EmptyState
                  title="No logistics requests yet"
                  description="Use the request form to schedule refrigerated pickup or market delivery."
                  icon={<Truck className="w-6 h-6" />}
                />
              ) : (
                <div className="space-y-3">
                  {userLogistics.map((item) => (
                    <div key={item.id} className="border border-[#E2E8F0] rounded-xl p-4 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono font-semibold text-[#142B45]">
                          {item.bookingReference} · {item.vehicleType}
                        </span>
                        <span className={`font-semibold capitalize ${statusTone(item.status)}`}>
                          {item.status.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-[#1E293B]">
                        {item.pickupLocation} → {item.destinationLocation}
                      </div>
                      <div className="flex items-center justify-between text-xs text-[#64748B] tabular-nums">
                        <span>{item.cargoSummary} · {item.scheduledDate}</span>
                        <span className="font-mono font-semibold text-[#142B45]">
                          Est. {formatBdt(item.estimatedFeeBdt)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <form
              onSubmit={handleCreateLogistics}
              className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-4"
            >
              <h2 className="font-display text-lg font-bold text-[#142B45]">Request Refrigerated Pickup</h2>
              <FormField label="Pickup Location" htmlFor="log-pickup" required>
                <Input id="log-pickup" value={pickupLoc} onChange={(e) => setPickupLoc(e.target.value)} required />
              </FormField>
              <FormField label="Destination Facility" htmlFor="log-dest" required>
                <Select id="log-dest" value={destLoc} onChange={(e) => setDestLoc(e.target.value)}>
                  {facilities.map((f) => (
                    <option key={f.id} value={f.name}>
                      {f.name} ({f.district})
                    </option>
                  ))}
                </Select>
              </FormField>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FormField label="Scheduled Date" htmlFor="log-date" required>
                  <Input id="log-date" type="date" value={schedDate} onChange={(e) => setSchedDate(e.target.value)} />
                </FormField>
                <FormField label="Cargo Summary" htmlFor="log-cargo" required>
                  <Input id="log-cargo" value={cargoSummary} onChange={(e) => setCargoSummary(e.target.value)} />
                </FormField>
              </div>
              <FormField label="Vehicle Class" htmlFor="log-vehicle">
                <Select
                  id="log-vehicle"
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value as typeof vehicleType)}
                >
                  <option value="Chilled Van (2°C–8°C)">Chilled Van (2°C–8°C)</option>
                  <option value="Reefer Truck (-18°C)">Reefer Truck (-18°C)</option>
                  <option value="Insulated Crate Carrier">Insulated Crate Carrier</option>
                </Select>
              </FormField>
              <Button type="submit" variant="primary" size="md" className="w-full">
                Submit MoveSmart Request
              </Button>
            </form>
          </div>
        )}

        {/* NOTIFICATIONS */}
        {subSection === 'notifications' && (
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#142B45]">Notifications</h2>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  LogisticsRepo.markAllNotificationsRead(activeUser.id);
                  pushToast('Marked all notifications as read', 'info');
                }}
              >
                <CheckCircle2 className="w-4 h-4" />
                Mark all read
              </Button>
            </div>
            {userNotifications.length === 0 ? (
              <EmptyState
                title="No notifications"
                description="Booking confirmations, MoveSmart updates, and ColdTrack notices appear here."
                icon={<Bell className="w-6 h-6" />}
              />
            ) : (
              <div className="divide-y divide-[#E2E8F0]">
                {userNotifications.map((n) => (
                  <div key={n.id} className="py-3.5 flex items-start justify-between gap-4">
                    <div>
                      <div className="text-sm font-semibold text-[#142B45]">
                        {n.title}
                        {!n.read && <span className="ml-2 text-xs text-[#0284C7]">· Unread</span>}
                      </div>
                      <p className="text-xs text-[#475569] mt-1">{n.body}</p>
                    </div>
                    <span className="text-[11px] text-[#64748B] shrink-0 tabular-nums">
                      {new Date(n.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PROFILE */}
        {subSection === 'profile' && (
          <form onSubmit={handleSaveProfile} className="bg-white border border-[#E2E8F0] rounded-2xl p-6 max-w-xl space-y-4">
            <h2 className="font-display text-lg font-bold text-[#142B45]">Business Profile (Demo)</h2>
            <FormField label="Full Name" htmlFor="prof-name">
              <Input id="prof-name" value={profileName} onChange={(e) => setProfileName(e.target.value)} />
            </FormField>
            <FormField label="Organization / Farm Name" htmlFor="prof-org">
              <Input id="prof-org" value={profileOrg} onChange={(e) => setProfileOrg(e.target.value)} />
            </FormField>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Phone" htmlFor="prof-phone">
                <Input id="prof-phone" value={profilePhone} onChange={(e) => setProfilePhone(e.target.value)} />
              </FormField>
              <FormField label="Primary District" htmlFor="prof-district">
                <Input id="prof-district" value={profileDistrict} onChange={(e) => setProfileDistrict(e.target.value)} />
              </FormField>
            </div>
            <Button type="submit" variant="primary" size="md">
              <ClipboardCheck className="w-4 h-4" />
              Save Profile Changes
            </Button>
          </form>
        )}
      </div>
    </DashboardShell>
  );
};
