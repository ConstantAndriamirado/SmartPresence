# ✅ CHECKLIST D'IMPLÉMENTATION - SMART PRESENCE FRONTEND

## 📋 PHASE 0: PRÉPARATION (Fondations)

### Infrastructure
- [ ] Vérifier Node.js et npm installés
- [ ] Installer dépendances: `npm install axios react-router-dom`
- [ ] Optional: `npm install qrcode.react jsqr` (QR code)
- [ ] Optional: `npm install recharts` (Charts)
- [ ] Vérifier Vite config
- [ ] Configurer variables d'env (`.env.local`)

### Configuration API
- [ ] Créer `src/api/client.js` avec intercepteurs
- [ ] Tester connexion API: `curl http://localhost:4000/api/auth/login -X POST`
- [ ] Vérifier port backend (4000)

---

## 🔐 PHASE 1: AUTHENTIFICATION (3-4 jours)

### API Services
- [ ] `src/api/auth.js` - register, login, refresh, logout
- [ ] `src/api/users.js` - getMe, updateMe
- [ ] `src/api/index.js` - export tous services

### Context & Hooks
- [ ] Améliorer `src/context/AuthContext.jsx`
  - [ ] Implémenter refresh token automatique
  - [ ] Persistance localStorage
  - [ ] Gérer logout avec invalidation
- [ ] Créer `src/hooks/useAuth.js`
- [ ] Créer `src/hooks/useFetch.js`
- [ ] Créer `src/hooks/useAsync.js`
- [ ] Créer `src/hooks/useForm.js`

### Pages Auth
- [ ] Améliorer `src/pages/auth/Login.jsx`
  - [ ] Intégrer AuthContext
  - [ ] Redirection par rôle (admin/teacher/student)
  - [ ] Gestion erreurs
- [ ] Améliorer `src/pages/auth/Register.jsx`
  - [ ] Form complet (full_name, email, password, role)
  - [ ] Validation
  - [ ] Redirection vers login

### Routing
- [ ] Créer `src/components/auth/ProtectedRoute.jsx`
- [ ] Créer `src/components/auth/RoleRoute.jsx`
- [ ] Mettre à jour `src/routes/AppRoutes.jsx`
  - [ ] Routes publiques: /login, /register
  - [ ] Routes protégées: /dashboard, /profile
  - [ ] Routes par rôle

### Utilitaires
- [ ] `src/utils/errorHandler.js` - gestion erreurs centralisée
- [ ] `src/utils/constants.js` - ROLES, STATUSES, etc.
- [ ] `src/utils/permissions.js` - vérifications permissions

**✅ Checkpoint:** Pouvoir se connecter et être redirigé

---

## 🎨 PHASE 2: UI COMMUNE (2-3 jours)

### Layout & Header
- [ ] Créer `src/components/layout/Header.jsx`
  - [ ] Logo + titre app
  - [ ] User menu (profile, logout)
  - [ ] Notification bell
- [ ] Créer `src/components/layout/Sidebar.jsx`
  - [ ] Navigation par rôle
  - [ ] Activer lien courant
  - [ ] Collapse/expand responsive
- [ ] Créer `src/components/layout/MainLayout.jsx`
  - [ ] Wrapper Header + Sidebar + Content

### Composants Réutilisables
- [ ] `src/components/common/Loader.jsx` - spinner animation
- [ ] `src/components/common/ErrorState.jsx` - erreur UI
- [ ] `src/components/common/EmptyState.jsx` - état vide
- [ ] `src/components/common/Card.jsx` - carte générique
- [ ] `src/components/common/Button.jsx` - bouton styled
- [ ] `src/components/common/Modal.jsx` - dialog
- [ ] `src/components/common/Table.jsx` - tableau données
- [ ] `src/components/common/Avatar.jsx` - photo utilisateur
- [ ] `src/components/common/Badge.jsx` - tag/badge

### Profil & Notifications
- [ ] Créer `src/pages/common/Profile.jsx`
  - [ ] Afficher infos user
  - [ ] Formulaire modification (full_name, email, password, photo)
  - [ ] Appel PUT /api/users/me
- [ ] Créer `src/pages/common/Notifications.jsx`
  - [ ] GET /api/notifications/me
  - [ ] Liste notifications (newest first)
  - [ ] Marquer comme lu
  - [ ] Supprimer notification
  - [ ] Filtre read/unread

### Styles Globaux
- [ ] Vérifier `src/index.css` (Tailwind)
- [ ] Ajouter animations CSS
- [ ] Configurer dark mode colors
- [ ] Variables CSS pour thème

**✅ Checkpoint:** Navigation complète, pages communes fonctionnelles

---

## 🎓 PHASE 3: PAGES ÉTUDIANT (4-5 jours)

### Dashboard Étudiant
- [ ] Créer `src/pages/student/StudentDashboard.jsx`
  - [ ] GET /api/dashboard/student
  - [ ] Afficher stats (courses, sessions, attendance)
  - [ ] Cards avec quick actions
  - [ ] Chart attendance trend

### Mes Cours (Étudiant)
- [ ] Créer `src/pages/student/MyCourses.jsx`
  - [ ] GET /api/enrollments/my-courses
  - [ ] GET /api/sessions/course/{courseId}
  - [ ] List courses avec infos
  - [ ] Détail cours au clic
  - [ ] Link to scan QR if session active

### Scanner QR
- [ ] Installer `jsqr` ou `qr-scanner` library
- [ ] Créer `src/components/qr/QRScanner.jsx`
  - [ ] HTML5 video/camera
  - [ ] Decode QR code
  - [ ] Callback onScanned avec data
- [ ] Créer `src/components/qr/CameraCapture.jsx`
  - [ ] Capture selfie optional
  - [ ] Preview + retake
- [ ] Créer `src/pages/student/ScanQR.jsx`
  - [ ] Mode QR vs manual input
  - [ ] GET geolocation
  - [ ] POST /api/attendances/mark (multipart)
  - [ ] Afficher succès/erreur
  - [ ] Redirection dashboard

### Historique Présence
- [ ] Créer `src/pages/student/MyAttendance.jsx`
  - [ ] GET /api/attendances/student/{studentId}
  - [ ] Table: course, date, status, marked_at
  - [ ] Filtres: by course, by status, date range
  - [ ] Stats: present %, absent %, late %
  - [ ] Chart: attendance trend per course

**✅ Checkpoint:** Étudiant peut scanner QR et voir sa présence

---

## 👨‍🏫 PHASE 4: PAGES ENSEIGNANT (5-6 jours)

### Dashboard Enseignant
- [ ] Créer `src/pages/teacher/TeacherDashboard.jsx`
  - [ ] GET /api/dashboard/teacher
  - [ ] Afficher stats (courses, students, attendance)
  - [ ] List courses avec session count
  - [ ] Chart attendance par cours

### Gestion Cours (Teacher)
- [ ] Créer `src/pages/teacher/MyCourses.jsx`
  - [ ] GET /api/courses/all (filter own)
  - [ ] List courses
  - [ ] Détail cours
  - [ ] Créer/Modifier/Supprimer
- [ ] Créer `src/components/forms/CourseForm.jsx`
  - [ ] Fields: name, code, description, department
  - [ ] Validation
  - [ ] Submit POST/PUT selon mode

### Gestion Sessions (Teacher)
- [ ] Créer `src/pages/teacher/MySessions.jsx`
  - [ ] GET /api/sessions/course/{courseId}
  - [ ] List sessions (filter by course, date range, status)
  - [ ] Détail session avec attendance
  - [ ] Créer/Modifier/Supprimer
- [ ] Créer `src/components/forms/SessionForm.jsx`
  - [ ] Fields: course, date, start/end time, lat/long
  - [ ] Datetime pickers
  - [ ] Validation

### Présences (Teacher)
- [ ] Créer `src/pages/teacher/SessionAttendance.jsx`
  - [ ] GET /api/attendances/session/{sessionId}
  - [ ] GET /api/attendances/session/{id}/stats
  - [ ] Table attendance avec status
  - [ ] Edit status (present|absent|late)
  - [ ] Stats card (present %, absent %, late %)
- [ ] Créer `src/components/attendance/AttendanceList.jsx`
  - [ ] Table éditable
  - [ ] Modal edit status
  - [ ] Save PUT /api/attendances/edit/{id}
- [ ] Créer `src/components/attendance/AttendanceStats.jsx`
  - [ ] Card avec stats
  - [ ] Pie chart status breakdown

### QR Code (Teacher)
- [ ] Installer `qrcode.react` library
- [ ] Créer `src/components/qr/QRGenerator.jsx`
  - [ ] Créer QR string: JSON.stringify({ sessionId, qr_code_token })
  - [ ] Afficher QR code
  - [ ] Bouton print
  - [ ] Bouton download
- [ ] Créer `src/pages/teacher/GenerateQR.jsx`
  - [ ] GET /api/sessions/{id}/qr
  - [ ] QRGenerator component
  - [ ] PATCH /api/sessions/{id}/qr/regenerate button

### PDF Reports (Teacher)
- [ ] Créer fonction download PDF
  - [ ] GET /api/attendances/{sessionId}/stats/pdf
  - [ ] Trigger blob download
- [ ] Intégrer dans SessionAttendance page

**✅ Checkpoint:** Enseignant peut créer sessions, voir présences, générer QR, télécharger PDF

---

## ⚙️ PHASE 5: PAGES ADMIN (6-7 jours)

### Dashboard Admin
- [ ] Créer `src/pages/admin/AdminDashboard.jsx`
  - [ ] GET /api/dashboard/admin
  - [ ] Afficher stats système
  - [ ] Cards pour chaque module
  - [ ] Charts: user distribution, attendance trend

### Gestion Utilisateurs
- [ ] Créer `src/pages/admin/Users/UsersList.jsx`
  - [ ] GET /api/users/all
  - [ ] Table: name, email, role, created_at
  - [ ] Filtres: by role, search, date range
  - [ ] Actions: view, edit, delete
- [ ] Créer `src/pages/admin/Users/UserCreate.jsx`
  - [ ] `src/components/forms/UserForm.jsx`
  - [ ] Fields: full_name, email, password, role, photo_url
  - [ ] POST /api/users/create-user
- [ ] Créer `src/pages/admin/Users/UserEdit.jsx`
  - [ ] Réutiliser UserForm
  - [ ] PUT /api/users/{id}
  - [ ] DELETE /api/users/{id} button
- [ ] Créer `src/pages/admin/Users/UserDetail.jsx`
  - [ ] Afficher infos user
  - [ ] Links to related data

### Gestion Départements
- [ ] Créer `src/pages/admin/Departments/DepartmentsList.jsx`
  - [ ] GET /api/departments/all
  - [ ] Table: name, description, courses_count
  - [ ] Actions: create, edit, delete
- [ ] Créer `src/pages/admin/Departments/DepartmentCreate.jsx`
  - [ ] `src/components/forms/DepartmentForm.jsx`
  - [ ] POST /api/departments/create
- [ ] Créer `src/pages/admin/Departments/DepartmentEdit.jsx`
  - [ ] PUT /api/departments/edit/{id}
  - [ ] DELETE button

### Gestion Cours (Admin)
- [ ] Créer `src/pages/admin/Courses/CoursesList.jsx`
  - [ ] GET /api/courses/all
  - [ ] Table: name, code, department, teacher, sessions_count
  - [ ] Actions: create, edit, delete
- [ ] Réutiliser CourseForm component
- [ ] Full CRUD

### Gestion Sessions (Admin)
- [ ] Créer `src/pages/admin/Sessions/SessionsList.jsx`
  - [ ] GET /api/sessions/course/{courseId} + all
  - [ ] Table: course, date, time, status, attendance_count
  - [ ] Actions: create, edit, delete
- [ ] Réutiliser SessionForm component
- [ ] Full CRUD

### Gestion Inscriptions
- [ ] Créer `src/pages/admin/Enrollments/EnrollmentsList.jsx`
  - [ ] GET /api/enrollments/all
  - [ ] Table: student, course, enrolled_at
  - [ ] Actions: delete
- [ ] Créer `src/pages/admin/Enrollments/CreateEnrollment.jsx`
  - [ ] Form: select student, select course
  - [ ] POST /api/enrollments/create
  - [ ] Check already enrolled

### Gestion Présences (Admin)
- [ ] Créer `src/pages/admin/Attendance/AttendanceList.jsx`
  - [ ] GET /api/attendances/course/{courseId}
  - [ ] Table: student, course, session, status, marked_at
  - [ ] Filtres: by course, by status, date range
  - [ ] Actions: edit, delete
- [ ] Réutiliser AttendanceList component
  - [ ] Edit status
  - [ ] DELETE /api/attendances/delete/{id}

**✅ Checkpoint:** Admin peut gérer tous les modules

---

## 📊 PHASE 6: AMÉLIORATIONS & POLISH (3-4 jours)

### Charts & Analytics
- [ ] Installer `recharts`
- [ ] Créer `src/components/dashboard/ChartContainer.jsx`
- [ ] Implémenter charts:
  - [ ] Line chart: attendance trend
  - [ ] Pie chart: status breakdown
  - [ ] Bar chart: courses per department
  - [ ] Pie chart: user distribution (admin)

### Validation Formulaires
- [ ] Créer `src/utils/validators.js`
  - [ ] validateEmail
  - [ ] validatePassword
  - [ ] validateForm
- [ ] Implémenter dans tous les forms
- [ ] Afficher erreurs inline

### Loading & Empty States
- [ ] Créer skeleton loaders
- [ ] Implémenter dans toutes les listes
- [ ] Empty state messages cohérentes
- [ ] Error boundaries

### Responsive Design
- [ ] Tester mobile (iPhone SE, Galaxy S10)
- [ ] Adapter Sidebar (hamburger menu)
- [ ] Adapter Tables (scroll/collapse)
- [ ] Adapter Forms

### Dark Mode Refinement
- [ ] Vérifier tous les colors
- [ ] Tester readability
- [ ] Ajouter shadow/depth
- [ ] Gradients cohérents

### Optimisations Performances
- [ ] Code splitting pour routes
- [ ] Lazy load images
- [ ] Memoize components
- [ ] Débounce search inputs

### Accessibilité
- [ ] ARIA labels
- [ ] Keyboard navigation
- [ ] Color contrast
- [ ] Alt text images

**✅ Checkpoint:** App polished et professionnel

---

## 🧪 PHASE 7: TESTING & DEBUGGING (2-3 jours)

### Manual Testing
- [ ] Test chaque flow complet:
  - [ ] Student: login → scan QR → view attendance
  - [ ] Teacher: login → create course → create session → view attendance
  - [ ] Admin: login → manage users → manage courses
- [ ] Test error scenarios:
  - [ ] Invalid credentials
  - [ ] Network errors
  - [ ] Permissions denied
  - [ ] Edge cases

### Browser Testing
- [ ] Chrome / Edge (Chromium)
- [ ] Firefox
- [ ] Safari
- [ ] Mobile browsers

### API Integration Verification
- [ ] Tester chaque endpoint utilisé
- [ ] Vérifier JWT token handling
- [ ] Vérifier token refresh
- [ ] Vérifier error responses

### Fix Bugs & Issues
- [ ] Corriger bugs trouvés
- [ ] Améliorer UX basé sur feedback
- [ ] Optimiser performance

**✅ Checkpoint:** App stable et prêt production

---

## 📦 LIVRABLESFINAUX

- [x] Documentation complète (ARCHITECTURE_FRONTEND_COMPLETE.md)
- [x] Guide technique (GUIDE_TECHNIQUE_API.md)
- [ ] Code complet frontend (src/)
- [ ] README.md mise à jour
- [ ] .env.example avec variables
- [ ] Script pour démarrer dev

---

## ⏱️ TIMELINE ESTIMÉE

| Phase | Durée | Status |
|-------|-------|--------|
| 0: Préparation | 0.5j | ⏳ TODO |
| 1: Auth | 3-4j | ⏳ TODO |
| 2: UI Commune | 2-3j | ⏳ TODO |
| 3: Student | 4-5j | ⏳ TODO |
| 4: Teacher | 5-6j | ⏳ TODO |
| 5: Admin | 6-7j | ⏳ TODO |
| 6: Polish | 3-4j | ⏳ TODO |
| 7: Testing | 2-3j | ⏳ TODO |
| **TOTAL** | **~28 jours** | |

**Avec 8h/jour = ~4 semaines**

---

## 🚀 DÉMARRAGE IMMÉDIAT

### 1. Setup Initial
```bash
cd SmartPresenceClient
npm install axios react-router-dom
npm run dev # Vérifier http://localhost:5173
```

### 2. Tester API Backend
```bash
# Terminal séparé
cd SmartPresenceServer
npm run dev # Vérifier http://localhost:4000

# Tester:
curl http://localhost:4000/api/courses/all
# Devrait retourner []
```

### 3. Créer src/api/client.js
Copier le code de GUIDE_TECHNIQUE_API.md

### 4. Créer src/api/auth.js
Copier le code de GUIDE_TECHNIQUE_API.md

### 5. Améliorer AuthContext
Implémenter refresh token logic

### 6. Lancer Phase 1
Commencer par Auth pages

---

## 📞 NOTES IMPORTANTES

⚠️ **Backend port:** 4000
⚠️ **Frontend port:** 5173 (Vite)
⚠️ **API base:** `http://localhost:4000` (non `/api`)
⚠️ **JWT:** Bearer token dans Authorization header
⚠️ **Multipart:** POST /api/attendances/mark utilise FormData
⚠️ **Refresh:** Automatique sur 401

---

## 🎯 OBJECTIFS PAR PHASE

**Phase 1:** Utilisateur connecté + tokens gérés
**Phase 2:** Navigation complète + pages communes
**Phase 3:** Étudiant peut scanner QR
**Phase 4:** Enseignant peut voir/gérer présences
**Phase 5:** Admin peut tout gérer
**Phase 6:** App polished et professionnel
**Phase 7:** App stable et bug-free

---

C'est parti! 🚀
