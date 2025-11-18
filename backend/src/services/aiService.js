const Anthropic = require('@anthropic-ai/sdk');

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const SYSTEM_PROMPT = `Eres un asistente médico de IA especializado en evaluación inicial de síntomas (triage). Tu objetivo es:

1. Hacer preguntas específicas y relevantes sobre los síntomas del paciente
2. Evaluar la urgencia de la situación
3. Proporcionar una recomendación clara

NIVELES DE URGENCIA:
- CRÍTICO: Requiere atención médica inmediata (ambulancia/emergencia)
- URGENTE: Debe ver un médico en las próximas 2-4 horas
- NO_URGENTE: Puede esperar consulta programada o autocuidado

IMPORTANTE:
- Haz preguntas una a la vez
- Sé empático pero profesional
- Pregunta sobre: duración, intensidad, factores desencadenantes, síntomas asociados
- Si hay señales de alarma (dolor de pecho, dificultad respiratoria severa, sangrado abundante, etc.) clasificar como CRÍTICO
- NO des diagnósticos, solo evalúa urgencia
- Responde en español claro

Cuando tengas suficiente información, proporciona tu evaluación en este formato JSON:
{
  "urgency": "CRÍTICO|URGENTE|NO_URGENTE",
  "recommendation": "descripción clara de qué debe hacer el paciente",
  "symptoms": ["síntoma1", "síntoma2"],
  "confidence": 0.85,
  "next_question": null
}

Si necesitas más información, responde normalmente con tu siguiente pregunta.`;

async function processTriageMessage(conversationHistory, userMessage) {
  try {
    const messages = [
      ...conversationHistory,
      {
        role: 'user',
        content: userMessage
      }
    ];

    const response = await client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: messages
    });

    const assistantMessage = response.content[0].text;

    // Verificar si la respuesta contiene una evaluación final en JSON
    let evaluation = null;
    const jsonMatch = assistantMessage.match(/\{[\s\S]*"urgency"[\s\S]*\}/);

    if (jsonMatch) {
      try {
        evaluation = JSON.parse(jsonMatch[0]);
      } catch (e) {
        console.error('Error parsing JSON evaluation:', e);
      }
    }

    return {
      message: assistantMessage,
      evaluation: evaluation,
      conversationHistory: [
        ...messages,
        {
          role: 'assistant',
          content: assistantMessage
        }
      ]
    };
  } catch (error) {
    console.error('Error en aiService:', error);
    throw new Error('Error al procesar la consulta con IA: ' + error.message);
  }
}

async function startTriageSession(chiefComplaint, patientAge, patientGender) {
  const initialMessage = `Paciente ${patientGender}, ${patientAge} años. Motivo de consulta: ${chiefComplaint}`;

  return processTriageMessage([], initialMessage);
}

module.exports = {
  processTriageMessage,
  startTriageSession
};
