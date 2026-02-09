# FICHIERS À CRÉER - SMART PRESENCE FRONTEND

Vu la complexité du projet, cette liste documente TOUS les fichiers à créer avec contenu minimal mais fonctionnel.
Chaque fichier peut être créé avec ce template de base.

## Pages à créer (Contenu minimaliste - À remplir ensuite)

### Pages Student (4 fichiers)
1. `src/pages/student/MyCourses.jsx` - Liste des cours
2. `src/pages/student/ScanQR.jsx` - Scanner QR
3. `src/pages/student/MyAttendance.jsx` - Historique présences

### Pages Teacher (4 fichiers)
1. `src/pages/teacher/TeacherDashboard.jsx` - Dashboard teacher
2. `src/pages/teacher/TeacherCourses.jsx` - Gestion cours
3. `src/pages/teacher/TeacherSessions.jsx` - Gestion sessions
4. `src/pages/teacher/SessionAttendance.jsx` - Présences session

### Pages Admin (15 fichiers)
**Admin Dashboard:**
1. `src/pages/admin/AdminDashboard.jsx`

**Users:**
2. `src/pages/admin/users/UsersList.jsx`
3. `src/pages/admin/users/UserCreate.jsx`
4. `src/pages/admin/users/UserEdit.jsx`

**Departments:**
5. `src/pages/admin/departments/DepartmentsList.jsx`
6. `src/pages/admin/departments/DepartmentCreate.jsx`
7. `src/pages/admin/departments/DepartmentEdit.jsx`

**Courses:**
8. `src/pages/admin/courses/CoursesList.jsx`
9. `src/pages/admin/courses/CourseCreate.jsx`
10. `src/pages/admin/courses/CourseEdit.jsx`

**Sessions:**
11. `src/pages/admin/sessions/SessionsList.jsx`
12. `src/pages/admin/sessions/SessionCreate.jsx`
13. `src/pages/admin/sessions/SessionEdit.jsx`

**Enrollments:**
14. `src/pages/admin/enrollments/EnrollmentsList.jsx`
15. `src/pages/admin/enrollments/EnrollmentCreate.jsx`

**Attendance:**
16. `src/pages/admin/attendance/AttendanceReports.jsx`

### Composants (10 fichiers)
**Layout:**
1. `src/components/layout/Footer.jsx`

**Common:**
2. `src/components/common/Table.jsx`

**QR:**
3. `src/components/qr/QRScanner.jsx`
4. `src/components/qr/QRGenerator.jsx`

**Forms:**
5. `src/components/forms/UserForm.jsx`
6. `src/components/forms/CourseForm.jsx`
7. `src/components/forms/SessionForm.jsx`
8. `src/components/forms/DepartmentForm.jsx`

**Dashboard:**
9. `src/components/dashboard/StatCard.jsx`
10. `src/components/dashboard/ChartContainer.jsx`

## CONTENU TEMPLATE POUR CHAQUE FICHIER

```jsx
// Pages Student/Teacher/Admin
import Layout from '../../../components/layout/Layout';
import Card from '../../../components/common/Card';
import Loader from '../../../components/common/Loader';
import EmptyState from '../../../components/common/EmptyState';
import { useAuth, useFetch, useAsync } from '../../../hooks';
import { [API_NAME]API } from '../../../api/index';

const [PageName] = () => {
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        // Appel API ici
        // const data = await [API_NAME]API.[method]();
        // setItems(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
    if (!authLoading) load();
  }, [authLoading]);

  if (loading) return <Layout><div className="flex justify-center p-6"><Loader /></div></Layout>;
  if (error) return <Layout><Card className="text-red-400">Erreur: {error}</Card></Layout>;
  if (items.length === 0) return <Layout><Card><EmptyState /></Card></Layout>;

  return (
    <Layout>
      <div className="max-w-5xl">
        <h1 className="text-3xl font-bold text-white mb-6">Page Title</h1>
        <Card>
          {/* Contenu à ajouter */}
        </Card>
      </div>
    </Layout>
  );
};

export default [PageName];
```

## Priorité de création

**CRITIQUE (Démarrage de l'app):**
- ✅ client.js (API client avec intercepteurs)
- ✅ AuthContext (login/logout)
- ✅ Hooks (useAuth, useFetch, etc.)
- ✅ Routes protégées
- ✅ AppRoutes
- ✅ Layout principal
- ✅ Header, Sidebar
- ✅ Composants communs (Card, Button, Loader, etc.)
- ⚠️ **Pages dashboard basiques** (StudentDashboard, TeacherDashboard, AdminDashboard)

**URGENT (Pages essentielles):**
- Pages CRUD Student (MyCourses, ScanQR, MyAttendance)
- Pages CRUD Teacher (TeacherCourses, TeacherSessions, SessionAttendance)
- Pages CRUD Admin (Users, Departments, Courses, Sessions, Enrollments)

**SECONDARY (Composants réutilisables):**
- Formulaires (UserForm, CourseForm, SessionForm, DepartmentForm)
- Table réutilisable
- QR Scanner & Generator
- Charts Dashboard

## Instruction

Pour chaque fichier dans la liste ci-dessus:
1. Créer le fichier avec le template fourni
2. Remplacer `[PageName]`, `[API_NAME]` par les vrais noms
3. Ajouter les imports nécessaires
4. Implémenter l'appel API spécifique
5. Ajouter le rendu UI avec les données

## Status actuel

✅ **DONE:**
- Phase 0 (Config, structure dossiers)
- Phase 1 (Auth) - 80% (Login, Register, AuthContext, API client, hooks, protected routes)

⚠️ **IN PROGRESS:**
- Pages Student/Teacher/Admin stubs (structures créées, contenu minimaliste)
- Composants layout (Header, Sidebar, Layout)

❌ **TODO:**
- Remplir contenu complet des pages
- Formulaires CRUD complets
- Tables dynamiques
- QR Scanner
- Charts
- Responsive design complet
- Testing

## Notes importantes

1. Chaque page suit le même pattern:
   - Import Layout, composants
   - État local (items, loading, error)
   - useEffect pour charger données
   - Rendu conditionnel (loading/error/empty/data)

2. Les API calls utilisent les services de `src/api/index.js`

3. Le styling utilise Tailwind avec dark mode (classes bg-white/5, text-white, etc.)

4. Tous les fichiers manquants peuvent être créés avec ce template minimal et améliorés progressivement

5. L'app peut démarrer avec seulement les 3 pages dashboard (Student, Teacher, Admin) et les autres pages vides - elles seront remplies après.
