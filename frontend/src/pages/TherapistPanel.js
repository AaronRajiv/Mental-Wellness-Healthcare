import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import ChatBox from '../components/ChatBox';
import config from '../config/config';
import { FaArrowRight, FaCalendarCheck, FaUserMd } from 'react-icons/fa';

const TherapistPanel = () => {
  const navigate = useNavigate();
  const [therapist, setTherapist] = useState(() => {
    try { return JSON.parse(localStorage.getItem('therapistData')) || null; }
    catch { return null; }
  });
  const [token, setToken] = useState(localStorage.getItem('therapistToken') || '');
  const [error, setError] = useState('');
  const [profile, setProfile] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [escalations, setEscalations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [chatLogs, setChatLogs] = useState([]);
  const [expandedChats, setExpandedChats] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    if (!token || !therapist) {
      navigate('/login');
    }
  }, [token, therapist, navigate]);



  // Fetch profile and appointments after login
  useEffect(() => {
    const fetchProfileAndAppointments = async () => {
      if (!token || !therapist) return;
      setLoading(true);
      try {
        // Use therapist.id or therapist._id
        const therapistId = therapist.id || therapist._id;
        console.log('Fetching profile for therapist:', therapistId);
        
        const res = await axios.get(`${config.API_URL}/therapists/${therapistId}`);
        setProfile(res.data);
        
        // Fetch appointments for this therapist (backend now filters correctly)
        const appRes = await axios.get(`${config.API_URL}/appointments`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        console.log('Found appointments:', appRes.data.length);
        console.log('Appointments data:', appRes.data);
        setAppointments(appRes.data);

        // Fetch pending escalations
        const escRes = await axios.get(`${config.API_URL}/escalations`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setEscalations(escRes.data);
      } catch (err) {
        console.error('Error fetching profile/appointments:', err);
        setError('Failed to fetch profile or appointments');
      } finally {
        setLoading(false);
      }
    };
    
    if (therapist) {
      fetchProfileAndAppointments();
    }
  }, [therapist, token]);

  // Fetch chat logs
  useEffect(() => {
    const fetchChatLogs = async () => {
      if (!token) return;
      try {
        console.log('Fetching chat logs...');
        const res = await axios.get(`${config.API_URL}/chatbot/logs`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        console.log('Chat logs received:', res.data.length);
        setChatLogs(res.data);
      } catch (err) {
        console.error('Error fetching chat logs:', err);
        // Don't show error for chat logs as it's not critical
      }
    };
    
    if (therapist) {
      fetchChatLogs();
    }
  }, [therapist, token]);

  // Profile update handler
  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };
  
  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setSuccess('');
    setError('');
    try {
      await axios.put(`${config.API_URL}/therapists/${profile._id}`, profile, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSuccess('Profile updated successfully!');
    } catch (err) {
      console.error('Profile update error:', err);
      setError('Failed to update profile');
    }
  };

  // Accept/reject/complete appointment
  const fetchAppointments = async (therapistId, token) => {
    const appRes = await axios.get(`${config.API_URL}/appointments`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return appRes.data; // Backend already filters by therapist
  };

  const handleAppointmentAction = async (id, status) => {
    setError('');
    setSuccess('');
    const mappedStatus =
      status === 'accepted'
        ? 'confirmed'
        : status === 'rejected'
        ? 'cancelled'
        : status;
    try {
      await axios.put(`${config.API_URL}/appointments/${id}`, { status: mappedStatus }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Re-fetch appointments after update
      const therapistId = therapist.id || therapist._id;
      const updatedAppointments = await fetchAppointments(therapistId, token);
      setAppointments(updatedAppointments);
      setSuccess(`Appointment ${mappedStatus}`);
    } catch (err) {
      console.error('Appointment action error:', err);
      setError('Failed to update appointment');
    }
  };

  // Claim Escalation
  const handleClaimEscalation = async (id) => {
    try {
      await axios.post(`${config.API_URL}/escalations/${id}/claim`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Re-fetch escalations and appointments
      const therapistId = therapist.id || therapist._id;
      const escRes = await axios.get(`${config.API_URL}/escalations`, { headers: { Authorization: `Bearer ${token}` } });
      setEscalations(escRes.data);
      const updatedAppointments = await fetchAppointments(therapistId, token);
      setAppointments(updatedAppointments);
      setSuccess('Escalation claimed. You can now chat with the user.');
    } catch (err) {
      console.error('Claim error:', err);
      setError('Failed to claim escalation');
    }
  };

  // Logout
  const handleLogout = () => {
    setToken('');
    setTherapist(null);
    setProfile(null);
    localStorage.removeItem('therapistToken');
    localStorage.removeItem('therapistData');
    navigate('/login');
  };

  const toggleExpand = (id) => {
    setExpandedChats((prev) =>
      prev.includes(id) ? prev.filter(cid => cid !== id) : [...prev, id]
    );
  };


  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="page-shell bg-[var(--bg)] fade-in">
      <div className="page-container mt-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-4">
          <div>
            <span className="eyebrow mb-2">Management</span>
            <h1 className="section-title text-[2.5rem]">Therapist Panel</h1>
          </div>
          <button onClick={handleLogout} className="btn-secondary">
            Logout
          </button>
        </div>
        
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Urgent Escalations */}
          {escalations.length > 0 && (
            <div className="editorial-panel border-l-4 border-l-[#b4493e] lg:col-span-2">
              <span className="eyebrow text-[#b4493e] mb-4">Urgent Attention Needed</span>
              <h2 className="text-2xl font-bold font-['Instrument_Serif'] text-[var(--ink)] mb-6">User Escalations</h2>
              <ul className="space-y-4">
                {escalations.map(esc => (
                  <li key={esc._id} className="soft-panel flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-[#b4493e]/5 border border-[#b4493e]/20">
                    <div>
                      <div className="font-bold text-slate-900">{esc.userId?.name || 'User'} <span className="text-sm font-normal subtle-copy">({esc.userId?.email})</span></div>
                      <div className="text-sm text-slate-700 italic mt-1">" {esc.triggerMessage} "</div>
                      <div className="text-xs subtle-copy mt-2">{new Date(esc.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</div>
                    </div>
                    <button onClick={() => handleClaimEscalation(esc._id)} className="btn-primary shrink-0 bg-[#b4493e] hover:bg-[#963c32] shadow-none">
                      Contact User Now
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Profile Management */}
          <div className="editorial-panel">
            <span className="eyebrow mb-4">Your Information</span>
            <h2 className="text-2xl font-bold font-['Instrument_Serif'] text-[var(--ink)] mb-6">Profile</h2>
            {success && <div className="mb-4 rounded-xl bg-[#2f6b57]/10 px-4 py-3 text-sm font-semibold text-[#2f6b57]">{success}</div>}
            {error && <div className="mb-4 rounded-xl bg-[#b4493e]/10 px-4 py-3 text-sm font-semibold text-[#b4493e]">{error}</div>}
            
            {profile && (
              <form onSubmit={handleProfileUpdate} className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">Name</label>
                  <input type="text" name="name" value={profile.name} onChange={handleProfileChange} className="input-field" required />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">Email</label>
                  <input type="email" name="email" value={profile.email} onChange={handleProfileChange} className="input-field" required />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">Bio</label>
                  <textarea name="bio" value={profile.bio} onChange={handleProfileChange} className="input-field" rows={3} />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">Specialization (comma separated)</label>
                  <input type="text" name="specialization" value={Array.isArray(profile.specialization) ? profile.specialization.join(', ') : profile.specialization} onChange={e => setProfile(prev => ({ ...prev, specialization: e.target.value.split(',').map(s => s.trim()) }))} className="input-field" />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">Experience (years)</label>
                  <input type="number" name="experience" value={profile.experience} onChange={handleProfileChange} className="input-field" />
                </div>
                <div className="pt-2">
                  <button type="submit" className="btn-primary w-full">Update Profile</button>
                </div>
              </form>
            )}
          </div>

          {/* Appointment Management */}
          <div className="editorial-panel">
            <span className="eyebrow mb-4">Requests</span>
            <h2 className="text-2xl font-bold font-['Instrument_Serif'] text-[var(--ink)] mb-6">Appointment Requests</h2>
            {appointments.length === 0 ? (
              <div className="soft-panel text-center py-8">
                <p className="subtle-copy">No appointment requests.</p>
              </div>
            ) : (
              <ul className="space-y-4">
                {appointments.map(app => (
                  <li key={app._id} className="soft-panel flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <div className="font-bold text-slate-900">{app.userId?.name || 'User'}</div>
                      <div className="text-sm subtle-copy mb-1">{new Date(app.startDateTime).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</div>
                      <div className="text-sm text-slate-700 mb-2">Notes: {app.notes}</div>
                      <div>
                        <span className={`label-chip ${app.status === 'confirmed' ? 'status-success' : app.status === 'cancelled' ? 'status-danger' : 'status-warning'}`}>
                          {app.status}
                        </span>
                      </div>
                    </div>
                    {app.status === 'pending' && (
                      <div className="flex flex-wrap gap-2 shrink-0">
                        <button onClick={() => handleAppointmentAction(app._id, 'accepted')} className="btn-primary py-2 px-4 text-xs">Accept</button>
                        <button onClick={() => handleAppointmentAction(app._id, 'rejected')} className="btn-secondary py-2 px-4 text-xs">Reject</button>
                      </div>
                    )}
                    {app.status === 'confirmed' && (
                      <div className="shrink-0">
                        <button onClick={() => handleAppointmentAction(app._id, 'completed')} className="btn-primary py-2 px-4 text-xs bg-blue-600 hover:bg-blue-700 shadow-none">Complete</button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Monitor Chats Section */}
          <div className="editorial-panel lg:col-span-2">
            <span className="eyebrow mb-4">Logs</span>
            <h2 className="text-2xl font-bold font-['Instrument_Serif'] text-[var(--ink)] mb-6">Monitor Chats</h2>
            {chatLogs.length === 0 ? (
              <div className="soft-panel text-center py-8">
                <p className="subtle-copy">No chat logs found.</p>
              </div>
            ) : (
              <ul className="space-y-4">
                {chatLogs.map(log => (
                  <li key={log._id} className="soft-panel">
                    <div className="flex flex-wrap gap-4 justify-between items-center mb-4 pb-4 dash-divider">
                      <div>
                        <div className="font-bold text-slate-900">{log.userId?.name || 'User'} <span className="text-xs font-normal subtle-copy">({log.userId?.email})</span></div>
                        <div className="text-sm subtle-copy">Last updated: {new Date(log.lastMessageAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</div>
                      </div>
                      <button
                        className="text-[var(--forest)] font-semibold text-sm hover:underline"
                        onClick={() => toggleExpand(log._id)}
                      >
                        {expandedChats.includes(log._id) ? 'Collapse' : 'Expand'}
                      </button>
                    </div>
                    <div className="space-y-3">
                      {(expandedChats.includes(log._id) ? log.messages : log.messages.slice(-3)).map((msg, idx) => (
                        <div key={idx} className="flex flex-col sm:flex-row gap-1 sm:gap-3">
                          <span className={`text-sm font-bold shrink-0 ${msg.role === 'user' ? 'text-blue-600' : msg.role === 'bot' ? 'text-[#2c8c7f]' : 'text-purple-600'}`}>
                            {msg.role === 'user' ? 'User:' : msg.role === 'bot' ? 'AI:' : 'Therapist:'}
                          </span>
                          <span className="text-sm text-slate-800 bg-white/60 p-2 rounded-lg border border-[var(--line)] flex-1">{msg.content}</span>
                        </div>
                      ))}
                      {!expandedChats.includes(log._id) && log.messages.length > 3 && (
                        <div className="text-xs font-semibold subtle-copy italic mt-2">... ({log.messages.length - 3} more messages)</div>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* User Chat Section */}
          <div className="editorial-panel lg:col-span-2">
            <span className="eyebrow mb-4">Direct Messaging</span>
            <h2 className="text-2xl font-bold font-['Instrument_Serif'] text-[var(--ink)] mb-6">Chat with Your Users</h2>
            {appointments.filter(a => a.status === 'confirmed').length === 0 ? (
              <div className="soft-panel text-center py-8">
                <p className="subtle-copy">No confirmed appointments to chat with users.</p>
              </div>
            ) : (
              <>
                <div className="mb-6 flex gap-4 overflow-x-auto pb-4 custom-scrollbar">
                  {appointments.filter(a => a.status === 'confirmed').map(a => {
                    const u = a.userId;
                    if (!u) return null;
                    const isSelected = selectedUser && selectedUser._id === u._id;
                    return (
                      <button
                        key={u._id}
                        onClick={() => setSelectedUser(u)}
                        className={`flex flex-col items-center px-5 py-4 rounded-[20px] transition duration-200 border-2 ${isSelected ? 'border-[var(--forest)] bg-[#f4ecdf]' : 'border-transparent bg-white/60 hover:bg-white shadow-sm'}`}
                        style={{ minWidth: 100 }}
                      >
                        <div
                          className="w-12 h-12 flex items-center justify-center rounded-full text-xl font-bold mb-3 shadow-sm"
                          style={{ background: `hsl(${u.name ? u.name.charCodeAt(0) * 10 % 360 : 200}, 70%, 85%)`, color: 'rgba(0,0,0,0.6)' }}
                        >
                          {(u.name || '?')[0].toUpperCase()}
                        </div>
                        <span className="text-sm font-bold text-slate-800 text-center whitespace-nowrap">{u.name}</span>
                      </button>
                    );
                  })}
                </div>
                {selectedUser && (
                  <div className="overflow-hidden rounded-[24px] border border-[var(--line-strong)]">
                    <ChatBox
                      currentUser={{ id: therapist?.id || therapist?._id, role: 'therapist', name: therapist?.name }}
                      chatPartner={{ id: selectedUser._id, role: 'user', name: selectedUser.name }}
                      token={token}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TherapistPanel; 
