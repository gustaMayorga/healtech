const express = require('express');
const bcrypt = require('bcryptjs');
const { db } = require('../database/db');
const { generateToken } = require('../middleware/auth');

const router = express.Router();

// Registro de nuevo usuario (hospital/institución)
router.post('/register', async (req, res) => {
  try {
    const { email, password, institutionName, institutionType, country } = req.body;

    if (!email || !password || !institutionName) {
      return res.status(400).json({
        error: 'Email, contraseña y nombre de institución son requeridos'
      });
    }

    // Verificar si el usuario ya existe
    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existingUser) {
      return res.status(409).json({ error: 'El email ya está registrado' });
    }

    // Hash de la contraseña
    const passwordHash = await bcrypt.hash(password, 10);

    // Insertar nuevo usuario
    const result = db.prepare(`
      INSERT INTO users (email, password_hash, institution_name, institution_type, country)
      VALUES (?, ?, ?, ?, ?)
    `).run(email, passwordHash, institutionName, institutionType || 'hospital', country || 'AR');

    const token = generateToken(result.lastInsertRowid, email);

    res.status(201).json({
      message: 'Usuario registrado exitosamente',
      token,
      user: {
        id: result.lastInsertRowid,
        email,
        institutionName
      }
    });
  } catch (error) {
    console.error('Error en registro:', error);
    res.status(500).json({ error: 'Error al registrar usuario' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email y contraseña son requeridos' });
    }

    // Buscar usuario
    const user = db.prepare(`
      SELECT id, email, password_hash, institution_name, is_active
      FROM users WHERE email = ?
    `).get(email);

    if (!user) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    if (!user.is_active) {
      return res.status(403).json({ error: 'Cuenta desactivada' });
    }

    // Verificar contraseña
    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const token = generateToken(user.id, user.email);

    res.json({
      message: 'Login exitoso',
      token,
      user: {
        id: user.id,
        email: user.email,
        institutionName: user.institution_name
      }
    });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ error: 'Error al iniciar sesión' });
  }
});

module.exports = router;
