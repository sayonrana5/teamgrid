import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Mail } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { isValidEmail } from '../utils/helpers';

export const AuthPages: React.FC = () => {
  const { authScreen, setAuthScreen, signIn, signUp, showToast } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('sayonrana89@gmail.com');
  const [password, setPassword] = useState('••••••••••••');
  const [institution, setInstitution] = useState('State University');
  const [error, setError] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const switchScreen = (next: 'login' | 'signup' | 'forgot_password') => {
    setError('');
    setResetSent(false);
    setAuthScreen(next);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }
    if (authScreen === 'forgot_password') {
      setResetSent(true);
      showToast('Simulated password reset message prepared', 'info');
      return;
    }
    if (password.trim().length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (authScreen === 'signup') {
      if (name.trim().length < 2) {
        setError('Enter your full name.');
        return;
      }
      signUp(name, email, institution);
      return;
    }
    signIn(email);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row">
      {/* Editorial left panel (desktop) */}
      <div className="hidden lg:flex lg:w-[46%] flex-col justify-between bg-white border-r border-[#E2E8F0] p-12">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#4F46E5] text-white">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <rect x="2" y="2" width="5" height="5" rx="1.2" fill="currentColor" />
              <rect x="9" y="2" width="5" height="5" rx="1.2" fill="currentColor" fillOpacity="0.65" />
              <rect x="2" y="9" width="5" height="5" rx="1.2" fill="currentColor" fillOpacity="0.65" />
              <rect x="9" y="9" width="5" height="5" rx="1.2" fill="currentColor" />
            </svg>
          </span>
          <span className="font-[Plus_Jakarta_Sans] text-lg font-bold tracking-tight text-[#172033]">
            TeamGrid
          </span>
        </div>

        <div className="max-w-md space-y-6">
          <h1 className="text-3xl font-bold tracking-tight text-[#172033] leading-tight">
            One Platform. Every Team. Everything Organized.
          </h1>
          <p className="text-base text-[#64748B] leading-relaxed">
            Coordinate college project teams, hackathons, coding competitions, and student startups inside separate, structured workspaces.
          </p>

          <div className="space-y-3 pt-2 border-t border-[#E2E8F0]">
            {[
              'Dedicated workspaces with custom sections for boards, files, links, and notes',
              'Role-based access across Owner, Admin, Team Leader, Member, and Viewer roles',
              'Cross-team personal dashboard, calendar milestones, and unified task tracking',
            ].map((line) => (
              <div key={line} className="flex items-start gap-2.5 text-sm text-[#334155]">
                <CheckCircle2 className="w-4 h-4 text-[#4F46E5] shrink-0 mt-0.5" />
                <span>{line}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-[#64748B]">
          Frontend prototype — authentication is simulated locally using browser storage.
        </p>
      </div>

      {/* Form column */}
      <div className="flex-1 flex flex-col justify-center items-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-2.5 mb-8 lg:hidden">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#4F46E5] text-white">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <rect x="2" y="2" width="5" height="5" rx="1.2" fill="currentColor" />
                <rect x="9" y="2" width="5" height="5" rx="1.2" fill="currentColor" fillOpacity="0.65" />
                <rect x="2" y="9" width="5" height="5" rx="1.2" fill="currentColor" fillOpacity="0.65" />
                <rect x="9" y="9" width="5" height="5" rx="1.2" fill="currentColor" />
              </svg>
            </span>
            <span className="font-[Plus_Jakarta_Sans] text-lg font-bold tracking-tight text-[#172033]">
              TeamGrid
            </span>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-white p-7 sm:p-8">
            <h2 className="text-xl font-semibold text-[#172033]">
              {authScreen === 'login'
                ? 'Sign in to your workspace'
                : authScreen === 'signup'
                  ? 'Create your account'
                  : 'Reset your password'}
            </h2>
            <p className="mt-1 text-sm text-[#64748B]">
              {authScreen === 'login'
                ? 'Access all your teams and deadlines in one place.'
                : authScreen === 'signup'
                  ? 'Start organizing your college teams and projects.'
                  : 'Enter your email to simulate receiving a password reset link.'}
            </p>

            {error && (
              <div className="mt-4 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-sm text-[#B91C1C]">
                {error}
              </div>
            )}

            {resetSent ? (
              <div className="mt-6 space-y-4">
                <div className="rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-4 text-sm text-[#166534]">
                  <div className="flex items-center gap-2 font-medium">
                    <Mail className="w-4 h-4" />
                    Reset simulation complete
                  </div>
                  <p className="mt-1 text-xs leading-relaxed">
                    No real email was sent because this prototype has no connected auth backend. You can return to Sign in anytime.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => switchScreen('login')}
                  className="w-full rounded-lg bg-[#4F46E5] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#4338CA] transition-colors"
                >
                  Back to sign in
                </button>
              </div>
            ) : (
              <>
                {authScreen !== 'forgot_password' && (
                  <>
                    <button
                      type="button"
                      onClick={() => signIn('sayonrana89@gmail.com', 'Sayon Rana')}
                      className="mt-6 flex w-full items-center justify-center gap-2.5 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-medium text-[#172033] hover:bg-[#F8FAFC] transition-colors"
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                      </svg>
                      Continue with Google (Simulated)
                    </button>

                    <div className="my-5 flex items-center gap-3 text-xs text-[#94A3B8]">
                      <div className="h-px flex-1 bg-[#E2E8F0]" />
                      <span>or with email</span>
                      <div className="h-px flex-1 bg-[#E2E8F0]" />
                    </div>
                  </>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  {authScreen === 'signup' && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-[#172033] mb-1.5">Full name</label>
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="e.g. Alex Morgan"
                          className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2.5 text-sm text-[#172033] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[#172033] mb-1.5">University / Organization</label>
                        <input
                          type="text"
                          value={institution}
                          onChange={(e) => setInstitution(e.target.value)}
                          placeholder="e.g. State University"
                          className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2.5 text-sm text-[#172033] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
                        />
                      </div>
                    </>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-[#172033] mb-1.5">Email address</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@university.edu"
                      className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2.5 text-sm text-[#172033] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
                    />
                  </div>

                  {authScreen !== 'forgot_password' && (
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-sm font-medium text-[#172033]">Password</label>
                        {authScreen === 'login' && (
                          <button
                            type="button"
                            onClick={() => switchScreen('forgot_password')}
                            className="text-xs font-medium text-[#4F46E5] hover:text-[#4338CA]"
                          >
                            Forgot password?
                          </button>
                        )}
                      </div>
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2.5 text-sm text-[#172033] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#4F46E5] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#4338CA] transition-colors"
                  >
                    <span>
                      {authScreen === 'login'
                        ? 'Sign in'
                        : authScreen === 'signup'
                          ? 'Create account'
                          : 'Send reset link'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              </>
            )}

            <div className="mt-6 text-center text-sm text-[#64748B]">
              {authScreen === 'login' ? (
                <>
                  New to TeamGrid?{' '}
                  <button
                    type="button"
                    onClick={() => switchScreen('signup')}
                    className="font-medium text-[#4F46E5] hover:text-[#4338CA]"
                  >
                    Create an account
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => switchScreen('login')}
                    className="font-medium text-[#4F46E5] hover:text-[#4338CA]"
                  >
                    Sign in
                  </button>
                </>
              )}
            </div>
          </div>

          <p className="mt-4 text-center text-xs text-[#94A3B8]">
            Demo mode — real OAuth and backend auth are not connected in this version.
          </p>
        </div>
      </div>
    </div>
  );
};
