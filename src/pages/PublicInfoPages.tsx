import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ChevronDown, HelpCircle, Mail, MapPin, Phone } from 'lucide-react';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';
import { Logo } from '../components/brand/Logo';
import {
  Button,
  FormField,
  Input,
  Select,
  Stepper,
  TelemetryGauge,
  useToast,
} from '../components/ui/Primitives';

export const AboutPage: React.FC = () => {
  const { pushToast } = useToast();
  const [partnerName, setPartnerName] = useState('');
  const [partnerOrg, setPartnerOrg] = useState('');
  const [partnerDistrict, setPartnerDistrict] = useState('Dhaka');
  const [partnerEmail, setPartnerEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handlePartnerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    pushToast('Partnership inquiry recorded (Demo)', 'success');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F8FB]">
      <Navbar />
      <main className="flex-1">
        {/* Hero */}
        <section className="bg-white border-b border-[#E2E8F0] py-14 lg:py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-[1200px] mx-auto max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0F766E]">
              About ColdSpace BD
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#142B45] mt-2 text-balance">
              Modernizing Shared Cold-Storage Access Across Bangladesh
            </h1>
            <p className="text-base sm:text-lg text-[#475569] leading-relaxed mt-4">
              ColdSpace BD is a concept platform designed to connect farmers, fish traders, and food businesses with underutilized cold-storage capacity—backed by digital booking, ColdTrack monitoring, and MoveSmart transport coordination.
            </p>
          </div>
        </section>

        {/* Problem & Solution */}
        <section className="py-14 lg:py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-7 shadow-card">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#B45309]">The Challenge</div>
              <h2 className="font-display text-2xl font-bold text-[#142B45] mt-2">
                Fragmented Access &amp; Silent Spoilage
              </h2>
              <p className="text-sm text-[#475569] leading-relaxed mt-3">
                Small and mid-sized producers frequently struggle to find short-term or partial-chamber cold storage via phone calls, while warehouse operators manage bookings in paper ledgers and lack shared digital visibility into chamber temperatures.
              </p>
            </div>
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-7 shadow-card">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#0F766E]">The Solution</div>
              <h2 className="font-display text-2xl font-bold text-[#142B45] mt-2">
                Shared Digital Infrastructure
              </h2>
              <p className="text-sm text-[#475569] leading-relaxed mt-3">
                ColdSpace BD standardizes discovery by metric ton, temperature band, and daily BDT rate, pairing reservations with ColdTrack sensor visibility and MoveSmart pickup scheduling.
              </p>
            </div>
          </div>
        </section>

        {/* Concept Business Model */}
        <section className="bg-white border-y border-[#E2E8F0] py-14 lg:py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-[1200px] mx-auto">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0284C7]">
                Concept Business Model
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#142B45] mt-1.5">
                How the Platform Sustains Value (Concept)
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  title: 'Platform Booking Fee',
                  desc: 'A transparent 4% digital service fee applied to confirmed reservations (shown as a concept estimate in the booking calculator).',
                },
                {
                  title: 'Facility SaaS & ColdTrack',
                  desc: 'Optional monthly workspace and IoT sensor monitoring tools for facility operators to track occupancy and chamber compliance.',
                },
                {
                  title: 'MoveSmart Dispatch Coordination',
                  desc: 'Coordinated pickup and delivery scheduling connecting third-party refrigerated fleet operators with storage bookings.',
                },
              ].map((m) => (
                <div key={m.title} className="bg-[#F4F8FB] border border-[#E2E8F0] rounded-2xl p-6">
                  <h3 className="font-display text-lg font-bold text-[#142B45]">{m.title}</h3>
                  <p className="text-sm text-[#475569] leading-relaxed mt-2">{m.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Partnership CTA Form */}
        <section id="partner" className="py-14 lg:py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0F766E]">
                Partner Network
              </p>
              <h2 className="font-display text-3xl font-bold text-[#142B45]">
                List Your Cold Storage Facility
              </h2>
              <p className="text-sm text-[#475569] leading-relaxed">
                Operate a commercial cold room, blast freezer, or agro hub in Bangladesh? Submit an evaluation inquiry to test the Facility Owner Console.
              </p>
              <Link
                to="/owner"
                className="inline-flex items-center text-sm font-semibold text-[#0284C7] hover:underline"
              >
                Preview Owner Dashboard →
              </Link>
            </div>

            <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-card">
              {submitted ? (
                <div className="text-center py-6 space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-[#0F766E] mx-auto" />
                  <h3 className="font-display text-xl font-bold text-[#142B45]">
                    Partnership Inquiry Received (Demo)
                  </h3>
                  <p className="text-sm text-[#475569]">
                    Thank you, {partnerName || 'Partner'}. This form demonstrates our onboarding intake flow.
                  </p>
                  <Button type="button" variant="ghost" size="sm" onClick={() => setSubmitted(false)}>
                    Submit another inquiry
                  </Button>
                </div>
              ) : (
                <form onSubmit={handlePartnerSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField label="Your Name" htmlFor="pt-name" required>
                      <Input id="pt-name" value={partnerName} onChange={(e) => setPartnerName(e.target.value)} required />
                    </FormField>
                    <FormField label="Facility / Company Name" htmlFor="pt-org" required>
                      <Input id="pt-org" value={partnerOrg} onChange={(e) => setPartnerOrg(e.target.value)} required />
                    </FormField>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField label="District" htmlFor="pt-dist">
                      <Select id="pt-dist" value={partnerDistrict} onChange={(e) => setPartnerDistrict(e.target.value)}>
                        <option value="Dhaka">Dhaka</option>
                        <option value="Chattogram">Chattogram</option>
                        <option value="Bogura">Bogura</option>
                        <option value="Khulna">Khulna</option>
                        <option value="Rajshahi">Rajshahi</option>
                        <option value="Sylhet">Sylhet</option>
                        <option value="Rangpur">Rangpur</option>
                      </Select>
                    </FormField>
                    <FormField label="Contact Email" htmlFor="pt-email" required>
                      <Input
                        id="pt-email"
                        type="email"
                        value={partnerEmail}
                        onChange={(e) => setPartnerEmail(e.target.value)}
                        required
                      />
                    </FormField>
                  </div>
                  <Button type="submit" variant="primary" size="lg">
                    Request Facility Onboarding
                  </Button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export const SupportPages: React.FC<{ section: 'contact' | 'faq' | 'help' }> = ({ section }) => {
  const { pushToast } = useToast();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [contactSent, setContactSent] = useState(false);

  const faqs = [
    {
      q: 'Are the facilities and sensor readings on ColdSpace BD real?',
      a: 'No. This is an interactive concept prototype. Every facility listing is labeled "Demo listing" and every ColdTrack sensor chart and reading is generated by a local simulator labeled "Simulated data".',
    },
    {
      q: 'How is storage pricing calculated?',
      a: 'Storage pricing multiplies the chamber daily rate (BDT per MT/day) by your reserved quantity and duration, plus a per-MT intake handling fee and a conceptual 4% platform service fee.',
    },
    {
      q: 'Can I test both Customer and Facility Owner workflows?',
      a: 'Yes. Sign in on the Login page using the 1-click Demo Customer or Demo Facility Owner cards, or switch roles inside the dashboard sidebar.',
    },
    {
      q: 'Does booking capacity update in real time?',
      a: 'Yes. Confirming a demo booking deducts available metric tons from that chamber, and declining a pending booking in the Owner Console restores that capacity.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F8FB]">
      <Navbar />
      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0284C7]">
            Support &amp; Documentation
          </p>
          <h1 className="font-display text-3xl font-bold text-[#142B45] mt-1.5">
            {section === 'faq'
              ? 'Frequently Asked Questions'
              : section === 'help'
              ? 'ColdSpace BD Help Center'
              : 'Contact ColdSpace BD'}
          </h1>
        </div>

        {section === 'contact' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-[#142B45]">Demo Support Desk</h2>
              <div className="space-y-3 text-sm text-[#475569]">
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-[#0284C7]" />
                  <span>Dhaka Evaluation Office (Concept Prototype)</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#0284C7]" />
                  <span>hello@coldspace.bd (Demo address)</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#0284C7]" />
                  <span>+880 1700-000000 (Demo placeholder)</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-2xl p-6">
              {contactSent ? (
                <div className="py-8 text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-[#0F766E] mx-auto" />
                  <h3 className="font-display text-lg font-bold text-[#142B45]">Message Recorded (Demo)</h3>
                  <p className="text-sm text-[#64748B]">Thank you for reaching out to the ColdSpace BD prototype team.</p>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setContactSent(true);
                    pushToast('Support message recorded (Demo)', 'success');
                  }}
                  className="space-y-4"
                >
                  <FormField label="Your Name" htmlFor="ct-name" required>
                    <Input id="ct-name" required placeholder="Full name" />
                  </FormField>
                  <FormField label="Email" htmlFor="ct-email" required>
                    <Input id="ct-email" type="email" required placeholder="name@example.com" />
                  </FormField>
                  <FormField label="Message" htmlFor="ct-msg" required>
                    <textarea
                      id="ct-msg"
                      rows={4}
                      required
                      className="w-full rounded-lg border border-[#CBD5E1] p-3 text-sm"
                      placeholder="How can we help?"
                    />
                  </FormField>
                  <Button type="submit" variant="primary" size="md">
                    Send Message
                  </Button>
                </form>
              )}
            </div>
          </div>
        )}

        {(section === 'faq' || section === 'help') && (
          <div className="space-y-4 max-w-3xl">
            {faqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-6 py-4 flex items-center justify-between text-left font-display font-bold text-[#142B45] cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      <HelpCircle className="w-4 h-4 text-[#0284C7] shrink-0" />
                      {item.q}
                    </span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-[#475569] leading-relaxed border-t border-[#E2E8F0] pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export const DesignSystemPage: React.FC = () => {
  const [stepperVal, setStepperVal] = useState(12);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F8FB]">
      <Navbar />
      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        <div className="border-b border-[#E2E8F0] pb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0284C7]">
            Design Foundation
          </p>
          <h1 className="font-display text-3xl font-extrabold text-[#142B45] mt-1">
            ColdSpace BD Design System Showcase
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Living reference of tokens, typography, custom snowflake-warehouse SVG marks, and UI controls.
          </p>
        </div>

        {/* Logo Variants */}
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-[#142B45]">Brand Mark &amp; Wordmark</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 flex items-center justify-center">
              <Logo variant="full" theme="light" size="lg" />
            </div>
            <div className="bg-[#142B45] rounded-2xl p-6 flex items-center justify-center">
              <Logo variant="full" theme="dark" size="lg" />
            </div>
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 flex items-center justify-center gap-6">
              <Logo variant="icon" theme="light" size="lg" />
              <div className="bg-[#142B45] p-3 rounded-xl">
                <Logo variant="icon" theme="dark" size="md" />
              </div>
            </div>
          </div>
        </section>

        {/* Color Palette */}
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-[#142B45]">Core Color Tokens</h2>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            {[
              { name: 'Navy Primary', hex: '#142B45', darkText: false },
              { name: 'Ice Accent', hex: '#38BDF8', darkText: true },
              { name: 'Fresh Teal', hex: '#0F766E', darkText: false },
              { name: 'Soft Canvas', hex: '#F4F8FB', darkText: true },
              { name: 'Slate Ink', hex: '#1E293B', darkText: false },
            ].map((c) => (
              <div key={c.name} className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
                <div className="h-20" style={{ backgroundColor: c.hex }} />
                <div className="p-3">
                  <div className="text-xs font-bold text-[#142B45]">{c.name}</div>
                  <div className="font-mono text-xs text-[#64748B]">{c.hex}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Controls & Telemetry Gauges */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-5">
            <h2 className="font-display text-xl font-bold text-[#142B45]">Buttons &amp; Inputs</h2>
            <div className="flex flex-wrap gap-3">
              <Button variant="primary">Primary Action</Button>
              <Button variant="secondary">Ice Accent</Button>
              <Button variant="teal">Teal Confirm</Button>
              <Button variant="ghost">Ghost Outline</Button>
              <Button variant="destructive">Destructive</Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Sample Input" htmlFor="ds-input">
                <Input id="ds-input" placeholder="Search district..." />
              </FormField>
              <FormField label="Quantity Stepper" htmlFor="ds-step">
                <Stepper id="ds-step" value={stepperVal} onChange={setStepperVal} unit="MT" />
              </FormField>
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#142B45]">ColdTrack Gauges (Simulated)</h2>
            <div className="grid grid-cols-2 gap-4 pt-2">
              <TelemetryGauge
                value={-19.2}
                min={-25}
                max={-10}
                unit="°C"
                label="Deep Freeze Vault"
                statusText="Sub-Zero"
                tone="ice"
              />
              <TelemetryGauge
                value={86}
                min={40}
                max={100}
                unit="%"
                label="Relative Humidity"
                statusText="Nominal RH"
                tone="teal"
              />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};
