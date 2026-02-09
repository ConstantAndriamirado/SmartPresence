import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthForm from '../components/AuthForm';
import { useAuth } from '../hooks';

const Login = () => {
  const { login } = useAuth();
  const nav = useNavigate();
  const [err, setErr] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (payload) => {
    setErr(null);
    setLoading(true);
    try {
      await login(payload.email, payload.password);
      nav('/dashboard');
    } catch (e) {
      // Already handled by AuthContext
      const errorMessage = e.response?.data?.message || e.message || 'Connexion échouée. Veuillez vérifier vos identifiants.';
      setErr(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-[#0f0f1a] via-[#141428] to-[#0d0d16] relative overflow-hidden">

      {/* Background glowing elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-10 -left-10 w-96 h-96 bg-indigo-600/30 blur-[160px] rounded-full"></div>
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-violet-600/30 blur-[170px] rounded-full"></div>
      </div>

      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-10 relative z-10">

        {/* LEFT PANEL */}
        <div className="hidden lg:flex flex-col justify-center px-14 py-16 bg-white/5 backdrop-blur-2xl shadow-[0_8px_40px_rgba(0,0,0,0.25)] rounded-3xl border border-white/10 animate-[fadeIn_0.8s_ease-out]">

          <div className="w-20 h-20 flex items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-xl mb-8">
            <svg className="w-10 h-10 text-white opacity-95" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"
              />
            </svg>
          </div>

          <h1 className="text-4xl font-bold text-white mb-3">Bienvenue 👋</h1>
          <p className="text-slate-300 text-lg mb-10 leading-relaxed">
            Accédez à votre tableau de bord et gérez votre système de présence en toute simplicité.
          </p>

          <div className="space-y-5">
            {[
              { label: "Scan QR rapide et intuitif", iconColor: "text-indigo-400", bg: "bg-indigo-500/15" },
              { label: "Suivi en temps réel", iconColor: "text-violet-400", bg: "bg-violet-500/15" },
              { label: "Sécurité avancée des données", iconColor: "text-cyan-400", bg: "bg-cyan-500/15" }
            ].map((item, index) => (
              <div key={index} className="flex items-center gap-3 animate-[fadeIn_1s_ease-out]">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${item.bg}`}>
                  <svg className={`w-6 h-6 ${item.iconColor}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <span className="text-slate-300 text-base">{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT PANEL - FORM */}
        <div className="flex items-center justify-center">
          <div className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl shadow-[0_8px_40px_rgba(0,0,0,0.25)] p-10 animate-[fadeIn_0.7s_ease-out]">

            {/* MOBILE LOGO */}
            <div className="lg:hidden text-center mb-7">
              <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-xl mb-3">
                <svg className="w-9 h-9 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-white">Connexion</h2>
              <p className="text-slate-400 text-sm">Accédez à votre espace</p>
            </div>

            {/* Desktop header */}
            <div className="hidden lg:block mb-8">
              <h2 className="text-3xl font-semibold text-white mb-1">Connexion</h2>
              <p className="text-slate-400">Entrez vos identifiants ci-dessous</p>
            </div>

            {/* Error block */}
            {err && (
              <div className="mb-6 flex items-start gap-3 border border-red-500/30 bg-red-500/10 p-4 rounded-2xl">
                <svg className="w-6 h-6 text-red-400 mt-1" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <p className="text-red-300 text-sm">{err}</p>
              </div>
            )}

            <AuthForm mode="login" onSubmit={handleSubmit} loading={loading} />
            <p className='mt-10'></p>
            {/*
            <p className="mt-7 text-center text-slate-400 text-sm">
              Pas encore de compte ?{' '}
              <Link to="/register" className="text-indigo-400 hover:text-indigo-300 font-medium">
                S'inscrire →
              </Link>
            </p>
            */}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Login;
