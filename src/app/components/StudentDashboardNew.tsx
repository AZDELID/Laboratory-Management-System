import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LogOut,
  Clock,
  Computer,
  X,
  LogIn as LoginIcon,
  LogOut as LogoutIcon,
  FileText,
  Bell,
  CheckCircle,
  XCircle,
  ChevronRight
} from 'lucide-react';
import {
  User,
  Course,
  Task,
  getStudentCourses,
  getStudentAttendances,
  getCourseTasks,
  labs,
  users,
  courses as allCourses,
  addAttendance,
  updateAttendance,
  attendances,
  getTodayActiveSessions,
  getUserNotifications,
  markNotificationAsRead,
  getUnreadCount
} from '../data/mockData';
import { format, parseISO, differenceInMinutes } from 'date-fns';
import { es } from 'date-fns/locale';

export function StudentDashboardNew() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [showCheckInModal, setShowCheckInModal] = useState(false);
  const [showCheckOutModal, setShowCheckOutModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const [checkIn, setCheckIn] = useState({
    labId: '',
    computerNumber: 1,
    useType: 'lab-pc' as 'lab-pc' | 'laptop'
  });

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      const user = JSON.parse(storedUser);
      if (user.role !== 'student') {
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

  const handleCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!currentUser || !selectedCourse) return;

    // Verificar si ya tiene una sesión activa
    const activeSession = attendances.find(a => 
      a.studentId === currentUser.id && !a.exitTime
    );

    if (activeSession) {
      alert('Ya tienes una sesión activa. Debes registrar tu salida primero.');
      return;
    }

    // Verificar si el curso tiene una clase activa
    const today = new Date().toISOString().split('T')[0];
    const activeSessions = getTodayActiveSessions();
    const courseActiveSession = activeSessions.find(s => s.courseId === selectedCourse.id);

    if (!courseActiveSession) {
      alert('No hay una clase activa para este curso en este momento.');
      return;
    }

    addAttendance({
      studentId: currentUser.id,
      courseId: selectedCourse.id,
      labId: checkIn.labId,
      computerNumber: checkIn.computerNumber,
      useType: checkIn.useType,
      entryTime: new Date().toISOString(),
      sessionId: courseActiveSession.id
    });

    alert('Ingreso registrado exitosamente');
    setShowCheckInModal(false);
    setCheckIn({ labId: '', computerNumber: 1, useType: 'lab-pc' });
    window.location.reload();
  };

  const handleCheckOut = () => {
    if (!currentUser) return;

    const activeSession = attendances.find(a => 
      a.studentId === currentUser.id && !a.exitTime
    );

    if (!activeSession) {
      alert('No tienes ninguna sesión activa');
      return;
    }

    const exitTime = new Date().toISOString();
    const duration = differenceInMinutes(
      new Date(exitTime),
      new Date(activeSession.entryTime)
    );

    updateAttendance(activeSession.id, {
      exitTime,
      duration
    });

    alert('Salida registrada exitosamente');
    setShowCheckOutModal(false);
    window.location.reload();
  };

  const handleMarkNotificationRead = (notificationId: string) => {
    if (!currentUser) return;
    markNotificationAsRead(notificationId);
    setUnreadCount(getUnreadCount(currentUser.id));
  };

  if (!currentUser) return null;

  const studentCourses = getStudentCourses(currentUser.id);
  const studentAttendances = getStudentAttendances(currentUser.id);
  const activeSession = attendances.find(a => 
    a.studentId === currentUser.id && !a.exitTime
  );
  const activeSessions = getTodayActiveSessions();
  const notifications = getUserNotifications(currentUser.id);

  const selectedLab = labs.find(l => l.id === checkIn.labId);

  // Vista principal: Lista de cursos
  if (!selectedCourse) {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
                  <Computer className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Mis Cursos</h1>
                  <p className="text-sm text-gray-500">{currentUser?.name} ({currentUser?.code})</p>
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

        {/* Sesión Activa */}
        {activeSession && (
          <div className="bg-green-50 border-b border-green-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center">
                    <Clock className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-green-900">Sesión Activa</h3>
                    <p className="text-sm text-green-700">
                      {allCourses.find(c => c.id === activeSession.courseId)?.name} - 
                      {' '}{labs.find(l => l.id === activeSession.labId)?.name} - PC #{activeSession.computerNumber}
                    </p>
                    <p className="text-sm text-green-600">
                      Entrada: {format(parseISO(activeSession.entryTime), 'HH:mm', { locale: es })}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowCheckOutModal(true)}
                  className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-semibold"
                >
                  <LogoutIcon className="w-5 h-5" />
                  Registrar Salida
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Tus Cursos Inscritos</h2>
            <p className="text-gray-600">Selecciona un curso para registrar asistencia o ver tu historial</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {studentCourses.map(course => {
              const hasActiveSession = activeSessions.some(s => s.courseId === course.id);
              const teacher = users.find(u => u.id === course.teacherId);
              const courseAttendances = studentAttendances.filter(a => a.courseId === course.id);

              return (
                <button
                  key={course.id}
                  onClick={() => setSelectedCourse(course)}
                  className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition text-left border-l-4 relative"
                  style={{ borderLeftColor: course.color }}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-900 mb-2">{course.name}</h3>
                      <p className="text-sm text-gray-600 mb-2">Docente: {teacher?.name}</p>
                      {hasActiveSession ? (
                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full">
                          <CheckCircle className="w-3 h-3" />
                          Clase activa
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-600 text-xs font-semibold rounded-full">
                          <XCircle className="w-3 h-3" />
                          Sin clase
                        </span>
                      )}
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  </div>

                  <div className="space-y-1 text-sm text-gray-600">
                    <p>{courseAttendances.length} asistencias registradas</p>
                    <p>{Math.round(courseAttendances.reduce((acc, a) => acc + (a.duration || 0), 0) / 60)}h totales</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Vista de curso individual
  const courseAttendances = studentAttendances.filter(a => a.courseId === selectedCourse.id);
  const hasCourseActiveSession = activeSessions.some(s => s.courseId === selectedCourse.id);
  const teacher = users.find(u => u.id === selectedCourse.teacherId);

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
                <ChevronRight className="w-6 h-6 rotate-180" />
              </button>
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: selectedCourse.color + '40' }}
              >
                <Computer className="w-6 h-6" style={{ color: selectedCourse.color }} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">{selectedCourse.name}</h1>
                <p className="text-sm text-gray-500">{teacher?.name}</p>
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
        {/* Estado del Curso */}
        <div className="mb-8">
          <div className={`rounded-lg p-6 ${hasCourseActiveSession ? 'bg-green-50 border border-green-200' : 'bg-gray-50 border border-gray-200'}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                {hasCourseActiveSession ? (
                  <>
                    <CheckCircle className="w-8 h-8 text-green-600" />
                    <div>
                      <h3 className="text-lg font-bold text-green-900">Clase Activa</h3>
                      <p className="text-sm text-green-700">Puedes registrar tu asistencia ahora</p>
                    </div>
                  </>
                ) : (
                  <>
                    <XCircle className="w-8 h-8 text-gray-600" />
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">No hay clase activa</h3>
                      <p className="text-sm text-gray-600">El docente aún no ha iniciado la clase</p>
                    </div>
                  </>
                )}
              </div>
              {hasCourseActiveSession && !activeSession && (
                <button
                  onClick={() => setShowCheckInModal(true)}
                  className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-semibold"
                >
                  <LoginIcon className="w-5 h-5" />
                  Registrar Asistencia
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Tareas Asignadas */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Tareas Asignadas</h2>

          {(() => {
            const courseTasks = getCourseTasks(selectedCourse.id);

            if (courseTasks.length === 0) {
              return (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
                  <FileText className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600">No hay tareas asignadas para este curso</p>
                </div>
              );
            }

            return (
              <div className="space-y-4">
                {courseTasks.map(task => {
                  const dueDate = new Date(task.dueDate);
                  const today = new Date();
                  const isOverdue = dueDate < today;
                  const daysUntilDue = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

                  return (
                    <div
                      key={task.id}
                      className={`bg-white rounded-lg shadow p-6 border-l-4 ${
                        isOverdue ? 'border-red-600' : daysUntilDue <= 3 ? 'border-yellow-600' : 'border-blue-600'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h3 className="text-lg font-bold text-gray-900 mb-2">{task.title}</h3>
                          <p className="text-gray-700 mb-3">{task.description}</p>
                        </div>
                        <div className="ml-4">
                          {isOverdue ? (
                            <span className="px-3 py-1 bg-red-100 text-red-800 text-xs font-semibold rounded-full">
                              Vencida
                            </span>
                          ) : daysUntilDue <= 3 ? (
                            <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-semibold rounded-full">
                              Por vencer
                            </span>
                          ) : (
                            <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full">
                              Pendiente
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          <span>Fecha límite: {format(dueDate, 'dd/MM/yyyy', { locale: es })}</span>
                        </div>
                        {!isOverdue && daysUntilDue >= 0 && (
                          <span className="text-gray-500">
                            {daysUntilDue === 0 ? 'Vence hoy' : `${daysUntilDue} día${daysUntilDue > 1 ? 's' : ''} restante${daysUntilDue > 1 ? 's' : ''}`}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })()}
        </div>

        {/* Historial */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Historial de Asistencias</h2>
          
          {courseAttendances.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-12 text-center">
              <Clock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No tienes asistencias registradas para este curso</p>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Laboratorio</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">PC #</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tipo</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Entrada</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Salida</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Duración</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {courseAttendances.sort((a, b) => 
                    new Date(b.entryTime).getTime() - new Date(a.entryTime).getTime()
                  ).map(attendance => {
                    const lab = labs.find(l => l.id === attendance.labId);
                    return (
                      <tr key={attendance.id}>
                        <td className="px-6 py-4 text-sm text-gray-900">{lab?.name}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{attendance.computerNumber}</td>
                        <td className="px-6 py-4 text-sm">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            attendance.useType === 'lab-pc' 
                              ? 'bg-blue-100 text-blue-800' 
                              : 'bg-green-100 text-green-800'
                          }`}>
                            {attendance.useType === 'lab-pc' ? 'PC Lab' : 'Laptop'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {format(parseISO(attendance.entryTime), 'dd/MM/yy HH:mm', { locale: es })}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {attendance.exitTime 
                            ? format(parseISO(attendance.exitTime), 'dd/MM/yy HH:mm', { locale: es })
                            : <span className="text-yellow-600 font-medium">En curso</span>
                          }
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {attendance.duration ? `${attendance.duration} min` : '-'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal Check In */}
      {showCheckInModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-900">Registrar Asistencia</h3>
              <button onClick={() => setShowCheckInModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleCheckIn} className="space-y-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-blue-900 font-medium">{selectedCourse.name}</p>
                <p className="text-xs text-blue-700">{teacher?.name}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Laboratorio</label>
                <select
                  value={checkIn.labId}
                  onChange={(e) => setCheckIn({ ...checkIn, labId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                >
                  <option value="">Seleccione un laboratorio</option>
                  {labs.map(lab => (
                    <option key={lab.id} value={lab.id}>{lab.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Número de Computadora (1-{selectedLab?.computers || 30})
                </label>
                <input
                  type="number"
                  min="1"
                  max={selectedLab?.computers || 30}
                  value={checkIn.computerNumber}
                  onChange={(e) => setCheckIn({ ...checkIn, computerNumber: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Tipo de Uso</label>
                <div className="space-y-2">
                  <label className="flex items-center gap-3 p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
                    <input
                      type="radio"
                      name="useType"
                      value="lab-pc"
                      checked={checkIn.useType === 'lab-pc'}
                      onChange={(e) => setCheckIn({ ...checkIn, useType: e.target.value as any })}
                      className="w-4 h-4 text-green-600"
                    />
                    <div>
                      <p className="font-medium text-gray-900">Computadora del Laboratorio</p>
                      <p className="text-sm text-gray-500">Usaré una PC del laboratorio</p>
                    </div>
                  </label>
                  <label className="flex items-center gap-3 p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
                    <input
                      type="radio"
                      name="useType"
                      value="laptop"
                      checked={checkIn.useType === 'laptop'}
                      onChange={(e) => setCheckIn({ ...checkIn, useType: e.target.value as any })}
                      className="w-4 h-4 text-green-600"
                    />
                    <div>
                      <p className="font-medium text-gray-900">Laptop Propia</p>
                      <p className="text-sm text-gray-500">Traeré mi propia laptop</p>
                    </div>
                  </label>
                </div>
              </div>
              <button
                type="submit"
                className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition font-semibold"
              >
                Confirmar Asistencia
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Check Out */}
      {showCheckOutModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-900">Confirmar Salida</h3>
              <button onClick={() => setShowCheckOutModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="mb-6">
              <p className="text-gray-700 mb-4">
                ¿Estás seguro de que deseas registrar tu salida del laboratorio?
              </p>
              {activeSession && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">
                    <strong>Laboratorio:</strong> {labs.find(l => l.id === activeSession.labId)?.name}
                  </p>
                  <p className="text-sm text-gray-600 mb-1">
                    <strong>PC:</strong> #{activeSession.computerNumber}
                  </p>
                  <p className="text-sm text-gray-600">
                    <strong>Hora de entrada:</strong> {format(parseISO(activeSession.entryTime), 'HH:mm', { locale: es })}
                  </p>
                </div>
              )}
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowCheckOutModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
              >
                Cancelar
              </button>
              <button
                onClick={handleCheckOut}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
              >
                Confirmar Salida
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
