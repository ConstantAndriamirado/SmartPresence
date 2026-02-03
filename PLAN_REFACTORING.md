# Plan de Refactoring Complet - SmartPresence

## Phase 1: Diagnostic & Quick Fixes
- [ ] **1.1** Déboguer dashboard prof (aucun étudiant affiché)
- [ ] **1.2** Ajouter statut auto des sessions (à venir, en cours, terminé)

## Phase 2: Système d'Enrollment par Groupe
- [ ] **2.1** Modifier DB schema: ajouter lien groupe ↔ session
- [ ] **2.2** Retirer assignation directe étudiant-cours
- [ ] **2.3** L'attendance basée sur: étudiant → groupe → session
- [ ] **2.4** Mettre à jour les validations backend

## Phase 3: Restructure CRUD Utilisateurs
### 3.1 - Backend Database
- [ ] **3.1.1** Ajouter champs:
  - Student: `student_number` (unique, ex: "1428H"), `gender` (H/F), `group_id` (FK)
  - Teacher: `department_id` (FK), `specialization`
  - Admin: minimal
- [ ] **3.1.2** Ajouter table `Group` (id, name, department_id, class_year)
- [ ] **3.1.3** Migration Prisma

### 3.2 - Endpoints Backend CRUD
- [ ] **3.2.1** POST /admin/users/students (create student)
- [ ] **3.2.2** POST /admin/users/teachers (create teacher)
- [ ] **3.2.3** GET /admin/users (list with filters par type)
- [ ] **3.2.4** PUT /admin/users/:id (update student/teacher/admin)
- [ ] **3.2.5** DELETE /admin/users/:id
- [ ] **3.2.6** PATCH /users/password (change password - tous les rôles)
- [ ] **3.2.7** Retirer POST /auth/register

### 3.3 - Frontend CRUD Pages
- [ ] **3.3.1** AdminUsers.jsx - refactor avec tabs (Students/Teachers/Admins)
- [ ] **3.3.2** StudentForm.jsx (create/edit) - avec student_number, groupe
- [ ] **3.3.3** TeacherForm.jsx (create/edit) - avec department
- [ ] **3.3.4** ChangePassword.jsx (tous les users)
- [ ] **3.3.5** Retirer RegisterPage.jsx ou la cacher

## Phase 4: Permissions & Authorization
- [ ] **4.1** Admin peut modifier toutes les infos utilisateurs
- [ ] **4.2** Users peuvent changer leur propre mot de passe
- [ ] **4.3** Teachers ne peuvent voir que leurs sessions
- [ ] **4.4** Students ne voient que les sessions de leur groupe

## Phase 5: Testing & Cleanup
- [ ] **5.1** Tester QR scanning avec nouveau système groupe
- [ ] **5.2** Tester CRUD complet
- [ ] **5.3** Nettoyer les logs de debug

---

## Statuts Sessions (Phase 1.2)
```
à venir: now < start_time
en cours: start_time <= now <= end_time
terminé: now > end_time
```

## Système Groupe (Phase 2)
```
Student → Group ← Session
Attendance check: étudiant.group_id == session.group_id
```

---

## Commençons par?
**Phase 1.1** - Déboguer le dashboard prof (aucun étudiant)
