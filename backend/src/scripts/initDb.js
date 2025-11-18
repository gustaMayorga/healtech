require('dotenv').config();
const { initDatabase } = require('../database/db');

console.log('🚀 Inicializando base de datos...');
initDatabase();
console.log('✅ Base de datos inicializada correctamente');
process.exit(0);
