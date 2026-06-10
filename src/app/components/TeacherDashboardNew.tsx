import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LogOut,
  BookOpen,
  Calendar,
  Users,
  Clock,
  FileText,
  Bell,
  Check,
  ChevronLeft,
  X,
  BarChart3
} from 'lucide-react';
import {
  User,
  Course,
  Task,
  getUnreadCount,
  addSchedule,
  addClassSession,
  addNotification,
  getCourseAttendances,
  getTeacherCourses,
  getTodayActiveSessions,
  getUserNotifications,
  markNotificationAsRead,
  addTask,
  getCourseTasks,
  deleteTask,
  labs,
  users,
  courses,
  classSessions
} from '../data/mockData';
import { ScheduleMatrix } from './ScheduleMatrix';
import { ScheduleViewModal } from './ScheduleViewModal';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export function TeacherDashboardNew() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [activeTab, setActiveTab] = useState<'students' | 'stats' | 'tasks'>('students');
  const [showReserveModal, setShowReserveModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleViewCourse, setScheduleViewCourse] = useState<Course | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    dueDate: ''
  });
  const [showGeneralScheduleModal, setShowGeneralScheduleModal] = useState(false);
  const [scheduleMode, setScheduleMode] = useState<'view' | 'reserve'>('view');
  const [selectedTimeBlocks, setSelectedTimeBlocks] = useState<Array<{
    labId: string;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
  }>>([]);
  const [reservationCourseId, setReservationCourseId] = useState('');
  const [selectedLabForSchedule, setSelectedLabForSchedule] = useState('lab1');

  const [reservation, setReservation] = useState({
    labId: '',
    dayOfWeek: 1,
    startTime: '08:00',
    endTime: '09:40'
  });

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      const user = JSON.parse(storedUser);
      if (user.role !== 'teacher') {
        navigate('/');
      }
      setCurrentUser(user);
      setUnreadCount(getUnreadCount(user.id));
    } else {
      navigate('/');
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    navigate('/');
  };

  const handleReserveFromMatrix = (day: number, startTime: string, endTime: string) => {
    if (!selectedCourse) {
      alert('Debes seleccionar un curso primero');
      return;
    }
    
    setReservation({
      labId: reservation.labId || 'lab1',
      dayOfWeek: day,
      startTime,
      endTime
    });
    setShowReserveModal(true);
  };

  const handleConfirmReservation = () => {
    if (!selectedCourse) return;

    addSchedule({
      courseId: selectedCourse.id,
      labId: reservation.labId,
      dayOfWeek: reservation.dayOfWeek,
      startTime: reservation.startTime,
      endTime: reservation.endTime,
      type: 'reserved',
      date: new Date().toISOString().split('T')[0]
    });

    alert('Reserva creada exitosamente');
    setShowReserveModal(false);
    window.location.reload();
  };

  const handleToggleTimeBlock = (labId: string, day: number, startTime: string, endTime: string) => {
    const blockExists = selectedTimeBlocks.some(
      b => b.labId === labId && b.dayOfWeek === day && b.startTime === startTime && b.endTime === endTime
    );

    if (blockExists) {
      setSelectedTimeBlocks(selectedTimeBlocks.filter(
        b => !(b.labId === labId && b.dayOfWeek === day && b.startTime === startTime && b.endTime === endTime)
      ));
    } else {
      setSelectedTimeBlocks([...selectedTimeBlocks, { labId, dayOfWeek: day, startTime, endTime }]);
    }
  };

  const handleConfirmMultipleReservations = () => {
    if (!reservationCourseId) {
      alert('Por favor selecciona un curso');
      return;
    }

    if (selectedTimeBlocks.length === 0) {
      alert('Por favor selecciona al menos un bloque horario');
      return;
    }

    selectedTimeBlocks.forEach(block => {
      addSchedule({
        courseId: reservationCourseId,
        labId: block.labId,
        dayOfWeek: block.dayOfWeek,
        startTime: block.startTime,
        endTime: block.endTime,
        type: 'reserved',
        date: new Date().toISOString().split('T')[0]
      });
    });

    alert(`✅ ${selectedTimeBlocks.length} reserva(s) creada(s) exitosamente`);
    setShowGeneralScheduleModal(false);
    setSelectedTimeBlocks([]);
    setReservationCourseId('');
    setScheduleMode('view');
    window.location.reload();
  };

  const handleStartClass = () => {
    if (!selectedCourse || !currentUser) return;

    const today = new Date().toISOString().split('T')[0];
    
    // Crear sesión de clase
    const session = addClassSession({
      scheduleId: 'manual',
      courseId: selectedCourse.id,
      labId: 'lab1', // Esto debería venir del horario
      date: today,
      status: 'active',
      startedAt: new Date().toISOString()
    });

    // Notificar a los estudiantes
    selectedCourse.studentIds.forEach(studentId => {
      addNotification({
        userId: studentId,
        type: 'class-start',
        message: `La clase de ${selectedCourse.name} ha iniciado. Registra tu asistencia.`,
        read: false,
        relatedId: session.id
      });
    });

    alert(`Clase iniciada. Se notificó a ${selectedCourse.studentIds.length} estudiantes.`);
    window.location.reload();
  };

  const handleMarkNotificationRead = (notificationId: string) => {
    if (!currentUser) return;
    markNotificationAsRead(notificationId);
    setUnreadCount(getUnreadCount(currentUser.id));
    setShowNotifications(false);
  };

  const handleCreateTask = () => {
    if (!selectedCourse || !currentUser) return;
    if (!newTask.title || !newTask.description || !newTask.dueDate) {
      alert('Por favor completa todos los campos');
      return;
    }

    const task = addTask({
      courseId: selectedCourse.id,
      title: newTask.title,
      description: newTask.description,
      dueDate: newTask.dueDate,
      createdAt: new Date().toISOString(),
      createdBy: currentUser.id
    });

    // Notificar a los estudiantes
    selectedCourse.studentIds.forEach(studentId => {
      addNotification({
        userId: studentId,
        type: 'task-assigned',
        message: `Nueva tarea asignada en ${selectedCourse.name}: ${newTask.title}`,
        read: false,
        createdAt: new Date().toISOString(),
        relatedId: task.id
      });
    });

    alert(`✅ Tarea creada. Se notificó a ${selectedCourse.studentIds.length} estudiantes.`);
    setShowTaskModal(false);
    setNewTask({ title: '', description: '', dueDate: '' });
    window.location.reload();
  };

  if (!currentUser) return null;

  const teacherCourses = getTeacherCourses(currentUser.id);
  const notifications = currentUser ? getUserNotifications(currentUser.id) : [];
  const activeSessions = getTodayActiveSessions();
  const hasCourseActiveSession = selectedCourse 
    ? activeSessions.some(s => s.courseId === selectedCourse.id)
    : false;

  // Vista principal: Lista de cursos
  if (!selectedCourse) {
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
                  <h1 className="text-xl font-bold text-gray-900">Mis Cursos</h1>
                  <p className="text-sm text-gray-500">{currentUser?.name}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
                >
                  <Bell className="w-6 h-6" />
                  {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 w-5 h-5 bg-red-600 text-white text-xs rounded-full flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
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

        {/* Notificaciones Dropdown */}
        {showNotifications && (
          <div className="fixed top-20 right-8 w-96 bg-white rounded-lg shadow-xl border border-gray-200 z-20 max-h-96 overflow-y-auto">
            <div className="p-4 border-b border-gray-200">
              <h3 className="font-semibold text-gray-900">Notificaciones</h3>
            </div>
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                No tienes notificaciones
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {notifications.map(notif => (
                  <div
                    key={notif.id}
                    className={`p-4 hover:bg-gray-50 ${!notif.read ? 'bg-blue-50' : ''}`}
                  >
                    <p className="text-sm text-gray-900">{notif.message}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {format(new Date(notif.createdAt), 'dd/MM/yyyy HH:mm', { locale: es })}
                    </p>
                    {!notif.read && (
                      <button
                        onClick={() => handleMarkNotificationRead(notif.id)}
                        className="text-xs text-blue-600 mt-2 hover:underline"
                      >
                        Marcar como leída
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Mis Cursos</h2>
              <p className="text-gray-600">Haz clic en un curso para gestionar estudiantes y estadísticas</p>
            </div>
            <button
              onClick={() => {
                setSelectedTimeBlocks([]);
                setReservationCourseId('');
                setSelectedLabForSchedule('lab1');
                setScheduleMode('view');
                setShowGeneralScheduleModal(true);
              }}
              className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-semibold shadow-lg"
            >
              <Calendar className="w-5 h-5" />
              Ver Horarios y Reservar
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {teacherCourses.map(course => {
              const hasActiveSession = activeSessions.some(s => s.courseId === course.id);
              return (
                <div
                  key={course.id}
                  className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition border-l-4"
                  style={{ borderLeftColor: course.color }}
                >
                  <button
                    onClick={() => setSelectedCourse(course)}
                    className="w-full text-left"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-900 mb-2">{course.name}</h3>
                        {hasActiveSession && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full">
                            <div className="w-2 h-2 bg-green-600 rounded-full animate-pulse"></div>
                            Clase activa
                          </span>
                        )}
                      </div>
                      <div
                        className="w-12 h-12 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: course.color + '20' }}
                      >
                        <BookOpen className="w-6 h-6" style={{ color: course.color }} />
                      </div>
                    </div>

                    <div className="space-y-2 text-sm text-gray-600 mb-4">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4" />
                        <span>{course.studentIds.length} estudiantes</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span>{getCourseAttendances(course.id).length} sesiones registradas</span>
                      </div>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Vista de curso individual
  const courseStudents = selectedCourse.studentIds
    .map(id => users.find(u => u.id === id))
    .filter(Boolean) as User[];
  const courseAttendances = getCourseAttendances(selectedCourse.id);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSelectedCourse(null)}
                className="p-2 hover:bg-gray-100 rounded-lg transition"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: selectedCourse.color + '40' }}
              >
                <BookOpen className="w-6 h-6" style={{ color: selectedCourse.color }} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">{selectedCourse.name}</h1>
                <p className="text-sm text-gray-500">{courseStudents.length} estudiantes</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {!hasCourseActiveSession && (
                <button
                  onClick={handleStartClass}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-semibold"
                >
                  <Check className="w-5 h-5" />
                  Iniciar Clase
                </button>
              )}
              {hasCourseActiveSession && (
                <div className="flex items-center gap-2 px-4 py-2 bg-green-100 text-green-800 rounded-lg font-semibold">
                  <div className="w-2 h-2 bg-green-600 rounded-full animate-pulse"></div>
                  Clase en curso
                </div>
              )}
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
              >
                <Bell className="w-6 h-6" />
                {unreadCount > 0 && (
                  <span className="absolute top-0 right-0 w-5 h-5 bg-red-600 text-white text-xs rounded-full flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
              >
                <LogOut className="w-5 h-5" />
                Salir
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Notificaciones */}
      {showNotifications && (
        <div className="fixed top-20 right-8 w-96 bg-white rounded-lg shadow-xl border border-gray-200 z-20 max-h-96 overflow-y-auto">
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Notificaciones</h3>
          </div>
          {notifications.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              No tienes notificaciones
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {notifications.map(notif => (
                <div
                  key={notif.id}
                  className={`p-4 hover:bg-gray-50 ${!notif.read ? 'bg-blue-50' : ''}`}
                >
                  <p className="text-sm text-gray-900">{notif.message}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {format(new Date(notif.createdAt), 'dd/MM/yyyy HH:mm', { locale: es })}
                  </p>
                  {!notif.read && (
                    <button
                      onClick={() => handleMarkNotificationRead(notif.id)}
                      className="text-xs text-blue-600 mt-2 hover:underline"
                    >
                      Marcar como leída
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('students')}
            className={`px-6 py-3 font-medium transition ${
              activeTab === 'students'
                ? 'border-b-2 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
            style={{ borderBottomColor: activeTab === 'students' ? selectedCourse.color : 'transparent' }}
          >
            <Users className="w-5 h-5 inline mr-2" />
            Estudiantes
          </button>
          <button
            onClick={() => setActiveTab('stats')}
            className={`px-6 py-3 font-medium transition ${
              activeTab === 'stats'
                ? 'border-b-2 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
            style={{ borderBottomColor: activeTab === 'stats' ? selectedCourse.color : 'transparent' }}
          >
            <BarChart3 className="w-5 h-5 inline mr-2" />
            Estadísticas
          </button>
          <button
            onClick={() => setActiveTab('tasks')}
            className={`px-6 py-3 font-medium transition ${
              activeTab === 'tasks'
                ? 'border-b-2 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
            style={{ borderBottomColor: activeTab === 'tasks' ? selectedCourse.color : 'transparent' }}
          >
            <FileText className="w-5 h-5 inline mr-2" />
            Tareas
          </button>
        </div>

        {/* Contenido */}
        {activeTab === 'students' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Lista de Estudiantes</h2>
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Código</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nombre</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Asistencias</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {courseStudents.map(student => {
                    const studentAttendances = courseAttendances.filter(a => a.studentId === student.id);
                    return (
                      <tr key={student.id}>
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{student.code}</td>
                        <td className="px-6 py-4 text-sm text-gray-900">{student.name}</td>
                        <td className="px-6 py-4 text-sm text-gray-500">{student.email}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{studentAttendances.length} sesiones</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'stats' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Estadísticas del Curso</h2>

            {/* Cuadrados de estadísticas principales */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg shadow p-6 border-l-4 border-blue-600">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium text-blue-900">Número de Estudiantes</p>
                  <Users className="w-8 h-8 text-blue-600" />
                </div>
                <p className="text-4xl font-bold text-blue-900">{courseStudents.length}</p>
              </div>

              <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg shadow p-6 border-l-4 border-green-600">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium text-green-900">Horas Totales de Clases</p>
                  <Clock className="w-8 h-8 text-green-600" />
                </div>
                <p className="text-4xl font-bold text-green-900">
                  {Math.round(courseAttendances.reduce((acc, a) => acc + (a.duration || 0), 0) / 60)}h
                </p>
              </div>

              <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg shadow p-6 border-l-4 border-purple-600">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium text-purple-900">Total de Sesiones</p>
                  <Calendar className="w-8 h-8 text-purple-600" />
                </div>
                <p className="text-4xl font-bold text-purple-900">
                  {classSessions.filter(s => s.courseId === selectedCourse.id).length}
                </p>
              </div>

              <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg shadow p-6 border-l-4 border-orange-600">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium text-orange-900">Promedio Estudiantes/Sesión</p>
                  <BarChart3 className="w-8 h-8 text-orange-600" />
                </div>
                <p className="text-4xl font-bold text-orange-900">
                  {(() => {
                    const totalSessions = classSessions.filter(s => s.courseId === selectedCourse.id).length;
                    return totalSessions > 0
                      ? Math.round(courseAttendances.length / totalSessions)
                      : 0;
                  })()}
                </p>
              </div>
            </div>

            <h3 className="text-lg font-semibold text-gray-800 mb-4">Ranking de Uso</h3>
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estudiante</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sesiones</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Horas Totales</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Usa Laptop/PC</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {courseStudents.map(student => {
                    const studentAttendances = courseAttendances.filter(a => a.studentId === student.id);
                    const totalMinutes = studentAttendances.reduce((acc, a) => acc + (a.duration || 0), 0);
                    const laptopCount = studentAttendances.filter(a => a.useType === 'laptop').length;
                    const pcCount = studentAttendances.filter(a => a.useType === 'lab-pc').length;

                    return (
                      <tr key={student.id}>
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{student.name}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{studentAttendances.length}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {Math.round(totalMinutes / 60)}h {totalMinutes % 60}m
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          <div className="flex gap-3">
                            <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                              PC: {pcCount}
                            </span>
                            <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                              Laptop: {laptopCount}
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'tasks' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Tareas y Prácticas</h2>
              <button
                onClick={() => setShowTaskModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold"
              >
                <FileText className="w-5 h-5" />
                Nueva Tarea
              </button>
            </div>

            {(() => {
              const courseTasks = getCourseTasks(selectedCourse.id);

              if (courseTasks.length === 0) {
                return (
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
                    <FileText className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-700 font-medium">No hay tareas asignadas</p>
                    <p className="text-gray-600 text-sm mt-2">
                      Crea una nueva tarea para que los estudiantes puedan verla
                    </p>
                  </div>
                );
              }

              return (
                <div className="space-y-4">
                  {courseTasks.map(task => (
                    <div key={task.id} className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-600">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="text-lg font-bold text-gray-900 mb-2">{task.title}</h3>
                          <p className="text-gray-700 mb-4">{task.description}</p>
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <div className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              <span>Fecha límite: {format(new Date(task.dueDate), 'dd/MM/yyyy', { locale: es })}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              <span>Creada: {format(new Date(task.createdAt), 'dd/MM/yyyy HH:mm', { locale: es })}</span>
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            if (confirm('¿Eliminar esta tarea?')) {
                              deleteTask(task.id);
                              window.location.reload();
                            }
                          }}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        )}
      </div>

      {/* Modal de Nueva Tarea */}
      {showTaskModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-900">Nueva Tarea</h3>
              <button
                onClick={() => {
                  setShowTaskModal(false);
                  setNewTask({ title: '', description: '', dueDate: '' });
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Título de la Tarea
                </label>
                <input
                  type="text"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ej: Práctica de Programación #1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descripción
                </label>
                <textarea
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  rows={5}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Describe la tarea, objetivos y requisitos..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Fecha Límite
                </label>
                <input
                  type="date"
                  value={newTask.dueDate}
                  onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-900">
                  <strong>Nota:</strong> Esta tarea será visible para todos los estudiantes del curso {selectedCourse?.name}.
                  Se les enviará una notificación automáticamente.
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleCreateTask}
                  className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-semibold"
                >
                  ✓ Crear Tarea
                </button>
                <button
                  onClick={() => {
                    setShowTaskModal(false);
                    setNewTask({ title: '', description: '', dueDate: '' });
                  }}
                  className="flex-1 border border-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-50 transition"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal General de Horarios y Reservas */}
      {showGeneralScheduleModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-7xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className={`px-6 py-4 flex items-center justify-between ${
              scheduleMode === 'view'
                ? 'bg-gradient-to-r from-blue-600 to-cyan-600'
                : 'bg-gradient-to-r from-indigo-600 to-purple-600'
            }`}>
              <div className="flex items-center gap-3">
                <Calendar className="w-8 h-8 text-white" />
                <div>
                  <h2 className="text-2xl font-bold text-white">
                    {scheduleMode === 'view' ? 'Horarios y Disponibilidad' : 'Reservar Horarios'}
                  </h2>
                  <p className="text-sm text-indigo-100">
                    {scheduleMode === 'view'
                      ? 'Visualiza los horarios ocupados y disponibles de cada laboratorio'
                      : 'Selecciona uno o varios bloques horarios para reservar'
                    }
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowGeneralScheduleModal(false);
                  setSelectedTimeBlocks([]);
                  setReservationCourseId('');
                  setSelectedLabForSchedule('lab1');
                  setScheduleMode('view');
                }}
                className="p-2 hover:bg-white/20 rounded-lg transition"
              >
                <X className="w-6 h-6 text-white" />
              </button>
            </div>

            {/* Contenido */}
            <div className="flex-1 overflow-y-auto p-6">
              {/* Selector de Laboratorio y Info */}
              <div className="mb-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Seleccionar Laboratorio
                    </label>
                    <select
                      value={selectedLabForSchedule}
                      onChange={(e) => {
                        setSelectedLabForSchedule(e.target.value);
                        setSelectedTimeBlocks([]);
                      }}
                      className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    >
                      {labs.map(lab => (
                        <option key={lab.id} value={lab.id}>{lab.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-3">
                    {scheduleMode === 'reserve' && selectedTimeBlocks.length > 0 && (
                      <div className="bg-indigo-50 border border-indigo-200 rounded-lg px-4 py-2">
                        <p className="text-sm font-semibold text-indigo-900">
                          {selectedTimeBlocks.length} bloque(s) seleccionado(s)
                        </p>
                      </div>
                    )}

                    {scheduleMode === 'view' && (
                      <button
                        onClick={() => setScheduleMode('reserve')}
                        className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-semibold shadow-lg"
                      >
                        <Calendar className="w-5 h-5" />
                        Hacer Reserva
                      </button>
                    )}
                  </div>
                </div>

                {scheduleMode === 'view' ? (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-sm text-blue-900">
                      <strong>Información:</strong> Estás viendo los horarios actuales del laboratorio.
                      Los bloques <span className="bg-green-100 px-2 py-0.5 rounded">LIBRES</span> están disponibles para reserva.
                      Haz clic en <strong>"Hacer Reserva"</strong> para seleccionar bloques horarios.
                    </p>
                  </div>
                ) : (
                  <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                    <p className="text-sm text-purple-900">
                      <strong>Instrucciones:</strong> Haz clic en los bloques horarios{' '}
                      <span className="bg-green-100 px-2 py-0.5 rounded">LIBRES</span> para seleccionarlos.
                      Puedes seleccionar múltiples bloques. Los bloques seleccionados se marcarán en{' '}
                      <span className="bg-indigo-200 px-2 py-0.5 rounded">MORADO</span>.
                    </p>
                  </div>
                )}
              </div>

              {/* Matriz de Horarios */}
              <ScheduleMatrix
                labId={selectedLabForSchedule}
                currentUserId={currentUser.id}
                onBlockClick={scheduleMode === 'reserve'
                  ? (day, startTime, endTime) => {
                      handleToggleTimeBlock(selectedLabForSchedule, day, startTime, endTime);
                    }
                  : undefined
                }
                editable={scheduleMode === 'reserve'}
                selectedBlocks={selectedTimeBlocks}
              />
            </div>

            {/* Footer con confirmación - solo en modo reserva */}
            {scheduleMode === 'reserve' && selectedTimeBlocks.length > 0 && (
              <div className="border-t border-gray-200 bg-gray-50 px-6 py-4">
                <div className="max-w-2xl mx-auto space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Selecciona el curso para estas reservas
                    </label>
                    <select
                      value={reservationCourseId}
                      onChange={(e) => setReservationCourseId(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-base"
                    >
                      <option value="">-- Selecciona un curso --</option>
                      {teacherCourses.map(course => (
                        <option key={course.id} value={course.id}>{course.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={handleConfirmMultipleReservations}
                      className="flex-1 bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition font-semibold shadow-lg text-lg"
                    >
                      ✓ Confirmar {selectedTimeBlocks.length} Reserva(s)
                    </button>
                    <button
                      onClick={() => {
                        setSelectedTimeBlocks([]);
                        setReservationCourseId('');
                      }}
                      className="px-6 border border-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-100 transition"
                    >
                      Limpiar Selección
                    </button>
                    <button
                      onClick={() => {
                        setScheduleMode('view');
                        setSelectedTimeBlocks([]);
                        setReservationCourseId('');
                      }}
                      className="px-6 border border-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-100 transition"
                    >
                      Volver a Vista
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal de Reserva */}
      {showReserveModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-900">Confirmar Reserva</h3>
              <button onClick={() => setShowReserveModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Laboratorio</label>
                <select
                  value={reservation.labId}
                  onChange={(e) => setReservation({ ...reservation, labId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  {labs.map(lab => (
                    <option key={lab.id} value={lab.id}>{lab.name}</option>
                  ))}
                </select>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Curso: <span className="font-semibold">{selectedCourse?.name}</span></p>
                <p className="text-sm text-gray-600">Horario: <span className="font-semibold">{reservation.startTime} - {reservation.endTime}</span></p>
              </div>
              <button
                onClick={handleConfirmReservation}
                className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-semibold"
              >
                Confirmar Reserva
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}