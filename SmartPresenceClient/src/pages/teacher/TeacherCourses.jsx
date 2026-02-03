import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import Card from '../../components/common/Card';
import Toast from '../../components/common/Toast';
import CourseCard from '../../components/teacher/CourseCard';
import { coursesAPI, getErrorMessage } from '../../api';

const TeacherCourses = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const loadCourses = async () => {
      try {
        // Fetch courses for the current teacher
        const data = await coursesAPI.all();
        setCourses(data || []);
      } catch (err) {
        const errorMsg = getErrorMessage(err);
        setToast({
          type: 'error',
          message: `Erreur: ${errorMsg}`,
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadCourses();
  }, []);

  return (
    <Layout>
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">📚 Mes Cours</h1>
            <p className="text-gray-400">Gérez vos cours et créez des sessions</p>
          </div>
          <button
            onClick={() => navigate('/teacher/sessions/create')}
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors"
          >
            + Créer une session
          </button>
        </div>

        {isLoading ? (
          <Card className="p-8 text-center">
            <div className="inline-flex items-center justify-center">
              <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
            </div>
            <p className="text-gray-300 mt-4">Chargement des cours...</p>
          </Card>
        ) : courses.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-gray-400 mb-4">Aucun cours assigné</p>
            <p className="text-gray-500 text-sm">Veuillez contacter un administrateur pour être assigné à des cours</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {courses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}

        {toast && (
          <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />
        )}
      </div>
    </Layout>
  );
};

export default TeacherCourses;
