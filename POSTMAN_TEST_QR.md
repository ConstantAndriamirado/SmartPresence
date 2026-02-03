# Test Postman - QR Code Attendance Marking

## Prérequis
1. Avoir un token JWT valide d'un étudiant
2. Connaître l'ID d'une session active
3. Connaître le QR token de cette session

## Étapes pour obtenir les données de test

### 1. S'authentifier comme étudiant
```
POST http://192.168.137.1:4000/api/auth/login
Content-Type: application/json

{
  "email": "student@example.com",
  "password": "password123"
}
```

**Réponse (garder le `accessToken`):**
```json
{
  "data": {
    "user": { "id": 1, "email": "student@example.com", "role": "student" },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "..."
  }
}
```

### 2. Obtenir une session active (en tant qu'étudiant inscrit)
```
GET http://192.168.137.1:4000/api/sessions
Authorization: Bearer {accessToken}
```

**Récupérer l'ID d'une session:**
```json
{
  "data": [
    {
      "id": 2,
      "name": "Course Session 1",
      "course_id": 1,
      "start_time": "2026-02-01T09:00:00Z",
      "end_time": "2026-02-01T11:00:00Z",
      ...
    }
  ]
}
```

### 3. Générer un QR code pour la session (en tant qu'enseignant)
```
GET http://192.168.137.1:4000/api/sessions/{sessionId}/qr
Authorization: Bearer {teacherToken}
```

**Réponse (garder le `token`):**
```json
{
  "data": {
    "id": 1,
    "token": "abc123xyz789...",
    "generated_at": "2026-02-01T08:00:00Z",
    "expires_at": "2026-02-01T12:00:00Z"
  }
}
```

## ⭐ TEST POSTMAN - Marquer la Présence

### Configuration
- **Method:** POST
- **URL:** `http://192.168.137.1:4000/api/attendances/mark`
- **Headers:**
  ```
  Authorization: Bearer {studentAccessToken}
  Content-Type: multipart/form-data
  ```

### Body (form-data)

| Key | Type | Value |
|-----|------|-------|
| `session_id` | text | `2` |
| `qr_code_token` | text | `abc123xyz789...` |
| `status` | text | `present` |
| `latitude` | text | `48.8566` (optionnel) |
| `longitude` | text | `2.3522` (optionnel) |

### Test avec valeurs complètes

```
POST http://192.168.137.1:4000/api/attendances/mark
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: multipart/form-data

session_id: 2
qr_code_token: abc123xyz789
status: present
latitude: 48.8566
longitude: 2.3522
```

### Test sans géolocalisation (geolocation échouée)

```
POST http://192.168.137.1:4000/api/attendances/mark
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: multipart/form-data

session_id: 2
qr_code_token: abc123xyz789
status: present
latitude: (laisser vide)
longitude: (laisser vide)
```

### Réponse attendue (Succès - 201)

```json
{
  "data": {
    "id": 1,
    "session_id": 2,
    "student_id": 1,
    "status": "present",
    "check_in_time": "2026-02-01T09:15:00Z",
    "latitude": 48.8566,
    "longitude": 2.3522,
    "selfie_url": null
  }
}
```

### Réponses possibles d'erreur

| Erreur | Code | Cause |
|--------|------|-------|
| `session_id must be an integer` | 400 | session_id n'est pas un nombre |
| `Invalid latitude or longitude` | 400 | latitude/longitude mal formatées |
| `Session not found` | 400 | Session n'existe pas |
| `Invalid QR code` | 400 | Le QR token ne correspond pas |
| `You are not enrolled in this course` | 400 | Étudiant pas inscrit au cours |
| `Session is not currently active` | 400 | Session en dehors de son horaire |
| `You are too far from the class location` | 400 | Distance > 100m |
| `Unauthorized` | 401 | Token expiré ou invalide |
| `Forbidden` | 403 | Rôle utilisateur n'est pas "student" |

---

## Étapes à vérifier

1. ✅ Vérifier que `session_id` est envoyé en tant que nombre
2. ✅ Vérifier que `qr_code_token` correspond au token généré
3. ✅ Vérifier que l'étudiant est inscrit au cours
4. ✅ Vérifier que la session est active (entre start_time et end_time)
5. ✅ Vérifier que les coordonnées sont valides ou omises
6. ✅ Vérifier que le header `Authorization` contient un token JWT valide
