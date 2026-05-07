import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { FaArrowRight, FaCalendarAlt, FaCalendarPlus, FaCheckCircle, FaComments, FaHourglassHalf, FaRobot, FaTimesCircle, FaUserEdit } from 'react-icons/fa';
import ChatBox from '../components/ChatBox';
import config from '../config/config';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [selectedTherapist, setSelectedTherapist] = useState(null);
  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const response = await axios.get(`${config.API_URL}/appointments`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        setAppointments(response.data);
      } catch (error) {
        setError('Failed to fetch appointments');
        setAppointments([]);
      } finally {
        setLoading(false);
      }
    };

    const fetchChatHistory = async () => {
      try {
        const response = await axios.get(`${config.API_URL}/chatbot/history`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const normalizedMessages = (response.data || [])
          .slice(0, 5)
          .reverse()
          .map((entry) => ({
            role: entry.sender === 'bot' ? 'bot' : 'user',
            content: entry.message
          }));

        setChatMessages(normalizedMessages);
      } catch (error) {
        setChatMessages([]);
      }
    };

    fetchAppointments();
    fetchChatHistory();
  }, [token]);

  const confirmedAppointments = appointments.filter((appointment) => appointment.status === 'confirmed');

  return (
    <div className="page-shell">
      <div className="page-container space-y-8">
        <section className="hero-frame fade-in">
          <div className="grid gap-8 lg:grid-cols-[1.02fr_0.98fr] lg:items-end">
            <div className="space-y-4">
              <span className="eyebrow">Personal care desk</span>
              <h1 className="hero-title text-4xl sm:text-5xl">Welcome back, {user?.name?.split(' ')[0] || 'there'}.</h1>
              <p className="max-w-2xl text-base leading-7 muted-copy">
                Your dashboard is now laid out more like a working wellness desk, with the important things surfaced first and the noise pushed out.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="soft-panel border-l-[4px] border-l-[#23443b]">
                <div className="text-3xl font-extrabold text-slate-900">{appointments.length}</div>
                <div className="mt-1 text-sm muted-copy">total appointments</div>
              </div>
              <div className="soft-panel border-l-[4px] border-l-[#c86f4a]">
                <div className="text-3xl font-extrabold text-slate-900">{confirmedAppointments.length}</div>
                <div className="mt-1 text-sm muted-copy">confirmed sessions</div>
              </div>
              <div className="soft-panel border-l-[4px] border-l-[#7b9279]">
                <div className="text-3xl font-extrabold text-slate-900">{chatMessages.length}</div>
                <div className="mt-1 text-sm muted-copy">recent support messages</div>
              </div>
            </div>
          </div>
        </section>

        {loading ? (
          <div className="card-panel text-center text-lg font-semibold text-slate-700">Loading your dashboard...</div>
        ) : (
          <>
            {error && (
              <div className="rounded-[24px] border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700">
                {error}
              </div>
            )}

            <section className="grid gap-6 lg:grid-cols-[0.92fr_1.08fr]">
              <div className="editorial-panel fade-in fade-in-delay-1">
                <div className="mb-5 flex items-start justify-between gap-4">
                  <div>
                    <div className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-400">Profile</div>
                    <h2 className="mt-2 font-['Instrument_Serif'] text-[2.1rem] leading-none text-slate-900">Account overview</h2>
                  </div>
                  <button onClick={() => navigate('/profile')} className="btn-secondary">
                    <FaUserEdit className="mr-2" /> Edit
                  </button>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="soft-panel">
                    <div className="text-sm subtle-copy">Name</div>
                    <div className="mt-2 text-lg font-semibold text-slate-900">{user?.name}</div>
                  </div>
                  <div className="soft-panel">
                    <div className="text-sm subtle-copy">Email</div>
                    <div className="mt-2 break-words text-lg font-semibold text-slate-900">{user?.email}</div>
                  </div>
                </div>
              </div>

              <div className="editorial-panel fade-in fade-in-delay-2 bg-[linear-gradient(180deg,rgba(255,252,247,0.96),rgba(239,232,220,0.82))]">
                <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-400">Quick actions</div>
                    <h2 className="mt-2 font-['Instrument_Serif'] text-[2.1rem] leading-none text-slate-900">What would you like to do?</h2>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <button className="soft-panel text-left transition hover:-translate-y-0.5 hover:bg-white/80" onClick={() => navigate('/therapists')}>
                    <FaCalendarPlus className="text-xl text-teal-700" />
                    <div className="mt-4 text-lg font-semibold text-slate-900">Book a session</div>
                    <p className="mt-2 text-sm leading-6 muted-copy">Browse available therapists and schedule your next appointment.</p>
                  </button>
                  <button className="soft-panel bg-[#fff5ea] text-left transition hover:-translate-y-0.5" onClick={() => navigate('/chatbot')}>
                    <FaRobot className="text-xl text-orange-700" />
                    <div className="mt-4 text-lg font-semibold text-slate-900">Open support chat</div>
                    <p className="mt-2 text-sm leading-6 muted-copy">Use the AI companion for a quick check-in or reflective prompt.</p>
                  </button>
                  <button className="soft-panel text-left transition hover:-translate-y-0.5 hover:bg-white/80" onClick={() => navigate('/profile')}>
                    <FaArrowRight className="text-xl text-slate-700" />
                    <div className="mt-4 text-lg font-semibold text-slate-900">Update details</div>
                    <p className="mt-2 text-sm leading-6 muted-copy">Refresh your profile information and keep your account current.</p>
                  </button>
                </div>
              </div>
            </section>

            <section className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
              <div className="editorial-panel fade-in fade-in-delay-2">
                <div className="mb-5 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-400">Appointments</div>
                    <h2 className="mt-2 font-['Instrument_Serif'] text-[2.1rem] leading-none text-slate-900">Upcoming sessions</h2>
                  </div>
                  <FaCalendarAlt className="text-xl text-teal-700" />
                </div>
                {appointments.length === 0 ? (
                  <div className="soft-panel text-sm muted-copy">You don&apos;t have any appointments yet. Start by booking a therapist session.</div>
                ) : (
                  <div className="space-y-4">
                    {appointments.map((appointment) => {
                      const statusLabel = appointment.status?.charAt(0).toUpperCase() + appointment.status?.slice(1);
                      const statusClass =
                        appointment.status === 'confirmed'
                          ? 'status-success'
                          : appointment.status === 'pending'
                            ? 'status-warning'
                            : 'status-danger';

                      return (
                        <article key={appointment._id} className="soft-panel flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                          <div>
                            <div className="text-lg font-semibold text-slate-900">
                              Session with Dr. {appointment.therapist?.name || appointment.therapistId?.name || 'Unknown'}
                            </div>
                            <div className="mt-2 text-sm muted-copy">
                              {new Date(appointment.startDateTime).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
                            </div>
                            <div className="mt-2 text-sm subtle-copy">Format: {appointment.sessionType || 'video'}</div>
                          </div>
                          <div className={`inline-flex items-center gap-2 self-start ${statusClass}`}>
                            {appointment.status === 'confirmed' ? <FaCheckCircle /> : appointment.status === 'pending' ? <FaHourglassHalf /> : <FaTimesCircle />}
                            {statusLabel}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="card-panel fade-in fade-in-delay-3">
                <div className="mb-5 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-400">Support activity</div>
                    <h2 className="mt-2 text-2xl font-semibold text-slate-900">Recent chatbot messages</h2>
                  </div>
                  <FaComments className="text-xl text-orange-700" />
                </div>
                {chatMessages.length === 0 ? (
                  <div className="soft-panel text-sm muted-copy">No recent chat history yet. Open the support chat whenever you need a quick check-in.</div>
                ) : (
                  <div className="space-y-3">
                    {chatMessages.map((msg, idx) => (
                      <div
                        key={`${msg.role}-${idx}`}
                        className={`rounded-[20px] px-4 py-3 text-sm leading-6 ${msg.role === 'user' ? 'ml-8 bg-slate-900 text-white' : 'mr-8 bg-orange-50 text-slate-800'}`}
                      >
                        <div className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] opacity-70">
                          {msg.role === 'user' ? 'You' : 'Support bot'}
                        </div>
                        {msg.content}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            <section className="editorial-panel fade-in fade-in-delay-4">
              <div className="mb-5">
                <div className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-400">Direct messaging</div>
                <h2 className="mt-2 font-['Instrument_Serif'] text-[2.1rem] leading-none text-slate-900">Chat with your therapist</h2>
              </div>
              {confirmedAppointments.length === 0 ? (
                <div className="soft-panel text-sm muted-copy">Once a session is confirmed, you&apos;ll be able to select a therapist here for direct chat.</div>
              ) : (
                <>
                  <div className="mb-5 flex gap-3 overflow-x-auto pb-2">
                    {confirmedAppointments.map((appointment) => {
                      const therapist = appointment.therapistId;
                      if (!therapist) return null;

                      const isSelected = selectedTherapist && selectedTherapist._id === therapist._id;

                      return (
                        <button
                          key={therapist._id}
                          onClick={() => setSelectedTherapist(therapist)}
                          className={`min-w-[160px] rounded-[22px] border px-4 py-4 text-left transition ${isSelected ? 'border-teal-500 bg-teal-50' : 'border-slate-200 bg-white/80 hover:border-teal-200 hover:bg-white'}`}
                        >
                          <div
                            className="flex h-11 w-11 items-center justify-center rounded-2xl text-base font-bold text-slate-900"
                            style={{ background: `hsl(${therapist.name ? (therapist.name.charCodeAt(0) * 10) % 360 : 200}, 70%, 86%)` }}
                          >
                            {(therapist.name || '?')[0].toUpperCase()}
                          </div>
                          <div className="mt-4 text-sm font-semibold text-slate-900">{therapist.name}</div>
                          <div className="mt-1 text-xs subtle-copy">Confirmed therapist</div>
                        </button>
                      );
                    })}
                  </div>
                  {selectedTherapist && (
                    <ChatBox
                      currentUser={{ id: user?.id || user?._id, role: 'user', name: user?.name }}
                      chatPartner={{ id: selectedTherapist._id, role: 'therapist', name: selectedTherapist.name }}
                      token={token}
                    />
                  )}
                </>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
};

export default Dashboard; 
