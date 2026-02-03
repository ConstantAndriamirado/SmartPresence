import { useNavigate } from 'react-router-dom';
import Card from '../common/Card';

const CourseCard = ({ course }) => {
  const navigate = useNavigate();

  return (
    <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-bold text-white mb-2">{course.name}</h3>
          <p className="text-gray-400 text-sm mb-1">Code: {course.code}</p>
          <p className="text-gray-500 text-sm">{course.department?.name || 'N/A'}</p>
        </div>
        <div className="text-right">
          <div className="inline-block bg-indigo-500/20 text-indigo-300 px-3 py-1 rounded-full text-sm font-medium">
            {course.studentCourses?.length || 0} étudiants
          </div>
        </div>
      </div>

      <div className="flex gap-3 pt-4 border-t border-white/10">
        <button
          onClick={() => navigate(`/teacher/courses/${course.id}/sessions`)}
          className="flex-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors"
        >
          Voir sessions
        </button>
        <button
          onClick={() => navigate(`/teacher/sessions/create?courseId=${course.id}`)}
          className="flex-1 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg font-medium transition-colors"
        >
          Créer session
        </button>
      </div>
    </Card>
  );
};

export default CourseCard;
