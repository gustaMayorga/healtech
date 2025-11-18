# Documentación de API - MediTriage AI

Base URL: `http://localhost:3001/api`

## Autenticación

La mayoría de los endpoints requieren un token JWT en el header:

```
Authorization: Bearer <token>
```

## Endpoints

### Auth

#### POST /auth/register

Registrar nueva institución.

**Body:**
```json
{
  "email": "hospital@example.com",
  "password": "password123",
  "institutionName": "Hospital Central",
  "institutionType": "hospital",
  "country": "AR"
}
```

**Response:**
```json
{
  "message": "Usuario registrado exitosamente",
  "token": "eyJhbGc...",
  "user": {
    "id": 1,
    "email": "hospital@example.com",
    "institutionName": "Hospital Central"
  }
}
```

#### POST /auth/login

Iniciar sesión.

**Body:**
```json
{
  "email": "hospital@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Login exitoso",
  "token": "eyJhbGc...",
  "user": {
    "id": 1,
    "email": "hospital@example.com",
    "institutionName": "Hospital Central"
  }
}
```

### Triage

#### POST /triage/start

Iniciar nueva sesión de triage (público o autenticado).

**Body:**
```json
{
  "chiefComplaint": "Dolor de cabeza intenso",
  "patientAge": 35,
  "patientGender": "femenino"
}
```

**Response:**
```json
{
  "sessionId": "uuid-here",
  "message": "Hola, voy a ayudarte a evaluar tus síntomas...",
  "evaluation": null
}
```

#### POST /triage/continue

Continuar conversación de triage.

**Body:**
```json
{
  "sessionId": "uuid-here",
  "message": "Comenzó hace 3 horas"
}
```

**Response:**
```json
{
  "sessionId": "uuid-here",
  "message": "¿El dolor es constante o intermitente?",
  "evaluation": null,
  "isComplete": false
}
```

Cuando la evaluación está completa:

```json
{
  "sessionId": "uuid-here",
  "message": "Basado en tus síntomas...",
  "evaluation": {
    "urgency": "URGENTE",
    "recommendation": "Debes consultar con un médico en las próximas 2-4 horas...",
    "symptoms": ["dolor de cabeza", "náuseas"],
    "confidence": 0.85
  },
  "isComplete": true
}
```

#### GET /triage/sessions

Listar sesiones (requiere autenticación).

**Query params:**
- `limit` (opcional): número de resultados (default: 50)
- `offset` (opcional): paginación (default: 0)

**Response:**
```json
{
  "sessions": [...],
  "total": 100,
  "limit": 50,
  "offset": 0
}
```

#### GET /triage/session/:sessionId

Obtener detalles de una sesión específica (requiere autenticación).

**Response:**
```json
{
  "id": "uuid-here",
  "patient_age": 35,
  "patient_gender": "femenino",
  "chief_complaint": "Dolor de cabeza intenso",
  "urgency_level": "URGENTE",
  "recommendation": "...",
  "conversation_history": [...],
  "created_at": "2024-01-15T10:30:00Z",
  "completed_at": "2024-01-15T10:35:00Z"
}
```

### Stats

Todos los endpoints de stats requieren autenticación.

#### GET /stats/dashboard

Obtener estadísticas del dashboard.

**Response:**
```json
{
  "overview": {
    "totalSessions": 150,
    "completedSessions": 140,
    "todaySessions": 12,
    "weekSessions": 85,
    "todayCritical": 2,
    "avgConfidence": "0.87"
  },
  "urgencyDistribution": [
    { "urgency_level": "CRÍTICO", "count": 10 },
    { "urgency_level": "URGENTE", "count": 45 },
    { "urgency_level": "NO_URGENTE", "count": 85 }
  ],
  "topSymptoms": [
    { "symptom_name": "dolor de cabeza", "count": 30 },
    { "symptom_name": "fiebre", "count": 25 }
  ],
  "dailyTrend": [
    { "date": "2024-01-10", "count": 15 },
    { "date": "2024-01-11", "count": 18 }
  ]
}
```

#### GET /stats/period

Obtener estadísticas por período.

**Query params:**
- `startDate`: fecha inicio (YYYY-MM-DD)
- `endDate`: fecha fin (YYYY-MM-DD)

**Response:**
```json
{
  "sessions": [
    {
      "date": "2024-01-10",
      "urgency_level": "CRÍTICO",
      "count": 3
    }
  ]
}
```

## Códigos de Error

- `400` - Bad Request (parámetros faltantes o inválidos)
- `401` - Unauthorized (token faltante o inválido)
- `403` - Forbidden (token expirado)
- `404` - Not Found (recurso no encontrado)
- `409` - Conflict (ej: email ya registrado)
- `500` - Internal Server Error

## Rate Limiting

Actualmente no hay rate limiting implementado. Se recomienda implementarlo en producción.

## Ejemplo de uso con cURL

```bash
# Registro
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@hospital.com","password":"test123","institutionName":"Test Hospital"}'

# Login
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@hospital.com","password":"test123"}'

# Iniciar triage
curl -X POST http://localhost:3001/api/triage/start \
  -H "Content-Type: application/json" \
  -d '{"chiefComplaint":"Dolor de cabeza","patientAge":30,"patientGender":"masculino"}'
```
