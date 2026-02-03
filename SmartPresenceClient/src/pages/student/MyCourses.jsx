import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import Card from '../../components/common/Card';
import Toast from '../../components/common/Toast';
import { enrollmentsAPI, getErrorMessage } from '../../api';

const MyCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    loadMyCourses();
  }, []);

  const loadMyCourses = async () => {
    setLoading(true);
    try {
      const data = await enrollmentsAPI.myCourses();
      setCourses(data || []);
    } catch (err) {
      setToast({ type: 'error', message: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-6">Mes cours</h1>
        
        {loading ? (
          <div className="text-center text-gray-400">Chargement de vos cours...</div>
        ) : courses.length === 0 ? (
          <Card className="p-6 text-center text-gray-400">
            Aucun cours trouvé. Vous n'êtes inscrit à aucun cours.
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {courses.map(enrollment => {
              const course = enrollment.course;
              return (
                <Card key={enrollment.enrollment_id} className="p-4">
                  <h3 className="text-xl font-semibold text-white mb-2">{course.name}</h3>
                  <p className="text-gray-400 text-sm mb-2">Code: {course.code}</p>
                  {course.teacher && (
                    <p className="text-gray-400 text-sm mb-4">Enseignant: {course.teacher.full_name}</p>
                  )}
                  {course.description && (
                    <p className="text-gray-300 text-sm mb-4">{course.description}</p>
                  )}
                  <div className="text-xs text-gray-500">
                    Inscrit le: {new Date(enrollment.enrolled_at).toLocaleDateString('fr-FR')}
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {toast && <Toast message={toast.message} type={toast.type} />}
      </div>
    </Layout>
  );
};

export default MyCourses;
