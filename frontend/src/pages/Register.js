import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaCalendarCheck, FaRobot, FaArrowRight } from 'react-icons/fa';

const Register = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    const { confirmPassword, ...registerData } = formData;
    const result = await register(registerData);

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
            <span className="eyebrow mb-6">Create Your Account</span>
            <h1 className="section-title mb-6">
              Join a calmer platform built around care.
            </h1>
            <p className="subtle-copy mb-12 text-lg max-w-lg">
              Start with a personal account to browse therapists, book appointments, and keep your support tools in one place.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="soft-panel flex flex-col items-start fade-in fade-in-delay-1">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e6f4f1] text-[#2c8c7f] mb-4">
                  <FaCalendarCheck className="h-4 w-4" />
                </div>
                <h3 className="font-bold text-slate-900 mb-2">Simple scheduling</h3>
                <p className="text-sm subtle-copy leading-relaxed">
                  Book therapy sessions without navigating a cluttered interface.
                </p>
              </div>

              <div className="soft-panel flex flex-col items-start fade-in fade-in-delay-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fff0e6] text-[#e87a41] mb-4">
                  <FaRobot className="h-4 w-4" />
                </div>
                <h3 className="font-bold text-slate-900 mb-2">Guided support</h3>
                <p className="text-sm subtle-copy leading-relaxed">
                  Stay connected to AI-assisted support between appointments.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="relative fade-in fade-in-delay-3">
            <div className="editorial-panel max-w-lg mx-auto w-full relative z-10 bg-[var(--paper)]">
              <div className="mb-8">
                <span className="eyebrow mb-4">Registration</span>
                <h2 className="section-title text-[2.5rem] mb-2">Create your account</h2>
                <p className="text-sm subtle-copy">
                  A few details are all you need to get started.
                </p>
              </div>

              {error && (
                <div className="mb-6 rounded-[16px] bg-red-50 px-4 py-3 text-sm text-red-600 border border-red-100">
                  {error}
                </div>
              )}

              <form className="space-y-5" onSubmit={handleSubmit}>
                <div>
                  <label htmlFor="name" className="mb-2 block text-sm font-bold text-slate-700">
                    Full name
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="Your full name"
                  />
                </div>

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
                    value={formData.email}
                    onChange={handleChange}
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
                    autoComplete="new-password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="Create a password"
                  />
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="mb-2 block text-sm font-bold text-slate-700">
                    Confirm password
                  </label>
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="Confirm your password"
                  />
                </div>

                <div className="pt-2">
                  <button type="submit" className="btn-primary w-full group">
                    Create account <FaArrowRight className="ml-2 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              </form>

              <div className="mt-8 pt-6 dash-divider">
                <p className="text-sm text-center text-slate-500">
                  Already have an account?{' '}
                  <Link to="/login" className="font-bold text-[var(--forest)] hover:text-[var(--forest-deep)]">
                    Sign in here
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

export default Register;
