require('dotenv').config();
const express = require('express');
const cors = require('cors');
const triageRoutes = require('./routes/triage');
const authRoutes = require('./routes/auth');
const statsRoutes = require('./routes/stats');
const { initDatabase } = require('./database/db');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Inicializar base de datos
initDatabase();

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'MediTriage AI API is running',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/triage', triageRoutes);
app.use('/api/stats', statsRoutes);

// Manejo de errores
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Error interno del servidor',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Ruta 404
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

app.listen(PORT, () => {
  console.log(`🏥 MediTriage AI API corriendo en http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🌍 Entorno: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;
