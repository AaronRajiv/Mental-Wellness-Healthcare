import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import config from '../config/config';
import { useAuth } from '../context/AuthContext';
import { FaLock, FaSignInAlt, FaArrowRight, FaUserMd, FaUserShield, FaUser } from 'react-icons/fa';

const Login = () => {
  const [role, setRole] = useState('user'); // 'user', 'therapist', 'admin'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (role === 'user') {
        const result = await login(email, password);
        if (result.success) {
          navigate('/dashboard');
        } else {
          setError(result.error);
        }
      } else if (role === 'therapist') {
        const res = await axios.post(`${config.API_URL}/therapists/login`, { email: email.trim().toLowerCase(), password });
        localStorage.setItem('therapistToken', res.data.token);
        localStorage.setItem('therapistData', JSON.stringify(res.data.user));
        navigate('/therapist');
      } else if (role === 'admin') {
        const res = await axios.post(`${config.API_URL}/admin/login`, { email: email.trim().toLowerCase(), password });
        localStorage.setItem('adminToken', res.data.token);
        localStorage.setItem('adminData', JSON.stringify(res.data.user));
        navigate('/admin-panel');
      }
    } catch (err) {
      console.error(`${role} login error:`, err);
      const validationErrors = err.response?.data?.errors?.map((item) => item.msg).join(', ');
      setError(validationErrors || err.response?.data?.error || err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const roleContent = {
    user: {
      eyebrow: 'Welcome Back',
      title: 'Sign in to continue your care journey.',
      subtitle: 'Access your dashboard, appointments, therapist connections, and support tools from one polished space.',
      icon: <FaLock className="h-4 w-4" />,
      feature1: 'Protected access',
      desc1: 'Your session stays gated behind secure authentication and role-based access.',
      icon2: <FaSignInAlt className="h-4 w-4" />,
      feature2: 'Quick return',
      desc2: 'Pick up where you left off with appointments, support chat, and profile tools.',
      formTitle: 'User Login',
      formDesc: 'Use the account you created to open your wellness dashboard.'
    },
    therapist: {
      eyebrow: 'Therapist Access',
      title: 'A calmer workspace for session care.',
      subtitle: 'Sign in to manage your profile, review appointment requests, and continue conversations with confirmed clients.',
      icon: <FaUserMd className="h-4 w-4" />,
      feature1: 'Care team entry',
      desc1: 'This area is reserved for therapists coordinating appointments and follow-up support.',
      icon2: <FaSignInAlt className="h-4 w-4" />,
      feature2: 'Urgent escalations',
      desc2: 'Monitor your clients and jump in instantly if the NLP model detects a crisis.',
      formTitle: 'Therapist Login',
      formDesc: 'Use your therapist credentials to enter the care panel.'
    },
    admin: {
      eyebrow: 'Administration',
      title: 'A cleaner control point for platform management.',
      subtitle: 'Sign in to access the admin area for user records, therapists, appointments, and support activity.',
      icon: <FaUserShield className="h-4 w-4" />,
      feature1: 'Admin-only entry',
      desc1: 'This route is intended for authorized administrators managing the system.',
      icon2: <FaLock className="h-4 w-4" />,
      feature2: 'Total control',
      desc2: 'Oversee all operations, edit therapist listings, and review system logs.',
      formTitle: 'Admin Login',
      formDesc: 'Use your administrator credentials to continue.'
    }
  };

  const currentContent = roleContent[role];

  return (
    <div className="page-shell bg-[var(--bg)]">
      <div className="page-container h-full flex items-center pt-16 sm:pt-24 lg:pt-32">
        <div className="grid w-full grid-cols-1 gap-16 lg:grid-cols-2 lg:gap-8 items-center">
          
          {/* Left Column */}
          <div className="flex flex-col fade-in transition-all duration-300">
            <span className="eyebrow mb-6">{currentContent.eyebrow}</span>
            <h1 className="section-title mb-6">
              {currentContent.title}
            </h1>
            <p className="subtle-copy mb-12 text-lg max-w-lg">
              {currentContent.subtitle}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="soft-panel flex flex-col items-start fade-in fade-in-delay-1">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl mb-4 ${role === 'user' ? 'bg-[#e6f4f1] text-[#2c8c7f]' : role === 'therapist' ? 'bg-[#fff0e6] text-[#e87a41]' : 'bg-slate-200 text-slate-700'}`}>
                  {currentContent.icon}
                </div>
                <h3 className="font-bold text-slate-900 mb-2">{currentContent.feature1}</h3>
                <p className="text-sm subtle-copy leading-relaxed">
                  {currentContent.desc1}
                </p>
              </div>

              <div className="soft-panel flex flex-col items-start fade-in fade-in-delay-2">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl mb-4 ${role === 'user' ? 'bg-[#fff0e6] text-[#e87a41]' : role === 'therapist' ? 'bg-red-50 text-[#b4493e]' : 'bg-slate-200 text-slate-700'}`}>
                  {currentContent.icon2}
                </div>
                <h3 className="font-bold text-slate-900 mb-2">{currentContent.feature2}</h3>
                <p className="text-sm subtle-copy leading-relaxed">
                  {currentContent.desc2}
                </p>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="relative fade-in fade-in-delay-3">
            <div className="editorial-panel max-w-lg mx-auto w-full relative z-10 bg-[var(--paper)]">
              
              {/* Role Selector Tabs */}
              <div className="flex p-1 bg-slate-100 rounded-[16px] mb-8">
                <button 
                  onClick={() => setRole('user')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-[12px] transition-all ${role === 'user' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'}`}
                >
                  <FaUser className="text-xs" /> User
                </button>
                <button 
                  onClick={() => setRole('therapist')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-[12px] transition-all ${role === 'therapist' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'}`}
                >
                  <FaUserMd className="text-xs" /> Therapist
                </button>
                <button 
                  onClick={() => setRole('admin')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-[12px] transition-all ${role === 'admin' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'}`}
                >
                  <FaUserShield className="text-xs" /> Admin
                </button>
              </div>

              <div className="mb-8">
                <span className="eyebrow mb-4">Account Access</span>
                <h2 className="section-title text-[2.5rem] mb-2 transition-all">{currentContent.formTitle}</h2>
                <p className="text-sm subtle-copy transition-all">
                  {currentContent.formDesc}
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
                  <button type="submit" className="btn-primary w-full group" disabled={loading}>
                    {loading ? 'Authenticating...' : 'Sign in'} <FaArrowRight className="ml-2 transition-transform group-hover:translate-x-1" />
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
