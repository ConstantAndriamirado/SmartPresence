import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthForm from '../../components/AuthForm';
import { useAuth } from '../../hooks';

const Register = () => {
  const { register } = useAuth();
  const nav = useNavigate();
  const [err, setErr] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (payload) => {
    setErr(null);
    setLoading(true);
    try {
      await register(payload.full_name, payload.email, payload.password, payload.role);
      setSuccess(true);
      setTimeout(() => nav('/login'), 2000);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-[#0f0f1a] via-[#141428] to-[#0d0d16]">
        <div className="max-w-md w-full bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 text-center">
          <div className="w-16 h-16 mx-auto mb-6 flex items-center justify-center rounded-2xl bg-green-500/20">
            <svg className="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Inscription réussie!</h2>
          <p className="text-gray-400 mb-6">Redirection vers la connexion...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-[#0f0f1a] via-[#141428] to-[#0d0d16] relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-10 -left-10 w-96 h-96 bg-indigo-600/30 blur-[160px] rounded-full"></div>
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-violet-600/30 blur-[170px] rounded-full"></div>
      </div>

      <div className="max-w-md w-full relative z-10">
        <div className="bg-white/5 backdrop-blur-2xl shadow-[0_8px_40px_rgba(0,0,0,0.25)] rounded-3xl border border-white/10 p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white">Créer un compte</h1>
            <p className="text-gray-400 text-sm mt-2">Rejoignez Smart Presence</p>
          </div>

          {err && (
            <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4 mb-6 text-red-300 text-sm">
              {err}
            </div>
          )}

          <AuthForm mode="register" onSubmit={handleSubmit} isLoading={loading} />

          <p className="text-center text-gray-400 text-sm mt-6">
            Vous avez déjà un compte?{' '}
            <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-medium">
              Connectez-vous
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
