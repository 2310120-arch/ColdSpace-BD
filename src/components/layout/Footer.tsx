import React from 'react';
import { Link } from 'react-router-dom';
import { Globe, Mail, Share2 } from 'lucide-react';
import { Logo } from '../brand/Logo';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#0C1B2E] text-[#CBD5E1] border-t border-white/10">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-4">
            <Logo size="md" theme="dark" />
            <p className="text-sm text-[#94A3B8] leading-relaxed max-w-sm">
              Smarter Storage. Fresher Products. Better Business. A shared cold-storage booking, monitoring, and logistics platform designed for Bangladesh&apos;s agricultural and perishable supply chain.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <span
                aria-label="Website link placeholder"
                className="w-9 h-9 rounded-lg border border-white/15 flex items-center justify-center text-[#94A3B8]"
              >
                <Globe className="w-4 h-4" />
              </span>
              <span
                aria-label="Email contact placeholder"
                className="w-9 h-9 rounded-lg border border-white/15 flex items-center justify-center text-[#94A3B8]"
              >
                <Mail className="w-4 h-4" />
              </span>
              <span
                aria-label="Social link placeholder"
                className="w-9 h-9 rounded-lg border border-white/15 flex items-center justify-center text-[#94A3B8]"
              >
                <Share2 className="w-4 h-4" />
              </span>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-display text-sm font-bold text-white">Platform</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/storage" className="hover:text-white transition-colors">
                  Find Storage
                </Link>
              </li>
              <li>
                <Link to="/#how-it-works" className="hover:text-white transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/monitoring" className="hover:text-white transition-colors">
                  Smart Monitoring
                </Link>
              </li>
              <li>
                <Link to="/dashboard/logistics" className="hover:text-white transition-colors">
                  MoveSmart Logistics
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-display text-sm font-bold text-white">Business &amp; Consoles</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/about#partner" className="hover:text-white transition-colors">
                  Become a Partner
                </Link>
              </li>
              <li>
                <Link to="/owner" className="hover:text-white transition-colors">
                  Facility Owner Console
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-white transition-colors">
                  Customer Dashboard
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About Us &amp; Model
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-display text-sm font-bold text-white">Support &amp; Reference</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-white transition-colors">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link to="/help" className="hover:text-white transition-colors">
                  Help Center
                </Link>
              </li>
              <li>
                <Link to="/design-system" className="hover:text-white transition-colors">
                  Design System Spec
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#94A3B8]">
          <p>© {new Date().getFullYear()} ColdSpace BD. Concept prototype for evaluation.</p>
          <p className="text-[#CBD5E1]">
            Concept demo: all facility listings, bookings, telemetry readings, and revenue figures are simulated.
          </p>
        </div>
      </div>
    </footer>
  );
};
