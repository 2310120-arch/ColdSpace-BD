import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  Bell,
  Building2,
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  Menu,
  PackageSearch,
  Truck,
  UserCircle2,
  X,
} from 'lucide-react';
import { AuthRepo } from '../../lib/repo/coldspaceRepo';
import { useColdSpaceStore } from '../../lib/useColdSpaceStore';
import { Logo } from '../brand/Logo';

interface DashboardShellProps {
  mode: 'customer' | 'owner' | 'monitoring';
  breadcrumb: string;
  children: React.ReactNode;
}

export const DashboardShell: React.FC<DashboardShellProps> = ({ mode, breadcrumb, children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { currentUser, notifications } = useColdSpaceStore();
  const location = useLocation();
  const navigate = useNavigate();

  const unreadCount = notifications.filter((n) => !n.read && (!currentUser || n.userId === currentUser.id)).length;

  const navItems =
    mode === 'owner'
      ? [
          { to: '/owner', label: 'Owner Overview', icon: LayoutDashboard },
          { to: '/owner/requests', label: 'Booking Requests', icon: ClipboardCheck },
          { to: '/monitoring', label: 'ColdTrack Telemetry', icon: Activity },
          { to: '/storage', label: 'Public Listings', icon: PackageSearch },
        ]
      : mode === 'monitoring'
      ? [
          { to: '/monitoring', label: 'ColdTrack Live Grid', icon: Activity },
          { to: '/dashboard', label: 'Customer Dashboard', icon: LayoutDashboard },
          { to: '/owner', label: 'Owner Console', icon: Building2 },
          { to: '/storage', label: 'Find Storage', icon: PackageSearch },
        ]
      : [
          { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
          { to: '/dashboard/bookings', label: 'My Bookings', icon: ClipboardCheck },
          { to: '/dashboard/logistics', label: 'MoveSmart Logistics', icon: Truck },
          {
            to: '/dashboard/notifications',
            label: unreadCount > 0 ? `Notifications (${unreadCount})` : 'Notifications',
            icon: Bell,
          },
          { to: '/dashboard/profile', label: 'Profile', icon: UserCircle2 },
          { to: '/monitoring', label: 'ColdTrack Monitor', icon: Activity },
        ];

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full justify-between p-4">
      <div>
        <div className="px-2 py-2 mb-6 flex items-center justify-between">
          <Link to="/" aria-label="ColdSpace BD Home">
            <Logo size="sm" theme="light" />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#E2E8F0] text-[#142B45]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-2 mb-2 text-[11px] font-semibold text-[#64748B] tracking-wider uppercase">
          {mode === 'owner' ? 'Facility Console' : mode === 'monitoring' ? 'ColdTrack Telemetry' : 'Customer Workspace'}
        </div>

        <nav aria-label="Dashboard sidebar navigation" className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 min-h-[42px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#142B45] text-white'
                    : 'text-[#475569] hover:bg-[#F4F8FB] hover:text-[#142B45]'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#38BDF8]' : 'text-[#64748B]'}`} />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-6 pt-5 border-t border-[#E2E8F0] px-2 space-y-2">
          <div className="text-[11px] font-semibold text-[#64748B] tracking-wider uppercase">
            Quick Demo Switch
          </div>
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => {
                AuthRepo.loginDemoRole('customer@coldspace.bd');
                navigate('/dashboard');
              }}
              className="text-left px-2.5 py-2 rounded-lg text-xs font-medium text-[#1E293B] bg-[#F4F8FB] hover:bg-[#E0F2FE] transition-colors cursor-pointer"
            >
              Demo Customer (Tariqul)
            </button>
            <button
              type="button"
              onClick={() => {
                AuthRepo.loginDemoRole('owner@coldspace.bd');
                navigate('/owner');
              }}
              className="text-left px-2.5 py-2 rounded-lg text-xs font-medium text-[#1E293B] bg-[#F4F8FB] hover:bg-[#E0F2FE] transition-colors cursor-pointer"
            >
              Demo Facility Owner (Nusrat)
            </button>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-[#E2E8F0] space-y-2">
        {currentUser ? (
          <div className="px-2 py-2 rounded-lg bg-[#F4F8FB]">
            <div className="text-xs font-semibold text-[#142B45] truncate">{currentUser.name}</div>
            <div className="text-[11px] text-[#64748B] truncate">{currentUser.organization}</div>
          </div>
        ) : (
          <Link
            to="/login"
            className="flex items-center justify-center h-10 rounded-lg border border-[#CBD5E1] text-xs font-semibold text-[#142B45] hover:bg-[#F4F8FB]"
          >
            Sign In to Demo Account
          </Link>
        )}
        <div className="flex items-center justify-between px-2 text-xs text-[#64748B]">
          <Link to="/" className="hover:text-[#142B45]">
            Public Site
          </Link>
          {currentUser && (
            <button
              type="button"
              onClick={() => {
                AuthRepo.logout();
                navigate('/');
              }}
              className="inline-flex items-center gap-1 hover:text-[#DC2626] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F8FB] flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-white border-r border-[#E2E8F0]">
        <div className="sticky top-0 h-screen overflow-y-auto">{renderSidebarContent()}</div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-[#142B45]/45" onClick={() => setSidebarOpen(false)} />
          <aside className="fixed top-0 left-0 bottom-0 w-64 bg-white shadow-elevated overflow-y-auto">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Viewport */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E2E8F0] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="lg:hidden w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#E2E8F0] text-[#142B45] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-[#64748B] truncate">
              <span className="font-medium text-[#142B45]">ColdSpace BD</span>
              <span className="mx-2" aria-hidden="true">/</span>
              <span>{breadcrumb}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-xs text-[#64748B]">
              Demo environment · Simulated metrics
            </span>
            <Link
              to="/storage"
              className="inline-flex items-center justify-center h-9 px-3.5 rounded-lg bg-[#142B45] text-white text-xs font-medium hover:bg-[#1E3A5F] whitespace-nowrap shrink-0"
            >
              Book Storage
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1200px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
