# Guía de Instalación - MediTriage AI

## Requisitos Previos

- Node.js 18+ y npm
- Cuenta de Anthropic (para API Key de Claude)
- Git

## 1. Clonar el Repositorio

```bash
git clone <tu-repositorio>
cd healtech
```

## 2. Configurar Backend

### 2.1 Instalar dependencias

```bash
cd backend
npm install
```

### 2.2 Configurar variables de entorno

```bash
cp .env.example .env
```

Editar `.env` y configurar:

```env
PORT=3001
JWT_SECRET=tu-clave-secreta-segura-aqui
ANTHROPIC_API_KEY=sk-ant-xxxxx  # Obtener en https://console.anthropic.com/
NODE_ENV=development
DB_PATH=./database.db
```

### 2.3 Inicializar base de datos

```bash
npm run init-db
```

### 2.4 Iniciar servidor

```bash
npm run dev
```

El servidor estará corriendo en `http://localhost:3001`

## 3. Configurar Frontend

### 3.1 Instalar dependencias

```bash
cd ../frontend
npm install
```

### 3.2 Configurar variables de entorno (opcional)

```bash
cp .env.example .env
```

El frontend usa `http://localhost:3001/api` por defecto.

### 3.3 Iniciar aplicación

```bash
npm run dev
```

La aplicación estará en `http://localhost:3000`

## 4. Verificar Instalación

1. Abrir `http://localhost:3000` en el navegador
2. Hacer clic en "Comenzar Evaluación"
3. Completar el formulario inicial
4. Verificar que la IA responde correctamente

## 5. Crear Usuario Administrador

1. Ir a `http://localhost:3000/register`
2. Completar el formulario de registro
3. Iniciar sesión con las credenciales
4. Acceder al dashboard en `http://localhost:3000/dashboard`

## Troubleshooting

### Error: "ANTHROPIC_API_KEY not found"

Asegúrate de haber configurado correctamente la API key en `backend/.env`

### Error de conexión entre frontend y backend

Verifica que ambos servidores estén corriendo y que los puertos sean correctos.

### Base de datos no se crea

Ejecuta manualmente:

```bash
cd backend
npm run init-db
```

## Próximos Pasos

- Configurar deployment en producción (ver DEPLOYMENT.md)
- Personalizar el sistema prompt de IA
- Agregar más métricas al dashboard
