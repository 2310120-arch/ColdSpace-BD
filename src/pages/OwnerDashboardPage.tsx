import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Check, X } from 'lucide-react';
import { CATEGORY_LABELS, formatBdt, getFacilityCapacitySummary } from '../lib/pricing';
import { BookingRepo, SensorRepo } from '../lib/repo/coldspaceRepo';
import { useColdSpaceStore } from '../lib/useColdSpaceStore';
import { DashboardShell } from '../components/layout/DashboardShell';
import { Button, EmptyState, useToast } from '../components/ui/Primitives';

const SIMULATED_REVENUE_SERIES = [
  { month: 'Jun', revenue: 310000 },
  { month: 'Jul', revenue: 365000 },
  { month: 'Aug', revenue: 420000 },
  { month: 'Sep', revenue: 398000 },
  { month: 'Oct', revenue: 462000 },
  { month: 'Nov', revenue: 515000 },
];

export const OwnerDashboardPage: React.FC = () => {
  const location = useLocation();
  const { facilities, bookings, currentUser } = useColdSpaceStore();
  const { pushToast } = useToast();

  const ownerId = currentUser?.role === 'owner' || currentUser?.role === 'admin' ? currentUser.id : 'usr-own-01';
  const ownedFacilities = facilities.filter((f) => f.ownerId === ownerId || ownerId === 'usr-adm-01');
  const ownedFacilityIds = new Set(ownedFacilities.map((f) => f.id));
  const ownerBookings = bookings.filter((b) => ownedFacilityIds.has(b.facilityId));

  const totalCapacity = ownedFacilities.reduce((acc, f) => acc + getFacilityCapacitySummary(f).total, 0);
  const availableCapacity = ownedFacilities.reduce((acc, f) => acc + getFacilityCapacitySummary(f).available, 0);
  const occupiedCapacity = Math.max(0, totalCapacity - availableCapacity);
  const occupancyPct = totalCapacity > 0 ? Math.round((occupiedCapacity / totalCapacity) * 100) : 0;

  const occupancyChartData = ownedFacilities.map((f) => {
    const s = getFacilityCapacitySummary(f);
    return {
      name: f.district,
      occupied: s.occupied,
      available: s.available,
    };
  });

  const handleAction = (bookingId: string, action: 'approved' | 'declined') => {
    BookingRepo.updateStatus(bookingId, action, currentUser?.name || 'Nusrat Jahan');
    pushToast(
      action === 'approved' ? 'Booking approved and chamber allocated' : 'Booking declined and capacity restored',
      action === 'approved' ? 'success' : 'info'
    );
  };

  const isRequestsOnly = location.pathname === '/owner/requests';

  return (
    <DashboardShell mode="owner" breadcrumb={isRequestsOnly ? 'Owner / Booking Requests' : 'Owner / Overview'}>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#142B45]">
              Facility Owner Console
            </h1>
            <p className="text-sm text-[#64748B] mt-0.5">
              Meghna Cold Chain Logistics Ltd. · Managing {ownedFacilities.length} demo facilities
            </p>
          </div>
          <Link
            to="/monitoring"
            className="inline-flex items-center justify-center h-10 px-4 rounded-lg border border-[#CBD5E1] bg-white text-sm font-medium text-[#142B45] hover:bg-[#F4F8FB]"
          >
            ColdTrack Chamber Telemetry
          </Link>
        </div>

        {!isRequestsOnly && (
          <>
            {/* KPI Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5">
                <div className="text-xs text-[#64748B]">Total Capacity (Demo)</div>
                <div className="font-display text-2xl font-bold text-[#142B45] tabular-nums mt-1">
                  {totalCapacity} MT
                </div>
                <div className="text-xs text-[#64748B] mt-1">Across {ownedFacilities.length} hubs</div>
              </div>

              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5">
                <div className="text-xs text-[#64748B]">Available Space</div>
                <div className="font-display text-2xl font-bold text-[#0F766E] tabular-nums mt-1">
                  {availableCapacity} MT
                </div>
                <div className="text-xs text-[#64748B] mt-1">Ready for booking</div>
              </div>

              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5">
                <div className="text-xs text-[#64748B]">Current Bookings</div>
                <div className="font-display text-2xl font-bold text-[#142B45] tabular-nums mt-1">
                  {ownerBookings.length}
                </div>
                <div className="text-xs text-[#B45309] mt-1">
                  {ownerBookings.filter((b) => b.status === 'pending').length} awaiting approval
                </div>
              </div>

              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5">
                <div className="text-xs text-[#64748B]">Network Occupancy</div>
                <div className="font-display text-2xl font-bold text-[#0284C7] tabular-nums mt-1">
                  {occupancyPct}%
                </div>
                <div className="text-xs text-[#64748B] mt-1">Simulated utilization</div>
              </div>
            </div>

            {/* Occupancy & Simulated Revenue Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="font-display text-base font-bold text-[#142B45]">Occupancy by Facility (MT)</h2>
                    <p className="text-xs text-[#64748B]">Occupied vs. available capacity</p>
                  </div>
                  <span className="text-[11px] font-medium text-[#0284C7] bg-[#F0F9FF] px-2.5 py-1 rounded">
                    Simulated data
                  </span>
                </div>
                <div className="h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={occupancyChartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} />
                      <YAxis tick={{ fontSize: 12, fill: '#475569' }} />
                      <Tooltip />
                      <Bar dataKey="occupied" name="Occupied MT" stackId="a" fill="#142B45" radius={[0, 0, 4, 4]} />
                      <Bar dataKey="available" name="Available MT" stackId="a" fill="#38BDF8" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="font-display text-base font-bold text-[#142B45]">Monthly Revenue Overview (BDT)</h2>
                    <p className="text-xs text-[#64748B]">Illustrative owner earnings projection</p>
                  </div>
                  <span className="text-[11px] font-medium text-[#0284C7] bg-[#F0F9FF] px-2.5 py-1 rounded">
                    Simulated data
                  </span>
                </div>
                <div className="h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={SIMULATED_REVENUE_SERIES} margin={{ top: 8, right: 8, left: 4, bottom: 0 }}>
                      <defs>
                        <linearGradient id="revTeal" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0F766E" stopOpacity={0.28} />
                          <stop offset="95%" stopColor="#0F766E" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#475569' }} />
                      <YAxis tickFormatter={(v) => `৳${Math.round(v / 1000)}k`} tick={{ fontSize: 11, fill: '#475569' }} />
                      <Tooltip formatter={(val) => [formatBdt(Number(val ?? 0)), 'Simulated Revenue']} />
                      <Area type="monotone" dataKey="revenue" stroke="#0F766E" strokeWidth={2.2} fill="url(#revTeal)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Storage Monitoring Summary */}
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-lg font-bold text-[#142B45]">
                  Storage Monitoring Summary (Simulated Data)
                </h2>
                <Link to="/monitoring" className="text-xs font-semibold text-[#0284C7] hover:underline">
                  Full ColdTrack console
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {ownedFacilities.map((fac) => {
                  const sensor = SensorRepo.getSensors(fac.id)[0];
                  const latest = sensor ? SensorRepo.getLatestReading(sensor.id) : undefined;
                  return (
                    <div key={fac.id} className="bg-[#F4F8FB] border border-[#E2E8F0] rounded-xl p-4">
                      <div className="text-xs font-semibold text-[#142B45] truncate">{fac.name}</div>
                      <div className="text-[11px] text-[#64748B] mt-0.5">{sensor?.code || 'CT-NODE'}</div>
                      <div className="font-mono text-xl font-bold text-[#0284C7] tabular-nums mt-2">
                        {latest ? `${latest.temperature}°C` : '—'}
                      </div>
                      <div className="text-xs text-[#475569] tabular-nums">
                        Humidity: {latest ? `${latest.humidity}%` : '—'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {/* Booking Requests Table with Approve / Decline */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold text-[#142B45]">Booking Requests</h2>
            <span className="text-xs text-[#64748B]">Demo workflow · Actions update live capacity</span>
          </div>

          {ownerBookings.length === 0 ? (
            <EmptyState
              title="No booking requests"
              description="New tenant reservations for your facilities will appear here for approval."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-xs font-semibold text-[#64748B]">
                    <th className="py-3 pr-4">Ref</th>
                    <th className="py-3 pr-4">Customer</th>
                    <th className="py-3 pr-4">Facility / Chamber</th>
                    <th className="py-3 pr-4">Volume</th>
                    <th className="py-3 pr-4">Dates</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {ownerBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-3.5 pr-4 font-mono text-xs font-semibold text-[#142B45]">{b.reference}</td>
                      <td className="py-3.5 pr-4">
                        <div className="font-medium text-[#142B45]">{b.customerName}</div>
                        <div className="text-xs text-[#64748B]">{b.customerPhone}</div>
                      </td>
                      <td className="py-3.5 pr-4">
                        <div className="font-medium text-[#1E293B]">{b.facilityName}</div>
                        <div className="text-xs text-[#64748B]">
                          {b.unitName} · {CATEGORY_LABELS[b.category]}
                        </div>
                      </td>
                      <td className="py-3.5 pr-4 tabular-nums font-medium">
                        {b.quantity} {b.unitLabel}
                      </td>
                      <td className="py-3.5 pr-4 tabular-nums text-xs text-[#475569]">
                        {b.startDate} → {b.endDate}
                      </td>
                      <td className="py-3.5 pr-4 text-xs font-semibold capitalize">
                        <span
                          className={
                            b.status === 'approved' || b.status === 'active'
                              ? 'text-[#0F766E]'
                              : b.status === 'pending'
                              ? 'text-[#B45309]'
                              : b.status === 'declined'
                              ? 'text-[#DC2626]'
                              : 'text-[#64748B]'
                          }
                        >
                          {b.status}
                        </span>
                      </td>
                      <td className="py-3.5 text-right">
                        {b.status === 'pending' ? (
                          <div className="inline-flex items-center gap-2">
                            <Button
                              type="button"
                              variant="teal"
                              size="sm"
                              onClick={() => handleAction(b.id, 'approved')}
                            >
                              <Check className="w-3.5 h-3.5" />
                              Approve
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => handleAction(b.id, 'declined')}
                            >
                              <X className="w-3.5 h-3.5" />
                              Decline
                            </Button>
                          </div>
                        ) : (
                          <span className="text-xs text-[#64748B] font-mono tabular-nums">
                            {formatBdt(b.estimatedPrice)}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
};
