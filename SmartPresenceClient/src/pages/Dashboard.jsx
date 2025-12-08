import React, { useContext, useEffect, useState } from 'react';
import AuthContext from '../context/AuthContext';
import { getAdminDashboard, getTeacherDashboard, getStudentDashboard } from '../API/dashboard';
import Header from '../components/Header';

const Dashboard = () => {
  const { user, accessToken } = useContext(AuthContext);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user || !accessToken) return;

    const loader = async () => {
      try {
        if (user.role === 'admin') setData(await getAdminDashboard(accessToken));
        if (user.role === 'teacher') setData(await getTeacherDashboard(accessToken));
        if (user.role === 'student') setData(await getStudentDashboard(accessToken));
      } catch (e) {
        setError(e.message);
      }
    };
    loader();
  }, [user, accessToken]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="p-6">
        <h1 className="text-2xl font-semibold mb-4">Tableau de bord</h1>
        <p className="mb-4 text-sm text-gray-600">Connecté en tant que <strong>{user?.full_name}</strong> ({user?.role})</p>

        {error && <div className="text-red-600 mb-4">{error}</div>}

        {!data ? (
          <div className="text-gray-500">Chargement…</div>
        ) : (
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Object.entries(data).map(([k, v]) => (
              <div key={k} className="bg-white p-4 rounded shadow-sm">
                <div className="text-sm text-gray-500">{k}</div>
                <div className="text-xl font-bold mt-2">{typeof v === 'number' ? v : JSON.stringify(v)}</div>
              </div>
            ))}
          </section>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
