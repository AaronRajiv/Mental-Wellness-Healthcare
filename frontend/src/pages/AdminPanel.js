import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  FaCalendarAlt,
  FaCheck,
  FaClipboardList,
  FaComments,
  FaLayerGroup,
  FaShieldAlt,
  FaTimes,
  FaTrash,
  FaUserEdit,
  FaUserFriends,
  FaUserMd,
  FaUserPlus
} from 'react-icons/fa';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

const tabs = [
  { id: 'dashboard', label: 'Dashboard', icon: FaLayerGroup },
  { id: 'users', label: 'Users', icon: FaUserFriends },
  { id: 'therapists', label: 'Therapists', icon: FaUserMd },
  { id: 'appointments', label: 'Appointments', icon: FaCalendarAlt },
  { id: 'chatlogs', label: 'Chat Logs', icon: FaComments }
];

const fieldClass = 'w-full rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-400/60 focus:ring-4 focus:ring-cyan-400/10';
const actionClass = 'inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition';
const tableHeadClass = 'border-b border-white/10 bg-slate-950/80 text-left text-xs font-bold uppercase tracking-[0.18em] text-slate-400';
const tableCellClass = 'px-4 py-3 align-top text-sm text-slate-200';

const StatusBadge = ({ status }) => {
  const normalized = status || 'pending';
  const styles = {
    confirmed: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200',
    completed: 'border-cyan-400/30 bg-cyan-400/10 text-cyan-200',
    cancelled: 'border-rose-400/30 bg-rose-400/10 text-rose-200',
    pending: 'border-amber-400/30 bg-amber-400/10 text-amber-200'
  };

  return (
    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] ${styles[normalized] || styles.pending}`}>
      {normalized}
    </span>
  );
};

const AdminPanel = () => {
  const [tab, setTab] = useState('dashboard');
  const [users, setUsers] = useState([]);
  const [userForm, setUserForm] = useState({ name: '', email: '', password: '', role: 'user' });
  const [editingUser, setEditingUser] = useState(null);
  const [therapists, setTherapists] = useState([]);
  const [therapistForm, setTherapistForm] = useState({ name: '', email: '', password: '', specialization: '', bio: '', experience: '' });
  const [editingTherapist, setEditingTherapist] = useState(null);
  const [message, setMessage] = useState('');
  const [appointments, setAppointments] = useState([]);
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [appointmentForm, setAppointmentForm] = useState({ status: '', notes: '' });
  const [chatLogs, setChatLogs] = useState([]);
  const [expandedChat, setExpandedChat] = useState(null);

  const adminToken = localStorage.getItem('adminToken');

  useEffect(() => {
    if (tab === 'users' || tab === 'dashboard') {
      axios.get(`${API_URL}/users`, { headers: { Authorization: `Bearer ${adminToken}` } })
        .then(res => setUsers(res.data))
        .catch(() => setUsers([]));
    }
    if (tab === 'therapists' || tab === 'dashboard') {
      axios.get(`${API_URL}/therapists`, { headers: { Authorization: `Bearer ${adminToken}` } })
        .then(res => setTherapists(res.data))
        .catch(() => setTherapists([]));
    }
  }, [tab, adminToken, message]);

  useEffect(() => {
    if (tab === 'appointments' || tab === 'dashboard') {
      axios.get(`${API_URL}/appointments/admin/all`, { headers: { Authorization: `Bearer ${adminToken}` } })
        .then(res => setAppointments(res.data))
        .catch(() => setAppointments([]));
    }
    if (tab === 'chatlogs') {
      axios.get(`${API_URL}/chatbot/logs`, { headers: { Authorization: `Bearer ${adminToken}` } })
        .then(res => setChatLogs(res.data))
        .catch(() => setChatLogs([]));
    }
  }, [tab, adminToken, message]);

  const handleUserFormChange = e => setUserForm({ ...userForm, [e.target.name]: e.target.value });
  const handleUserCreate = async e => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/users`, userForm, { headers: { Authorization: `Bearer ${adminToken}` } });
      setMessage('User created');
      setUserForm({ name: '', email: '', password: '', role: 'user' });
    } catch {
      setMessage('Error creating user');
    }
  };
  const handleUserDelete = async id => {
    await axios.delete(`${API_URL}/users/${id}`, { headers: { Authorization: `Bearer ${adminToken}` } });
    setMessage('User deleted');
  };
  const handleUserUpdate = async e => {
    e.preventDefault();
    try {
      await axios.put(`${API_URL}/users/${editingUser._id}`, userForm, { headers: { Authorization: `Bearer ${adminToken}` } });
      setMessage('User updated');
      setEditingUser(null);
      setUserForm({ name: '', email: '', password: '', role: 'user' });
    } catch {
      setMessage('Error updating user');
    }
  };

  const handleTherapistFormChange = e => setTherapistForm({ ...therapistForm, [e.target.name]: e.target.value });
  const handleTherapistCreate = async e => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/therapists`, therapistForm, { headers: { Authorization: `Bearer ${adminToken}` } });
      setMessage('Therapist created');
      setTherapistForm({ name: '', email: '', password: '', specialization: '', bio: '', experience: '' });
    } catch {
      setMessage('Error creating therapist');
    }
  };
  const handleTherapistDelete = async id => {
    await axios.delete(`${API_URL}/therapists/${id}`, { headers: { Authorization: `Bearer ${adminToken}` } });
    setMessage('Therapist deleted');
  };
  const handleTherapistUpdate = async e => {
    e.preventDefault();
    try {
      await axios.put(`${API_URL}/therapists/${editingTherapist._id}`, therapistForm, { headers: { Authorization: `Bearer ${adminToken}` } });
      setMessage('Therapist updated');
      setEditingTherapist(null);
      setTherapistForm({ name: '', email: '', password: '', specialization: '', bio: '', experience: '' });
    } catch {
      setMessage('Error updating therapist');
    }
  };

  const handleAppointmentEdit = appt => {
    setEditingAppointment(appt);
    setAppointmentForm({ status: appt.status, notes: appt.notes || '' });
  };
  const handleAppointmentUpdate = async e => {
    e.preventDefault();
    try {
      await axios.put(`${API_URL}/appointments/admin/${editingAppointment._id}`, appointmentForm, { headers: { Authorization: `Bearer ${adminToken}` } });
      setMessage('Appointment updated');
      setEditingAppointment(null);
      setAppointmentForm({ status: '', notes: '' });
    } catch {
      setMessage('Error updating appointment');
    }
  };
  const handleAppointmentDelete = async id => {
    await axios.delete(`${API_URL}/appointments/admin/${id}`, { headers: { Authorization: `Bearer ${adminToken}` } });
    setMessage('Appointment deleted');
  };

  const handleChatLogDelete = async id => {
    await axios.delete(`${API_URL}/chatbot/logs/${id}`, { headers: { Authorization: `Bearer ${adminToken}` } });
    setMessage('Chat log deleted');
  };
  const handleExpandChat = id => setExpandedChat(expandedChat === id ? null : id);

  const metrics = [
    { label: 'Users', value: users.length, icon: FaUserFriends, color: 'text-cyan-200' },
    { label: 'Therapists', value: therapists.length, icon: FaUserMd, color: 'text-violet-200' },
    { label: 'Appointments', value: appointments.length, icon: FaCalendarAlt, color: 'text-emerald-200' },
    { label: 'Pending', value: appointments.filter(a => a.status === 'pending').length, icon: FaClipboardList, color: 'text-amber-200' }
  ];

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-6 text-slate-100 sm:px-6 lg:px-8">
      <div className="pointer-events-none fixed inset-0 bg-[linear-gradient(rgba(148,163,184,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.04)_1px,transparent_1px)] bg-[size:32px_32px]" />
      <div className="relative mx-auto max-w-7xl space-y-6">
        <section className="rounded-lg border border-white/10 bg-slate-900/80 p-6 shadow-2xl shadow-black/20">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.28em] text-cyan-300">
                <FaShieldAlt /> Admin control
              </span>
              <h1 className="font-['Instrument_Serif'] text-5xl leading-none text-white sm:text-6xl">Operations panel</h1>
              <p className="max-w-2xl text-sm leading-6 text-slate-400">
                Manage users, therapists, appointments, and support logs from a quieter dark workspace built for repeat admin work.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:min-w-[520px]">
              {metrics.map(({ label, value, icon: Icon, color }) => (
                <div key={label} className="rounded-lg border border-white/10 bg-slate-950/70 p-4">
                  <Icon className={`mb-3 text-lg ${color}`} />
                  <div className="text-3xl font-extrabold text-white">{value}</div>
                  <div className="mt-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <nav className="rounded-lg border border-white/10 bg-slate-900/75 p-2">
          <div className="flex gap-2 overflow-x-auto">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`inline-flex min-w-fit items-center gap-2 rounded-lg px-4 py-3 text-sm font-bold transition ${
                  tab === id
                    ? 'bg-cyan-300 text-slate-950 shadow-lg shadow-cyan-950/30'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon /> {label}
              </button>
            ))}
          </div>
        </nav>

        {message && (
          <div className={`rounded-lg border px-4 py-3 text-sm font-semibold ${message.toLowerCase().startsWith('error') ? 'border-rose-400/30 bg-rose-400/10 text-rose-200' : 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200'}`}>
            {message}
          </div>
        )}

        <main className="rounded-lg border border-white/10 bg-slate-900/75 p-5 shadow-2xl shadow-black/20 sm:p-6">
          {tab === 'dashboard' && (
            <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="rounded-lg border border-white/10 bg-slate-950/60 p-5">
                <h2 className="text-xl font-bold text-white">System snapshot</h2>
                <p className="mt-2 text-sm leading-6 text-slate-400">Recent operational totals are loaded from the same APIs used by each management tab.</p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {metrics.map(({ label, value, icon: Icon, color }) => (
                    <div key={label} className="rounded-lg border border-white/10 bg-slate-900 p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-slate-300">{label}</span>
                        <Icon className={color} />
                      </div>
                      <div className="mt-4 text-3xl font-extrabold text-white">{value}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-slate-950/60 p-5">
                <h2 className="text-xl font-bold text-white">Appointment queue</h2>
                <div className="mt-5 space-y-3">
                  {appointments.slice(0, 5).map(appointment => (
                    <div key={appointment._id} className="rounded-lg border border-white/10 bg-slate-900 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="font-semibold text-white">{appointment.userId?.name || 'User'}</div>
                          <div className="mt-1 text-sm text-slate-400">{appointment.therapistId?.name || 'Therapist'}</div>
                        </div>
                        <StatusBadge status={appointment.status} />
                      </div>
                    </div>
                  ))}
                  {appointments.length === 0 && <div className="text-sm text-slate-400">No appointments found.</div>}
                </div>
              </div>
            </div>
          )}

          {tab === 'users' && (
            <section className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-2xl font-bold text-white">Users</h2>
                <span className="rounded-full border border-white/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-slate-400">{users.length} records</span>
              </div>
              <form onSubmit={editingUser ? handleUserUpdate : handleUserCreate} className="grid gap-3 rounded-lg border border-white/10 bg-slate-950/60 p-4 md:grid-cols-5">
                <input name="name" value={userForm.name} onChange={handleUserFormChange} placeholder="Name" className={fieldClass} required />
                <input name="email" value={userForm.email} onChange={handleUserFormChange} placeholder="Email" className={fieldClass} required />
                <input name="password" value={userForm.password} onChange={handleUserFormChange} placeholder="Password" className={fieldClass} type="password" required={!editingUser} />
                <select name="role" value={userForm.role} onChange={handleUserFormChange} className={fieldClass}>
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
                <div className="flex gap-2">
                  <button type="submit" className={`${actionClass} flex-1 bg-cyan-300 text-slate-950 hover:bg-cyan-200`}>{editingUser ? <FaUserEdit /> : <FaUserPlus />} {editingUser ? 'Update' : 'Create'}</button>
                  {editingUser && <button type="button" onClick={() => { setEditingUser(null); setUserForm({ name: '', email: '', password: '', role: 'user' }); }} className={`${actionClass} border border-white/10 bg-white/5 text-slate-200 hover:bg-white/10`}><FaTimes /></button>}
                </div>
              </form>
              <div className="overflow-x-auto rounded-lg border border-white/10">
                <table className="w-full min-w-[720px]">
                  <thead className={tableHeadClass}>
                    <tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Actions</th></tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 bg-slate-950/40">
                    {users.map(u => (
                      <tr key={u._id} className="hover:bg-white/[0.03]">
                        <td className={tableCellClass}>{u.name}</td>
                        <td className={tableCellClass}>{u.email}</td>
                        <td className={tableCellClass}><span className="rounded-full bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-slate-300">{u.role}</span></td>
                        <td className={`${tableCellClass} flex gap-2`}>
                          <button onClick={() => { setEditingUser(u); setUserForm({ name: u.name, email: u.email, password: '', role: u.role }); }} className={`${actionClass} bg-white/5 text-cyan-200 hover:bg-cyan-300/10`}><FaUserEdit /> Edit</button>
                          <button onClick={() => handleUserDelete(u._id)} className={`${actionClass} bg-white/5 text-rose-200 hover:bg-rose-400/10`}><FaTrash /> Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {tab === 'therapists' && (
            <section className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-2xl font-bold text-white">Therapists</h2>
                <span className="rounded-full border border-white/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-slate-400">{therapists.length} records</span>
              </div>
              <form onSubmit={editingTherapist ? handleTherapistUpdate : handleTherapistCreate} className="grid gap-3 rounded-lg border border-white/10 bg-slate-950/60 p-4 md:grid-cols-3">
                <input name="name" value={therapistForm.name} onChange={handleTherapistFormChange} placeholder="Name" className={fieldClass} required />
                <input name="email" value={therapistForm.email} onChange={handleTherapistFormChange} placeholder="Email" className={fieldClass} required />
                <input name="password" value={therapistForm.password} onChange={handleTherapistFormChange} placeholder="Password" className={fieldClass} type="password" required={!editingTherapist} />
                <input name="specialization" value={therapistForm.specialization} onChange={handleTherapistFormChange} placeholder="Specialization" className={fieldClass} />
                <input name="bio" value={therapistForm.bio} onChange={handleTherapistFormChange} placeholder="Bio" className={fieldClass} />
                <input name="experience" value={therapistForm.experience} onChange={handleTherapistFormChange} placeholder="Experience" className={fieldClass} type="number" />
                <div className="flex gap-2 md:col-span-3">
                  <button type="submit" className={`${actionClass} bg-cyan-300 text-slate-950 hover:bg-cyan-200`}>{editingTherapist ? <FaUserEdit /> : <FaUserPlus />} {editingTherapist ? 'Update therapist' : 'Create therapist'}</button>
                  {editingTherapist && <button type="button" onClick={() => { setEditingTherapist(null); setTherapistForm({ name: '', email: '', password: '', specialization: '', bio: '', experience: '' }); }} className={`${actionClass} border border-white/10 bg-white/5 text-slate-200 hover:bg-white/10`}><FaTimes /> Cancel</button>}
                </div>
              </form>
              <div className="overflow-x-auto rounded-lg border border-white/10">
                <table className="w-full min-w-[820px]">
                  <thead className={tableHeadClass}>
                    <tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Specialization</th><th className="px-4 py-3">Actions</th></tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 bg-slate-950/40">
                    {therapists.map(t => (
                      <tr key={t._id} className="hover:bg-white/[0.03]">
                        <td className={tableCellClass}>{t.name}</td>
                        <td className={tableCellClass}>{t.email}</td>
                        <td className={tableCellClass}>{Array.isArray(t.specialization) ? t.specialization.join(', ') : t.specialization}</td>
                        <td className={`${tableCellClass} flex gap-2`}>
                          <button onClick={() => { setEditingTherapist(t); setTherapistForm({ name: t.name, email: t.email, password: '', specialization: Array.isArray(t.specialization) ? t.specialization.join(', ') : t.specialization, bio: t.bio, experience: t.experience }); }} className={`${actionClass} bg-white/5 text-cyan-200 hover:bg-cyan-300/10`}><FaUserEdit /> Edit</button>
                          <button onClick={() => handleTherapistDelete(t._id)} className={`${actionClass} bg-white/5 text-rose-200 hover:bg-rose-400/10`}><FaTrash /> Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {tab === 'appointments' && (
            <section className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-2xl font-bold text-white">Appointments</h2>
                <span className="rounded-full border border-white/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-slate-400">{appointments.length} records</span>
              </div>
              {editingAppointment && (
                <form onSubmit={handleAppointmentUpdate} className="grid gap-3 rounded-lg border border-white/10 bg-slate-950/60 p-4 md:grid-cols-[220px_1fr_auto_auto]">
                  <select name="status" value={appointmentForm.status} onChange={e => setAppointmentForm({ ...appointmentForm, status: e.target.value })} className={fieldClass}>
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="completed">Completed</option>
                  </select>
                  <input name="notes" value={appointmentForm.notes} onChange={e => setAppointmentForm({ ...appointmentForm, notes: e.target.value })} placeholder="Notes" className={fieldClass} />
                  <button type="submit" className={`${actionClass} bg-cyan-300 text-slate-950 hover:bg-cyan-200`}><FaCheck /> Update</button>
                  <button type="button" onClick={() => setEditingAppointment(null)} className={`${actionClass} border border-white/10 bg-white/5 text-slate-200 hover:bg-white/10`}><FaTimes /> Cancel</button>
                </form>
              )}
              <div className="overflow-x-auto rounded-lg border border-white/10">
                <table className="w-full min-w-[900px]">
                  <thead className={tableHeadClass}>
                    <tr><th className="px-4 py-3">User</th><th className="px-4 py-3">Therapist</th><th className="px-4 py-3">Date/Time</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 bg-slate-950/40">
                    {appointments.map(a => (
                      <tr key={a._id} className="hover:bg-white/[0.03]">
                        <td className={tableCellClass}>{a.userId?.name || 'User'}</td>
                        <td className={tableCellClass}>{a.therapistId?.name || 'Therapist'}</td>
                        <td className={tableCellClass}>{new Date(a.startDateTime).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</td>
                        <td className={tableCellClass}><StatusBadge status={a.status} /></td>
                        <td className={`${tableCellClass} flex gap-2`}>
                          <button onClick={() => handleAppointmentEdit(a)} className={`${actionClass} bg-white/5 text-cyan-200 hover:bg-cyan-300/10`}><FaUserEdit /> Edit</button>
                          <button onClick={() => handleAppointmentDelete(a._id)} className={`${actionClass} bg-white/5 text-rose-200 hover:bg-rose-400/10`}><FaTrash /> Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {tab === 'chatlogs' && (
            <section className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-2xl font-bold text-white">Chat Logs</h2>
                <span className="rounded-full border border-white/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-slate-400">{chatLogs.length} records</span>
              </div>
              <div className="overflow-x-auto rounded-lg border border-white/10">
                <table className="w-full min-w-[760px]">
                  <thead className={tableHeadClass}>
                    <tr><th className="px-4 py-3">User</th><th className="px-4 py-3">Messages</th><th className="px-4 py-3">Actions</th></tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 bg-slate-950/40">
                    {chatLogs.map(log => (
                      <tr key={log._id} className="hover:bg-white/[0.03]">
                        <td className={tableCellClass}>{log.userId?.name || 'User'}</td>
                        <td className={tableCellClass}>
                          <button onClick={() => handleExpandChat(log._id)} className={`${actionClass} bg-white/5 text-cyan-200 hover:bg-cyan-300/10`}>
                            {expandedChat === log._id ? <FaTimes /> : <FaComments />} {expandedChat === log._id ? 'Hide' : 'View'}
                          </button>
                          {expandedChat === log._id && (
                            <div className="mt-3 max-w-3xl rounded-lg border border-white/10 bg-slate-900 p-3">
                              {log.messages.map((msg, idx) => (
                                <div key={idx} className="mb-2 text-sm leading-6 text-slate-300">
                                  <span className={`font-bold ${msg.role === 'user' ? 'text-cyan-200' : 'text-emerald-200'}`}>{msg.role === 'user' ? 'User:' : 'Bot:'}</span> {msg.content}
                                </div>
                              ))}
                            </div>
                          )}
                        </td>
                        <td className={tableCellClass}>
                          <button onClick={() => handleChatLogDelete(log._id)} className={`${actionClass} bg-white/5 text-rose-200 hover:bg-rose-400/10`}><FaTrash /> Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminPanel;
