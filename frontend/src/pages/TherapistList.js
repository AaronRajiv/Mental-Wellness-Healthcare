import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FaCalendarPlus, FaEnvelope, FaSearch, FaStar, FaTimes, FaUserMd } from 'react-icons/fa';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

const TherapistList = () => {
  const [therapists, setTherapists] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedTherapist, setSelectedTherapist] = useState(null);
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [booking, setBooking] = useState({ sessionType: 'video', notes: '' });
  const [bookingStatus, setBookingStatus] = useState(null);

  useEffect(() => {
    const fetchTherapists = async () => {
      try {
        const response = await axios.get(`${API_URL}/therapists`, {
          params: search ? { search } : {}
        });
        setTherapists(response.data);
      } catch (err) {
        setError('Failed to fetch therapists');
        console.error('Error fetching therapists:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTherapists();
  }, [search]);

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
  };

  const openBookingModal = async (therapist) => {
    setSelectedTherapist(therapist);
    setBooking({ sessionType: 'video', notes: '' });
    setSelectedSlot(null);
    setBookingStatus(null);
    setShowModal(true);

    // Fetch all slots so booked times are visible to every user.
    setSlotsLoading(true);
    try {
      const response = await axios.get(`${API_URL}/appointments/slots/${therapist._id}`);
      setSlots(response.data);
    } catch (err) {
      console.error('Error fetching slots:', err);
      setBookingStatus({ success: false, message: 'Failed to load therapist slots.' });
    } finally {
      setSlotsLoading(false);
    }
  };

  const closeBookingModal = () => {
    setShowModal(false);
    setSelectedTherapist(null);
    setBookingStatus(null);
    setSelectedSlot(null);
    setSlots([]);
  };

  const handleBookingChange = (e) => {
    const { name, value } = e.target;
    setBooking((prev) => ({ ...prev, [name]: value }));
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSlot) {
      setBookingStatus({ success: false, message: 'Please select a time slot.' });
      return;
    }
    setBookingStatus(null);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API_URL}/appointments`,
        {
          therapistId: selectedTherapist._id,
          slotId: selectedSlot._id,
          sessionType: booking.sessionType,
          notes: booking.notes
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      setBookingStatus({ success: true, message: 'Appointment booked successfully!' });
      setSlots((prevSlots) =>
        prevSlots.map((slot) =>
          slot._id === selectedSlot._id
            ? { ...slot, isBooked: true, appointmentId: response.data.appointment._id }
            : slot
        )
      );
      setBooking({ sessionType: 'video', notes: '' });
      setSelectedSlot(null);
    } catch (err) {
      setBookingStatus({ success: false, message: err.response?.data?.error || 'Failed to book appointment. This slot may have been taken.' });
    }
  };

  return (
    <div className="page-shell">
      <div className="page-container space-y-6">
        <section className="glass-panel fade-in px-6 py-8 sm:px-8">
          <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div className="space-y-4">
              <span className="eyebrow">Therapist directory</span>
              <h1 className="hero-title text-4xl sm:text-5xl">Find a therapist who fits your needs.</h1>
              <p className="max-w-2xl text-base leading-7 muted-copy">
                Search by name or specialization and book a session through a cleaner, more professional browsing experience.
              </p>
            </div>
            <div className="soft-panel">
              <label className="mb-2 block text-sm font-semibold text-slate-700">Search therapists</label>
              <div className="relative">
                <FaSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={handleSearchChange}
                  placeholder="Search by name or specialization"
                  className="input-field pl-11"
                />
              </div>
            </div>
          </div>
        </section>

        {error && (
          <div className="rounded-[24px] border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {therapists.map((therapist) => (
            <div
              key={therapist._id}
              className="card-panel fade-in fade-in-delay-2 flex flex-col justify-between"
            >
              <div className="flex-1">
                <div className="mb-5 flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-[22px] bg-[linear-gradient(145deg,#1f6f78_0%,#153243_100%)] text-2xl text-white shadow-lg">
                    <FaUserMd />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-slate-900">{therapist.name}</h3>
                    <p className="mt-1 text-sm muted-copy">
                      {Array.isArray(therapist.specialization) ? therapist.specialization.join(', ') : therapist.specialization || 'General support'}
                    </p>
                  </div>
                </div>
                <p className="mb-5 text-sm leading-7 muted-copy">{therapist.bio || 'Professional therapist profile with availability for care and follow-up sessions.'}</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="soft-panel">
                    <p className="flex items-center gap-2 text-sm font-semibold text-slate-800"><FaCalendarPlus className="text-teal-700" /> Experience</p>
                    <p className="mt-2 text-sm muted-copy">{therapist.experience || 0} years</p>
                  </div>
                  <div className="soft-panel">
                    <p className="flex items-center gap-2 text-sm font-semibold text-slate-800"><FaStar className="text-orange-600" /> Rating</p>
                    <p className="mt-2 text-sm muted-copy">{therapist.rating || 'N/A'} / 5</p>
                  </div>
                </div>
              </div>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button className="btn-primary flex-1" onClick={() => openBookingModal(therapist)}><FaCalendarPlus className="mr-2" /> Book session</button>
                <a href={`mailto:${therapist.email}`} className="btn-secondary flex-1"><FaEnvelope className="mr-2" /> Contact</a>
              </div>
            </div>
          ))}
        </section>
        {therapists.length === 0 && !loading && (
          <div className="card-panel text-center">
            <p className="text-sm muted-copy">No therapists found matching your criteria.</p>
          </div>
        )}
      </div>

      {showModal && selectedTherapist && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 px-4">
          <div className="glass-panel relative w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-8">
            <button className="absolute right-5 top-5 text-slate-500 transition hover:text-red-500" onClick={closeBookingModal}><FaTimes /></button>
            <span className="eyebrow">Book appointment</span>
            <h2 className="section-title mt-4 flex items-center gap-2"><FaCalendarPlus className="text-teal-700" /> Schedule with {selectedTherapist.name}</h2>
            <p className="mt-2 text-sm muted-copy">Select an available time slot from the calendar below.</p>
            
            <form onSubmit={handleBookingSubmit} className="space-y-4 mt-6">
              {/* Available Slots Section */}
              <div>
                <label className="mb-3 block text-sm font-semibold text-slate-700">Time slots</label>
                {slotsLoading ? (
                  <div className="soft-panel text-sm muted-copy">Loading therapist slots...</div>
                ) : slots.length === 0 ? (
                  <div className="soft-panel text-sm muted-copy">No slots found. Please check back later.</div>
                ) : (
                  <div className="grid gap-2 max-h-48 overflow-y-auto">
                    {slots.map((slot) => {
                      const slotDate = new Date(slot.date);
                      const dateStr = slotDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
                      const timeStr = `${slot.startTime} - ${slot.endTime}`;
                      const isSelected = selectedSlot?._id === slot._id;
                      const isBooked = Boolean(slot.isBooked);
                      
                      return (
                        <button
                          key={slot._id}
                          type="button"
                          onClick={() => {
                            if (!isBooked) setSelectedSlot(slot);
                          }}
                          disabled={isBooked}
                          className={`p-3 rounded-[16px] border-2 transition text-left ${
                            isBooked
                              ? 'cursor-not-allowed border-slate-200 bg-slate-100 opacity-75'
                              : isSelected
                              ? 'border-teal-600 bg-teal-50'
                              : 'border-slate-200 bg-white hover:border-teal-400 hover:bg-teal-50/50'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <div className="font-semibold text-slate-900">{dateStr}</div>
                              <div className="text-sm text-slate-600">{timeStr}</div>
                            </div>
                            <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${isBooked ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'}`}>
                              {isBooked ? 'Booked' : 'Available'}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {selectedSlot && (
                <div className="rounded-[16px] border border-emerald-200 bg-emerald-50 p-3">
                  <p className="text-sm font-semibold text-emerald-900">
                    ✓ Selected: {new Date(selectedSlot.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} at {selectedSlot.startTime}
                  </p>
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Session type</label>
                <select name="sessionType" value={booking.sessionType} onChange={handleBookingChange} required className="input-field">
                  <option value="video">Video</option>
                  <option value="audio">Audio</option>
                  <option value="chat">Chat</option>
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Notes (optional)</label>
                <textarea name="notes" value={booking.notes} onChange={handleBookingChange} className="input-field min-h-[110px] resize-none" rows={2} placeholder="Anything you'd like the therapist to know ahead of time?" />
              </div>
              {bookingStatus && (
                <div className={bookingStatus.success ? 'rounded-[16px] border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-700' : 'text-sm font-semibold text-red-700'}>
                  <div>{bookingStatus.message}</div>
                  {bookingStatus.success && (
                    <button type="button" onClick={() => navigate('/dashboard')} className="mt-3 btn-secondary">
                      View dashboard
                    </button>
                  )}
                </div>
              )}
              <div className="flex justify-end gap-2">
                <button type="button" onClick={closeBookingModal} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Confirm booking</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TherapistList; 
