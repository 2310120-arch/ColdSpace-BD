import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { DEMO_CREDENTIALS } from '../data/seed';
import { AuthRepo } from '../lib/repo/coldspaceRepo';
import { Logo } from '../components/brand/Logo';
import { Button, FormField, Input, Select, useToast } from '../components/ui/Primitives';

export const LoginPage: React.FC = () => {
  const [authTab, setAuthTab] = useState<'email' | 'phone'>('email');
  const [email, setEmail] = useState('customer@coldspace.bd');
  const [password, setPassword] = useState('demo-coldspace');
  const [phone, setPhone] = useState('+880 1711-004821');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { pushToast } = useToast();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (authTab === 'phone') {
      if (!otpSent) {
        setOtpSent(true);
        pushToast('Demo OTP code "4821" ready for verification', 'info');
        return;
      }
      const user = AuthRepo.loginDemoRole('customer@coldspace.bd');
      if (user) {
        pushToast(`Signed in as ${user.name} (Demo)`, 'success');
        navigate('/dashboard');
      }
      return;
    }

    const res = AuthRepo.loginWithEmail(email, password);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    pushToast(`Signed in as ${res.user.name} (${res.user.role})`, 'success');
    navigate(res.user.role === 'owner' ? '/owner' : '/dashboard');
  };

  const quickLogin = (demoEmail: string) => {
    const user = AuthRepo.loginDemoRole(demoEmail);
    if (user) {
      pushToast(`Signed in as ${user.name} (${user.role})`, 'success');
      navigate(user.role === 'owner' ? '/owner' : '/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F8FB] flex flex-col justify-center py-12 px-4 sm:px-6">
      <div className="max-w-md w-full mx-auto space-y-6">
        <div className="text-center">
          <Link to="/" className="inline-block">
            <Logo size="lg" theme="light" />
          </Link>
          <h1 className="font-display text-2xl font-bold text-[#142B45] mt-5">
            Sign in to ColdSpace BD
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Use documented demo credentials or instant role sign-in below.
          </p>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-card space-y-5">
          <div className="grid grid-cols-2 gap-1 p-1 bg-[#F1F5F9] rounded-lg">
            <button
              type="button"
              onClick={() => setAuthTab('email')}
              className={`py-2 text-xs font-semibold rounded-md cursor-pointer ${
                authTab === 'email' ? 'bg-white text-[#142B45] shadow-sm' : 'text-[#64748B]'
              }`}
            >
              Email Sign-In
            </button>
            <button
              type="button"
              onClick={() => setAuthTab('phone')}
              className={`py-2 text-xs font-semibold rounded-md cursor-pointer ${
                authTab === 'phone' ? 'bg-white text-[#142B45] shadow-sm' : 'text-[#64748B]'
              }`}
            >
              Phone OTP (Demo)
            </button>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {authTab === 'email' ? (
              <>
                <FormField label="Email Address" htmlFor="login-email" required>
                  <Input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </FormField>
                <FormField label="Password" htmlFor="login-password" required>
                  <Input
                    id="login-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </FormField>
              </>
            ) : (
              <>
                <FormField label="Bangladesh Mobile Number" htmlFor="login-phone" required>
                  <Input
                    id="login-phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+880 17XX-XXXXXX"
                  />
                </FormField>
                {otpSent && (
                  <FormField label="6-Digit Demo OTP" htmlFor="login-otp" helperText="Enter any 4-6 digits to verify demo OTP">
                    <Input
                      id="login-otp"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder="4821"
                    />
                  </FormField>
                )}
              </>
            )}

            {error && (
              <p className="text-xs text-[#DC2626] bg-[#FEE2E2] px-3 py-2 rounded-lg" role="alert">
                {error}
              </p>
            )}

            <Button type="submit" variant="primary" size="lg" className="w-full">
              {authTab === 'phone' && !otpSent ? 'Send Demo OTP' : 'Sign In'}
            </Button>
          </form>

          {/* Documented Demo Credentials */}
          <div className="pt-4 border-t border-[#E2E8F0] space-y-2.5">
            <div className="text-xs font-semibold text-[#142B45]">
              Documented Demo Accounts (Password: <code className="font-mono">demo-coldspace</code>)
            </div>
            <div className="grid grid-cols-1 gap-2">
              {Object.entries(DEMO_CREDENTIALS).map(([demoEmail, info]) => (
                <button
                  key={demoEmail}
                  type="button"
                  onClick={() => quickLogin(demoEmail)}
                  className="flex items-center justify-between px-3 py-2.5 rounded-lg border border-[#E2E8F0] bg-[#F4F8FB] hover:border-[#0284C7] text-left cursor-pointer transition-colors"
                >
                  <div>
                    <div className="text-xs font-semibold text-[#142B45] capitalize">
                      {info.profile.role} · {info.profile.name}
                    </div>
                    <div className="font-mono text-[11px] text-[#64748B]">{demoEmail}</div>
                  </div>
                  <span className="text-xs font-semibold text-[#0284C7]">Enter →</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-[#64748B]">
          Need a new demo profile?{' '}
          <Link to="/signup" className="font-semibold text-[#142B45] hover:underline">
            Create demo account
          </Link>
        </p>
      </div>
    </div>
  );
};

export const SignupPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+880 ');
  const [organization, setOrganization] = useState('');
  const [district, setDistrict] = useState('Dhaka');
  const [role, setRole] = useState<'customer' | 'owner'>('customer');
  const navigate = useNavigate();
  const { pushToast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const user = AuthRepo.signupDemoUser({ name, email, phone, organization, district, role });
    pushToast(`Created demo ${user.role} profile for ${user.name}`, 'success');
    navigate(user.role === 'owner' ? '/owner' : '/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#F4F8FB] flex flex-col justify-center py-12 px-4 sm:px-6">
      <div className="max-w-md w-full mx-auto space-y-6">
        <div className="text-center">
          <Link to="/" className="inline-block">
            <Logo size="lg" theme="light" />
          </Link>
          <h1 className="font-display text-2xl font-bold text-[#142B45] mt-5">
            Create a Demo Account
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Explore ColdSpace BD as a produce trader, food business, or facility operator.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-card space-y-4">
          <FormField label="Account Type" htmlFor="su-role">
            <Select id="su-role" value={role} onChange={(e) => setRole(e.target.value as 'customer' | 'owner')}>
              <option value="customer">Customer (Farmer, Trader, Food Business)</option>
              <option value="owner">Cold Storage Facility Owner</option>
            </Select>
          </FormField>
          <FormField label="Full Name" htmlFor="su-name" required>
            <Input id="su-name" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Your full name" />
          </FormField>
          <FormField label="Organization / Farm Name" htmlFor="su-org" required>
            <Input id="su-org" value={organization} onChange={(e) => setOrganization(e.target.value)} required placeholder="e.g., Barind Agro Traders" />
          </FormField>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label="Email" htmlFor="su-email" required>
              <Input id="su-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </FormField>
            <FormField label="Phone" htmlFor="su-phone" required>
              <Input id="su-phone" value={phone} onChange={(e) => setPhone(e.target.value)} required />
            </FormField>
          </div>
          <FormField label="District" htmlFor="su-dist">
            <Input id="su-dist" value={district} onChange={(e) => setDistrict(e.target.value)} />
          </FormField>

          <Button type="submit" variant="primary" size="lg" className="w-full mt-2">
            Start Demo Workspace
          </Button>
        </form>

        <p className="text-center text-xs text-[#64748B]">
          Already have demo credentials?{' '}
          <Link to="/login" className="font-semibold text-[#142B45] hover:underline">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
};
