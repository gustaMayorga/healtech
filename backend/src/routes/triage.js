const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { db } = require('../database/db');
const { authenticateToken } = require('../middleware/auth');
const { startTriageSession, processTriageMessage } = require('../services/aiService');

const router = express.Router();

// Crear nueva sesión de triage (puede ser público o autenticado)
router.post('/start', async (req, res) => {
  try {
    const { chiefComplaint, patientAge, patientGender } = req.body;

    if (!chiefComplaint || !patientAge) {
      return res.status(400).json({
        error: 'Motivo de consulta y edad del paciente son requeridos'
      });
    }

    // Generar ID de sesión
    const sessionId = uuidv4();

    // Obtener userId si está autenticado
    const userId = req.user ? req.user.userId : null;

    // Iniciar conversación con IA
    const aiResponse = await startTriageSession(
      chiefComplaint,
      patientAge,
      patientGender || 'no especificado'
    );

    // Guardar sesión en base de datos
    db.prepare(`
      INSERT INTO triage_sessions (
        id, user_id, patient_age, patient_gender, chief_complaint, conversation_history
      ) VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      sessionId,
      userId,
      patientAge,
      patientGender || 'no especificado',
      chiefComplaint,
      JSON.stringify(aiResponse.conversationHistory)
    );

    res.json({
      sessionId,
      message: aiResponse.message,
      evaluation: aiResponse.evaluation
    });
  } catch (error) {
    console.error('Error iniciando triage:', error);
    res.status(500).json({ error: 'Error al iniciar evaluación: ' + error.message });
  }
});

// Continuar conversación de triage
router.post('/continue', async (req, res) => {
  try {
    const { sessionId, message } = req.body;

    if (!sessionId || !message) {
      return res.status(400).json({
        error: 'sessionId y message son requeridos'
      });
    }

    // Obtener sesión de la base de datos
    const session = db.prepare(`
      SELECT id, conversation_history, completed_at
      FROM triage_sessions WHERE id = ?
    `).get(sessionId);

    if (!session) {
      return res.status(404).json({ error: 'Sesión no encontrada' });
    }

    if (session.completed_at) {
      return res.status(400).json({
        error: 'Esta sesión ya está completada'
      });
    }

    // Obtener historial de conversación
    const conversationHistory = JSON.parse(session.conversation_history);

    // Procesar mensaje con IA
    const aiResponse = await processTriageMessage(conversationHistory, message);

    // Actualizar sesión
    const updateData = {
      conversation_history: JSON.stringify(aiResponse.conversationHistory)
    };

    // Si hay evaluación final, marcar como completada
    if (aiResponse.evaluation) {
      updateData.urgency_level = aiResponse.evaluation.urgency;
      updateData.recommendation = aiResponse.evaluation.recommendation;
      updateData.confidence_score = aiResponse.evaluation.confidence;
      updateData.completed_at = new Date().toISOString();

      // Guardar síntomas identificados
      if (aiResponse.evaluation.symptoms) {
        const insertSymptom = db.prepare(`
          INSERT INTO identified_symptoms (session_id, symptom_name)
          VALUES (?, ?)
        `);

        for (const symptom of aiResponse.evaluation.symptoms) {
          insertSymptom.run(sessionId, symptom);
        }
      }
    }

    // Construir query dinámicamente
    const fields = Object.keys(updateData);
    const values = Object.values(updateData);
    const setClause = fields.map(f => `${f} = ?`).join(', ');

    db.prepare(`
      UPDATE triage_sessions
      SET ${setClause}
      WHERE id = ?
    `).run(...values, sessionId);

    res.json({
      sessionId,
      message: aiResponse.message,
      evaluation: aiResponse.evaluation,
      isComplete: !!aiResponse.evaluation
    });
  } catch (error) {
    console.error('Error continuando triage:', error);
    res.status(500).json({ error: 'Error al procesar mensaje: ' + error.message });
  }
});

// Obtener historial de una sesión (requiere autenticación)
router.get('/session/:sessionId', authenticateToken, (req, res) => {
  try {
    const { sessionId } = req.params;
    const userId = req.user.userId;

    const session = db.prepare(`
      SELECT
        ts.*,
        GROUP_CONCAT(is.symptom_name, ', ') as symptoms
      FROM triage_sessions ts
      LEFT JOIN identified_symptoms is ON ts.id = is.session_id
      WHERE ts.id = ? AND ts.user_id = ?
      GROUP BY ts.id
    `).get(sessionId, userId);

    if (!session) {
      return res.status(404).json({ error: 'Sesión no encontrada' });
    }

    // Parsear conversation_history
    session.conversation_history = JSON.parse(session.conversation_history);

    res.json(session);
  } catch (error) {
    console.error('Error obteniendo sesión:', error);
    res.status(500).json({ error: 'Error al obtener sesión' });
  }
});

// Listar sesiones (requiere autenticación)
router.get('/sessions', authenticateToken, (req, res) => {
  try {
    const userId = req.user.userId;
    const { limit = 50, offset = 0 } = req.query;

    const sessions = db.prepare(`
      SELECT
        id,
        patient_age,
        patient_gender,
        chief_complaint,
        urgency_level,
        created_at,
        completed_at
      FROM triage_sessions
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `).all(userId, parseInt(limit), parseInt(offset));

    const total = db.prepare(`
      SELECT COUNT(*) as count
      FROM triage_sessions
      WHERE user_id = ?
    `).get(userId);

    res.json({
      sessions,
      total: total.count,
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
  } catch (error) {
    console.error('Error listando sesiones:', error);
    res.status(500).json({ error: 'Error al listar sesiones' });
  }
});

module.exports = router;
