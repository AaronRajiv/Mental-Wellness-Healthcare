import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import config from '../config/config';

function stringToColor(str) {
  // Simple hash to pastel color
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
  const h = hash % 360;
  return `hsl(${h}, 70%, 85%)`;
}

const ChatBox = ({ currentUser, chatPartner, token }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Helper function to get consistent ID
  const getUserId = (user) => user.id || user._id;

  // Fetch initial messages
  useEffect(() => {
    if (!chatPartner) return;
    setLoading(true);
    setError('');
    axios.get(`${config.API_URL}/chat/conversation`, {
      params: {
        userId: currentUser.role === 'user' ? getUserId(currentUser) : getUserId(chatPartner),
        therapistId: currentUser.role === 'therapist' ? getUserId(currentUser) : getUserId(chatPartner)
      },
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => setMessages(res.data))
      .catch((err) => {
        console.error('Failed to load messages:', err);
        setError('Failed to load messages');
      })
      .finally(() => setLoading(false));
  }, [chatPartner, currentUser, token]);

  // Setup socket.io
  useEffect(() => {
    if (!token || !chatPartner) return;
    
    const socket = io(config.SOCKET_URL, {
      auth: { token }
    });
    socketRef.current = socket;

    socket.on('connect_error', (err) => {
      console.error('Socket connection error:', err);
      setError('Socket connection error: ' + err.message);
    });

    socket.on('receive_message', (msg) => {
      // Only add if relevant to this conversation
      const currentUserId = getUserId(currentUser);
      const chatPartnerId = getUserId(chatPartner);
      
      if (
        (msg.sender.id === currentUserId && msg.receiver.id === chatPartnerId) ||
        (msg.sender.id === chatPartnerId && msg.receiver.id === currentUserId)
      ) {
        setMessages(prev => [...prev, msg]);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [token, chatPartner, currentUser]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || !socketRef.current) return;
    setError('');
    socketRef.current.emit('send_message', {
      receiverId: getUserId(chatPartner),
      receiverRole: chatPartner.role,
      message: input
    });
    setInput('');
    // Keep focus on input for continuous typing
    setTimeout(() => {
      inputRef.current?.focus();
    }, 0);
  };

  if (!chatPartner) {
    return <div className="p-4 text-gray-500">Select a chat partner to start messaging.</div>;
  }

  // Avatar: first letter, pastel bg
  const avatar = (
    <div
      className="w-10 h-10 flex items-center justify-center rounded-full text-lg font-bold shadow"
      style={{ background: stringToColor(chatPartner.name || chatPartner.id) }}
    >
      {(chatPartner.name || '?')[0].toUpperCase()}
    </div>
  );

  return (
    <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white/85 shadow-[0_14px_40px_rgba(15,23,42,0.08)]">
      <div className="flex items-center gap-3 border-b border-slate-200 bg-[linear-gradient(135deg,rgba(31,111,120,0.08),rgba(216,140,106,0.12))] px-5 py-4">
        {avatar}
        <div>
          <div className="text-lg font-semibold text-slate-900">{chatPartner.name}</div>
          <div className="text-xs uppercase tracking-[0.18em] text-slate-400">{chatPartner.role}</div>
        </div>
      </div>

      <div className="h-96 overflow-y-auto bg-[linear-gradient(180deg,#f9fbfb_0%,#f5f7f6_100%)] px-4 py-4">
        {loading ? (
          <div className="soft-panel text-sm muted-copy">Loading messages...</div>
        ) : (
          messages.length === 0 ? (
            <div className="soft-panel text-sm muted-copy">No messages yet.</div>
          ) : (
            <div className="space-y-3">
            {messages.map((msg, idx) => {
              const isMe = msg.sender.id === getUserId(currentUser);
              return (
                <div key={idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-xs rounded-[22px] px-4 py-3 text-sm leading-6 shadow-sm ${
                      isMe ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-800'
                    }`}
                  >
                    {msg.message}
                    <div className={`mt-2 text-right text-[10px] ${isMe ? 'text-slate-300' : 'text-slate-400'}`}>
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              );
            })}
            </div>
          )
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSend} className="flex items-center gap-2 border-t border-slate-200 bg-white px-3 py-3">
        <input
          ref={inputRef}
          type="text"
          className="input-field flex-1"
          placeholder="Type your message..."
          value={input}
          onChange={e => setInput(e.target.value)}
          disabled={loading}
        />
        <button
          type="submit"
          className="btn-primary"
          disabled={loading || !input.trim()}
        >
          Send
        </button>
      </form>

      {error && <div className="px-4 pb-3 text-xs font-semibold text-red-600">{error}</div>}
    </div>
  );
};

export default ChatBox; 
