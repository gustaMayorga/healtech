import { useState } from 'react';
import { triageAPI } from '../services/api';
import { Send, Activity, AlertCircle, CheckCircle, Info } from 'lucide-react';

export default function TriageChat() {
  const [step, setStep] = useState('initial'); // initial, chat, result
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [evaluation, setEvaluation] = useState(null);

  const [formData, setFormData] = useState({
    chiefComplaint: '',
    patientAge: '',
    patientGender: 'femenino'
  });

  const handleStartSession = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await triageAPI.startSession(formData);
      setSessionId(response.data.sessionId);
      setMessages([
        {
          role: 'assistant',
          content: response.data.message
        }
      ]);

      if (response.data.evaluation) {
        setEvaluation(response.data.evaluation);
        setStep('result');
      } else {
        setStep('chat');
      }
    } catch (error) {
      alert('Error al iniciar la evaluación: ' + (error.response?.data?.error || error.message));
    }

    setLoading(false);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const userMessage = inputMessage;
    setInputMessage('');
    setMessages([...messages, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const response = await triageAPI.continueSession({
        sessionId,
        message: userMessage
      });

      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: response.data.message }
      ]);

      if (response.data.evaluation) {
        setEvaluation(response.data.evaluation);
        setStep('result');
      }
    } catch (error) {
      alert('Error al enviar mensaje: ' + (error.response?.data?.error || error.message));
    }

    setLoading(false);
  };

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'CRÍTICO':
        return 'bg-red-100 border-red-500 text-red-900';
      case 'URGENTE':
        return 'bg-orange-100 border-orange-500 text-orange-900';
      case 'NO_URGENTE':
        return 'bg-green-100 border-green-500 text-green-900';
      default:
        return 'bg-gray-100 border-gray-500 text-gray-900';
    }
  };

  const getUrgencyIcon = (urgency) => {
    switch (urgency) {
      case 'CRÍTICO':
        return <AlertCircle className="w-8 h-8" />;
      case 'URGENTE':
        return <Info className="w-8 h-8" />;
      case 'NO_URGENTE':
        return <CheckCircle className="w-8 h-8" />;
      default:
        return <Info className="w-8 h-8" />;
    }
  };

  if (step === 'initial') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 py-12">
        <div className="max-w-2xl mx-auto px-4">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <div className="bg-primary-600 p-4 rounded-full">
                <Activity className="w-10 h-10 text-white" />
              </div>
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Evaluación de Síntomas
            </h1>
            <p className="text-lg text-gray-600">
              Nuestro asistente médico de IA te ayudará a evaluar tus síntomas
            </p>
          </div>

          <div className="card">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-800">
                <strong>Importante:</strong> Esta herramienta no reemplaza la consulta médica.
                Es solo una evaluación inicial para determinar la urgencia de tu situación.
              </p>
            </div>

            <form onSubmit={handleStartSession}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ¿Cuál es tu motivo de consulta principal?
                </label>
                <textarea
                  className="input-field"
                  rows="3"
                  value={formData.chiefComplaint}
                  onChange={(e) => setFormData({ ...formData, chiefComplaint: e.target.value })}
                  required
                  placeholder="Ej: Tengo dolor de cabeza intenso desde hace 3 horas..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Edad
                  </label>
                  <input
                    type="number"
                    className="input-field"
                    value={formData.patientAge}
                    onChange={(e) => setFormData({ ...formData, patientAge: e.target.value })}
                    required
                    min="0"
                    max="120"
                    placeholder="35"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sexo
                  </label>
                  <select
                    className="input-field"
                    value={formData.patientGender}
                    onChange={(e) => setFormData({ ...formData, patientGender: e.target.value })}
                  >
                    <option value="femenino">Femenino</option>
                    <option value="masculino">Masculino</option>
                    <option value="otro">Otro</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full btn-primary"
                disabled={loading}
              >
                {loading ? 'Iniciando evaluación...' : 'Comenzar Evaluación'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'chat') {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <div className="bg-primary-600 text-white p-4 shadow-md">
          <div className="max-w-4xl mx-auto flex items-center">
            <Activity className="w-6 h-6 mr-3" />
            <div>
              <h1 className="text-xl font-semibold">Evaluación en Progreso</h1>
              <p className="text-sm text-primary-100">Responde las preguntas del asistente</p>
            </div>
          </div>
        </div>

        <div className="flex-1 max-w-4xl w-full mx-auto p-4 overflow-y-auto">
          <div className="space-y-4 mb-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-2xl rounded-lg p-4 ${
                    msg.role === 'user'
                      ? 'bg-primary-600 text-white'
                      : 'bg-white shadow-md text-gray-900'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white shadow-md rounded-lg p-4">
                  <div className="flex space-x-2">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white border-t border-gray-200 p-4">
          <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto flex gap-2">
            <input
              type="text"
              className="input-field flex-1"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Escribe tu respuesta..."
              disabled={loading}
            />
            <button
              type="submit"
              className="btn-primary flex items-center gap-2"
              disabled={loading || !inputMessage.trim()}
            >
              <Send className="w-4 h-4" />
              Enviar
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (step === 'result' && evaluation) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 py-12">
        <div className="max-w-3xl mx-auto px-4">
          <div className="card">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Evaluación Completada
              </h1>
              <p className="text-gray-600">
                Hemos analizado tus síntomas
              </p>
            </div>

            <div className={`border-l-4 rounded-lg p-6 mb-6 ${getUrgencyColor(evaluation.urgency)}`}>
              <div className="flex items-start gap-4">
                {getUrgencyIcon(evaluation.urgency)}
                <div className="flex-1">
                  <h2 className="text-2xl font-bold mb-2">
                    Nivel de Urgencia: {evaluation.urgency}
                  </h2>
                  <p className="text-lg whitespace-pre-wrap">
                    {evaluation.recommendation}
                  </p>
                </div>
              </div>
            </div>

            {evaluation.symptoms && evaluation.symptoms.length > 0 && (
              <div className="bg-gray-50 rounded-lg p-6 mb-6">
                <h3 className="font-semibold text-lg mb-3">Síntomas Identificados:</h3>
                <ul className="list-disc list-inside space-y-1">
                  {evaluation.symptoms.map((symptom, idx) => (
                    <li key={idx} className="text-gray-700">{symptom}</li>
                  ))}
                </ul>
              </div>
            )}

            {evaluation.confidence && (
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <p className="text-sm text-gray-600">
                  Nivel de confianza: <strong>{(evaluation.confidence * 100).toFixed(0)}%</strong>
                </p>
              </div>
            )}

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-yellow-800">
                <strong>Recordatorio:</strong> Esta es una evaluación automática.
                Siempre consulta con un profesional de la salud para un diagnóstico preciso.
              </p>
            </div>

            <button
              onClick={() => {
                setStep('initial');
                setSessionId(null);
                setMessages([]);
                setEvaluation(null);
                setFormData({ chiefComplaint: '', patientAge: '', patientGender: 'femenino' });
              }}
              className="w-full btn-primary"
            >
              Nueva Evaluación
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
