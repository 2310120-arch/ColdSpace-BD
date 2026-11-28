import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { AuthRepo } from '../../lib/repo/coldspaceRepo';
import { useColdSpaceStore } from '../../lib/useColdSpaceStore';
import { Logo } from '../brand/Logo';

export const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { currentUser } = useColdSpaceStore();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  const dashboardHref = currentUser?.role === 'owner' ? '/owner' : '/dashboard';

  const handleSectionLink = (e: React.MouseEvent, hash: string) => {
    if (location.pathname === '/') {
      e.preventDefault();
      const el = document.getElementById(hash);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      setMobileOpen(false);
    }
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full bg-white transition-colors ${
          scrolled ? 'border-b border-[#E2E8F0]' : 'border-b border-transparent'
        }`}
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark */}
          <Link to="/" aria-label="ColdSpace BD Home" className="shrink-0">
            <Logo size="md" theme="light" />
          </Link>

          {/* Zone 2: 5 concise single-line links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#475569]"
          >
            <Link
              to="/storage"
              className={`hover:text-[#142B45] transition-colors whitespace-nowrap shrink-0 ${
                location.pathname.startsWith('/storage') ? 'text-[#142B45] font-semibold' : ''
              }`}
            >
              Find Storage
            </Link>
            <Link
              to="/#how-it-works"
              onClick={(e) => handleSectionLink(e, 'how-it-works')}
              className="hover:text-[#142B45] transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </Link>
            <Link
              to="/monitoring"
              className={`hover:text-[#142B45] transition-colors whitespace-nowrap shrink-0 ${
                location.pathname.startsWith('/monitoring') ? 'text-[#142B45] font-semibold' : ''
              }`}
            >
              Monitoring
            </Link>
            <Link
              to="/#business-solutions"
              onClick={(e) => handleSectionLink(e, 'business-solutions')}
              className="hover:text-[#142B45] transition-colors whitespace-nowrap shrink-0"
            >
              For Business
            </Link>
            <Link
              to="/about"
              className={`hover:text-[#142B45] transition-colors whitespace-nowrap shrink-0 ${
                location.pathname === '/about' ? 'text-[#142B45] font-semibold' : ''
              }`}
            >
              About Us
            </Link>
          </nav>

          {/* Zone 3: Auth & 1 Primary Action */}
          <div className="hidden lg:flex items-center gap-5 shrink-0">
            {currentUser ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    AuthRepo.logout();
                    navigate('/');
                  }}
                  className="text-sm font-medium text-[#64748B] hover:text-[#142B45] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Sign Out
                </button>
                <Link
                  to={dashboardHref}
                  className="inline-flex items-center justify-center h-10 px-4 rounded-lg bg-[#142B45] text-white text-sm font-medium hover:bg-[#1E3A5F] transition-colors whitespace-nowrap shrink-0"
                >
                  {currentUser.role === 'owner' ? 'Owner Console' : 'Dashboard'}
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-medium text-[#142B45] hover:text-[#0284C7] transition-colors whitespace-nowrap shrink-0"
                >
                  Log In
                </Link>
                <Link
                  to="/storage"
                  className="inline-flex items-center justify-center h-10 px-4 rounded-lg bg-[#142B45] text-white text-sm font-medium hover:bg-[#1E3A5F] transition-colors whitespace-nowrap shrink-0"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#E2E8F0] text-[#142B45] hover:bg-[#F4F8FB] cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Full-height Mobile Slide-in Sheet */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Mobile navigation">
          <div className="fixed inset-0 bg-[#142B45]/45" onClick={() => setMobileOpen(false)} />
          <div className="fixed top-0 right-0 bottom-0 w-full max-w-xs bg-white shadow-elevated flex flex-col justify-between p-6 overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-[#E2E8F0]">
                <Logo size="sm" theme="light" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="w-11 h-11 inline-flex items-center justify-center rounded-lg border border-[#E2E8F0] text-[#142B45] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="mt-4 flex flex-col gap-1">
                {[
                  { to: '/', label: 'Home' },
                  { to: '/storage', label: 'Find Storage' },
                  { to: '/monitoring', label: 'Smart Monitoring (ColdTrack)' },
                  { to: '/dashboard', label: 'Customer Dashboard' },
                  { to: '/owner', label: 'Facility Owner Console' },
                  { to: '/about', label: 'About & Business Model' },
                  { to: '/contact', label: 'Contact & Support' },
                ].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="min-h-[44px] flex items-center px-3 rounded-lg text-base font-medium text-[#1E293B] hover:bg-[#F4F8FB] hover:text-[#142B45]"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>

            <div className="pt-6 border-t border-[#E2E8F0] flex flex-col gap-3">
              {currentUser ? (
                <>
                  <Link
                    to={dashboardHref}
                    className="min-h-[44px] flex items-center justify-center rounded-lg bg-[#142B45] text-white text-sm font-medium"
                  >
                    Open {currentUser.role === 'owner' ? 'Owner Console' : 'Dashboard'}
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      AuthRepo.logout();
                      setMobileOpen(false);
                      navigate('/');
                    }}
                    className="min-h-[44px] flex items-center justify-center rounded-lg border border-[#E2E8F0] text-sm font-medium text-[#142B45] cursor-pointer"
                  >
                    Sign Out ({currentUser.name})
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="min-h-[44px] flex items-center justify-center rounded-lg border border-[#E2E8F0] text-sm font-medium text-[#142B45]"
                  >
                    Log In
                  </Link>
                  <Link
                    to="/storage"
                    className="min-h-[44px] flex items-center justify-center rounded-lg bg-[#142B45] text-white text-sm font-medium"
                  >
                    Explore Storage
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
