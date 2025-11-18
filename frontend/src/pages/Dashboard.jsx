import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { statsAPI, triageAPI } from '../services/api';
import {
  Activity,
  TrendingUp,
  Users,
  AlertCircle,
  CheckCircle,
  LogOut,
  Calendar
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

const URGENCY_COLORS = {
  'CRÍTICO': '#ef4444',
  'URGENTE': '#f97316',
  'NO_URGENTE': '#22c55e'
};

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [statsResponse, sessionsResponse] = await Promise.all([
        statsAPI.getDashboard(),
        triageAPI.getSessions({ limit: 10 })
      ]);

      setStats(statsResponse.data);
      setSessions(sessionsResponse.data.sessions);
    } catch (error) {
      console.error('Error cargando datos:', error);
      alert('Error al cargar datos del dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Activity className="w-12 h-12 text-primary-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Cargando dashboard...</p>
        </div>
      </div>
    );
  }

  const pieData = stats?.urgencyDistribution.map(item => ({
    name: item.urgency_level,
    value: item.count
  })) || [];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="bg-primary-600 p-2 rounded-lg">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {user?.institutionName || 'MediTriage AI'}
                </h1>
                <p className="text-sm text-gray-600">Dashboard Administrativo</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Cerrar Sesión
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Evaluaciones</p>
                <p className="text-3xl font-bold text-gray-900">
                  {stats?.overview.totalSessions || 0}
                </p>
              </div>
              <Users className="w-10 h-10 text-primary-600" />
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Hoy</p>
                <p className="text-3xl font-bold text-gray-900">
                  {stats?.overview.todaySessions || 0}
                </p>
              </div>
              <Calendar className="w-10 h-10 text-blue-600" />
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Casos Críticos Hoy</p>
                <p className="text-3xl font-bold text-red-600">
                  {stats?.overview.todayCritical || 0}
                </p>
              </div>
              <AlertCircle className="w-10 h-10 text-red-600" />
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Confianza Promedio</p>
                <p className="text-3xl font-bold text-green-600">
                  {stats?.overview.avgConfidence || 0}%
                </p>
              </div>
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Tendencia Diaria */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Tendencia Últimos 7 Días</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={stats?.dailyTrend || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#0ea5e9"
                  strokeWidth={2}
                  name="Evaluaciones"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Distribución por Urgencia */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Distribución por Urgencia</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={URGENCY_COLORS[entry.name] || '#999'} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Síntomas */}
        <div className="card mb-8">
          <h3 className="text-lg font-semibold mb-4">Top 5 Síntomas Más Comunes</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stats?.topSymptoms || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="symptom_name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#0ea5e9" name="Frecuencia" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Evaluaciones Recientes */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Evaluaciones Recientes</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Fecha
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Paciente
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Motivo
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Urgencia
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Estado
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {sessions.map((session) => (
                  <tr key={session.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {new Date(session.created_at).toLocaleString('es-AR')}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {session.patient_gender}, {session.patient_age} años
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {session.chief_complaint.substring(0, 50)}
                      {session.chief_complaint.length > 50 ? '...' : ''}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {session.urgency_level ? (
                        <span
                          className="px-2 py-1 rounded-full text-xs font-medium"
                          style={{
                            backgroundColor: URGENCY_COLORS[session.urgency_level] + '20',
                            color: URGENCY_COLORS[session.urgency_level]
                          }}
                        >
                          {session.urgency_level}
                        </span>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {session.completed_at ? (
                        <span className="text-green-600 font-medium">Completada</span>
                      ) : (
                        <span className="text-yellow-600 font-medium">En progreso</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
