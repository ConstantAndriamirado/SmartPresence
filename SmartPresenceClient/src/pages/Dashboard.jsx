import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks';
import { useEffect } from 'react';
import Layout from '../components/layout/Layout';
import Loader from '../components/common/Loader';

const Dashboard = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user?.role) {
      if (user.role === 'student') {
        navigate('/student/dashboard');
      } else if (user.role === 'teacher') {
        navigate('/teacher/dashboard');
      } else if (user.role === 'admin') {
        navigate('/admin/dashboard');
      }
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[500px]">
          <Loader text="Chargement..." />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="flex items-center justify-center min-h-[500px]">
        <Loader text="Redirection..." />
      </div>
    </Layout>
  );
};

export default Dashboard;

