import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { FaSave, FaUserCircle } from 'react-icons/fa';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

const Profile = () => {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', profilePicture: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setForm({ name: user.name || '', email: user.email || '', password: '', profilePicture: user.profilePicture || '' });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'profilePicture' && files && files[0]) {
      setForm((prev) => ({ ...prev, profilePicture: files[0] }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess('');
    setError('');
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `${API_URL}/users/profile`,
        {
          name: form.name,
          email: form.email,
          password: form.password,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );
      setSuccess('Profile updated successfully!');
    } catch (err) {
      setError('Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-shell">
      <div className="page-container">
        <div className="mx-auto max-w-4xl">
          <form onSubmit={handleSubmit} className="glass-panel fade-in grid gap-8 p-6 sm:p-8 lg:grid-cols-[0.8fr_1.2fr]">
            <section className="space-y-4">
              <span className="eyebrow">Profile settings</span>
              <div className="flex h-20 w-20 items-center justify-center rounded-[28px] bg-[linear-gradient(145deg,#1f6f78_0%,#153243_100%)] text-3xl text-white shadow-lg">
                <FaUserCircle />
              </div>
              <h1 className="section-title">Update your account</h1>
              <p className="text-sm leading-7 muted-copy">
                Keep your contact information current so therapists and appointments stay aligned with your account.
              </p>
              <div className="soft-panel">
                <div className="text-sm subtle-copy">Current account</div>
                <div className="mt-2 text-lg font-semibold text-slate-900">{user?.name}</div>
                <div className="mt-1 break-words text-sm muted-copy">{user?.email}</div>
              </div>
            </section>

            <section className="space-y-5">
              {success && <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">{success}</div>}
              {error && <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</div>}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Name</label>
                <input type="text" name="name" value={form.name} onChange={handleChange} className="input-field" required />
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Email</label>
                <input type="email" name="email" value={form.email} onChange={handleChange} className="input-field" required />
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Password <span className="font-normal text-slate-400">(leave blank to keep current)</span>
                </label>
                <input type="password" name="password" value={form.password} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Profile picture <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <input type="file" name="profilePicture" accept="image/*" onChange={handleChange} className="input-field file:mr-4 file:rounded-full file:border-0 file:bg-slate-900 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white" />
              </div>
              <button type="submit" className="btn-primary w-full sm:w-auto" disabled={loading}>
                <FaSave className="mr-2" /> {loading ? 'Updating...' : 'Update profile'}
              </button>
            </section>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile; 
