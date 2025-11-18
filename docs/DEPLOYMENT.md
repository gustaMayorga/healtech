# Guía de Deployment - MediTriage AI

## Opciones de Deployment

### Opción 1: Vercel (Frontend) + Railway/Render (Backend)

#### Backend en Railway

1. Crear cuenta en [Railway.app](https://railway.app)
2. Conectar repositorio de GitHub
3. Configurar variables de entorno:
   - `PORT=3001`
   - `JWT_SECRET=<clave-segura>`
   - `ANTHROPIC_API_KEY=<tu-api-key>`
   - `NODE_ENV=production`
4. Configurar build command: `cd backend && npm install`
5. Configurar start command: `cd backend && npm start`

#### Frontend en Vercel

1. Crear cuenta en [Vercel.com](https://vercel.com)
2. Importar proyecto desde GitHub
3. Configurar:
   - Root Directory: `frontend`
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Agregar variable de entorno:
   - `VITE_API_URL=https://tu-backend.railway.app/api`
5. Deploy

### Opción 2: Docker + VPS

#### 1. Crear Dockerfile para Backend

```dockerfile
# backend/Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3001

CMD ["npm", "start"]
```

#### 2. Crear Dockerfile para Frontend

```dockerfile
# frontend/Dockerfile
FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
```

#### 3. Docker Compose

```yaml
# docker-compose.yml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "3001:3001"
    environment:
      - PORT=3001
      - JWT_SECRET=${JWT_SECRET}
      - ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY}
      - NODE_ENV=production
    volumes:
      - ./backend/database.db:/app/database.db
    restart: unless-stopped

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend
    restart: unless-stopped
```

#### 4. Deploy en VPS

```bash
# En el servidor
git clone <tu-repo>
cd healtech

# Crear .env
echo "JWT_SECRET=tu-clave-secura" > .env
echo "ANTHROPIC_API_KEY=sk-ant-xxx" >> .env

# Iniciar servicios
docker-compose up -d
```

### Opción 3: Serverless (Vercel Functions)

Convertir el backend a Vercel Functions:

```javascript
// api/triage/start.js
import { triageController } from '../../backend/src/controllers/triage';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  return triageController.start(req, res);
}
```

## Configuración de Base de Datos en Producción

### Opción 1: Persistir SQLite

En Railway/Render, montar un volumen persistente:

```bash
# Railway
railway volume create database
railway volume mount database /app/database.db
```

### Opción 2: Migrar a PostgreSQL

Para mayor escalabilidad:

1. Instalar `pg`:
   ```bash
   npm install pg
   ```

2. Modificar `db.js` para usar PostgreSQL:
   ```javascript
   const { Pool } = require('pg');
   const pool = new Pool({
     connectionString: process.env.DATABASE_URL,
     ssl: { rejectUnauthorized: false }
   });
   ```

## Variables de Entorno en Producción

### Backend

```env
PORT=3001
JWT_SECRET=clave-super-segura-de-produccion-cambiar-esto
ANTHROPIC_API_KEY=sk-ant-xxxxx
NODE_ENV=production
DATABASE_URL=postgresql://... (si usas PostgreSQL)
CORS_ORIGIN=https://tu-frontend.vercel.app
```

### Frontend

```env
VITE_API_URL=https://tu-backend.railway.app/api
```

## Seguridad en Producción

1. **HTTPS**: Asegurar que todo el tráfico sea HTTPS
2. **CORS**: Configurar correctamente los orígenes permitidos
3. **Rate Limiting**: Implementar límites de peticiones
4. **Secrets**: Nunca commitear API keys
5. **Validación**: Validar todos los inputs del usuario
6. **Logging**: Implementar logs de errores (ej: Sentry)

## Monitoreo

### Implementar Health Checks

```javascript
// backend/src/routes/health.js
router.get('/health', (req, res) => {
  const health = {
    uptime: process.uptime(),
    timestamp: Date.now(),
    status: 'OK',
    database: 'connected',
    ai: 'operational'
  };
  res.json(health);
});
```

### Servicios de Monitoreo Recomendados

- **UptimeRobot**: Monitorear disponibilidad
- **Sentry**: Tracking de errores
- **LogRocket**: Analytics y debugging
- **New Relic**: Performance monitoring

## Backup

### Backup de Base de Datos

```bash
# Crear backup diario
crontab -e

# Agregar:
0 2 * * * cp /app/database.db /backups/db-$(date +\%Y\%m\%d).db
```

## Escalabilidad

### Horizontal Scaling

- Load balancer (nginx, Cloudflare)
- Múltiples instancias del backend
- Base de datos compartida (PostgreSQL)

### Caching

Implementar Redis para:
- Sesiones
- Rate limiting
- Cache de estadísticas

## Costos Estimados (Mensual)

**Tier Básico:**
- Railway (Backend): $5-10
- Vercel (Frontend): $0 (hobby)
- Anthropic API: $20-50 (según uso)
- **Total: ~$25-60/mes**

**Tier Profesional:**
- Railway Pro: $20
- Vercel Pro: $20
- PostgreSQL (Supabase): $25
- Anthropic API: $100-200
- **Total: ~$165-265/mes**

## Checklist de Pre-Launch

- [ ] Configurar variables de entorno
- [ ] Probar todos los endpoints
- [ ] Configurar HTTPS
- [ ] Implementar rate limiting
- [ ] Configurar backups automáticos
- [ ] Configurar monitoreo
- [ ] Revisar logs de errores
- [ ] Preparar documentación de API
- [ ] Configurar dominio personalizado
- [ ] Testing end-to-end en producción
