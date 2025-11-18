#!/bin/bash

# Script para iniciar MediTriage AI en desarrollo
# Inicia backend y frontend en paralelo

set -e

echo "🏥 Iniciando MediTriage AI..."
echo ""

# Verificar que setup se haya ejecutado
if [ ! -d "backend/node_modules" ] || [ ! -d "frontend/node_modules" ]; then
    echo "❌ Dependencias no instaladas. Ejecuta './scripts/setup.sh' primero."
    exit 1
fi

# Verificar ANTHROPIC_API_KEY
if ! grep -q "ANTHROPIC_API_KEY=sk-ant-" backend/.env 2>/dev/null; then
    echo "⚠️  WARNING: ANTHROPIC_API_KEY no configurada en backend/.env"
    echo "   La aplicación no funcionará correctamente sin una API key válida."
    echo "   Obtén tu API key en: https://console.anthropic.com/"
    echo ""
    read -p "¿Continuar de todas formas? (y/N) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# Función para limpiar procesos al salir
cleanup() {
    echo ""
    echo "🛑 Deteniendo servicios..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit 0
}

trap cleanup SIGINT SIGTERM

# Iniciar backend
echo "🚀 Iniciando backend en puerto 3001..."
cd backend
npm run dev > ../logs/backend.log 2>&1 &
BACKEND_PID=$!
cd ..

# Esperar a que el backend inicie
sleep 3

# Iniciar frontend
echo "🚀 Iniciando frontend en puerto 3000..."
cd frontend
npm run dev > ../logs/frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..

echo ""
echo "✅ MediTriage AI está corriendo!"
echo ""
echo "🌐 Frontend: http://localhost:3000"
echo "🔌 Backend:  http://localhost:3001"
echo "📊 Health:   http://localhost:3001/health"
echo ""
echo "📝 Logs:"
echo "   Backend:  tail -f logs/backend.log"
echo "   Frontend: tail -f logs/frontend.log"
echo ""
echo "Presiona Ctrl+C para detener..."

# Esperar
wait
