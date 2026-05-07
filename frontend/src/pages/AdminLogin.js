import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FaArrowRight, FaClipboardList, FaUserShield } from 'react-icons/fa';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await axios.post(`${API_URL}/admin/login`, { email, password });
      localStorage.setItem('adminToken', res.data.token);
      navigate('/admin-panel');
    } catch (err) {
      setError('Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-shell">
      <div className="page-container">
        <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <section className="fade-in space-y-5">
            <span className="eyebrow">Administration</span>
            <h1 className="hero-title text-4xl sm:text-5xl">A cleaner control point for platform management.</h1>
            <p className="text-base leading-7 muted-copy">
              Sign in to access the admin area for user records, therapists, appointments, and support activity.
            </p>
            <div className="soft-panel">
              <div className="mb-3 inline-flex rounded-2xl bg-slate-100 p-3 text-slate-700">
                <FaClipboardList />
              </div>
              <div className="text-lg font-semibold text-slate-900">Admin-only entry</div>
              <p className="mt-2 text-sm leading-6 muted-copy">This route is intended for authorized administrators managing the system.</p>
            </div>
          </section>

          <form onSubmit={handleSubmit} className="glass-panel fade-in fade-in-delay-2 w-full max-w-lg justify-self-center p-8">
            <div className="mb-6">
              <span className="eyebrow">Secure access</span>
              <div className="mt-4 flex items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-[22px] bg-[linear-gradient(145deg,#1f6f78_0%,#153243_100%)] text-xl text-white">
                  <FaUserShield />
                </div>
                <div>
                  <h2 className="text-2xl font-semibold text-slate-900">Admin login</h2>
                  <p className="text-sm muted-copy">Use your administrator credentials to continue.</p>
                </div>
              </div>
            </div>
            {error && <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</div>}
            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Email</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="input-field" required />
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Password</label>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="input-field" required />
              </div>
            </div>
            <button type="submit" className="btn-primary mt-6 w-full" disabled={loading}>
              {loading ? 'Logging in...' : 'Enter admin area'} <FaArrowRight className="ml-2" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin; 
