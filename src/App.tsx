import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ToastProvider } from './components/ui/Primitives';
import { LoginPage, SignupPage } from './pages/AuthPages';
import { BookingFlowPage } from './pages/BookingFlowPage';
import { CustomerDashboardPage } from './pages/CustomerDashboardPage';
import { HomePage } from './pages/HomePage';
import { MonitoringDashboardPage } from './pages/MonitoringDashboardPage';
import { OwnerDashboardPage } from './pages/OwnerDashboardPage';
import { AboutPage, DesignSystemPage, SupportPages } from './pages/PublicInfoPages';
import { StorageDetailPage } from './pages/StorageDetailPage';
import { StorageDiscoveryPage } from './pages/StorageDiscoveryPage';

const ScrollToTop: React.FC = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.replace('#', ''));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
};

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/storage" element={<StorageDiscoveryPage />} />
          <Route path="/storage/:id" element={<StorageDetailPage />} />
          <Route path="/book/:id" element={<BookingFlowPage />} />

          <Route path="/dashboard" element={<CustomerDashboardPage />} />
          <Route path="/dashboard/bookings" element={<CustomerDashboardPage />} />
          <Route path="/dashboard/logistics" element={<CustomerDashboardPage />} />
          <Route path="/dashboard/notifications" element={<CustomerDashboardPage />} />
          <Route path="/dashboard/profile" element={<CustomerDashboardPage />} />

          <Route path="/owner" element={<OwnerDashboardPage />} />
          <Route path="/owner/requests" element={<OwnerDashboardPage />} />

          <Route path="/monitoring" element={<MonitoringDashboardPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/contact" element={<SupportPages section="contact" />} />
          <Route path="/faq" element={<SupportPages section="faq" />} />
          <Route path="/help" element={<SupportPages section="help" />} />
          <Route path="/design-system" element={<DesignSystemPage />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}

