import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaBars, FaTimes } from 'react-icons/fa';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    navigate('/login');
  };

  const links = useMemo(() => {
    if (!user) {
      return [
        { to: '/login', label: 'Login' },
        { to: '/register', label: 'Create Account', primary: true }
      ];
    }

    const baseLinks = [
      { to: '/dashboard', label: 'Dashboard' },
      { to: '/therapists', label: 'Find Therapist' },
      { to: '/chatbot', label: 'Support Chat' },
      { to: '/profile', label: 'Profile' }
    ];

    if (user.role === 'admin') {
      baseLinks.push({ to: '/admin', label: 'Admin Hub' });
    }

    return baseLinks;
  }, [user]);

  return (
    <header className="sticky top-0 z-50 px-4 pt-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <nav className="editorial-panel border-b-[3px] px-5 py-4 sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <Link to="/" className="flex items-center gap-3" onClick={() => setIsOpen(false)}>
              <div className="flex h-12 w-12 items-center justify-center rounded-[18px] bg-[linear-gradient(135deg,#23443b_0%,#173028_100%)] text-sm font-extrabold uppercase tracking-[0.18em] text-white shadow-lg">
                MW
              </div>
              <div className="font-['Instrument_Serif'] text-[1.65rem] leading-none text-slate-900">Mental Wellness</div>
            </Link>

            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[color:var(--line-strong)] bg-white/50 text-slate-700 md:hidden"
              onClick={() => setIsOpen((prev) => !prev)}
              aria-label="Toggle navigation"
            >
              {isOpen ? <FaTimes /> : <FaBars />}
            </button>

            <div className="hidden items-center gap-2 md:flex">
              {links.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={link.primary ? 'btn-primary' : 'rounded-full px-4 py-2 text-sm font-semibold text-[#5f564d] transition hover:bg-white/70 hover:text-slate-900'}
                >
                  {link.label}
                </Link>
              ))}
              {user && (
                <button onClick={handleLogout} className="btn-secondary">
                  Logout
                </button>
              )}
            </div>
          </div>

          {isOpen && (
            <div className="mt-4 space-y-2 border-t border-[color:var(--line)] pt-4 md:hidden">
              {links.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="block rounded-[18px] px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-white/75"
                  onClick={() => setIsOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              {user ? (
                <button onClick={handleLogout} className="btn-secondary w-full">
                  Logout
                </button>
              ) : null}
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar; 
