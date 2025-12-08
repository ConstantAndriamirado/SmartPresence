import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const Header = () => {
  const { user, logout } = useContext(AuthContext);
  const nav = useNavigate();
  const [showMenu, setShowMenu] = useState(false);

  const handleLogout = () => {
    logout();
    nav('/');
    setShowMenu(false);
  };

  const getRoleBadge = (role) => {
    const badges = {
      student: { label: 'Étudiant', color: 'text-blue-400 bg-blue-500/10 border-blue-500/20', icon: '🎓' },
      teacher: { label: 'Enseignant', color: 'text-violet-400 bg-violet-500/10 border-violet-500/20', icon: '👨‍🏫' },
      admin:   { label: 'Admin',     color: 'text-amber-400 bg-amber-500/10 border-amber-500/20', icon: '⚙️' }
    };
    return badges[role] || badges.student;
  };

  const badge = user ? getRoleBadge(user.role) : null;

  return (
    <header className="w-full bg-slate-900/90 backdrop-blur-2xl border-b border-white/10 px-4 lg:px-6 py-3 sticky top-0 z-50 shadow-lg shadow-black/5">
      <div className="max-w-7xl mx-auto flex items-center justify-between">

        {/* Logo */}
        <Link to="/dashboard" className="flex items-center gap-3 group">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl flex items-center justify-center shadow-md shadow-indigo-500/30 group-hover:scale-105 transition-all">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" 
              />
            </svg>
          </div>
          <span className="hidden sm:block text-xl font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
            SmartPresence
          </span>
        </Link>

        {/* Right Section */}
        <div className="flex items-center gap-3">

          {!user && (
            <Link
              to="/"
              className="px-4 py-2 bg-gradient-to-r from-indigo-500 to-violet-600 text-white rounded-xl font-medium hover:from-indigo-600 hover:to-violet-700 transition-all shadow-md shadow-indigo-500/30 flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
              </svg>
              Se connecter
            </Link>
          )}

          {user && (
            <>
              {/* Desktop Profile */}
              <div className="hidden md:flex items-center gap-4">

                <div className="flex items-center gap-3 px-4 py-2 bg-white/5 rounded-xl border border-white/10 shadow-inner shadow-black/10">
                  <div>
                    <p className="text-sm font-semibold text-white leading-tight">
                      {user.full_name}
                    </p>
                    <span className={`text-xs mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border ${badge.color}`}>
                      {badge.icon} {badge.label}
                    </span>
                  </div>

                  <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-full flex items-center justify-center text-white font-semibold shadow-md">
                    {user.full_name.charAt(0).toUpperCase()}
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 hover:border-red-500/40 text-red-400 rounded-xl transition-all flex items-center gap-2 font-medium shadow-sm"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  Déconnexion
                </button>
              </div>

              {/* Mobile Menu */}
              <div className="md:hidden relative">
                <button
                  onClick={() => setShowMenu(!showMenu)}
                  className="w-10 h-10 bg-white/5 rounded-xl border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all"
                >
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    {showMenu
                      ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
                  </svg>
                </button>

                {showMenu && (
                  <div className="absolute right-0 top-14 w-72 bg-slate-800 rounded-2xl border border-white/10 shadow-2xl animate-fade-in">
                    <div className="p-4 border-b border-white/10">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg">
                          {user.full_name.charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <p className="font-medium text-white">{user.full_name}</p>
                          <span className={`inline-flex items-center gap-1 mt-1 px-2 py-1 rounded-lg text-xs font-medium border ${badge.color}`}>
                            {badge.icon} {badge.label}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="p-2">
                      <button
                        onClick={handleLogout}
                        className="w-full px-4 py-3 flex items-center gap-3 text-left text-red-400 hover:bg-red-500/10 rounded-xl transition-all font-medium"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        Déconnexion
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
