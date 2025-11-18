const express = require('express');
const { db } = require('../database/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authenticateToken);

// Estadísticas generales del dashboard
router.get('/dashboard', (req, res) => {
  try {
    const userId = req.user.userId;

    // Total de evaluaciones
    const totalSessions = db.prepare(`
      SELECT COUNT(*) as count FROM triage_sessions WHERE user_id = ?
    `).get(userId);

    // Evaluaciones completadas
    const completedSessions = db.prepare(`
      SELECT COUNT(*) as count FROM triage_sessions
      WHERE user_id = ? AND completed_at IS NOT NULL
    `).get(userId);

    // Distribución por urgencia
    const urgencyDistribution = db.prepare(`
      SELECT
        urgency_level,
        COUNT(*) as count
      FROM triage_sessions
      WHERE user_id = ? AND urgency_level IS NOT NULL
      GROUP BY urgency_level
    `).all(userId);

    // Evaluaciones de hoy
    const todaySessions = db.prepare(`
      SELECT COUNT(*) as count FROM triage_sessions
      WHERE user_id = ?
      AND DATE(created_at) = DATE('now')
    `).get(userId);

    // Evaluaciones de esta semana
    const weekSessions = db.prepare(`
      SELECT COUNT(*) as count FROM triage_sessions
      WHERE user_id = ?
      AND created_at >= DATE('now', '-7 days')
    `).get(userId);

    // Evaluaciones críticas de hoy
    const todayCritical = db.prepare(`
      SELECT COUNT(*) as count FROM triage_sessions
      WHERE user_id = ?
      AND DATE(created_at) = DATE('now')
      AND urgency_level = 'CRÍTICO'
    `).get(userId);

    // Promedio de confianza
    const avgConfidence = db.prepare(`
      SELECT AVG(confidence_score) as avg FROM triage_sessions
      WHERE user_id = ? AND confidence_score IS NOT NULL
    `).get(userId);

    // Top 5 síntomas más comunes
    const topSymptoms = db.prepare(`
      SELECT
        symptom_name,
        COUNT(*) as count
      FROM identified_symptoms is
      JOIN triage_sessions ts ON is.session_id = ts.id
      WHERE ts.user_id = ?
      GROUP BY symptom_name
      ORDER BY count DESC
      LIMIT 5
    `).all(userId);

    // Tendencia por día (últimos 7 días)
    const dailyTrend = db.prepare(`
      SELECT
        DATE(created_at) as date,
        COUNT(*) as count
      FROM triage_sessions
      WHERE user_id = ?
      AND created_at >= DATE('now', '-7 days')
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    `).all(userId);

    res.json({
      overview: {
        totalSessions: totalSessions.count,
        completedSessions: completedSessions.count,
        todaySessions: todaySessions.count,
        weekSessions: weekSessions.count,
        todayCritical: todayCritical.count,
        avgConfidence: avgConfidence.avg ? avgConfidence.avg.toFixed(2) : 0
      },
      urgencyDistribution,
      topSymptoms,
      dailyTrend
    });
  } catch (error) {
    console.error('Error obteniendo estadísticas:', error);
    res.status(500).json({ error: 'Error al obtener estadísticas' });
  }
});

// Estadísticas por período
router.get('/period', (req, res) => {
  try {
    const userId = req.user.userId;
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        error: 'startDate y endDate son requeridos (formato: YYYY-MM-DD)'
      });
    }

    const sessions = db.prepare(`
      SELECT
        DATE(created_at) as date,
        urgency_level,
        COUNT(*) as count
      FROM triage_sessions
      WHERE user_id = ?
      AND DATE(created_at) BETWEEN ? AND ?
      GROUP BY DATE(created_at), urgency_level
      ORDER BY date ASC
    `).all(userId, startDate, endDate);

    res.json({ sessions });
  } catch (error) {
    console.error('Error obteniendo estadísticas por período:', error);
    res.status(500).json({ error: 'Error al obtener estadísticas' });
  }
});

module.exports = router;
