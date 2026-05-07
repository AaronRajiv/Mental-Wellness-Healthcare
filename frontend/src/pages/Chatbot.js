import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { FaPaperPlane, FaRobot, FaUserCircle } from 'react-icons/fa';
import config from '../config/config';

const Chatbot = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const { user } = useAuth();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Load chat history
    const loadChatHistory = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(`${config.API_URL}/chatbot/history`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const history = (response.data || [])
          .reverse()
          .map((entry) => ({
            role: entry.sender === 'bot' ? 'bot' : 'user',
            content: entry.message
          }));

        setMessages(history);
      } catch (error) {
        console.error('Error loading chat history:', error);
      }
    };

    loadChatHistory();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = input.trim();
    setInput('');
    setLoading(true);

    // Add user message to chat
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${config.API_URL}/chatbot/message`,
        { message: userMessage },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      // Add bot response to chat
      setMessages(prev => [...prev, { role: 'bot', content: response.data.response || response.data.reply }]);

      // If escalation is needed, show a notification
      if (response.data.requiresEscalation) {
        alert('Your message has been escalated to a therapist. They will contact you soon.');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setMessages(prev => [
        ...prev,
        { role: 'bot', content: 'Sorry, I encountered an error. Please try again.' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-shell">
      <div className="page-container">
        <div className="mx-auto max-w-5xl space-y-8">
          <section className="hero-frame fade-in">
            <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
              <div className="space-y-4">
                <span className="eyebrow">Support companion</span>
                <h1 className="hero-title text-4xl sm:text-5xl">A quieter place to pause, name things, and talk.</h1>
                <p className="max-w-2xl text-base leading-7 muted-copy">
                  This space is designed less like a chat widget and more like a reflective check-in room for grounding, emotional labeling, and support between sessions.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="soft-panel bg-[#fff4e8]">
                  <div className="mb-3 inline-flex rounded-[18px] bg-orange-100 p-3 text-orange-700">
                    <FaRobot />
                  </div>
                  <div className="text-lg font-semibold text-slate-900">Responsive support</div>
                  <p className="mt-2 text-sm leading-6 muted-copy">Ask for support in everyday language and get a calmer, more guided reply.</p>
                </div>
                <div className="soft-panel">
                  <div className="mb-3 inline-flex rounded-[18px] bg-teal-100 p-3 text-teal-700">
                    <FaUserCircle />
                  </div>
                  <div className="text-lg font-semibold text-slate-900">Private feeling space</div>
                  <p className="mt-2 text-sm leading-6 muted-copy">A conversation area that feels tucked away and focused rather than overly app-like.</p>
                </div>
              </div>
            </div>
          </section>

          <section className="editorial-panel fade-in fade-in-delay-2 px-4 py-4 sm:px-6 sm:py-6">
            <div className="mb-4 flex items-center justify-between gap-4 border-b border-[color:var(--line)] pb-4">
              <div>
                <div className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-400">Conversation</div>
                <div className="mt-2 font-['Instrument_Serif'] text-[2.1rem] leading-none text-slate-900">{user?.name ? `${user.name.split(' ')[0]}'s support room` : 'Support room'}</div>
              </div>
              <div className="label-chip bg-[#f3dccb] text-[#9a5d41]">
                {loading ? 'Responding' : 'Available'}
              </div>
            </div>

            <div className="h-[28rem] overflow-y-auto rounded-[24px] border border-[color:var(--line)] bg-[linear-gradient(180deg,#fffdf8_0%,#f8f0e6_100%)] px-4 py-4">
              {messages.length === 0 ? (
                <div className="flex h-full items-center justify-center">
                  <div className="soft-panel max-w-md text-center">
                    <div className="text-lg font-semibold text-slate-900">Start a conversation</div>
                    <p className="mt-2 text-sm leading-6 muted-copy">Share what&apos;s on your mind and the assistant will respond with gentle support.</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 py-2">
                  {messages.map((message, index) => (
                    <div key={index} className={`flex items-end gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      {message.role === 'bot' && <FaRobot className="mb-2 text-xl text-orange-500" />}
                      <div
                        className={`max-w-[80%] rounded-[24px] px-4 py-3 text-sm leading-7 shadow-sm ${
                          message.role === 'user'
                            ? 'bg-[#23443b] text-white'
                            : 'border border-[#ead8c6] bg-[#fff7ef] text-slate-800'
                        }`}
                      >
                        {message.content}
                      </div>
                      {message.role === 'user' && <FaUserCircle className="mb-2 text-xl text-teal-600" />}
                    </div>
                  ))}
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSubmit} className="mt-5 border-t border-[color:var(--line)] pt-5">
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="How are you feeling today?"
                  className="input-field flex-1"
                  disabled={loading}
                />
                <button type="submit" disabled={loading} className="btn-primary sm:min-w-[160px]">
                  <FaPaperPlane className="mr-2" /> {loading ? 'Sending...' : 'Send'}
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Chatbot; 
