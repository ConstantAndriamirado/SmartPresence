# 📋 ANALYSE COMPLÈTE DU BACKEND ET ARCHITECTURE FRONTEND - SMART PRESENCE

## 📊 TABLE DES MATIÈRES

1. [Analyse Backend](#analyse-backend)
2. [Flux Utilisateur](#flux-utilisateur)
3. [Architecture Frontend Recommandée](#architecture-frontend-recommandée)
4. [Pages à Créer](#pages-à-créer)
5. [Endpoints Backend Détaillés](#endpoints-backend-détaillés)
6. [Structure des Fichiers](#structure-des-fichiers)
7. [Recommandations de Sécurité](#recommandations-de-sécurité)

---

## 🔍 ANALYSE BACKEND

### Vue d'ensemble
Le backend est complet avec 44 endpoints couvrant:
- ✅ Authentification JWT (register, login, refresh, logout)
- ✅ Gestion d'utilisateurs (3 rôles: admin, teacher, student)
- ✅ Gestion des cours et sessions
- ✅ Marquage de présence avec QR code
- ✅ Notifications
- ✅ Statistiques de présence (PDF)

### Rôles et Permissions

```
┌─────────────────────────────────────────────────────────┐
│                    RÔLES UTILISATEURS                    │
├─────────────────────────────────────────────────────────┤
│ ADMIN                                                   │
│ • Créer/modifier/supprimer utilisateurs               │
│ • Créer/modifier/supprimer cours et sessions          │
│ • Gérer les départements                              │
│ • Voir statistiques globales                          │
│ • Gérer les inscriptions (enrollments)                │
│                                                        │
│ TEACHER                                               │
│ • Créer/modifier/supprimer ses propres cours         │
│ • Créer/modifier/supprimer ses sessions              │
│ • Voir les présences de ses étudiants                │
│ • Régénérer QR code de session                       │
│ • Voir tableau de bord pédagogique                   │
│                                                        │
│ STUDENT                                               │
│ • Voir ses cours (enrolled)                          │
│ • Marquer sa présence via QR                         │
│ • Voir son historique de présence                    │
│ • Voir ses notifications                             │
│ • Consulter son profil                               │
└─────────────────────────────────────────────────────────┘
```

### Modèles de Données

```
USER
├── id (PK)
├── full_name
├── email (unique)
├── password (hashed)
├── role (admin|teacher|student)
├── photo_url (nullable)
└── timestamps

COURSE
├── id (PK)
├── name
├── code (unique)
├── description (nullable)
├── department_id (FK)
├── teacher_id (FK, nullable)
└── timestamps

SESSION
├── id (PK)
├── course_id (FK)
├── teacher_id (FK, nullable)
├── session_date
├── start_time
├── end_time
├── qr_code_token (nullable)
├── latitude (nullable)
├── longitude (nullable)
└── created_at

ATTENDANCE
├── id (PK)
├── session_id (FK)
├── student_id (FK)
├── status (present|absent|late)
├── selfie_url (nullable)
├── latitude (nullable)
├── longitude (nullable)
├── scanned_at
├── verified (boolean)

DEPARTMENT
├── id (PK)
├── name
└── description (nullable)

ENROLLMENT
├── id (PK)
├── student_id (FK)
├── course_id (FK)
└── enrolled_at

NOTIFICATION
├── id (PK)
├── user_id (FK)
├── session_id (FK, nullable)
├── title
├── message
├── type (session_reminder|attendance|course)
├── is_read
└── created_at
```

---

## 👥 FLUX UTILISATEUR

### 1️⃣ AUTHENTIFICATION

```
┌──────────────────────────────────────────────┐
│         FLUX D'AUTHENTIFICATION               │
├──────────────────────────────────────────────┤
│                                              │
│  1. Login/Register (public)                 │
│     └─► POST /api/auth/login                │
│     └─► POST /api/auth/register             │
│                                              │
│  2. Stockage Tokens (localStorage)          │
│     └─► accessToken (court terme)           │
│     └─► refreshToken (long terme)           │
│                                              │
│  3. Inclusion dans Headers                  │
│     └─► Authorization: Bearer <token>       │
│                                              │
│  4. Rafraîchissement Automatique             │
│     └─► POST /api/auth/refresh              │
│                                              │
│  5. Logout (invalidation)                   │
│     └─► POST /api/auth/logout               │
│                                              │
└──────────────────────────────────────────────┘
```

### 2️⃣ FLUX ÉTUDIANT (STUDENT)

```
┌───────────────────────────────────────────────────────────┐
│               FLUX ÉTUDIANT COMPLET                        │
├───────────────────────────────────────────────────────────┤
│                                                            │
│  1. Login                                                 │
│     └─► Page /login                                       │
│     └─► Redirection /dashboard (student)                 │
│                                                            │
│  2. Dashboard Étudiant                                   │
│     └─► GET /api/dashboard/student                       │
│     └─► Affichage: courses, attendance stats             │
│                                                            │
│  3. Voir Mes Cours                                        │
│     └─► GET /api/enrollments/my-courses                  │
│     └─► Liste des cours inscrits                         │
│     └─► GET /api/courses/{id} (détail cours)            │
│                                                            │
│  4. Voir Sessions du Cours                                │
│     └─► GET /api/sessions/course/{courseId}             │
│     └─► Lister les sessions disponibles                  │
│                                                            │
│  5. Scanner QR Code                                       │
│     └─► Page /scan-qr                                    │
│     └─► POST /api/attendances/mark (multipart)           │
│     └─► Includes: session_id, qr_token, lat, long       │
│     └─► Optional: selfie image                           │
│                                                            │
│  6. Voir Historique de Présence                           │
│     └─► GET /api/attendances/student/{id}               │
│     └─► Page /my-attendance                              │
│                                                            │
│  7. Notifications                                         │
│     └─► GET /api/notifications/me                        │
│     └─► PATCH /api/notifications/mark-as-read/{id}       │
│     └─► Page /notifications                              │
│                                                            │
│  8. Profil Personnel                                      │
│     └─► GET /api/users/me                                │
│     └─► PUT /api/users/me (update)                       │
│     └─► Page /profile                                    │
│                                                            │
└───────────────────────────────────────────────────────────┘
```

### 3️⃣ FLUX ENSEIGNANT (TEACHER)

```
┌────────────────────────────────────────────────────────────┐
│               FLUX ENSEIGNANT COMPLET                       │
├────────────────────────────────────────────────────────────┤
│                                                             │
│  1. Login                                                  │
│     └─► Redirection /dashboard (teacher)                  │
│                                                             │
│  2. Dashboard Enseignant                                  │
│     └─► GET /api/dashboard/teacher                        │
│     └─► Affichage: courses, students, attendance stats   │
│                                                             │
│  3. Gestion Cours (Admin/Courses)                         │
│     └─► GET /api/courses/all                             │
│     └─► POST /api/courses/create                         │
│     └─► PUT /api/courses/{id}                            │
│     └─► DELETE /api/courses/{id}                         │
│                                                             │
│  4. Gestion Sessions (Admin/Sessions)                     │
│     └─► GET /api/sessions/course/{courseId}             │
│     └─► POST /api/sessions/create                        │
│     └─► PUT /api/sessions/edit/{id}                      │
│     └─► DELETE /api/sessions/delete/{id}                 │
│                                                             │
│  5. Générer QR Code                                        │
│     └─► GET /api/sessions/{id}/qr                        │
│     └─► Afficher QR pour les étudiants                   │
│                                                             │
│  6. Régénérer QR Code (sécurité)                         │
│     └─► PATCH /api/sessions/{id}/qr/regenerate          │
│                                                             │
│  7. Voir Présences d'une Session                         │
│     └─► GET /api/attendances/session/{sessionId}        │
│     └─► GET /api/attendances/session/{id}/stats         │
│     └─► GET /api/attendances/session/{id}/status        │
│                                                             │
│  8. Corriger Présences                                     │
│     └─► PUT /api/attendances/edit/{id}                   │
│     └─► Change status: present|absent|late               │
│                                                             │
│  9. Rapport PDF Présence                                   │
│     └─► GET /api/attendances/{sessionId}/stats/pdf       │
│                                                             │
│ 10. Profil & Notifications                                │
│     └─► GET /api/users/me                                │
│     └─► GET /api/notifications/me                        │
│                                                             │
└────────────────────────────────────────────────────────────┘
```

### 4️⃣ FLUX ADMINISTRATEUR (ADMIN)

```
┌──────────────────────────────────────────────────────────────┐
│               FLUX ADMINISTRATEUR COMPLET                     │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│  1. Dashboard Admin                                           │
│     └─► GET /api/dashboard/admin                            │
│     └─► Statistiques globales système                       │
│                                                               │
│  2. Gestion Utilisateurs (Admin/Users)                      │
│     └─► GET /api/users/all                                  │
│     └─► GET /api/users/{id}                                 │
│     └─► POST /api/users/create-user                        │
│     └─► PUT /api/users/{id}                                │
│     └─► DELETE /api/users/{id}                             │
│                                                               │
│  3. Gestion Départements (Admin/Departments)                │
│     └─► GET /api/departments/all                           │
│     └─► POST /api/departments/create                       │
│     └─► PUT /api/departments/edit/{id}                     │
│     └─► DELETE /api/departments/delete/{id}                │
│                                                               │
│  4. Gestion Cours (Admin/Courses) [comme teacher]          │
│     └─► Full CRUD sur tous les cours                       │
│                                                               │
│  5. Gestion Sessions (Admin/Sessions) [comme teacher]       │
│     └─► Full CRUD sur toutes les sessions                  │
│                                                               │
│  6. Gestion Inscriptions (Admin/Enrollments)               │
│     └─► GET /api/enrollments/all                          │
│     └─► POST /api/enrollments/create                      │
│     └─► DELETE /api/enrollments/delete/{id}               │
│                                                               │
│  7. Gestion Présences (Admin/Attendance)                    │
│     └─► Voir toutes les présences                         │
│     └─► Corriger présences                                │
│     └─► Supprimer records                                 │
│                                                               │
│  8. Rapports PDF                                             │
│     └─► Générer rapports pour n'importe quelle session     │
│                                                               │
└──────────────────────────────────────────────────────────────┘
```

---

## 🏗️ ARCHITECTURE FRONTEND RECOMMANDÉE

### Structure des Dossiers

```
src/
├── api/                          # Instance Axios + fonctions API
│   ├── client.js                 # Instance axios centralisée
│   ├── auth.js                   # /api/auth/*
│   ├── users.js                  # /api/users/*
│   ├── courses.js                # /api/courses/*
│   ├── sessions.js               # /api/sessions/*
│   ├── attendances.js            # /api/attendances/*
│   ├── enrollments.js            # /api/enrollments/*
│   ├── departments.js            # /api/departments/*
│   ├── notifications.js          # /api/notifications/*
│   └── dashboard.js              # /api/dashboard/*
│
├── context/                      # État global
│   ├── AuthContext.jsx           # Auth (user, tokens, login/logout)
│   └── NotificationContext.jsx   # Notifications en temps réel (optionnel)
│
├── hooks/                        # Hooks custom
│   ├── useAuth.js                # Utiliser AuthContext
│   ├── useFetch.js               # Récupération données + loading/error
│   ├── useLocalStorage.js        # Persistance données
│   └── useNotifications.js       # Gestion notifications
│
├── components/                   # Composants réutilisables
│   ├── auth/
│   │   ├── AuthForm.jsx          # Form login/register (existant)
│   │   ├── ProtectedRoute.jsx    # Route protégée (existant)
│   │   └── RoleRoute.jsx         # Route par rôle
│   │
│   ├── layout/
│   │   ├── Header.jsx            # En-tête (existant)
│   │   ├── Sidebar.jsx           # Menu latéral nav
│   │   ├── Footer.jsx            # Pied de page
│   │   └── MainLayout.jsx        # Layout principal
│   │
│   ├── common/
│   │   ├── Card.jsx              # Carte générique
│   │   ├── Button.jsx            # Bouton réutilisable
│   │   ├── Modal.jsx             # Modal dialogue
│   │   ├── Table.jsx             # Tableau données
│   │   ├── Loader.jsx            # Loader spinner
│   │   ├── EmptyState.jsx        # État vide
│   │   ├── ErrorState.jsx        # État erreur
│   │   ├── NotificationBell.jsx  # Cloche notifications
│   │   └── Avatar.jsx            # Avatar utilisateur
│   │
│   ├── forms/
│   │   ├── CourseForm.jsx        # Form création/modif cours
│   │   ├── SessionForm.jsx       # Form création/modif session
│   │   ├── UserForm.jsx          # Form gestion utilisateur
│   │   ├── DepartmentForm.jsx    # Form département
│   │   ├── EnrollmentForm.jsx    # Form inscription étudiant
│   │   └── ProfileForm.jsx       # Form profil personnel
│   │
│   ├── qr/
│   │   ├── QRScanner.jsx         # Scanner QR (webcam)
│   │   ├── QRGenerator.jsx       # Générateur QR
│   │   └── CameraCapture.jsx     # Capture selfie
│   │
│   ├── attendance/
│   │   ├── AttendanceList.jsx    # Liste présences
│   │   ├── AttendanceStats.jsx   # Stats présence
│   │   └── AttendanceChart.jsx   # Graphique présence
│   │
│   └── dashboard/
│       ├── StatCard.jsx          # Carte stat
│       ├── ChartContainer.jsx    # Conteneur graphique
│       └── RecentActivity.jsx    # Activité récente
│
├── pages/                        # Pages (Routes)
│   ├── auth/
│   │   ├── Login.jsx             # Page login (existante)
│   │   ├── Register.jsx          # Page register (existante)
│   │   └── ForgotPassword.jsx    # Récupération password (optionnel)
│   │
│   ├── public/
│   │   └── Home.jsx              # Page d'accueil (optionnel)
│   │
│   ├── common/
│   │   ├── Profile.jsx           # Profil personnel
│   │   ├── Notifications.jsx     # Page notifications
│   │   └── NotFound.jsx          # Page 404
│   │
│   ├── student/
│   │   ├── StudentDashboard.jsx  # Tableau de bord étudiant
│   │   ├── MyCourses.jsx         # Mes cours
│   │   ├── ScanQR.jsx            # Scanner QR
│   │   └── MyAttendance.jsx      # Historique présence
│   │
│   ├── teacher/
│   │   ├── TeacherDashboard.jsx  # Tableau de bord prof
│   │   ├── MyCourses.jsx         # Mes cours
│   │   ├── MySessions.jsx        # Mes sessions
│   │   ├── QRGenerator.jsx       # Générer QR
│   │   ├── SessionAttendance.jsx # Voir présences session
│   │   └── AttendanceReport.jsx  # Rapport PDF
│   │
│   └── admin/
│       ├── AdminDashboard.jsx    # Tableau de bord admin
│       ├── Users/
│       │   ├── UsersList.jsx
│       │   ├── UserDetail.jsx
│       │   ├── UserCreate.jsx
│       │   └── UserEdit.jsx
│       ├── Courses/
│       │   ├── CoursesList.jsx
│       │   ├── CourseDetail.jsx
│       │   ├── CourseCreate.jsx
│       │   └── CourseEdit.jsx
│       ├── Departments/
│       │   ├── DepartmentsList.jsx
│       │   ├── DepartmentCreate.jsx
│       │   └── DepartmentEdit.jsx
│       ├── Sessions/
│       │   ├── SessionsList.jsx
│       │   ├── SessionDetail.jsx
│       │   ├── SessionCreate.jsx
│       │   └── SessionEdit.jsx
│       ├── Enrollments/
│       │   ├── EnrollmentsList.jsx
│       │   └── CreateEnrollment.jsx
│       └── Attendance/
│           ├── AttendanceList.jsx
│           └── EditAttendance.jsx
│
├── utils/                        # Utilitaires
│   ├── constants.js              # Constantes (rôles, statuts, etc)
│   ├── validators.js             # Validateurs formulaires
│   ├── formatters.js             # Formatage dates, nombres, etc
│   ├── errorHandler.js           # Gestion centralisée erreurs
│   ├── tokenManager.js           # Gestion tokens
│   └── permissions.js            # Vérifications permissions
│
├── styles/                       # Styles globaux
│   ├── index.css                 # Styles globaux (existant)
│   ├── colors.css                # Variables couleurs dark mode
│   ├── animations.css            # Animations globales
│   └── responsive.css            # Breakpoints responsifs
│
├── routes/                       # Configuration routes
│   └── AppRoutes.jsx             # Toutes les routes (existant)
│
├── App.jsx                       # App principal
├── main.jsx                      # Entry point
└── index.css                     # Styles globaux
```

---

## 📄 PAGES À CRÉER

### 🔑 Pages Publiques (Non authentifié)

#### 1. **Login** (`/login`)
```
GET /api/users/me (check si déjà connecté)
POST /api/auth/login
│
└─ Redirection:
   ├─ Admin → /admin/dashboard
   ├─ Teacher → /dashboard
   └─ Student → /dashboard
```

#### 2. **Register** (`/register`)
```
POST /api/auth/register
│
└─ Redirection:
   └─ Automatique vers /login
```

---

### 👤 Pages Communes (Authentifiés)

#### 3. **Profile** (`/profile`)
```
GET /api/users/me
PUT /api/users/me (update)
│
Fonctionnalités:
├─ Voir infos perso
├─ Modifier full_name, email, password, photo
├─ Upload avatar (optionnel)
└─ Bouton logout
```

#### 4. **Notifications** (`/notifications`)
```
GET /api/notifications/me
PATCH /api/notifications/mark-as-read/{id}
DELETE /api/notifications/{id}
DELETE /api/notifications/clear (clear all)
│
Affichage:
├─ Liste notifications (newest first)
├─ Filtre: read/unread
├─ Badge nombre non-lus
├─ Mark as read au clic
├─ Supprimer notification
└─ Clear all notifications
```

---

### 🎓 Pages Étudiant

#### 5. **Student Dashboard** (`/dashboard` si role === student)
```
GET /api/dashboard/student
GET /api/enrollments/my-courses
│
Affichage:
├─ Statistiques:
│  ├─ Total courses enrolled
│  ├─ Total sessions
│  ├─ Present count
│  ├─ Absent count
│  └─ Attendance percentage
│
├─ Cards:
│  ├─ My Courses (link to /my-courses)
│  ├─ Quick Actions:
│  │  ├─ Scan QR (→ /scan-qr)
│  │  ├─ My Attendance (→ /my-attendance)
│  │  └─ Notifications
│  │
│  └─ Recent Sessions
│     └─ Liste des 5 dernières sessions
│
└─ Graphique attendance par cours
```

#### 6. **My Courses** (`/my-courses`)
```
GET /api/enrollments/my-courses
GET /api/sessions/course/{courseId}
│
Affichage:
├─ Liste des cours inscrits
│  └─ Chaque cours affiche:
│     ├─ Course name, code
│     ├─ Teacher name
│     ├─ Department
│     ├─ Attendance rate
│     └─ Next session date
│
├─ Détail cours au clic:
│  ├─ Description
│  ├─ Sessions (list)
│  │  ├─ Date, start time, end time
│  │  ├─ Status (upcoming, ongoing, past)
│  │  ├─ Already attended? (checkmark)
│  │  └─ Link to scan QR if ongoing
│  │
│  └─ Attendance history pour ce cours
│
└─ Filtre: All / Upcoming / Completed
```

#### 7. **Scan QR** (`/scan-qr`)
```
POST /api/attendances/mark (multipart/form-data)
│
Fonctionnalités:
├─ QR Scanner (HTML5 camera)
│  ├─ Read QR → extract session_id & token
│  ├─ Geolocation (lat, long)
│  ├─ Optional selfie capture
│  └─ Auto-submit after successful scan
│
├─ Manual fallback:
│  └─ Input session_id manually if QR fails
│
├─ Confirmations:
│  ├─ ✅ Attendance marked (present/late/absent)
│  ├─ Course name, teacher
│  ├─ Session date/time
│  └─ Verification status
│
└─ Error handling:
   ├─ Session not found
   ├─ Already marked present
   ├─ Session closed/not started
   ├─ Out of geolocation range (warning)
   └─ Camera permission denied
```

#### 8. **My Attendance** (`/my-attendance`)
```
GET /api/attendances/student/{studentId}
│
Affichage:
├─ Table/List:
│  ├─ Course name
│  ├─ Session date
│  ├─ Status (present|absent|late) with icon
│  ├─ Marked at (scanned_at time)
│  ├─ Verified badge
│  └─ Selfie link (if exists)
│
├─ Filtres:
│  ├─ By course
│  ├─ By status
│  ├─ By date range
│  └─ Search
│
├─ Statistics:
│  ├─ Total sessions
│  ├─ Present count & percentage
│  ├─ Absent count & percentage
│  └─ Late count & percentage
│
└─ Charts:
   ├─ Attendance trend (line chart)
   └─ Status breakdown (pie chart)
```

---

### 👨‍🏫 Pages Enseignant

#### 9. **Teacher Dashboard** (`/dashboard` si role === teacher)
```
GET /api/dashboard/teacher
GET /api/courses/all (teacher's courses)
GET /api/sessions/course/{courseId}
│
Affichage:
├─ Statistiques:
│  ├─ Total courses taught
│  ├─ Total students enrolled
│  ├─ Total present (all courses)
│  ├─ Total absent (all courses)
│  └─ Attendance rate
│
├─ Cards:
│  ├─ My Courses (with quick stats)
│  ├─ Quick Actions:
│  │  ├─ Create Session → /admin/sessions
│  │  ├─ View Sessions → /admin/sessions
│  │  ├─ Manage Courses → /admin/courses
│  │  └─ Generate QR
│  │
│  └─ Today's Sessions
│     ├─ List sessions for today
│     └─ Quick link to attendance
│
└─ Graphique attendance par cours
```

#### 10. **Teacher - Courses** (`/admin/courses` pour teacher)
```
GET /api/courses/all
POST /api/courses/create
PUT /api/courses/{id}
DELETE /api/courses/{id}
│
Affichage:
├─ Liste des TOUS les cours (avec filter teacher's only)
│  └─ Chaque cours:
│     ├─ Course code, name
│     ├─ Department
│     ├─ Sessions count
│     ├─ Students enrolled
│     ├─ Average attendance %
│     └─ Actions (edit, delete, view details)
│
├─ Détail cours:
│  ├─ Description
│  ├─ All sessions (past & future)
│  ├─ Enrolled students
│  └─ Attendance stats
│
├─ Create Course Form:
│  ├─ Course name*
│  ├─ Course code*
│  ├─ Description
│  ├─ Department*
│  └─ Submit button
│
├─ Edit Course Form:
│  ├─ Same fields as create
│  └─ Delete button
│
└─ Permissions:
   ├─ Can only edit own courses
   ├─ Teacher can create courses
   └─ Admin can edit all
```

#### 11. **Teacher - Sessions** (`/admin/sessions` pour teacher)
```
GET /api/sessions/course/{courseId}
GET /api/sessions/details/{id}
POST /api/sessions/create
PUT /api/sessions/edit/{id}
DELETE /api/sessions/delete/{id}
GET /api/sessions/{id}/qr
│
Affichage:
├─ Liste sessions (par course)
│  ├─ Filtres:
│  │  ├─ By course*
│  │  ├─ Date range
│  │  ├─ Status (upcoming/ongoing/past)
│  │  └─ Search
│  │
│  └─ Chaque session:
│     ├─ Course, date, time
│     ├─ Status badge
│     ├─ Attendance count
│     ├─ QR code link
│     └─ Actions (edit, delete, view attendance)
│
├─ Détail Session:
│  ├─ Full infos (date, time, location coords)
│  ├─ QR Code display (généré depuis {id}/qr)
│  ├─ Attendance list:
│  │  ├─ Students present/absent/late
│  │  ├─ Marked at timestamp
│  │  ├─ Verified status
│  │  └─ Edit individual attendance (change status)
│  │
│  ├─ Quick stats:
│  │  ├─ Present: XX (X%)
│  │  ├─ Absent: XX (X%)
│  │  └─ Late: XX (X%)
│  │
│  └─ Actions:
│     ├─ Edit session
│     ├─ Regenerate QR (security)
│     ├─ Download PDF report
│     └─ Delete session
│
├─ Create/Edit Session Form:
│  ├─ Course (dropdown)*
│  ├─ Session date* (datetime picker)
│  ├─ Start time*
│  ├─ End time*
│  ├─ Latitude (optional)
│  ├─ Longitude (optional)
│  └─ Submit/Cancel
│
└─ PDF Report:
   ├─ Session info header
│  ├─ Attendance stats table
│  ├─ Student list with status
│  └─ Download as attachment
```

#### 12. **Teacher - Attendance** (`/admin/attendance` pour teacher)
```
GET /api/attendances/session/{sessionId}
GET /api/attendances/course/{courseId}
GET /api/attendances/session/{id}/stats
GET /api/attendances/session/{id}/status
PUT /api/attendances/edit/{id}
GET /api/attendances/{sessionId}/stats/pdf
│
Affichage:
├─ Liste présences (by session)
│  ├─ Filtres:
│  │  ├─ By course*
│  │  ├─ By session
│  │  ├─ By status (all|present|absent|late)
│  │  └─ Date range
│  │
│  └─ Table:
│     ├─ Student name
│     ├─ Status (present/absent/late) [editable]
│     ├─ Marked at
│     ├─ Verified badge
│     ├─ Edit button
│     └─ Delete button (admin only)
│
├─ Quick Session Stats:
│  ├─ Session info + date
│  ├─ Present: XX
│  ├─ Absent: XX
│  ├─ Late: XX
│  └─ Attendance %: XX%
│
├─ Edit Attendance Modal:
│  ├─ Student name (read-only)
│  ├─ Session info (read-only)
│  ├─ Status dropdown (present|absent|late)*
│  ├─ Verified checkbox
│  └─ Save/Cancel
│
└─ PDF Report:
   └─ Download detailed report for session
```

---

### ⚙️ Pages Admin

#### 13. **Admin Dashboard** (`/admin/dashboard`)
```
GET /api/dashboard/admin
│
Affichage:
├─ Statistiques Système:
│  ├─ Total students
│  ├─ Total teachers
│  ├─ Total courses
│  ├─ Total departments
│  ├─ Total sessions
│  ├─ Total present records
│  ├─ Total absent records
│  └─ Global attendance %
│
├─ Cards:
│  ├─ User Management (→ /admin/users)
│  ├─ Departments (→ /admin/departments)
│  ├─ Courses (→ /admin/courses)
│  ├─ Sessions (→ /admin/sessions)
│  ├─ Enrollments (→ /admin/enrollments)
│  └─ Attendance (→ /admin/attendance)
│
├─ Charts:
│  ├─ User distribution (pie: students/teachers/admins)
│  ├─ Attendance trend (line chart)
│  ├─ Courses per department (bar chart)
│  └─ Recent sessions
│
└─ Recent Activity:
   └─ Latest 10 actions in system
```

#### 14. **Admin - Users** (`/admin/users`)
```
GET /api/users/all
GET /api/users/{id}
POST /api/users/create-user
PUT /api/users/{id}
DELETE /api/users/{id}
│
Affichage:
├─ Table users:
│  ├─ Full name
│  ├─ Email
│  ├─ Role badge (admin|teacher|student)
│  ├─ Created date
│  └─ Actions (view, edit, delete)
│
├─ Filtres:
│  ├─ By role
│  ├─ By department (if applicable)
│  ├─ Search by name/email
│  └─ Date range
│
├─ User Detail Modal:
│  ├─ Full infos
│  ├─ Photo/Avatar
│  ├─ Courses (if teacher/student)
│  ├─ Edit & Delete buttons
│  └─ Created/Updated timestamps
│
├─ Create User Form:
│  ├─ Full name*
│  ├─ Email*
│  ├─ Password*
│  ├─ Confirm password*
│  ├─ Role (admin|teacher|student)*
│  ├─ Photo URL (optional)
│  └─ Submit/Cancel
│
├─ Edit User Form:
│  ├─ Full name
│  ├─ Email
│  ├─ Password (optional - if change)
│  ├─ Photo URL
│  └─ Submit/Cancel
│
└─ Delete Confirmation:
   └─ Are you sure? (irreversible action)
```

#### 15. **Admin - Departments** (`/admin/departments`)
```
GET /api/departments/all
GET /api/departments/{id}
POST /api/departments/create
PUT /api/departments/edit/{id}
DELETE /api/departments/delete/{id}
│
Affichage:
├─ List/Table:
│  ├─ Department name
│  ├─ Description (preview)
│  ├─ Courses count
│  └─ Actions (view, edit, delete)
│
├─ Create Department Form:
│  ├─ Name*
│  ├─ Description (textarea)
│  └─ Submit/Cancel
│
├─ Edit Department Form:
│  ├─ Same as create
│  └─ Delete button
│
└─ Department Detail:
   ├─ Infos
   ├─ Courses list
   └─ Related statistics
```

#### 16. **Admin - Courses** (`/admin/courses`)
```
(Similar to Teacher Courses but with full access)

GET /api/courses/all
GET /api/courses/{id}
POST /api/courses/create
PUT /api/courses/{id}
DELETE /api/courses/{id}
│
Differences from teacher:
├─ Can see ALL courses (not just own)
├─ Can assign teacher to any course
├─ Can delete any course
└─ Can view all course analytics
```

#### 17. **Admin - Sessions** (`/admin/sessions`)
```
(Similar to Teacher Sessions but with full access)

GET /api/sessions/course/{courseId}
GET /api/sessions/details/{id}
POST /api/sessions/create
PUT /api/sessions/edit/{id}
DELETE /api/sessions/delete/{id}
│
Differences from teacher:
├─ Can see ALL sessions
├─ Can create for any course
├─ Can delete any session
└─ Can view all attendance records
```

#### 18. **Admin - Enrollments** (`/admin/enrollments`)
```
GET /api/enrollments/all
GET /api/enrollments/{id}
POST /api/enrollments/create
DELETE /api/enrollments/delete/{id}
│
Affichage:
├─ Table:
│  ├─ Student name & ID
│  ├─ Course name & code
│  ├─ Enrolled date
│  └─ Actions (view, delete)
│
├─ Create Enrollment Form:
│  ├─ Student (select dropdown)*
│  ├─ Course (select dropdown)*
│  ├─ Confirm if student already enrolled
│  └─ Submit/Cancel
│
└─ Bulk Enroll (optionnel):
   ├─ Select multiple students
   ├─ Select course
   └─ Enroll all
```

#### 19. **Admin - Attendance** (`/admin/attendance`)
```
(Similar to Teacher Attendance but with full access)

GET /api/attendances/session/{sessionId}
GET /api/attendances/student/{studentId}
GET /api/attendances/course/{courseId}
PUT /api/attendances/edit/{id}
DELETE /api/attendances/delete/{id}
│
Differences:
├─ Can see attendance for ALL courses
├─ Can delete attendance records
├─ Can view any student's history
└─ Full analytics across system
```

---

## 🔌 ENDPOINTS BACKEND DÉTAILLÉS

### 📍 Authentication (`/api/auth`)

| Endpoint | Method | Auth | Description | Frontend Usage |
|----------|--------|------|-------------|----------------|
| `/register` | POST | ❌ | Créer compte | Register page |
| `/login` | POST | ❌ | Connecter utilisateur | Login page |
| `/refresh` | POST | ❌ | Rafraîchir token | Auto on 401 |
| `/logout` | POST | ✅ | Déconnecter | Logout action |

### 👤 Users (`/api/users`)

| Endpoint | Method | Auth | Role | Description | Frontend Usage |
|----------|--------|------|------|-------------|----------------|
| `/me` | GET | ✅ | All | Profil connecté | Profile page |
| `/me` | PUT | ✅ | All | Modifier profil | Profile edit |
| `/all` | GET | ✅ | Admin | Tous les users | Admin Users list |
| `/{id}` | GET | ✅ | Admin | User par ID | Admin User detail |
| `/{id}` | PUT | ✅ | Admin | Modifier user | Admin User edit |
| `/{id}` | DELETE | ✅ | Admin | Supprimer user | Admin delete action |
| `/create-user` | POST | ✅ | Admin | Créer user | Admin create form |

### 📚 Courses (`/api/courses`)

| Endpoint | Method | Auth | Role | Description | Frontend Usage |
|----------|--------|------|------|-------------|----------------|
| `/all` | GET | ✅ | All | Tous les cours | Courses list |
| `/{id}` | GET | ✅ | All | Cours détail | Course detail |
| `/{id}` | PUT | ✅ | Teacher/Admin | Modifier cours | Edit course |
| `/{id}` | DELETE | ✅ | Teacher/Admin | Supprimer cours | Delete course |
| `/create` | POST | ✅ | Teacher/Admin | Créer cours | Create course |

### 🗓️ Sessions (`/api/sessions`)

| Endpoint | Method | Auth | Role | Description | Frontend Usage |
|----------|--------|------|------|-------------|----------------|
| `/course/{courseId}` | GET | ✅ | All | Sessions d'un cours | View sessions |
| `/details/{id}` | GET | ✅ | All | Session détail | Session detail |
| `/create` | POST | ✅ | Teacher/Admin | Créer session | Create session |
| `/edit/{id}` | PUT | ✅ | Teacher/Admin | Modifier session | Edit session |
| `/delete/{id}` | DELETE | ✅ | Admin | Supprimer session | Delete session |
| `/{id}/qr` | GET | ✅ | Teacher/Admin | QR payload | Display QR code |
| `/{id}/qr/regenerate` | PATCH | ✅ | Teacher/Admin | Régénérer QR | Regenerate QR |

### ✅ Attendances (`/api/attendances`)

| Endpoint | Method | Auth | Role | Description | Frontend Usage |
|----------|--------|------|------|-------------|----------------|
| `/mark` | POST | ✅ | Student | Marquer présence | Mark attendance |
| `/session/{sessionId}` | GET | ✅ | Teacher/Admin | Présences session | View attendance |
| `/session/{id}/status` | GET | ✅ | Teacher/Admin | Stats rapides | Quick status |
| `/session/{id}/stats` | GET | ✅ | Teacher/Admin | Stats détaillées | Detailed stats |
| `/student/{studentId}` | GET | ✅ | Teacher/Admin/Own | Historique étudiant | Student history |
| `/course/{courseId}` | GET | ✅ | Teacher/Admin | Présences cours | Course attendance |
| `/edit/{id}` | PUT | ✅ | Teacher/Admin | Corriger présence | Edit attendance |
| `/delete/{id}` | DELETE | ✅ | Admin | Supprimer présence | Delete attendance |
| `/{sessionId}/stats/pdf` | GET | ✅ | Teacher/Admin | Rapport PDF | Download PDF |

### 📋 Enrollments (`/api/enrollments`)

| Endpoint | Method | Auth | Role | Description | Frontend Usage |
|----------|--------|------|------|-------------|----------------|
| `/all` | GET | ✅ | Admin | Toutes inscriptions | Admin list |
| `/{id}` | GET | ✅ | Admin | Inscription détail | Admin detail |
| `/create` | POST | ✅ | Admin | Inscrire étudiant | Enroll student |
| `/delete/{id}` | DELETE | ✅ | Admin | Désinscrire | Unenroll |
| `/my-courses` | GET | ✅ | Student | Mes cours | My courses |

### 🏫 Departments (`/api/departments`)

| Endpoint | Method | Auth | Role | Description | Frontend Usage |
|----------|--------|------|------|-------------|----------------|
| `/all` | GET | ✅ | Admin | Tous depts | Admin list |
| `/{id}` | GET | ✅ | Admin | Dept détail | Admin detail |
| `/create` | POST | ✅ | Admin | Créer dept | Create dept |
| `/edit/{id}` | PUT | ✅ | Admin | Modifier dept | Edit dept |
| `/delete/{id}` | DELETE | ✅ | Admin | Supprimer dept | Delete dept |

### 🔔 Notifications (`/api/notifications`)

| Endpoint | Method | Auth | Description | Frontend Usage |
|----------|--------|------|-------------|----------------|
| `/me` | GET | ✅ | Mes notifications | Notifications list |
| `/mark-as-read/{id}` | PATCH | ✅ | Marquer comme lu | Mark read action |
| `/{id}` | DELETE | ✅ | Supprimer notif | Delete notification |
| `/clear` | DELETE | ✅ | Effacer toutes notifs | Clear all action |

### 📊 Dashboard (`/api/dashboard`)

| Endpoint | Method | Auth | Role | Description | Frontend Usage |
|----------|--------|------|------|-------------|----------------|
| `/admin` | GET | ✅ | Admin | Stats admin | Admin dashboard |
| `/teacher` | GET | ✅ | Teacher | Stats prof | Teacher dashboard |
| `/student` | GET | ✅ | Student | Stats étudiant | Student dashboard |

---

## 📁 STRUCTURE DES FICHIERS

### 1. Configuration & Points d'Entrée

**`vite.config.js`**
```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
  define: {
    // Allow env vars
  }
})
```

**`.env.local`** (exemple)
```
VITE_API_URL=http://localhost:4000
VITE_APP_NAME=Smart Presence
```

### 2. API Client (`src/api/client.js`)

**Current:** OK, mais à améliorer

Améliorations nécessaires:
```javascript
// Intercepteur pour token refresh automatique
// Gestion centralisée des erreurs
// Retry logic pour requêtes échouées
// Type hints pour meilleur DX
```

### 3. Services API (dans `src/api/`)

Exemple structure:

**`src/api/auth.js`**
```javascript
import client from './client.js'

export const login = async (email, password) => {
  return client.request('/api/auth/login', {
    method: 'POST',
    body: { email, password }
  })
}

export const register = async (userData) => {
  return client.request('/api/auth/register', {
    method: 'POST',
    body: userData
  })
}

// ... refresh, logout
```

**`src/api/courses.js`**
```javascript
import client from './client.js'

export const getCourses = async (token) => {
  return client.request('/api/courses/all', { token })
}

export const getCourseById = async (id, token) => {
  return client.request(`/api/courses/${id}`, { token })
}

export const createCourse = async (data, token) => {
  return client.request('/api/courses/create', {
    method: 'POST',
    body: data,
    token
  })
}

export const updateCourse = async (id, data, token) => {
  return client.request(`/api/courses/${id}`, {
    method: 'PUT',
    body: data,
    token
  })
}

export const deleteCourse = async (id, token) => {
  return client.request(`/api/courses/${id}`, {
    method: 'DELETE',
    token
  })
}
```

**`src/api/attendances.js`**
```javascript
import client from './client.js'

export const markAttendance = async (formData, token) => {
  // formData = FormData() with multipart/form-data
  // Include: session_id, qr_code_token, latitude, longitude, selfie file
  
  const config = {
    method: 'POST',
    url: '/api/attendances/mark',
    headers: { 'Authorization': `Bearer ${token}` },
    data: formData
  }
  
  return client.instance.request(config)
}

export const getSessionAttendances = async (sessionId, token) => {
  return client.request(`/api/attendances/session/${sessionId}`, { token })
}

export const getSessionStats = async (sessionId, token) => {
  return client.request(`/api/attendances/session/${sessionId}/stats`, { token })
}

export const downloadPDF = async (sessionId, token) => {
  // Return blob pour download
  const config = {
    method: 'GET',
    url: `/api/attendances/${sessionId}/stats/pdf`,
    headers: { 'Authorization': `Bearer ${token}` },
    responseType: 'blob'
  }
  
  return client.instance.request(config)
}

// ... autres endpoints
```

---

## 🔐 RECOMMANDATIONS DE SÉCURITÉ

### 1️⃣ Gestion des Tokens

```javascript
// ✅ LocalStorage pour persistence (OK pour JWT)
localStorage.setItem('auth', JSON.stringify({
  user: { id, email, role },
  accessToken: token,
  refreshToken: refreshToken
}))

// ✅ Inclure automatiquement dans headers
const config = {
  headers: {
    'Authorization': `Bearer ${accessToken}`
  }
}

// ✅ Rafraîchir automatiquement sur 401
// Intercepteur axios:
instance.interceptors.response.use(
  response => response,
  async error => {
    if (error.response?.status === 401) {
      // Appeler /api/auth/refresh
      // Mettre à jour tokens
      // Retry requête originale
    }
  }
)
```

### 2️⃣ Routes Protégées

```javascript
// ✅ ProtectedRoute: vérifie si authentifié
const ProtectedRoute = ({ children }) => {
  const { user, accessToken } = useAuth()
  
  if (!user || !accessToken) {
    return <Navigate to="/login" replace />
  }
  
  return children
}

// ✅ RoleRoute: vérifie le rôle
const RoleRoute = ({ children, requiredRole }) => {
  const { user } = useAuth()
  
  if (!user || user.role !== requiredRole) {
    return <Navigate to="/unauthorized" replace />
  }
  
  return children
}
```

### 3️⃣ Validation Formulaires

```javascript
// ✅ Validation côté client avant submission
const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return regex.test(email)
}

const validatePassword = (password) => {
  return password.length >= 8
}

// ✅ Afficher erreurs de validation
// ✅ Désactiver submit si invalide
```

### 4️⃣ Gestion Erreurs

```javascript
// ✅ Gestion centralisée erreurs API
const handleError = (error) => {
  if (error.response?.status === 401) {
    // Token expiré → logout
  } else if (error.response?.status === 403) {
    // Forbidden → afficher unauthorized page
  } else if (error.response?.status === 404) {
    // Not found
  } else if (error.response?.data?.error) {
    // Error message from backend
    return error.response.data.error
  } else {
    // Network error
    return 'Erreur réseau'
  }
}
```

### 5️⃣ Permissions par Rôle

```javascript
// ✅ Vérifier permissions avant afficher/activer UI
const canCreateCourse = (role) => ['teacher', 'admin'].includes(role)
const canViewAllUsers = (role) => role === 'admin'
const canEditUser = (role, targetUserId, currentUserId) => {
  return role === 'admin' || targetUserId === currentUserId
}

// ✅ Utiliser dans les composants
{canViewAllUsers(user.role) && <Link to="/admin/users" />}
```

### 6️⃣ Scan QR Sécurisé

```javascript
// ✅ Vérifier token QR avant submission
const scanQR = (qrData) => {
  // QR contains: { sessionId, qr_code_token }
  // Backend valide le token avec session
}

// ✅ Géolocalisation (optionnel mais utile)
navigator.geolocation.getCurrentPosition(position => {
  const { latitude, longitude } = position.coords
  // Inclure dans request /api/attendances/mark
})

// ✅ Selfie optional mais recommandée
// Pour prévenir fraude
```

---

## ✨ FONCTIONNALITÉS AVANCÉES (OPTIONNEL)

### 1. Notifications Temps Réel (WebSocket)
```javascript
// Socket.io pour notifications push
// Session reminder 15 min avant
// Attendance confirmation immédiat
```

### 2. Analytics & Charts
```javascript
// Chart.js ou Recharts
// Graphs attendance trends
// Department stats
```

### 3. Export Données
```javascript
// PDF reports (déjà implémenté backend)
// CSV export
// Excel download
```

### 4. Dark Mode Toggle
```javascript
// localStorage: theme preference
// Tailwind dark: mode
```

### 5. Internationalization (i18n)
```javascript
// Support français/anglais
// i18next library
```

---

## 🎯 PROCHAINES ÉTAPES

### Phase 1: Infrastructure (Fondations)
- [x] Analyser backend
- [ ] Configurer instance Axios centralisée
- [ ] Implémenter AuthContext + ProtectedRoute
- [ ] Créer pages Login/Register
- [ ] Configurer localStorage tokens

### Phase 2: Pages Communes
- [ ] Profile page
- [ ] Notifications page
- [ ] Sidebar/Header navigation

### Phase 3: Student Features
- [ ] Dashboard étudiant
- [ ] My Courses page
- [ ] QR Scanner
- [ ] Attendance History

### Phase 4: Teacher Features
- [ ] Dashboard prof
- [ ] Manage Courses
- [ ] Manage Sessions
- [ ] View Attendance
- [ ] QR Generation
- [ ] PDF Reports

### Phase 5: Admin Features
- [ ] Dashboard admin
- [ ] User Management
- [ ] Department Management
- [ ] Enrollment Management
- [ ] Full Analytics

### Phase 6: Polish
- [ ] Design refinement
- [ ] Performance optimization
- [ ] Error handling
- [ ] Loading states
- [ ] Empty states
- [ ] Dark mode theme

---

## 📝 NOTES IMPORTANTES

⚠️ **Backend port:** `http://localhost:4000` (check dans openapi.json)

⚠️ **Auth par JWT:** Tous endpoints (sauf `/register`, `/login`) nécessitent `Authorization: Bearer <token>`

⚠️ **Multipart pour attendances:** POST `/api/attendances/mark` utilise `multipart/form-data` pour le selfie

⚠️ **QR Code payload:** `{ sessionId, qr_code_token }` - le token est validé backend pour sécurité

⚠️ **Gestion rôles:** Frontend doit vérifier rôle pour afficher/masquer UI, mais backend renforce les permissions

⚠️ **Refresh Token:** À implémenter automatiquement sur 401 pour transparence utilisateur

---

## 🙏 RÉSUMÉ POUR COMMENCER

1. **Créer les API services** dans `src/api/` (1 fichier par module)
2. **Améliorer AuthContext** avec refresh token logic
3. **Créer ProtectedRoute & RoleRoute** components
4. **Implémenter Dashboard pages** selon le rôle
5. **Créer les formulaires** CRUD
6. **Ajouter QR scanner** pour étudiants
7. **Ajouter charts** pour statistiques
8. **Polir UI/UX** avec Tailwind

Cette architecture est **scalable, maintenable et sécurisée**.

Bonne chance! 🚀
