# 🏥 MediTriage AI

**Plataforma inteligente de evaluación de síntomas para reducir la saturación de guardias hospitalarias**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node Version](https://img.shields.io/badge/node-%3E%3D18-brightgreen)](package.json)

## 🎯 Problema que resuelve

Las guardias hospitalarias están saturadas con consultas no urgentes. MediTriage AI ayuda a:
- ✅ Evaluar síntomas de pacientes 24/7
- ✅ Clasificar urgencia (crítico, urgente, no urgente)
- ✅ Recomendar acción apropiada
- ✅ Optimizar costos del sistema de salud
- ✅ Reducir tiempos de espera

## 🚀 Quick Start

```bash
# 1. Clonar repositorio
git clone <tu-repo>
cd healtech

# 2. Ejecutar setup automático
./scripts/setup.sh

# 3. Configurar API key de Anthropic
# Editar backend/.env y agregar tu ANTHROPIC_API_KEY

# 4. Iniciar aplicación
./scripts/start.sh

# ¡Listo! Abre http://localhost:3000
```

## ✨ Características del MVP

- 🤖 **Evaluación de síntomas con IA** - Conversación inteligente guiada usando Claude
- 🚨 **Clasificación de urgencia** - Crítico, Urgente, No Urgente
- 📊 **Dashboard administrativo** - Estadísticas y métricas en tiempo real
- 🌍 **Multilenguaje** - Español e inglés
- 📝 **Historial de consultas** - Registro completo de evaluaciones
- 🔌 **API REST** - Integración con sistemas hospitalarios
- 📱 **Responsive** - Funciona en desktop y móvil
- 🔒 **Seguro** - Autenticación JWT y validación de datos

## 🛠️ Stack Tecnológico

### Backend
- **Node.js 18+** + Express
- **SQLite** - Base de datos embebida
- **Claude AI** - Anthropic API para evaluación de síntomas
- **JWT** - Autenticación segura
- **bcrypt** - Hash de contraseñas

### Frontend
- **React 18** + Vite
- **TailwindCSS** - Diseño moderno y responsive
- **React Router** - Navegación SPA
- **Axios** - Cliente HTTP
- **Recharts** - Gráficos y visualizaciones
- **Lucide Icons** - Iconos modernos

## 📦 Instalación Manual

### Requisitos
- Node.js 18+
- npm o yarn
- API Key de Anthropic ([obtener aquí](https://console.anthropic.com/))

### Backend
```bash
cd backend
npm install
cp .env.example .env
# Editar .env y configurar ANTHROPIC_API_KEY
npm run init-db
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Ver [docs/INSTALLATION.md](docs/INSTALLATION.md) para instrucciones detalladas.

## 🎮 Uso

### Para Pacientes
1. Accede a `http://localhost:3000/triage`
2. Completa el formulario inicial (síntomas, edad, género)
3. Responde las preguntas de la IA
4. Recibe clasificación de urgencia y recomendaciones

### Para Instituciones
1. Regístrate en `http://localhost:3000/register`
2. Inicia sesión
3. Accede al dashboard para ver estadísticas
4. Monitorea evaluaciones en tiempo real

## 🧪 Probar la API

```bash
# Ejecutar suite de pruebas
./scripts/test-api.sh

# O probar manualmente
curl http://localhost:3001/health
```

## 🐳 Docker

```bash
# Construir y ejecutar con Docker Compose
docker-compose up -d

# Ver logs
docker-compose logs -f

# Detener
docker-compose down
```

## 🌎 Mercado Objetivo

- 🇨🇱 Chile
- 🇨🇴 Colombia
- 🇦🇷 Argentina

## 💼 Modelo de Negocio

**SaaS B2B** - Pago mensual por hospital/prepaga
- Tier Básico: 1000 evaluaciones/mes
- Tier Pro: 5000 evaluaciones/mes
- Tier Enterprise: Ilimitado + personalización

## 📊 Métricas Clave

- Reducción de consultas no urgentes en guardia
- Tiempo promedio de evaluación
- Precisión en clasificación de urgencia
- Satisfacción del paciente

## 📚 Documentación

- [Instalación Detallada](docs/INSTALLATION.md)
- [API Reference](docs/API.md)
- [Guía de Deployment](docs/DEPLOYMENT.md)

## 🤝 Contribuir

Las contribuciones son bienvenidas! Por favor:

1. Haz fork del proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add: nueva característica'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 🐛 Reportar Bugs

Si encuentras un bug, por favor abre un issue con:
- Descripción del problema
- Pasos para reproducir
- Comportamiento esperado vs actual
- Screenshots (si aplica)

## 🗺️ Roadmap

- [ ] Soporte para más idiomas (portugués, inglés)
- [ ] Integración con WhatsApp/Telegram
- [ ] App móvil nativa
- [ ] Análisis predictivo con ML
- [ ] Integración con sistemas HIS/EMR
- [ ] Modo offline
- [ ] Exportación de reportes

## 📄 Licencia

MIT License - Hecho con ❤️ para mejorar el acceso a la salud en LATAM

---

**Nota**: Este es un MVP con fines demostrativos. No reemplaza la consulta médica profesional.
