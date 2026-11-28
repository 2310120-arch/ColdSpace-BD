import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  BatteryLow,
  Check,
  Play,
  RefreshCw,
  Wifi,
  WifiOff,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { SensorRepo } from '../lib/repo/coldspaceRepo';
import { useColdSpaceStore } from '../lib/useColdSpaceStore';
import { DashboardShell } from '../components/layout/DashboardShell';
import { Button, EmptyState, TelemetryGauge, useToast } from '../components/ui/Primitives';

export const MonitoringDashboardPage: React.FC = () => {
  const { facilities, sensors, alerts } = useColdSpaceStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const { pushToast } = useToast();

  const initialFacilityId = searchParams.get('facility') || facilities[0]?.id || 'fac-dhaka-savar';
  const [selectedFacilityId, setSelectedFacilityId] = useState(initialFacilityId);
  const [range, setRange] = useState<'24h' | '7d' | '30d'>('24h');
  const [autoSimulate, setAutoSimulate] = useState(false);

  const facilitySensors = useMemo(
    () => sensors.filter((s) => s.facilityId === selectedFacilityId),
    [sensors, selectedFacilityId]
  );

  const [selectedSensorId, setSelectedSensorId] = useState(facilitySensors[0]?.id || '');

  useEffect(() => {
    if (!facilitySensors.some((s) => s.id === selectedSensorId)) {
      setSelectedSensorId(facilitySensors[0]?.id || '');
    }
  }, [facilitySensors, selectedSensorId]);

  useEffect(() => {
    if (!autoSimulate) return;
    const timer = setInterval(() => {
      SensorRepo.appendSimulatedTick();
    }, 6000);
    return () => clearInterval(timer);
  }, [autoSimulate]);

  const activeSensor = facilitySensors.find((s) => s.id === selectedSensorId) || facilitySensors[0];
  const allReadings = activeSensor ? SensorRepo.getReadings(activeSensor.id) : [];

  const chartData = useMemo(() => {
    const sliceCount = range === '24h' ? 24 : range === '7d' ? 14 : 30;
    const subset =
      range === '24h'
        ? allReadings.slice(-24)
        : allReadings.slice(-Math.min(allReadings.length, sliceCount));

    return subset.map((r) => ({
      label:
        range === '24h'
          ? new Date(r.recordedAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
          : new Date(r.recordedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      temperature: r.temperature,
      humidity: r.humidity,
    }));
  }, [allReadings, range]);

  const latestReading = allReadings[allReadings.length - 1];
  const selectedFacility = facilities.find((f) => f.id === selectedFacilityId);
  const facilityAlerts = alerts.filter((a) => a.facilityId === selectedFacilityId);

  const isTempExcursion =
    activeSensor &&
    latestReading &&
    (latestReading.temperature > activeSensor.targetTempMax ||
      latestReading.temperature < activeSensor.targetTempMin);

  return (
    <DashboardShell mode="monitoring" breadcrumb="ColdTrack Smart Monitoring">
      <div className="space-y-8">
        {/* Header & Simulator Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0284C7]">
              <span>ColdTrack Telemetry Console</span>
              <span aria-hidden="true">·</span>
              <span>Simulated Data Generator</span>
            </div>
            <h1 className="font-display text-2xl font-bold text-[#142B45] mt-1">
              Smart Temperature &amp; Humidity Monitoring
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Select facility to monitor"
              value={selectedFacilityId}
              onChange={(e) => {
                setSelectedFacilityId(e.target.value);
                setSearchParams({ facility: e.target.value }, { replace: true });
              }}
              className="h-10 rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm font-medium text-[#142B45]"
            >
              {facilities.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} ({f.district})
                </option>
              ))}
            </select>

            <Button
              type="button"
              variant={autoSimulate ? 'teal' : 'ghost'}
              size="sm"
              onClick={() => {
                setAutoSimulate((v) => !v);
                pushToast(
                  !autoSimulate ? 'Simulated sensor stream enabled (6s interval)' : 'Simulated stream paused',
                  'info'
                );
              }}
            >
              <Play className="w-3.5 h-3.5" />
              {autoSimulate ? 'Stream Active (6s)' : 'Auto-Simulate'}
            </Button>

            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => {
                SensorRepo.appendSimulatedTick();
                pushToast('Appended simulated sensor reading tick', 'info');
              }}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Sample Tick
            </Button>

            {activeSensor && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  SensorRepo.appendSimulatedTick(activeSensor.id);
                  pushToast(`Simulated excursion alert raised for ${activeSensor.code}`, 'error');
                }}
              >
                <AlertTriangle className="w-3.5 h-3.5 text-[#D97706]" />
                Test Alert
              </Button>
            )}
          </div>
        </div>

        {/* Sensor Selector Tabs */}
        {facilitySensors.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 p-1.5 bg-white border border-[#E2E8F0] rounded-xl">
            {facilitySensors.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelectedSensorId(s.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  activeSensor?.id === s.id
                    ? 'bg-[#142B45] text-white'
                    : 'text-[#475569] hover:bg-[#F4F8FB]'
                }`}
              >
                {s.code} · {s.zoneLabel}
              </button>
            ))}
          </div>
        )}

        {/* Gauges + Historical Chart */}
        {activeSensor && latestReading ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Gauges Card */}
            <div className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-2xl p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-base font-bold text-[#142B45]">Current Chamber State</h2>
                  <p className="text-xs text-[#64748B]">{selectedFacility?.name}</p>
                </div>
                <span className="text-[11px] font-medium text-[#0284C7] bg-[#F0F9FF] px-2 py-0.5 rounded">
                  Simulated data
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 py-6">
                <TelemetryGauge
                  value={latestReading.temperature}
                  min={activeSensor.targetTempMin - 6}
                  max={activeSensor.targetTempMax + 6}
                  unit="°C"
                  label="Temperature"
                  statusText={isTempExcursion ? 'Out of Band' : 'Nominal'}
                  tone={isTempExcursion ? 'crimson' : 'ice'}
                />
                <TelemetryGauge
                  value={latestReading.humidity}
                  min={40}
                  max={100}
                  unit="%"
                  label="Humidity"
                  statusText="Target RH"
                  tone="teal"
                />
              </div>

              <div className="bg-[#F4F8FB] border border-[#E2E8F0] rounded-xl p-3.5 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Target Temp Band</span>
                  <span className="font-mono font-semibold text-[#142B45] tabular-nums">
                    {activeSensor.targetTempMin}°C to {activeSensor.targetTempMax}°C
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Target Humidity</span>
                  <span className="font-mono font-semibold text-[#142B45] tabular-nums">
                    {activeSensor.targetHumidityMin}% – {activeSensor.targetHumidityMax}%
                  </span>
                </div>
              </div>
            </div>

            {/* Historical Chart Card */}
            <div className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-2xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div>
                  <h2 className="font-display text-base font-bold text-[#142B45]">
                    Historical Temperature &amp; Threshold Band
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    Simulated data for {activeSensor.zoneLabel} ({activeSensor.code})
                  </p>
                </div>

                <div className="inline-flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-lg">
                  {(['24h', '7d', '30d'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setRange(tab)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                        range === tab ? 'bg-white text-[#142B45] shadow-sm' : 'text-[#64748B] hover:text-[#142B45]'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                    <defs>
                      <linearGradient id="monitorTempGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#38BDF8" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} />
                    <YAxis
                      domain={[activeSensor.targetTempMin - 4, activeSensor.targetTempMax + 5]}
                      tick={{ fontSize: 11, fill: '#64748B' }}
                    />
                    <Tooltip
                      contentStyle={{ borderRadius: '8px', borderColor: '#E2E8F0', fontSize: '12px' }}
                    />
                    <ReferenceArea
                      y1={activeSensor.targetTempMin}
                      y2={activeSensor.targetTempMax}
                      fill="#0F766E"
                      fillOpacity={0.08}
                    />
                    <Area
                      type="monotone"
                      dataKey="temperature"
                      name="Temp (°C)"
                      stroke="#0284C7"
                      strokeWidth={2.2}
                      fill="url(#monitorTempGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <p className="text-[11px] text-[#64748B] mt-2">
                Shaded green band indicates target preservation range ({activeSensor.targetTempMin}°C to{' '}
                {activeSensor.targetTempMax}°C). All readings are generated by the ColdTrack demo simulator.
              </p>
            </div>
          </div>
        ) : (
          <EmptyState
            title="No sensors attached to this hub"
            description="Select another Bangladesh hub to inspect simulated temperature and humidity sensors."
          />
        )}

        {/* Condition Alerts & Sensor Health Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#142B45]">
                Condition Alerts (Simulated)
              </h2>
              <span className="text-xs text-[#64748B]">
                {facilityAlerts.filter((a) => !a.acknowledged).length} unacknowledged
              </span>
            </div>

            {alerts.length === 0 ? (
              <EmptyState
                title="No alerts recorded"
                description="Use Test Alert above to simulate a chamber temperature excursion."
              />
            ) : (
              <div className="divide-y divide-[#E2E8F0]">
                {alerts.slice(0, 6).map((alert) => (
                  <div key={alert.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-xs">
                        <span
                          className={`font-semibold uppercase ${
                            alert.severity === 'critical'
                              ? 'text-[#DC2626]'
                              : alert.severity === 'warning'
                              ? 'text-[#B45309]'
                              : 'text-[#0284C7]'
                          }`}
                        >
                          {alert.severity}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#142B45]">{alert.facilityName}</span>
                      </div>
                      <p className="text-sm text-[#1E293B] mt-1">{alert.message}</p>
                      <div className="text-[11px] text-[#64748B] mt-0.5 tabular-nums">
                        {alert.zoneLabel} · {new Date(alert.recordedAt).toLocaleString()}
                      </div>
                    </div>

                    {alert.acknowledged ? (
                      <span className="text-xs font-medium text-[#0F766E] shrink-0">Acknowledged</span>
                    ) : (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          SensorRepo.acknowledgeAlert(alert.id);
                          pushToast('Alert acknowledged', 'success');
                        }}
                      >
                        <Check className="w-3.5 h-3.5" />
                        Acknowledge
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#142B45]">Sensor Status Grid</h2>
              <span className="text-xs text-[#64748B]">{sensors.length} nodes (Simulated)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {sensors.map((sensor) => {
                const latest = SensorRepo.getLatestReading(sensor.id);
                return (
                  <button
                    key={sensor.id}
                    type="button"
                    onClick={() => {
                      setSelectedFacilityId(sensor.facilityId);
                      setSelectedSensorId(sensor.id);
                    }}
                    className={`text-left border rounded-xl p-3.5 transition-colors cursor-pointer ${
                      sensor.id === activeSensor?.id
                        ? 'border-[#0284C7] bg-[#F0F9FF]'
                        : 'border-[#E2E8F0] bg-[#F4F8FB] hover:border-[#CBD5E1]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-bold text-[#142B45]">{sensor.code}</span>
                      {sensor.status === 'online' ? (
                        <span className="inline-flex items-center gap-1 text-[#0F766E] font-medium">
                          <Wifi className="w-3 h-3" /> Online
                        </span>
                      ) : sensor.status === 'low_battery' ? (
                        <span className="inline-flex items-center gap-1 text-[#B45309] font-medium">
                          <BatteryLow className="w-3 h-3" /> {sensor.batteryPct}%
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[#DC2626] font-medium">
                          <WifiOff className="w-3 h-3" /> Offline
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[#475569] truncate mt-1">{sensor.zoneLabel}</div>
                    <div className="font-mono text-sm font-bold text-[#142B45] tabular-nums mt-2">
                      {latest ? `${latest.temperature}°C · ${latest.humidity}%` : 'No reading'}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </DashboardShell>
  );
};
