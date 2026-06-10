import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  LogOut,
  Plus,
  Trash2,
  Computer,
  Calendar,
  X,
  CheckCircle,
  AlertCircle,
  Wrench,
  BarChart3,
  Clock,
  Unlock,
  Check,
  XCircle,
  FileText
} from 'lucide-react';
import {
  users,
  labs,
  courses,
  schedules,
  computers,
  attendances,
  addUser,
  deleteUser,
  addSchedule,
  deleteSchedule,
  User,
  addCourse,
  getLabComputers,
  updateComputer,
  ComputerStatus,
  reservationRequests,
  problemReports,
  approveReservationRequest,
  rejectReservationRequest,
  updateProblemReport,
  resolveProblemReport,
  getTimeBlocks
} from '../data/mockData';
import { ScheduleMatrix } from './ScheduleMatrix';

export function AdminDashboardNew() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'labs' | 'reservations' | 'problems'>('labs');
  const [selectedLab, setSelectedLab] = useState<string>('lab1');
  const [showUserModal, setShowUserModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [showPCModal, setShowPCModal] = useState(false);
  const [selectedPC, setSelectedPC] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [newUser, setNewUser] = useState({
    code: '',
    password: '',
    name: '',
    role: 'student' as 'admin' | 'teacher' | 'student',
    email: ''
  });

  const [newSchedule, setNewSchedule] = useState({
    courseId: '',
    labId: '',
    dayOfWeek: 1,
    startTime: '08:00',
    endTime: '09:40'
  });

  const [newCourse, setNewCourse] = useState({
    name: '',
    teacherId: '',
    color: '#3B82F6'
  });

  const [pcUpdate, setPCUpdate] = useState({
    status: 'operational' as ComputerStatus,
    observation: ''
  });

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      const user = JSON.parse(storedUser);
      if (user.role !== 'admin') {
        navigate('/');
      }
      setCurrentUser(user);
      // Establecer el laboratorio asignado al admin
      if (user.labId) {
        setSelectedLab(user.labId);
      }
    } else {
      navigate('/');
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    navigate('/');
  };

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    addUser(newUser);
    setShowUserModal(false);
    setNewUser({ code: '', password: '', name: '', role: 'student', email: '' });
    window.location.reload();
  };

  const handleDeleteUser = (userId: string) => {
    if (window.confirm('¿Está seguro de eliminar este usuario?')) {
      deleteUser(userId);
      window.location.reload();
    }
  };

  const handleAddSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    addSchedule({ ...newSchedule, type: 'fixed' });
    setShowScheduleModal(false);
    setNewSchedule({ courseId: '', labId: '', dayOfWeek: 1, startTime: '08:00', endTime: '09:40' });
    window.location.reload();
  };

  const handleDeleteSchedule = (scheduleId: string) => {
    if (window.confirm('¿Está seguro de eliminar este horario?')) {
      deleteSchedule(scheduleId);
      window.location.reload();
    }
  };

  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault();
    addCourse({ ...newCourse, studentIds: [] });
    setShowCourseModal(false);
    setNewCourse({ name: '', teacherId: '', color: '#3B82F6' });
    window.location.reload();
  };

  const handleUpdatePC = () => {
    if (!selectedPC) return;
    updateComputer(selectedPC, pcUpdate);
    setShowPCModal(false);
    setSelectedPC(null);
    setPCUpdate({ status: 'operational', observation: '' });
    window.location.reload();
  };

  const handlePCClick = (pcId: string) => {
    const pc = computers.find(c => c.id === pcId);
    if (!pc) return;

    setSelectedPC(pcId);
    setPCUpdate({
      status: pc.status,
      observation: pc.observation || ''
    });
    setShowPCModal(true);
  };

  const handleUnlockPC = (pcId: string) => {
    if (window.confirm('¿Está seguro de desbloquear esta PC remotamente?')) {
      alert(`PC #${computers.find(c => c.id === pcId)?.number} desbloqueada remotamente. Esta acción se enviará a la aplicación de bloqueo de PC.`);
    }
  };

  const handleApproveReservation = (requestId: string) => {
    if (!currentUser) return;
    approveReservationRequest(requestId, currentUser.id);
    window.location.reload();
  };

  const handleRejectReservation = (requestId: string) => {
    const reason = window.prompt('Motivo del rechazo:');
    if (!reason || !currentUser) return;
    rejectReservationRequest(requestId, currentUser.id, reason);
    window.location.reload();
  };

  const handleResolveProblem = (problemId: string) => {
    const resolution = window.prompt('Descripción de la solución:');
    if (!resolution || !currentUser) return;
    resolveProblemReport(problemId, currentUser.id, resolution);
    window.location.reload();
  };

  const getDayName = (day: number) => {
    const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    return days[day];
  };

  const teachers = users.filter(u => u.role === 'teacher');
  const students = users.filter(u => u.role === 'student');
  const admins = users.filter(u => u.role === 'admin');

  const labComputers = getLabComputers(selectedLab);
  const selectedLabData = labs.find(l => l.id === selectedLab);

  const getPCStatusIcon = (status: ComputerStatus) => {
    switch (status) {
      case 'operational':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'failing':
        return <AlertCircle className="w-4 h-4 text-red-600" />;
      case 'maintenance':
        return <Wrench className="w-4 h-4 text-yellow-600" />;
    }
  };

  const getPCStatusColor = (status: ComputerStatus) => {
    switch (status) {
      case 'operational':
        return 'bg-green-100 border-green-300 hover:bg-green-200';
      case 'failing':
        return 'bg-red-100 border-red-300 hover:bg-red-200';
      case 'maintenance':
        return 'bg-yellow-100 border-yellow-300 hover:bg-yellow-200';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
                <Computer className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Panel de Administración</h1>
                <p className="text-sm text-gray-500">{currentUser?.name}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
            >
              <LogOut className="w-5 h-5" />
              Cerrar Sesión
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Lab Info */}
        {currentUser?.labId && (
          <div className="mb-6 bg-indigo-50 border border-indigo-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-indigo-900">
                  {labs.find(l => l.id === currentUser.labId)?.name}
                </h2>
                <p className="text-sm text-indigo-700">
                  Tu laboratorio asignado - {labs.find(l => l.id === currentUser.labId)?.computers} computadoras
                </p>
              </div>
              <button
                onClick={() => navigate('/dashboard')}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
              >
                Ver Todos los Laboratorios
              </button>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('labs')}
            className={`px-6 py-3 font-medium transition ${
              activeTab === 'labs'
                ? 'border-b-2 border-indigo-600 text-indigo-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Computer className="w-5 h-5 inline mr-2" />
            Mi Laboratorio
          </button>
          <button
            onClick={() => setActiveTab('reservations')}
            className={`px-6 py-3 font-medium transition ${
              activeTab === 'reservations'
                ? 'border-b-2 border-indigo-600 text-indigo-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Calendar className="w-5 h-5 inline mr-2" />
            Solicitudes de Reserva
            {currentUser?.labId && reservationRequests.filter(r => r.labId === currentUser.labId && r.status === 'pending').length > 0 && (
              <span className="ml-2 bg-red-600 text-white text-xs px-2 py-0.5 rounded-full">
                {reservationRequests.filter(r => r.labId === currentUser.labId && r.status === 'pending').length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('problems')}
            className={`px-6 py-3 font-medium transition ${
              activeTab === 'problems'
                ? 'border-b-2 border-indigo-600 text-indigo-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <AlertCircle className="w-5 h-5 inline mr-2" />
            Reportes de Problemas
            {currentUser?.labId && problemReports.filter(p => p.labId === currentUser.labId && p.status !== 'resolved').length > 0 && (
              <span className="ml-2 bg-red-600 text-white text-xs px-2 py-0.5 rounded-full">
                {problemReports.filter(p => p.labId === currentUser.labId && p.status !== 'resolved').length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('schedules')}
            className={`px-6 py-3 font-medium transition ${
              activeTab === 'schedules'
                ? 'border-b-2 border-indigo-600 text-indigo-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <BarChart3 className="w-5 h-5 inline mr-2" />
            Horarios
          </button>
        </div>

        {/* Contenido de Tabs */}
        {activeTab === 'reservations' && currentUser?.labId && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Solicitudes de Reserva</h2>

            {/* Solicitudes Pendientes */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Pendientes de Aprobación</h3>
              <div className="bg-white rounded-lg shadow overflow-hidden">
                {reservationRequests.filter(r => r.labId === currentUser.labId && r.status === 'pending').length === 0 ? (
                  <div className="p-8 text-center text-gray-500">
                    No hay solicitudes pendientes
                  </div>
                ) : (
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Solicitante</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Horario</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Propósito</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {reservationRequests
                        .filter(r => r.labId === currentUser.labId && r.status === 'pending')
                        .map(request => {
                          const requester = users.find(u => u.id === request.requestedBy);
                          return (
                            <tr key={request.id}>
                              <td className="px-6 py-4 text-sm">
                                <div>
                                  <p className="font-medium text-gray-900">{requester?.name}</p>
                                  <p className="text-gray-500">{request.requestedByRole === 'teacher' ? 'Docente' : 'Estudiante'}</p>
                                </div>
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-900">{request.date}</td>
                              <td className="px-6 py-4 text-sm text-gray-900">
                                {request.startTime} - {request.endTime}
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-600">{request.purpose}</td>
                              <td className="px-6 py-4 text-sm">
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => handleApproveReservation(request.id)}
                                    className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition flex items-center gap-1"
                                  >
                                    <Check className="w-4 h-4" />
                                    Aprobar
                                  </button>
                                  <button
                                    onClick={() => handleRejectReservation(request.id)}
                                    className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition flex items-center gap-1"
                                  >
                                    <XCircle className="w-4 h-4" />
                                    Rechazar
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

            {/* Historial de Solicitudes */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Historial</h3>
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Solicitante</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Horario</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {reservationRequests
                      .filter(r => r.labId === currentUser.labId && r.status !== 'pending')
                      .slice(0, 10)
                      .map(request => {
                        const requester = users.find(u => u.id === request.requestedBy);
                        return (
                          <tr key={request.id}>
                            <td className="px-6 py-4 text-sm text-gray-900">{requester?.name}</td>
                            <td className="px-6 py-4 text-sm text-gray-900">{request.date}</td>
                            <td className="px-6 py-4 text-sm text-gray-900">
                              {request.startTime} - {request.endTime}
                            </td>
                            <td className="px-6 py-4 text-sm">
                              <span className={`px-2 py-1 rounded text-xs font-medium ${
                                request.status === 'approved'
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-red-100 text-red-800'
                              }`}>
                                {request.status === 'approved' ? 'Aprobada' : 'Rechazada'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'problems' && currentUser?.labId && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Reportes de Problemas Técnicos</h2>

            {/* Problemas Pendientes */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Problemas Activos</h3>
              <div className="bg-white rounded-lg shadow overflow-hidden">
                {problemReports.filter(p => p.labId === currentUser.labId && p.status !== 'resolved').length === 0 ? (
                  <div className="p-8 text-center text-gray-500">
                    No hay problemas reportados
                  </div>
                ) : (
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reportado por</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">PC</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Descripción</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Prioridad</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {problemReports
                        .filter(p => p.labId === currentUser.labId && p.status !== 'resolved')
                        .map(problem => {
                          const reporter = users.find(u => u.id === problem.reportedBy);
                          return (
                            <tr key={problem.id}>
                              <td className="px-6 py-4 text-sm">
                                <div>
                                  <p className="font-medium text-gray-900">{reporter?.name}</p>
                                  <p className="text-gray-500 text-xs">{problem.createdAt}</p>
                                </div>
                              </td>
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
                                  problem.status === 'in-progress'
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : 'bg-gray-100 text-gray-800'
                                }`}>
                                  {problem.status === 'in-progress' ? 'En Progreso' : 'Pendiente'}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-sm">
                                <div className="flex gap-2">
                                  {problem.status === 'pending' && (
                                    <button
                                      onClick={() => {
                                        updateProblemReport(problem.id, { status: 'in-progress' });
                                        window.location.reload();
                                      }}
                                      className="px-3 py-1 bg-yellow-600 text-white rounded hover:bg-yellow-700 transition text-xs"
                                    >
                                      Trabajando
                                    </button>
                                  )}
                                  <button
                                    onClick={() => handleResolveProblem(problem.id)}
                                    className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition flex items-center gap-1 text-xs"
                                  >
                                    <CheckCircle className="w-3 h-3" />
                                    Resolver
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

            {/* Problemas Resueltos */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Historial de Problemas Resueltos</h3>
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">PC</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Problema</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Solución</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Resuelto por</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {problemReports
                      .filter(p => p.labId === currentUser.labId && p.status === 'resolved')
                      .slice(0, 10)
                      .map(problem => {
                        const resolver = users.find(u => u.id === problem.resolvedBy);
                        return (
                          <tr key={problem.id}>
                            <td className="px-6 py-4 text-sm text-gray-900">
                              {problem.computerNumber ? `PC #${problem.computerNumber}` : 'General'}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-600">{problem.description}</td>
                            <td className="px-6 py-4 text-sm text-gray-600">{problem.resolution}</td>
                            <td className="px-6 py-4 text-sm">
                              <div>
                                <p className="text-gray-900">{resolver?.name}</p>
                                <p className="text-gray-500 text-xs">{problem.resolvedAt}</p>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'labs' && currentUser?.labId && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Gestión de {selectedLabData?.name}
            </h2>

            {/* Estado de Computadoras */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800">
                  Estado de Computadoras - {selectedLabData?.name}
                </h3>
                <div className="flex gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-gray-700">Operativa</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-600" />
                    <span className="text-gray-700">Fallando</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Wrench className="w-4 h-4 text-yellow-600" />
                    <span className="text-gray-700">Mantenimiento</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">PC</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Observaciones</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {labComputers.map(pc => (
                      <tr key={pc.id}>
                        <td className="px-6 py-4 text-sm">
                          <div className="flex items-center gap-2">
                            <Computer className="w-5 h-5 text-gray-600" />
                            <span className="font-semibold text-gray-900">PC #{pc.number}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <div className="flex items-center gap-2">
                            {getPCStatusIcon(pc.status)}
                            <span className={`px-2 py-1 rounded text-xs font-medium ${
                              pc.status === 'operational'
                                ? 'bg-green-100 text-green-800'
                                : pc.status === 'failing'
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {pc.status === 'operational' ? 'Operativa' : pc.status === 'failing' ? 'Fallando' : 'Mantenimiento'}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {pc.observation || '-'}
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleUnlockPC(pc.id)}
                              className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition flex items-center gap-1"
                              title="Desbloquear PC remotamente"
                            >
                              <Unlock className="w-4 h-4" />
                              Desbloquear
                            </button>
                            <button
                              onClick={() => handlePCClick(pc.id)}
                              className="px-3 py-1 bg-gray-600 text-white rounded hover:bg-gray-700 transition flex items-center gap-1"
                              title="Actualizar estado"
                            >
                              <Wrench className="w-4 h-4" />
                              Editar
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Estadísticas */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-8 h-8 text-green-600" />
                  <div>
                    <p className="text-sm text-gray-600">Operativas</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {labComputers.filter(pc => pc.status === 'operational').length}
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-8 h-8 text-red-600" />
                  <div>
                    <p className="text-sm text-gray-600">Fallando</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {labComputers.filter(pc => pc.status === 'failing').length}
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center gap-3">
                  <Wrench className="w-8 h-8 text-yellow-600" />
                  <div>
                    <p className="text-sm text-gray-600">Mantenimiento</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {labComputers.filter(pc => pc.status === 'maintenance').length}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'schedules' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Gestión de Horarios</h2>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowCourseModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                >
                  <Plus className="w-5 h-5" />
                  Nuevo Curso
                </button>
                <button
                  onClick={() => setShowScheduleModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                >
                  <Plus className="w-5 h-5" />
                  Nuevo Horario
                </button>
              </div>
            </div>

            {/* Selector de Laboratorio */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Seleccionar Laboratorio</label>
              <select
                value={selectedLab}
                onChange={(e) => setSelectedLab(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                {labs.map(lab => (
                  <option key={lab.id} value={lab.id}>{lab.name}</option>
                ))}
              </select>
            </div>

            {/* Matriz de Horarios */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Matriz de Horarios - {labs.find(l => l.id === selectedLab)?.name}
              </h3>
              <ScheduleMatrix labId={selectedLab} editable={false} />
            </div>

            {/* Lista de Cursos */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Cursos Activos</h3>
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Curso</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Docente</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estudiantes</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Color</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {courses.map(course => {
                      const teacher = users.find(u => u.id === course.teacherId);
                      return (
                        <tr key={course.id}>
                          <td className="px-6 py-4 text-sm font-medium text-gray-900">{course.name}</td>
                          <td className="px-6 py-4 text-sm text-gray-600">{teacher?.name}</td>
                          <td className="px-6 py-4 text-sm text-gray-600">{course.studentIds.length}</td>
                          <td className="px-6 py-4 text-sm">
                            <div className="flex items-center gap-2">
                              <div
                                className="w-6 h-6 rounded border-2"
                                style={{ backgroundColor: course.color, borderColor: course.color }}
                              ></div>
                              <span className="text-gray-600">{course.color}</span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'reports' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Reporte General de Uso de Laboratorios</h2>

            {/* Estadísticas Globales */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-gray-600">Total Asistencias</p>
                  <BarChart3 className="w-5 h-5 text-indigo-600" />
                </div>
                <p className="text-3xl font-bold text-gray-900">{attendances.length}</p>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-gray-600">Horas Totales</p>
                  <Clock className="w-5 h-5 text-green-600" />
                </div>
                <p className="text-3xl font-bold text-gray-900">
                  {Math.round(attendances.reduce((acc, a) => acc + (a.duration || 0), 0) / 60)}h
                </p>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-gray-600">Cursos Activos</p>
                  <Calendar className="w-5 h-5 text-purple-600" />
                </div>
                <p className="text-3xl font-bold text-gray-900">{courses.length}</p>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-gray-600">Estudiantes Activos</p>
                  <Users className="w-5 h-5 text-blue-600" />
                </div>
                <p className="text-3xl font-bold text-gray-900">
                  {new Set(attendances.map(a => a.studentId)).size}
                </p>
              </div>
            </div>

            {/* Uso por Laboratorio */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Uso por Laboratorio</h3>
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Laboratorio</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Sesiones</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Horas Totales</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">PCs Operativas</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">% Ocupación</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {labs.map(lab => {
                      const labAttendances = attendances.filter(a => a.labId === lab.id);
                      const labComputers = computers.filter(c => c.labId === lab.id);
                      const operationalPCs = labComputers.filter(c => c.status === 'operational').length;
                      const totalHours = Math.round(labAttendances.reduce((acc, a) => acc + (a.duration || 0), 0) / 60);
                      const occupancy = schedules.filter(s => s.labId === lab.id).length;
                      
                      return (
                        <tr key={lab.id}>
                          <td className="px-6 py-4 text-sm font-medium text-gray-900">{lab.name}</td>
                          <td className="px-6 py-4 text-sm text-gray-600">{labAttendances.length}</td>
                          <td className="px-6 py-4 text-sm text-gray-600">{totalHours}h</td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {operationalPCs}/{labComputers.length}
                          </td>
                          <td className="px-6 py-4 text-sm">
                            <div className="flex items-center gap-2">
                              <div className="flex-1 bg-gray-200 rounded-full h-2">
                                <div
                                  className="bg-indigo-600 h-2 rounded-full"
                                  style={{ width: `${Math.min(occupancy * 10, 100)}%` }}
                                ></div>
                              </div>
                              <span className="text-gray-600 w-12">{Math.min(occupancy * 10, 100)}%</span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Uso por Curso */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Uso por Curso</h3>
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Curso</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Docente</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estudiantes</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Asistencias</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Horas Totales</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Promedio/Est.</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {courses.map(course => {
                      const teacher = users.find(u => u.id === course.teacherId);
                      const courseAttendances = attendances.filter(a => a.courseId === course.id);
                      const totalHours = Math.round(courseAttendances.reduce((acc, a) => acc + (a.duration || 0), 0) / 60);
                      const avgPerStudent = course.studentIds.length > 0 
                        ? (courseAttendances.length / course.studentIds.length).toFixed(1)
                        : '0';
                      
                      return (
                        <tr key={course.id}>
                          <td className="px-6 py-4 text-sm">
                            <div className="flex items-center gap-2">
                              <div
                                className="w-3 h-3 rounded-full"
                                style={{ backgroundColor: course.color }}
                              ></div>
                              <span className="font-medium text-gray-900">{course.name}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">{teacher?.name}</td>
                          <td className="px-6 py-4 text-sm text-gray-600">{course.studentIds.length}</td>
                          <td className="px-6 py-4 text-sm text-gray-600">{courseAttendances.length}</td>
                          <td className="px-6 py-4 text-sm text-gray-600">{totalHours}h</td>
                          <td className="px-6 py-4 text-sm text-gray-600">{avgPerStudent} sesiones</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Ranking de Estudiantes */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Top 10 Estudiantes Más Activos</h3>
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Posición</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estudiante</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Código</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Asistencias</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Horas Totales</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Promedio/Sesión</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {students
                      .map(student => {
                        const studentAttendances = attendances.filter(a => a.studentId === student.id);
                        const totalMinutes = studentAttendances.reduce((acc, a) => acc + (a.duration || 0), 0);
                        const avgMinutes = studentAttendances.length > 0 
                          ? Math.round(totalMinutes / studentAttendances.length)
                          : 0;
                        
                        return {
                          student,
                          attendanceCount: studentAttendances.length,
                          totalHours: Math.round(totalMinutes / 60),
                          avgMinutes
                        };
                      })
                      .sort((a, b) => b.attendanceCount - a.attendanceCount)
                      .slice(0, 10)
                      .map((data, index) => (
                        <tr key={data.student.id} className={index < 3 ? 'bg-yellow-50' : ''}>
                          <td className="px-6 py-4 text-sm">
                            <span className={`font-bold ${
                              index === 0 ? 'text-yellow-600' :
                              index === 1 ? 'text-gray-500' :
                              index === 2 ? 'text-orange-600' :
                              'text-gray-900'
                            }`}>
                              #{index + 1}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm font-medium text-gray-900">{data.student.name}</td>
                          <td className="px-6 py-4 text-sm text-gray-600">{data.student.code}</td>
                          <td className="px-6 py-4 text-sm text-gray-600">{data.attendanceCount}</td>
                          <td className="px-6 py-4 text-sm text-gray-600">{data.totalHours}h</td>
                          <td className="px-6 py-4 text-sm text-gray-600">{data.avgMinutes} min</td>
                        </tr>
                      ))
                    }
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal Nuevo Usuario */}
      {showUserModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-900">Nuevo Usuario</h3>
              <button onClick={() => setShowUserModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleAddUser} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Código</label>
                <input
                  type="text"
                  value={newUser.code}
                  onChange={(e) => setNewUser({ ...newUser, code: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                <input
                  type="text"
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña</label>
                <input
                  type="password"
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Rol</label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value as any })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="student">Estudiante</option>
                  <option value="teacher">Docente</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition"
              >
                Crear Usuario
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Nuevo Curso */}
      {showCourseModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-900">Nuevo Curso</h3>
              <button onClick={() => setShowCourseModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleAddCourse} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del Curso</label>
                <input
                  type="text"
                  value={newCourse.name}
                  onChange={(e) => setNewCourse({ ...newCourse, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Docente</label>
                <select
                  value={newCourse.teacherId}
                  onChange={(e) => setNewCourse({ ...newCourse, teacherId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  required
                >
                  <option value="">Seleccione un docente</option>
                  {teachers.map(teacher => (
                    <option key={teacher.id} value={teacher.id}>{teacher.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Color (para matriz)</label>
                <input
                  type="color"
                  value={newCourse.color}
                  onChange={(e) => setNewCourse({ ...newCourse, color: e.target.value })}
                  className="w-full h-10 px-1 py-1 border border-gray-300 rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition"
              >
                Crear Curso
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Nuevo Horario */}
      {showScheduleModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-900">Nuevo Horario Fijo</h3>
              <button onClick={() => setShowScheduleModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleAddSchedule} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Curso</label>
                <select
                  value={newSchedule.courseId}
                  onChange={(e) => setNewSchedule({ ...newSchedule, courseId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  required
                >
                  <option value="">Seleccione un curso</option>
                  {courses.map(course => (
                    <option key={course.id} value={course.id}>{course.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Laboratorio</label>
                <select
                  value={newSchedule.labId}
                  onChange={(e) => setNewSchedule({ ...newSchedule, labId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  required
                >
                  <option value="">Seleccione un laboratorio</option>
                  {labs.map(lab => (
                    <option key={lab.id} value={lab.id}>{lab.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Día de la Semana</label>
                <select
                  value={newSchedule.dayOfWeek}
                  onChange={(e) => setNewSchedule({ ...newSchedule, dayOfWeek: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="1">Lunes</option>
                  <option value="2">Martes</option>
                  <option value="3">Miércoles</option>
                  <option value="4">Jueves</option>
                  <option value="5">Viernes</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Hora Inicio</label>
                  <input
                    type="time"
                    value={newSchedule.startTime}
                    onChange={(e) => setNewSchedule({ ...newSchedule, startTime: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Hora Fin</label>
                  <input
                    type="time"
                    value={newSchedule.endTime}
                    onChange={(e) => setNewSchedule({ ...newSchedule, endTime: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition"
              >
                Crear Horario
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Actualizar PC */}
      {showPCModal && selectedPC && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-900">
                Actualizar PC #{computers.find(c => c.id === selectedPC)?.number}
              </h3>
              <button onClick={() => setShowPCModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
                <select
                  value={pcUpdate.status}
                  onChange={(e) => setPCUpdate({ ...pcUpdate, status: e.target.value as ComputerStatus })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="operational">Operativa</option>
                  <option value="failing">Fallando</option>
                  <option value="maintenance">Mantenimiento</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Observaciones</label>
                <textarea
                  value={pcUpdate.observation}
                  onChange={(e) => setPCUpdate({ ...pcUpdate, observation: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  rows={3}
                  placeholder="Describe el problema o estado..."
                />
              </div>
              <button
                onClick={handleUpdatePC}
                className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition"
              >
                Actualizar Estado
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}