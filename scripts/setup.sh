#!/bin/bash

# Script de setup para MediTriage AI
# Este script configura el proyecto completo

set -e

echo "🏥 MediTriage AI - Setup Script"
echo "================================"
echo ""

# Verificar Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js no está instalado. Por favor instala Node.js 18+ primero."
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js versión 18+ es requerida. Tienes versión $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) detectado"
echo ""

# Setup Backend
echo "📦 Configurando Backend..."
cd backend

if [ ! -f .env ]; then
    echo "📝 Creando archivo .env..."
    cp .env.example .env
    echo "⚠️  IMPORTANTE: Edita backend/.env y agrega tu ANTHROPIC_API_KEY"
else
    echo "✅ Archivo .env ya existe"
fi

echo "📥 Instalando dependencias del backend..."
npm install

echo "🗄️  Inicializando base de datos..."
npm run init-db

cd ..

# Setup Frontend
echo ""
echo "📦 Configurando Frontend..."
cd frontend

if [ ! -f .env ]; then
    echo "📝 Creando archivo .env..."
    cp .env.example .env
else
    echo "✅ Archivo .env ya existe"
fi

echo "📥 Instalando dependencias del frontend..."
npm install

cd ..

echo ""
echo "✅ Setup completado!"
echo ""
echo "📋 Próximos pasos:"
echo "1. Editar backend/.env y agregar tu ANTHROPIC_API_KEY"
echo "2. Ejecutar './scripts/start.sh' para iniciar la aplicación"
echo ""
echo "🔗 Enlaces útiles:"
echo "   - Documentación: ./docs/"
echo "   - API Docs: ./docs/API.md"
echo "   - Deployment: ./docs/DEPLOYMENT.md"
