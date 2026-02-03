# 🚀 QUICK START - DÉMARRAGE EN 30 MINUTES

## ⏱️ Timer: 30 minutes pour démarrer

Cet article est un guide ultra-rapide pour lancer votre développement.

---

## ✅ STEP 1: Lire le Résumé (5 min)

Ouvrir et lire: **RESUME_EXECUTIF.md**

Points clés:
- 44 endpoints à consommer
- 19 pages à créer
- 3 rôles: admin, teacher, student
- ~4 semaines de développement
- Tech: React, Vite, Axios, Tailwind

---

## ✅ STEP 2: Setup Initial (10 min)

### 2.1 Installer dépendances
```bash
cd SmartPresenceClient
npm install axios react-router-dom
npm install -D tailwindcss postcss autoprefixer
```

### 2.2 Créer fichier `.env.local`
```bash
VITE_API_URL=http://localhost:4000
VITE_APP_NAME=Smart Presence
```

### 2.3 Vérifier configuration
```bash
npm run dev
# Devrait être sur http://localhost:5173
```

### 2.4 Tester backend
```bash
curl http://localhost:4000/api/courses/all
# Devrait retourner []
```

---

## ✅ STEP 3: Copier Code de Base (10 min)

### 3.1 Créer `src/api/client.js`

Copier de SNIPPETS_CODE.md → Section "API CLIENT AMÉLIORÉ"

```bash
# Après copie, devrait avoir:
src/api/client.js (250 lignes)
```

### 3.2 Créer `src/context/AuthContext.jsx`

Copier de SNIPPETS_CODE.md → Section "CONTEXT AUTH AMÉLIORÉ"

```bash
# Après copie, devrait avoir:
src/context/AuthContext.jsx (80 lignes)
```

### 3.3 Créer `src/hooks/useAuth.js`

Copier de SNIPPETS_CODE.md → Section "HOOKS ESSENTIELS"

```bash
# Après copie, devrait avoir:
src/hooks/useAuth.js (10 lignes)
```

### 3.4 Créer `src/components/auth/ProtectedRoute.jsx`

Copier de SNIPPETS_CODE.md → Section "ROUTES PROTÉGÉES"

```bash
# Après copie:
src/components/auth/ProtectedRoute.jsx
```

---

## ✅ STEP 4: Modifier App.jsx (3 min)

### 4.1 Remplacer entièrement `src/App.jsx`

Copier de SNIPPETS_CODE.md → Section "APP.JSX PRINCIPAL"

```javascript
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
// ... reste du code
```

### 4.2 Créer `src/routes/AppRoutes.jsx`

Copier de SNIPPETS_CODE.md → Section "ROUTES COMPLÈTES"

---

## ✅ STEP 5: Lancer et Tester (2 min)

```bash
npm run dev
```

**Attendu:** 
- App démarre sans erreurs
- Pas de erreurs console (sauf warnings)
- Peut naviguer vers /login

---

## 🎉 SUCCÈS!

Vous êtes maintenant prêt à commencer!

### Prochaine étape:
**Voir CHECKLIST_IMPLEMENTATION.md → Phase 1: Authentification**

---

## 📖 STRUCTURE DE FICHIERS APRÈS STEP 4

```
SmartPresenceClient/
├── .env.local (nouveau)
├── src/
│   ├── api/
│   │   └── client.js (nouveau)
│   ├── components/
│   │   └── auth/
│   │       └── ProtectedRoute.jsx (nouveau)
│   ├── context/
│   │   └── AuthContext.jsx (modifié)
│   ├── hooks/
│   │   └── useAuth.js (nouveau)
│   ├── routes/
│   │   └── AppRoutes.jsx (nouveau)
│   ├── App.jsx (modifié)
│   └── main.jsx
└── package.json
```

---

## ⚡ COMMANDES UTILES

```bash
# Installer dépendances
npm install

# Développement
npm run dev

# Build
npm run build

# Preview build
npm run preview

# Tester backend
curl http://localhost:4000/api/auth/login -X POST -H "Content-Type: application/json" -d '{"email":"test@test.com","password":"test"}'
```

---

## 🔗 FICHIERS DE RÉFÉRENCE

| Besoin | Fichier |
|--------|---------|
| Vue d'ensemble | RESUME_EXECUTIF.md |
| Architecture | ARCHITECTURE_FRONTEND_COMPLETE.md |
| API Technique | GUIDE_TECHNIQUE_API.md |
| Checklist | CHECKLIST_IMPLEMENTATION.md |
| Code snippets | SNIPPETS_CODE.md |
| Index complet | INDEX.md |

---

## ❓ TROUBLESHOOTING STEP 4

### Erreur: "Cannot find module 'axios'"
```bash
npm install axios
```

### Erreur: "PORT 5173 in use"
```bash
npm run dev -- --port 3000
```

### Erreur: "API connection failed"
```bash
# Vérifier backend démarre:
cd SmartPresenceServer
npm run dev
# Vérifier port 4000 (dans openapi.json)
```

### Erreur: "Module not found '@/api'"
```javascript
// Ajouter alias dans vite.config.js (voir SNIPPETS_CODE.md)
resolve: {
  alias: {
    '@': path.resolve(__dirname, './src'),
  }
}
```

---

## 📝 CHECKLIST APRÈS STEP 5

- [ ] `npm run dev` fonctionne
- [ ] Pas d'erreurs console
- [ ] App affiche sans crash
- [ ] Peut naviguer
- [ ] .env.local créé
- [ ] src/api/client.js créé
- [ ] src/context/AuthContext.jsx créé
- [ ] src/hooks/useAuth.js créé
- [ ] src/components/auth/ProtectedRoute.jsx créé
- [ ] src/routes/AppRoutes.jsx créé
- [ ] Backend fonctionne (curl test)

---

## 🎯 PROCHAINE PHASE

Quand vous êtes prêt:

1. Lire **ARCHITECTURE_FRONTEND_COMPLETE.md** complètement (45 min)
2. Lire **GUIDE_TECHNIQUE_API.md** complètement (1h)
3. Lancer **CHECKLIST_IMPLEMENTATION.md Phase 1**

---

## 💡 TIPS

- ✅ Garder cette page ouverte
- ✅ Tester chaque step avant de continuer
- ✅ Si bloqué, relire les instructions
- ✅ Si toujours bloqué, voir TROUBLESHOOTING

---

## 🚀 C'EST PARTI!

Vous avez maintenant une base solide pour développer.

**Questions?** → Voir INDEX.md pour naviguer la documentation

**Bon développement!** 🎉
