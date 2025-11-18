#!/bin/bash

# Script para probar la API de MediTriage AI

API_URL="${API_URL:-http://localhost:3001/api}"

echo "🧪 Probando API de MediTriage AI"
echo "Base URL: $API_URL"
echo ""

# Health check
echo "1️⃣  Health Check..."
HEALTH=$(curl -s "${API_URL%/api}/health")
echo $HEALTH | jq '.' 2>/dev/null || echo $HEALTH
echo ""

# Registro
echo "2️⃣  Registro de usuario..."
REGISTER_RESPONSE=$(curl -s -X POST $API_URL/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@hospital.com",
    "password": "test123456",
    "institutionName": "Hospital de Prueba",
    "institutionType": "hospital",
    "country": "AR"
  }')

TOKEN=$(echo $REGISTER_RESPONSE | jq -r '.token' 2>/dev/null)

if [ "$TOKEN" != "null" ] && [ ! -z "$TOKEN" ]; then
    echo "✅ Registro exitoso"
    echo "Token: ${TOKEN:0:20}..."
else
    echo "❌ Error en registro"
    echo $REGISTER_RESPONSE | jq '.' 2>/dev/null || echo $REGISTER_RESPONSE
    echo ""

    # Intentar login si el usuario ya existe
    echo "Intentando login..."
    LOGIN_RESPONSE=$(curl -s -X POST $API_URL/auth/login \
      -H "Content-Type: application/json" \
      -d '{
        "email": "test@hospital.com",
        "password": "test123456"
      }')

    TOKEN=$(echo $LOGIN_RESPONSE | jq -r '.token' 2>/dev/null)
    if [ "$TOKEN" != "null" ] && [ ! -z "$TOKEN" ]; then
        echo "✅ Login exitoso"
        echo "Token: ${TOKEN:0:20}..."
    fi
fi

echo ""

# Iniciar triage
echo "3️⃣  Iniciando sesión de triage..."
TRIAGE_START=$(curl -s -X POST $API_URL/triage/start \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "chiefComplaint": "Dolor de cabeza intenso desde hace 3 horas",
    "patientAge": 35,
    "patientGender": "femenino"
  }')

SESSION_ID=$(echo $TRIAGE_START | jq -r '.sessionId' 2>/dev/null)

if [ "$SESSION_ID" != "null" ] && [ ! -z "$SESSION_ID" ]; then
    echo "✅ Sesión iniciada"
    echo "Session ID: $SESSION_ID"
    echo ""
    echo "Mensaje de IA:"
    echo $TRIAGE_START | jq -r '.message' 2>/dev/null
else
    echo "❌ Error iniciando triage"
    echo $TRIAGE_START | jq '.' 2>/dev/null || echo $TRIAGE_START
fi

echo ""

# Dashboard stats (solo si tenemos token)
if [ "$TOKEN" != "null" ] && [ ! -z "$TOKEN" ]; then
    echo "4️⃣  Obteniendo estadísticas del dashboard..."
    STATS=$(curl -s -X GET $API_URL/stats/dashboard \
      -H "Authorization: Bearer $TOKEN")

    echo $STATS | jq '.overview' 2>/dev/null || echo "❌ Error obteniendo stats"
fi

echo ""
echo "✅ Pruebas completadas"
