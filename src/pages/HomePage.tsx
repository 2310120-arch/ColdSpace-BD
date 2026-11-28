import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  MapPin,
  Search,
  ShieldCheck,
  ThermometerSnowflake,
  Truck,
  Warehouse,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  IMG_DHAKA_HUB,
  IMG_FARMERS_HARVEST,
  IMG_HERO_WAREHOUSE,
  IMG_KHULNA_DAIRY,
} from '../data/seed';
import { CATEGORY_LABELS, getFacilityCapacitySummary } from '../lib/pricing';
import { SensorRepo } from '../lib/repo/coldspaceRepo';
import { useColdSpaceStore } from '../lib/useColdSpaceStore';
import { ProductCategory } from '../types/coldspace';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';
import { BangladeshMap } from '../components/ui/BangladeshMap';
import { FacilityCard } from '../components/ui/FacilityCard';
import { Button, FacilityImage, TelemetryGauge } from '../components/ui/Primitives';

export const HomePage: React.FC = () => {
  const { facilities } = useColdSpaceStore();
  const navigate = useNavigate();

  const [searchDistrict, setSearchDistrict] = useState('');
  const [searchCategory, setSearchCategory] = useState('');
  const [searchQty, setSearchQty] = useState('10');
  const [searchDuration, setSearchDuration] = useState('14');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchDistrict) params.set('district', searchDistrict);
    if (searchCategory) params.set('category', searchCategory);
    if (searchQty) params.set('minCapacity', searchQty);
    if (searchDuration) params.set('duration', searchDuration);
    navigate(`/storage?${params.toString()}`);
  };

  const heroFacility = facilities[0];
  const heroSummary = heroFacility ? getFacilityCapacitySummary(heroFacility) : null;

  // Prepare 24h simulated readings for ColdTrack preview
  const savarReadings = SensorRepo.getReadings('sen-savar-01')
    .slice(-16)
    .map((r) => ({
      time: new Date(r.recordedAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
      temp: r.temperature,
      humidity: r.humidity,
    }));

  const latestReading = savarReadings[savarReadings.length - 1] ?? { temp: 3.4, humidity: 86 };
  const districts = Array.from(new Set(facilities.map((f) => f.district)));

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F8FB]">
      <Navbar />

      <main className="flex-1">
        {/* 1. SPLIT HERO */}
        <section className="relative bg-white border-b border-[#E2E8F0] pt-10 pb-28 lg:pt-14 lg:pb-32 overflow-hidden">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              {/* Left Copy */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-6 flex flex-col justify-center"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0F766E]">
                  Smart Cold Storage Network
                </p>
                <h1 className="font-display font-extrabold text-[#142B45] text-4xl sm:text-5xl lg:text-[54px] leading-[1.1] tracking-tight mt-3 text-balance">
                  Your Products Deserve Better Storage.
                </h1>
                <p className="text-base sm:text-lg text-[#475569] leading-relaxed mt-5 max-w-xl">
                  Discover flexible cold-storage solutions, book available space by metric ton and duration, and protect your products with smarter storage management across Bangladesh.
                </p>

                <div className="flex flex-wrap items-center gap-3.5 mt-8">
                  <Link
                    to="/storage"
                    className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-lg bg-[#142B45] text-white text-sm font-semibold hover:bg-[#1E3A5F] transition-colors whitespace-nowrap shrink-0"
                  >
                    Explore Storage
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/about#partner"
                    className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-lg border border-[#CBD5E1] bg-white text-[#142B45] text-sm font-semibold hover:bg-[#F4F8FB] transition-colors whitespace-nowrap shrink-0"
                  >
                    Become a Partner
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-9 pt-7 border-t border-[#E2E8F0]">
                  <div className="flex items-center gap-2.5 text-sm font-medium text-[#1E293B]">
                    <Warehouse className="w-4 h-4 text-[#0284C7] shrink-0" />
                    <span>Flexible Storage</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-sm font-medium text-[#1E293B]">
                    <ThermometerSnowflake className="w-4 h-4 text-[#0F766E] shrink-0" />
                    <span>Smart Monitoring</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-sm font-medium text-[#1E293B]">
                    <Truck className="w-4 h-4 text-[#0284C7] shrink-0" />
                    <span>Connected Logistics</span>
                  </div>
                </div>
              </motion.div>

              {/* Right Media + Floating Availability Card */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-6 relative min-h-[340px] lg:min-h-[440px]"
              >
                <div className="relative h-full w-full rounded-3xl overflow-hidden border border-[#E2E8F0] shadow-card bg-[#142B45]">
                  <FacilityImage
                    src={IMG_HERO_WAREHOUSE}
                    alt="Organized fresh produce crates inside a modern ColdSpace BD warehouse"
                    title="ColdSpace BD Multi-Temperature Hub"
                    className="w-full h-full object-cover"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#0C1B2E]/55 via-transparent to-transparent"
                    aria-hidden="true"
                  />

                  {/* Simulated Live Temperature Chip */}
                  <div className="absolute top-4 right-4 bg-[#142B45]/90 text-white px-3.5 py-2 rounded-xl border border-[#38BDF8]/30 shadow-sm">
                    <div className="flex items-center gap-2">
                      <ThermometerSnowflake className="w-4 h-4 text-[#38BDF8]" />
                      <span className="font-mono text-sm font-semibold tabular-nums">
                        +{latestReading.temp}°C · {latestReading.humidity}% RH
                      </span>
                    </div>
                    <div className="text-[11px] text-[#CBD5E1] mt-0.5">Simulated live sensor</div>
                  </div>
                </div>

                {/* Floating Availability Card */}
                {heroFacility && heroSummary && (
                  <div className="sm:absolute sm:-bottom-5 sm:-left-5 mt-4 sm:mt-0 w-full sm:w-80 bg-white border border-[#E2E8F0] rounded-2xl p-4 shadow-elevated">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#0F766E]">Available</span>
                      <span className="text-[#64748B]">Demo listing</span>
                    </div>
                    <div className="font-display font-bold text-[#142B45] text-sm mt-1">
                      {heroFacility.name}
                    </div>
                    <div className="flex items-center justify-between text-xs text-[#64748B] mt-2">
                      <span>{heroSummary.minTemp}°C to {heroSummary.maxTemp}°C</span>
                      <span className="font-semibold text-[#142B45] tabular-nums">
                        {heroSummary.available} / {heroSummary.total} MT free
                      </span>
                    </div>
                    <div className="h-2 w-full bg-[#E2E8F0] rounded-full mt-2 overflow-hidden">
                      <div
                        className="h-full bg-[#0F766E] rounded-full"
                        style={{
                          width: `${Math.round((heroSummary.available / heroSummary.total) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        </section>

        {/* 2. OVERLAPPING SEARCH PANEL */}
        <section className="relative z-10 -mt-14 px-4 sm:px-6 lg:px-8">
          <div className="max-w-[1200px] mx-auto bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-7 shadow-elevated">
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#142B45] mb-4">
              Find Your Perfect Storage Space
            </h2>
            <form
              onSubmit={handleSearchSubmit}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 items-end"
            >
              <div>
                <label htmlFor="hero-location" className="block text-xs font-semibold text-[#475569] mb-1.5">
                  Location (District)
                </label>
                <select
                  id="hero-location"
                  value={searchDistrict}
                  onChange={(e) => setSearchDistrict(e.target.value)}
                  className="h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#1E293B]"
                >
                  <option value="">All Bangladesh Hubs</option>
                  {districts.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="hero-category" className="block text-xs font-semibold text-[#475569] mb-1.5">
                  Product Category
                </label>
                <select
                  id="hero-category"
                  value={searchCategory}
                  onChange={(e) => setSearchCategory(e.target.value)}
                  className="h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#1E293B]"
                >
                  <option value="">All Categories</option>
                  {(Object.keys(CATEGORY_LABELS) as ProductCategory[]).map((cat) => (
                    <option key={cat} value={cat}>
                      {CATEGORY_LABELS[cat]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="hero-qty" className="block text-xs font-semibold text-[#475569] mb-1.5">
                  Quantity (MT)
                </label>
                <input
                  id="hero-qty"
                  type="number"
                  min={1}
                  max={300}
                  value={searchQty}
                  onChange={(e) => setSearchQty(e.target.value)}
                  className="h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-sm text-[#1E293B] tabular-nums"
                />
              </div>

              <div>
                <label htmlFor="hero-duration" className="block text-xs font-semibold text-[#475569] mb-1.5">
                  Storage Duration
                </label>
                <select
                  id="hero-duration"
                  value={searchDuration}
                  onChange={(e) => setSearchDuration(e.target.value)}
                  className="h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#1E293B]"
                >
                  <option value="7">7 Days</option>
                  <option value="14">14 Days</option>
                  <option value="30">30 Days (1 Month)</option>
                  <option value="60">60 Days (2 Months)</option>
                  <option value="90">90 Days (Seasonal)</option>
                </select>
              </div>

              <Button type="submit" variant="primary" size="md" className="w-full h-11">
                <Search className="w-4 h-4" />
                Search Storage
              </Button>
            </form>
          </div>
        </section>

        {/* 3. EXPLORE AVAILABLE STORAGE */}
        <section className="py-16 lg:py-24 px-4 sm:px-6 lg:px-8">
          <div className="max-w-[1200px] mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0284C7]">
                  Storage Network
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#142B45] mt-1.5">
                  Explore Available Storage
                </h2>
                <p className="text-sm text-[#64748B] mt-1">
                  Fictional Bangladesh regional cold-storage hubs labeled as demo listings for concept evaluation.
                </p>
              </div>
              <Link
                to="/storage"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#142B45] hover:text-[#0284C7] whitespace-nowrap shrink-0"
              >
                Browse all {facilities.length} facilities
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {facilities.slice(0, 6).map((facility) => (
                <FacilityCard key={facility.id} facility={facility} />
              ))}
            </div>
          </div>
        </section>

        {/* 4. HOW IT WORKS */}
        <section id="how-it-works" className="bg-white border-y border-[#E2E8F0] py-16 lg:py-24 px-4 sm:px-6 lg:px-8">
          <div className="max-w-[1200px] mx-auto">
            <div className="max-w-xl mb-12">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0F766E]">
                How It Works
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#142B45] mt-1.5">
                From Harvest to Controlled Cold Chamber in Three Steps
              </h2>
            </div>

            <div className="relative grid grid-cols-1 md:grid-cols-3 gap-8">
              <div
                className="hidden md:block absolute top-7 left-[16%] right-[16%] h-px bg-[#CBD5E1]"
                aria-hidden="true"
              />

              {[
                {
                  step: '01',
                  title: 'Discover',
                  desc: 'Filter facilities across Bangladesh by district, chamber temperature band, available metric tons, and daily rate.',
                  icon: Search,
                },
                {
                  step: '02',
                  title: 'Book',
                  desc: 'Select your product category, quantity, and dates with transparent BDT cost estimation and instant booking reference.',
                  icon: CalendarCheck2,
                },
                {
                  step: '03',
                  title: 'Store & Monitor',
                  desc: 'Track simulated chamber temperature and humidity in ColdTrack and schedule MoveSmart pickup or delivery.',
                  icon: ThermometerSnowflake,
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.step} className="relative bg-white md:bg-transparent">
                    <div className="relative z-10 w-14 h-14 rounded-2xl bg-[#F4F8FB] border border-[#E2E8F0] flex items-center justify-center text-[#142B45] mb-5">
                      <Icon className="w-6 h-6 text-[#0284C7]" />
                    </div>
                    <div className="font-mono text-xs font-semibold text-[#0F766E] mb-1">
                      Step {item.step}
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#142B45]">{item.title}</h3>
                    <p className="text-sm text-[#475569] leading-relaxed mt-2">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. COLDTRACK PREVIEW */}
        <section id="coldtrack" className="py-16 lg:py-24 px-4 sm:px-6 lg:px-8">
          <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0284C7]">
                ColdTrack Telemetry
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#142B45] text-balance">
                Every Degree Matters.
              </h2>
              <p className="text-base text-[#475569] leading-relaxed">
                Protect perishable harvests, dairy, and frozen seafood with continuous chamber telemetry visibility, excursion alerts, and sensor health diagnostics.
              </p>
              <ul className="space-y-2.5 text-sm text-[#1E293B] pt-2">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0" />
                  <span>Target temperature and humidity threshold tracking</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0" />
                  <span>24-hour, 7-day, and 30-day historical condition logs</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0" />
                  <span>Simulated generator architecture ready for live IoT ingest</span>
                </li>
              </ul>
              <div className="pt-3">
                <Link
                  to="/monitoring"
                  className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-[#142B45] text-white text-sm font-medium hover:bg-[#1E3A5F] transition-colors"
                >
                  Open ColdTrack Dashboard
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Light Telemetry Dashboard Preview */}
            <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E2E8F0]">
                <div>
                  <div className="text-sm font-display font-bold text-[#142B45]">
                    Savar Multi-Chamber Cold Hub — Chamber A1
                  </div>
                  <div className="text-xs text-[#64748B] mt-0.5">
                    Target Band: +2.0°C to +6.0°C · Optimal Chilled State
                  </div>
                </div>
                <span className="text-xs font-medium text-[#0284C7] bg-[#F0F9FF] border border-[#38BDF8]/30 px-2.5 py-1 rounded">
                  Simulated monitoring data
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-5 border-b border-[#E2E8F0]">
                <TelemetryGauge
                  value={latestReading.temp}
                  min={-5}
                  max={15}
                  unit="°C"
                  label="Chamber Temperature"
                  statusText="Within Range"
                  tone="ice"
                />
                <TelemetryGauge
                  value={latestReading.humidity}
                  min={40}
                  max={100}
                  unit="%"
                  label="Relative Humidity"
                  statusText="Nominal RH"
                  tone="teal"
                />
              </div>

              <div className="pt-4">
                <div className="flex items-center justify-between text-xs text-[#64748B] mb-3">
                  <span>Recent 16h Temperature Trend (Simulated data)</span>
                  <span className="font-mono text-[#0F766E] font-medium">Status: Stable</span>
                </div>
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={savarReadings} margin={{ top: 6, right: 8, left: -24, bottom: 0 }}>
                      <defs>
                        <linearGradient id="coldtrackIce" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#38BDF8" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#64748B' }} />
                      <YAxis domain={[0, 8]} tick={{ fontSize: 11, fill: '#64748B' }} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '8px',
                          borderColor: '#E2E8F0',
                          fontSize: '12px',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="temp"
                        name="Temp (°C)"
                        stroke="#0284C7"
                        strokeWidth={2}
                        fill="url(#coldtrackIce)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. MOVESMART LOGISTICS */}
        <section id="movesmart" className="bg-white border-y border-[#E2E8F0] py-16 lg:py-24 px-4 sm:px-6 lg:px-8">
          <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 order-2 lg:order-1">
              <BangladeshMap facilities={facilities} showCorridors heightClass="h-80 sm:h-96" />
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2 space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0F766E]">
                MoveSmart Logistics
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#142B45] text-balance">
                From Storage to Destination.
              </h2>
              <p className="text-base text-[#475569] leading-relaxed">
                Coordinate chilled pickup from farm collection centers and scheduled reefer delivery directly alongside your storage booking—eliminating manual phone-chain delays.
              </p>

              <div className="bg-[#F4F8FB] border border-[#E2E8F0] rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#142B45]">Sample Route · Bogura to Savar Hub</span>
                  <span className="text-[#64748B]">Demo shipment workflow</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="bg-white border border-[#E2E8F0] rounded-xl p-3">
                    <div className="text-[#64748B]">1. Pickup</div>
                    <div className="font-semibold text-[#142B45] mt-1">Sherpur Yard, Bogura</div>
                  </div>
                  <div className="bg-white border border-[#E2E8F0] rounded-xl p-3">
                    <div className="text-[#64748B]">2. Transit</div>
                    <div className="font-semibold text-[#0284C7] mt-1">Chilled Van (2°C–8°C)</div>
                  </div>
                  <div className="bg-white border border-[#E2E8F0] rounded-xl p-3">
                    <div className="text-[#64748B]">3. Check-in</div>
                    <div className="font-semibold text-[#0F766E] mt-1">Savar Dock Bay 03</div>
                  </div>
                </div>
              </div>

              <div>
                <Link
                  to="/dashboard/logistics"
                  className="inline-flex items-center gap-2 h-11 px-5 rounded-lg border border-[#CBD5E1] bg-white text-[#142B45] text-sm font-semibold hover:bg-[#F4F8FB] transition-colors"
                >
                  Explore MoveSmart Requests
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 7. BUSINESS SOLUTIONS */}
        <section id="business-solutions" className="py-16 lg:py-24 px-4 sm:px-6 lg:px-8">
          <div className="max-w-[1200px] mx-auto">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0284C7]">
                Built for Every Supply-Chain Role
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#142B45] mt-1.5">
                Business Solutions
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  audience: 'For Farmers',
                  title: 'Affordable storage access',
                  desc: 'Reserve space by metric ton without committing to full-season leases—preserving potatoes, vegetables, and seasonal fruits until market prices stabilize.',
                  img: IMG_FARMERS_HARVEST,
                  cta: 'Find regional hubs',
                  to: '/storage?category=vegetables',
                },
                {
                  audience: 'For Food Businesses',
                  title: 'Flexible storage management',
                  desc: 'Allocate chilled and deep-freeze capacity across Dhaka, Chattogram, and Khulna with centralized booking history and simulated condition tracking.',
                  img: IMG_KHULNA_DAIRY,
                  cta: 'View customer workspace',
                  to: '/dashboard',
                },
                {
                  audience: 'For Facility Owners',
                  title: 'Better capacity utilization',
                  desc: 'Publish available chamber capacity, review incoming tenant requests, approve or decline bookings, and monitor simulated occupancy and revenue.',
                  img: IMG_DHAKA_HUB,
                  cta: 'Open owner console',
                  to: '/owner',
                },
              ].map((card) => (
                <article
                  key={card.audience}
                  className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-card flex flex-col"
                >
                  <div className="aspect-[4/3] bg-[#142B45] overflow-hidden">
                    <FacilityImage
                      src={card.img}
                      alt={card.audience}
                      title={card.audience}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-xs font-semibold text-[#0F766E]">{card.audience}</div>
                      <h3 className="font-display text-xl font-bold text-[#142B45] mt-1">{card.title}</h3>
                      <p className="text-sm text-[#475569] leading-relaxed mt-2">{card.desc}</p>
                    </div>
                    <Link
                      to={card.to}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#142B45] hover:text-[#0284C7] mt-5"
                    >
                      {card.cta}
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 8. TRUST AND IMPACT (5 Core Benefits Only — No Fake Numbers) */}
        <section className="bg-white border-t border-[#E2E8F0] py-16 lg:py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-[1200px] mx-auto">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0F766E]">
                Platform Value
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#142B45] mt-1.5">
                Why Shared Cold Infrastructure Matters
              </h2>
              <p className="text-sm text-[#64748B] mt-2">
                Core operational benefits targeted by the ColdSpace BD architecture—presented honestly without fabricated statistics.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {[
                {
                  title: 'Flexible access',
                  desc: 'Book only the metric tons and days your inventory requires.',
                  icon: Warehouse,
                },
                {
                  title: 'Better utilization',
                  desc: 'Help facility operators fill idle chamber capacity year-round.',
                  icon: ShieldCheck,
                },
                {
                  title: 'Reduced avoidable spoilage',
                  desc: 'Continuous condition visibility helps prevent silent thermal excursions.',
                  icon: ThermometerSnowflake,
                },
                {
                  title: 'Digital booking convenience',
                  desc: 'Transparent rate estimates and instant booking references replace paper logs.',
                  icon: CalendarCheck2,
                },
                {
                  title: 'Better supply-chain coordination',
                  desc: 'Connect storage reservations directly with regional MoveSmart transport.',
                  icon: MapPin,
                },
              ].map((benefit) => {
                const Icon = benefit.icon;
                return (
                  <div
                    key={benefit.title}
                    className="bg-[#F4F8FB] border border-[#E2E8F0] rounded-xl p-5 flex flex-col gap-3"
                  >
                    <Icon className="w-5 h-5 text-[#0284C7]" />
                    <h3 className="font-display text-base font-bold text-[#142B45]">{benefit.title}</h3>
                    <p className="text-xs text-[#475569] leading-relaxed">{benefit.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 9. FULL-WIDTH NAVY CTA */}
        <section className="relative bg-[#142B45] text-white py-16 lg:py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
          <div
            className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#38BDF8]/50 to-transparent"
            aria-hidden="true"
          />
          <div className="max-w-[1200px] mx-auto flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="max-w-xl">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white text-balance">
                Make Your Storage Smarter.
              </h2>
              <p className="text-base text-[#CBD5E1] mt-3">
                Join a smarter storage network designed for growing agricultural, seafood, and food-distribution businesses across Bangladesh.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3.5 shrink-0">
              <Link
                to="/storage"
                className="inline-flex items-center justify-center h-12 px-6 rounded-lg bg-[#38BDF8] text-[#142B45] text-sm font-bold hover:bg-[#7DD3FC] transition-colors whitespace-nowrap"
              >
                Find Storage
              </Link>
              <Link
                to="/about#partner"
                className="inline-flex items-center justify-center h-12 px-6 rounded-lg border border-white/25 text-white text-sm font-semibold hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                Become a Partner
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};
