import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { GraduationCap, ShieldCheck } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { CAMPUS_COLLEGE } from '../data/colleges';
import { ALL_DEGREES } from '../data/degrees';
import { BrandLogo } from '../components/BrandLogo';
import { usePersistentForm } from '../hooks/usePersistentForm';

interface AuthPageProps {
  initialMode?: 'login' | 'signup';
}

export const AuthPage: React.FC<AuthPageProps> = ({ initialMode = 'login' }) => {
  const { login, signup } = useMarketplace();
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = (location.state as { from?: string } | null)?.from || '/';

  const {
    values: form,
    setField,
    clearDraft,
  } = usePersistentForm('auth_form', {
    mode: initialMode as 'login' | 'signup',
    name: '',
    email: '',
    phone: '',
    degree: ALL_DEGREES[0],
    academicYear: 'Second Year (SY)',
  });

  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const college = CAMPUS_COLLEGE;

  useEffect(() => {
    setField('mode', initialMode);
    setErrorMessage(null);
  }, [initialMode, setField]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (form.mode === 'signup' && password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      if (form.mode === 'login') {
        await login(form.email, password);
      } else {
        await signup({
          name: form.name,
          email: form.email,
          password,
          phone: form.phone,
          college,
          degree: form.degree,
          academicYear: form.academicYear,
        });
      }
      clearDraft();
      navigate(returnTo === '/login' || returnTo === '/signup' ? '/' : returnTo, {
        replace: true,
      });
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Authentication failed. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="ck-page">
      <div className="max-w-[980px] mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-stretch">
        {/* Left Editorial Panel */}
        <div className="md:col-span-5 bg-[#F2EBE0] border border-[#DFD4C5] rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <BrandLogo size="lg" />
            <h1 className="font-serif-editorial text-3xl font-bold text-[#3D281D] pt-2">
              One Account for Buying &amp; Selling.
            </h1>
            <p className="text-sm text-[#5E4D42] leading-relaxed">
              Use a single Campus Kart account to buy textbooks and tech, list your unused gear
              with ease, chat with sellers, and verify your student identity.
            </p>
          </div>

          <div className="space-y-2.5 text-xs text-[#3D281D]">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-4 h-4 shrink-0" />
              <span>Unified Buyer + Seller Dashboard</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Admin-reviewed Student ID Verification</span>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="md:col-span-7 card-editorial rounded-2xl p-6 sm:p-8 space-y-5">
          {/* Mode Toggle */}
          <div className="flex rounded-xl bg-[#F5EFE6] p-1 border border-[#E6DDD0]">
            <button
              type="button"
              onClick={() => {
                setErrorMessage(null);
                setField('mode', 'login');
              }}
              className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                form.mode === 'login' ? 'bg-[#3D281D] text-[#FAF6F0]' : 'text-[#5E4D42]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setErrorMessage(null);
                setField('mode', 'signup');
              }}
              className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                form.mode === 'signup' ? 'bg-[#3D281D] text-[#FAF6F0]' : 'text-[#5E4D42]'
              }`}
            >
              Create Account
            </button>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="px-3.5 py-2.5 rounded-xl bg-[#F3ECE1] border border-[#DFD4C5] text-xs font-semibold text-[#B93838]"
            >
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {form.mode === 'signup' && (
              <div>
                <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                  Full Name *
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setField('name', e.target.value)}
                  placeholder="Riya Deshmukh"
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                Email Address *
              </label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setField('email', e.target.value)}
                placeholder="riya@atharvauniversity.edu.in"
                className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
              />
            </div>

            {form.mode === 'signup' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                      Phone Number *
                    </label>
                    <input
                      required
                      value={form.phone}
                      onChange={(e) => setField('phone', e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                      Campus / University
                    </label>
                    <input
                      readOnly
                      value={CAMPUS_COLLEGE}
                      className="w-full h-10 px-3 rounded-lg bg-[#F5EFE6] border border-[#E2D7C7] text-sm text-[#5E4D42] cursor-not-allowed"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                      Degree / Course *
                    </label>
                    <select
                      value={form.degree}
                      onChange={(e) => setField('degree', e.target.value)}
                      className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
                    >
                      {ALL_DEGREES.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                      Academic Year *
                    </label>
                    <select
                      value={form.academicYear}
                      onChange={(e) => setField('academicYear', e.target.value)}
                      className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
                    >
                      <option>First Year (FY)</option>
                      <option>Second Year (SY)</option>
                      <option>Third Year (TY)</option>
                      <option>Final Year</option>
                      <option>Postgraduate</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                Password *
              </label>
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-[#3D281D] text-[#FAF6F0] text-sm font-semibold hover:bg-[#2A1A12] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting
                ? form.mode === 'login'
                  ? 'Signing In...'
                  : 'Creating Account...'
                : form.mode === 'login'
                ? 'Sign In to Campus Kart'
                : 'Create Campus Kart Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
