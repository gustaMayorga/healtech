const Database = require('better-sqlite3');
const path = require('path');

const dbPath = process.env.DB_PATH || path.join(__dirname, '../../database.db');
const db = new Database(dbPath);

// Habilitar foreign keys
db.pragma('foreign_keys = ON');

function initDatabase() {
  console.log('📦 Inicializando base de datos...');

  // Tabla de usuarios (hospitales/instituciones)
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      institution_name TEXT NOT NULL,
      institution_type TEXT DEFAULT 'hospital',
      country TEXT DEFAULT 'AR',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      is_active BOOLEAN DEFAULT 1
    )
  `);

  // Tabla de evaluaciones de triage
  db.exec(`
    CREATE TABLE IF NOT EXISTS triage_sessions (
      id TEXT PRIMARY KEY,
      user_id INTEGER,
      patient_age INTEGER,
      patient_gender TEXT,
      chief_complaint TEXT,
      conversation_history TEXT,
      urgency_level TEXT,
      recommendation TEXT,
      confidence_score REAL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      completed_at DATETIME,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  // Tabla de síntomas identificados
  db.exec(`
    CREATE TABLE IF NOT EXISTS identified_symptoms (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL,
      symptom_name TEXT NOT NULL,
      severity TEXT,
      duration TEXT,
      FOREIGN KEY (session_id) REFERENCES triage_sessions(id)
    )
  `);

  // Índices para mejorar rendimiento
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_triage_user ON triage_sessions(user_id);
    CREATE INDEX IF NOT EXISTS idx_triage_created ON triage_sessions(created_at);
    CREATE INDEX IF NOT EXISTS idx_triage_urgency ON triage_sessions(urgency_level);
  `);

  console.log('✅ Base de datos inicializada correctamente');
}

module.exports = {
  db,
  initDatabase
};
