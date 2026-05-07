import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaLock, FaSignInAlt, FaArrowRight } from 'react-icons/fa';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const result = await login(email, password);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error);
    }
  };

  return (
    <div className="page-shell bg-[var(--bg)]">
      <div className="page-container h-full flex items-center pt-16 sm:pt-24 lg:pt-32">
        <div className="grid w-full grid-cols-1 gap-16 lg:grid-cols-2 lg:gap-8 items-center">
          
          {/* Left Column */}
          <div className="flex flex-col fade-in">
            <span className="eyebrow mb-6">Welcome Back</span>
            <h1 className="section-title mb-6">
              Sign in to continue your care journey.
            </h1>
            <p className="subtle-copy mb-12 text-lg max-w-lg">
              Access your dashboard, appointments, therapist connections, and support tools from one polished space.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="soft-panel flex flex-col items-start fade-in fade-in-delay-1">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e6f4f1] text-[#2c8c7f] mb-4">
                  <FaLock className="h-4 w-4" />
                </div>
                <h3 className="font-bold text-slate-900 mb-2">Protected access</h3>
                <p className="text-sm subtle-copy leading-relaxed">
                  Your session stays gated behind secure authentication and role-based access.
                </p>
              </div>

              <div className="soft-panel flex flex-col items-start fade-in fade-in-delay-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fff0e6] text-[#e87a41] mb-4">
                  <FaSignInAlt className="h-4 w-4" />
                </div>
                <h3 className="font-bold text-slate-900 mb-2">Quick return</h3>
                <p className="text-sm subtle-copy leading-relaxed">
                  Pick up where you left off with appointments, support chat, and profile tools.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="relative fade-in fade-in-delay-3">
            <div className="editorial-panel max-w-lg mx-auto w-full relative z-10 bg-[var(--paper)]">
              <div className="mb-8">
                <span className="eyebrow mb-4">Account Access</span>
                <h2 className="section-title text-[2.5rem] mb-2">Sign in</h2>
                <p className="text-sm subtle-copy">
                  Use the account you created to open your wellness dashboard.
                </p>
              </div>

              {error && (
                <div className="mb-6 rounded-[16px] bg-red-50 px-4 py-3 text-sm text-red-600 border border-red-100">
                  {error}
                </div>
              )}

              <form className="space-y-5" onSubmit={handleSubmit}>
                <div>
                  <label htmlFor="email" className="mb-2 block text-sm font-bold text-slate-700">
                    Email address
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input-field"
                    placeholder="you@example.com"
                  />
                </div>

                <div>
                  <label htmlFor="password" className="mb-2 block text-sm font-bold text-slate-700">
                    Password
                  </label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="input-field"
                    placeholder="Enter your password"
                  />
                </div>

                <div className="pt-2">
                  <button type="submit" className="btn-primary w-full group">
                    Sign in <FaArrowRight className="ml-2 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              </form>

              <div className="mt-8 pt-6 dash-divider">
                <p className="text-sm text-center text-slate-500">
                  Don't have an account?{' '}
                  <Link to="/register" className="font-bold text-[var(--forest)] hover:text-[var(--forest-deep)]">
                    Create one here
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;