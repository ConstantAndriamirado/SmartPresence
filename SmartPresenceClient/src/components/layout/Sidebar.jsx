import { NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks';

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();

  const menuItems = {
    common: [
      { label: 'Tableau de bord', icon: '📊', path: '/dashboard' },
      { label: 'Profil', icon: '👤', path: '/profile' },
      { label: 'Notifications', icon: '🔔', path: '/notifications' },
    ],
    student: [
      { label: 'Mes Cours', icon: '📚', path: '/student/courses' },
      { label: 'Scanner QR', icon: '📱', path: '/student/scan-qr' },
      
    ],
    teacher: [
      { label: 'Mes Cours', icon: '📖', path: '/teacher/courses' },
      { label: 'Mes Sessions', icon: '🕐', path: '/teacher/sessions' },
    ],
    admin: [
      { label: 'Utilisateurs', icon: '👥', path: '/admin/users' },
      { label: 'Départements', icon: '🏢', path: '/admin/departments' },
      { label: 'Cours', icon: '📚', path: '/admin/courses' },
      { label: 'Sessions', icon: '📅', path: '/admin/sessions' },
      { label: 'Inscriptions', icon: '📝', path: '/admin/enrollments' },
      { label: 'Salles', icon: '🚪', path: '/admin/classrooms' },
      { label: 'Groupes', icon: '👥', path: '/admin/groups' },
    ],
  };

  const getUserMenuItems = () => {
    const items = [...menuItems.common];
    if (user?.role === 'student') items.push(...menuItems.student);
    if (user?.role === 'teacher') items.push(...menuItems.teacher);
    if (user?.role === 'admin') items.push(...menuItems.admin);
    return items;
  };

  const links = getUserMenuItems();

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-16 h-[calc(100vh-64px)] w-64 bg-white/5 backdrop-blur-xl border-r border-white/10 transform transition-transform duration-300 z-40 ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <nav className="p-4 space-y-2">
          {links.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => onClose?.()}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  isActive
                    ? 'bg-indigo-500/30 text-white border border-indigo-500/50'
                    : 'text-gray-400 hover:text-white hover:bg-white/10'
                }`
              }
            >
              <span className="text-xl">{item.icon}</span>
              <span className="font-medium">{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
