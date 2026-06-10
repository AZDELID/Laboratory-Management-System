import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LogOut,
  BookOpen,
  Calendar,
  AlertCircle,
  Plus,
  Clock,
  CheckCircle,
  XCircle,
  Home
} from 'lucide-react';
import {
  User,
  labs,
  courses,
  addReservationRequest,
  getUserReservationRequests,
  addProblemReport,
  isLabAvailable,
  reservationRequests,
  problemReports
} from '../data/mockData';
// FIX: importar isLabAvailable ya centraliza la validación de almuerzo — no hay que duplicarla

export function TeacherDashboard() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'reservations' | 'problems'>('reservations');
  const [showReservationModal, setShowReservationModal] = useState(false);
  const [showProblemModal, setShowProblemModal] = useState(false);
  // FIX: estados inline en vez de alert()
  const [reservationError, setReservationError] = useState('');
  const [reservationSuccess, setReservationSuccess] = useState(false);
  const [problemSuccess, setProblemSuccess] = useState(false);
  // FIX: contador para forzar re-render tras mutaciones en mockData
  const [tick, setTick] = useState(0);

  const [newReservation, setNewReservation] = useState({
    labId: '', date: '', startTime: '08:00', endTime: '09:40', purpose: '', courseId: ''
  });

  const [newProblem, setNewProblem] = useState({
    labId: '', computerNumber: 0, description: '', priority: 'medium' as 'low' | 'medium' | 'high'
  });

  useEffect(() => {
    const raw = localStorage.getItem('currentUser');
    if (!raw) { navigate('/'); return; }
    let user: User;
    try { user = JSON.parse(raw); } catch { navigate('/'); return; }
    if (user.role !== 'teacher') { navigate('/'); return; }
    setCurrentUser(user);
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    navigate('/');
  };

  const handleCreateReservation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setReservationError('');

    // FIX: isLabAvailable() ya valida el almuerzo internamente con isLunchTime()
    // No es necesario duplicar la validación aquí
    if (!isLabAvailable(newReservation.labId, newReservation.date, newReservation.startTime, newReservation.endTime)) {
      setReservationError('El laboratorio no está disponible en ese horario (puede estar ocupado o caer en el horario de almuerzo 13:00–14:30)');
      return;
    }

    addReservationRequest({
      requestedBy: currentUser.id,
      requestedByRole: 'teacher',
      labId: newReservation.labId,
      date: newReservation.date,
      startTime: newReservation.startTime,
      endTime: newReservation.endTime,
      purpose: newReservation.purpose.trim(),
      courseId: newReservation.courseId
    });

    setReservationSuccess(true);
    setShowReservationModal(false);
    setNewReservation({ labId: '', date: '', startTime: '08:00', endTime: '09:40', purpose: '', courseId: '' });
    setTick(t => t + 1);
    setTimeout(() => setReservationSuccess(false), 3000);
  };

  const handleCreateProblem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    addProblemReport({
      reportedBy: currentUser.id,
      reportedByRole: 'teacher',
      labId: newProblem.labId,
      computerNumber: newProblem.computerNumber > 0 ? newProblem.computerNumber : undefined,
      description: newProblem.description.trim(),
      priority: newProblem.priority
    });

    setProblemSuccess(true);
    setShowProblemModal(false);
    setNewProblem({ labId: '', computerNumber: 0, description: '', priority: 'medium' });
    setTick(t => t + 1);
    setTimeout(() => setProblemSuccess(false), 3000);
  };

  if (!currentUser) return null;

  const teacherCourses = courses.filter(c => c.teacherId === currentUser.id);
  const myReservations = getUserReservationRequests(currentUser.id);
  const myProblems = problemReports.filter(p => p.reportedBy === currentUser.id);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Panel de Docente</h1>
                <p className="text-sm text-gray-500">{currentUser.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/dashboard')}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
              >
                <Home className="w-5 h-5" />
                Ver Todos los Horarios
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
              >
                <LogOut className="w-5 h-5" />
                Cerrar Sesión
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Mensajes de estado */}
        {reservationSuccess && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-800 flex items-center gap-2">
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
            Solicitud de reserva enviada. Espera la aprobación del administrador.
          </div>
        )}
        {problemSuccess && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-800 flex items-center gap-2">
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
            Problema reportado exitosamente. El administrador será notificado.
          </div>
        )}

        {/* Mis Cursos */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Mis Cursos</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {teacherCourses.map(course => (
              <div key={course.id} className="bg-white rounded-lg shadow p-6 border-l-4" style={{ borderLeftColor: course.color }}>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{course.name}</h3>
                <p className="text-sm text-gray-600">{course.studentIds.length} estudiantes inscritos</p>
              </div>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('reservations')}
            className={`px-6 py-3 font-medium transition ${
              activeTab === 'reservations'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Calendar className="w-5 h-5 inline mr-2" />
            Solicitudes de Reserva
          </button>
          <button
            onClick={() => setActiveTab('problems')}
            className={`px-6 py-3 font-medium transition ${
              activeTab === 'problems'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <AlertCircle className="w-5 h-5 inline mr-2" />
            Reportes de Problemas
          </button>
        </div>

        {/* Contenido */}
        {activeTab === 'reservations' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Mis Solicitudes de Reserva</h2>
              <button
                onClick={() => setShowReservationModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                <Plus className="w-5 h-5" />
                Nueva Solicitud
              </button>
            </div>

            {/* Lista de Solicitudes */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
              {myReservations.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  No has realizado solicitudes de reserva aún
                </div>
              ) : (
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Laboratorio</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Horario</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Curso</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Propósito</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {myReservations.map(request => {
                      const lab = labs.find(l => l.id === request.labId);
                      const course = request.courseId ? courses.find(c => c.id === request.courseId) : null;

                      return (
                        <tr key={request.id}>
                          <td className="px-6 py-4 text-sm font-medium text-gray-900">{lab?.name}</td>
                          <td className="px-6 py-4 text-sm text-gray-900">{request.date}</td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            {request.startTime} - {request.endTime}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">{course?.name || '-'}</td>
                          <td className="px-6 py-4 text-sm text-gray-600">{request.purpose}</td>
                          <td className="px-6 py-4 text-sm">
                            <span className={`px-2 py-1 rounded text-xs font-medium inline-flex items-center gap-1 ${
                              request.status === 'pending'
                                ? 'bg-yellow-100 text-yellow-800'
                                : request.status === 'approved'
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-red-100 text-red-800'
                            }`}>
                              {request.status === 'pending' && <Clock className="w-3 h-3" />}
                              {request.status === 'approved' && <CheckCircle className="w-3 h-3" />}
                              {request.status === 'rejected' && <XCircle className="w-3 h-3" />}
                              {request.status === 'pending' ? 'Pendiente' : request.status === 'approved' ? 'Aprobada' : 'Rechazada'}
                            </span>
                            {request.status === 'rejected' && request.rejectionReason && (
                              <p className="text-xs text-red-600 mt-1">Motivo: {request.rejectionReason}</p>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {activeTab === 'problems' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Mis Reportes de Problemas</h2>
              <button
                onClick={() => setShowProblemModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
              >
                <Plus className="w-5 h-5" />
                Reportar Problema
              </button>
            </div>

            {/* Lista de Problemas */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
              {myProblems.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  No has reportado problemas aún
                </div>
              ) : (
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Laboratorio</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">PC</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Descripción</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Prioridad</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Resolución</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {myProblems.map(problem => {
                      const lab = labs.find(l => l.id === problem.labId);

                      return (
                        <tr key={problem.id}>
                          <td className="px-6 py-4 text-sm font-medium text-gray-900">{lab?.name}</td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            {problem.computerNumber ? `PC #${problem.computerNumber}` : 'General'}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">{problem.description}</td>
                          <td className="px-6 py-4 text-sm">
                            <span className={`px-2 py-1 rounded text-xs font-medium ${
                              problem.priority === 'high'
                                ? 'bg-red-100 text-red-800'
                                : problem.priority === 'medium'
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : 'bg-blue-100 text-blue-800'
                            }`}>
                              {problem.priority === 'high' ? 'Alta' : problem.priority === 'medium' ? 'Media' : 'Baja'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm">
                            <span className={`px-2 py-1 rounded text-xs font-medium ${
                              problem.status === 'resolved'
                                ? 'bg-green-100 text-green-800'
                                : problem.status === 'in-progress'
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : 'bg-gray-100 text-gray-800'
                            }`}>
                              {problem.status === 'resolved' ? 'Resuelto' : problem.status === 'in-progress' ? 'En Progreso' : 'Pendiente'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {problem.resolution || '-'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modal Nueva Solicitud de Reserva */}
      {showReservationModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-900">Nueva Solicitud de Reserva</h3>
              <button onClick={() => setShowReservationModal(false)} className="text-gray-400 hover:text-gray-600">
                <XCircle className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleCreateReservation} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Curso</label>
                <select
                  value={newReservation.courseId}
                  onChange={(e) => setNewReservation({ ...newReservation, courseId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">Selecciona un curso</option>
                  {teacherCourses.map(course => (
                    <option key={course.id} value={course.id}>{course.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Laboratorio</label>
                <select
                  value={newReservation.labId}
                  onChange={(e) => setNewReservation({ ...newReservation, labId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">Selecciona un laboratorio</option>
                  {labs.map(lab => (
                    <option key={lab.id} value={lab.id}>{lab.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
                <input
                  type="date"
                  value={newReservation.date}
                  onChange={(e) => setNewReservation({ ...newReservation, date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Hora Inicio</label>
                  <input
                    type="time"
                    value={newReservation.startTime}
                    onChange={(e) => setNewReservation({ ...newReservation, startTime: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Hora Fin</label>
                  <input
                    type="time"
                    value={newReservation.endTime}
                    onChange={(e) => setNewReservation({ ...newReservation, endTime: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Propósito de la Reserva</label>
                <textarea
                  value={newReservation.purpose}
                  onChange={(e) => setNewReservation({ ...newReservation, purpose: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={3}
                  placeholder="Describe el propósito de la reserva..."
                  required
                />
              </div>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <p className="text-xs text-yellow-800">
                  <strong>Nota:</strong> No se permiten reservas entre 13:00 - 14:30 (horario de almuerzo)
                </p>
              </div>
              {reservationError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  {reservationError}
                </div>
              )}
              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
              >
                Enviar Solicitud
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Reportar Problema */}
      {showProblemModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-900">Reportar Problema Técnico</h3>
              <button onClick={() => setShowProblemModal(false)} className="text-gray-400 hover:text-gray-600">
                <XCircle className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleCreateProblem} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Laboratorio</label>
                <select
                  value={newProblem.labId}
                  onChange={(e) => setNewProblem({ ...newProblem, labId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  required
                >
                  <option value="">Selecciona un laboratorio</option>
                  {labs.map(lab => (
                    <option key={lab.id} value={lab.id}>{lab.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Número de PC (opcional)</label>
                <input
                  type="number"
                  value={newProblem.computerNumber || ''}
                  onChange={(e) => setNewProblem({ ...newProblem, computerNumber: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  placeholder="Dejar en blanco si es un problema general"
                  min="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Prioridad</label>
                <select
                  value={newProblem.priority}
                  onChange={(e) => setNewProblem({ ...newProblem, priority: e.target.value as any })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                >
                  <option value="low">Baja</option>
                  <option value="medium">Media</option>
                  <option value="high">Alta</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción del Problema</label>
                <textarea
                  value={newProblem.description}
                  onChange={(e) => setNewProblem({ ...newProblem, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  rows={4}
                  placeholder="Describe el problema técnico en detalle..."
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition"
              >
                Reportar Problema
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
