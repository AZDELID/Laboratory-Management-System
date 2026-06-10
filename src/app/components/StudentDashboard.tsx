import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LogOut,
  Menu,
  X,
  Calendar,
  Bell,
  CheckCircle,
  XCircle,
  BookOpen,
  User as UserIcon
} from 'lucide-react';
import { DigitalClock } from './DigitalClock';
import {
  users,
  labs,
  User,
  authenticateUser,
  addReservationRequest,
  isLabAvailable,
  getUserNotifications,
  markNotificationAsRead,
  updateUser
} from '../data/mockData';

export function StudentDashboard() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeSection, setActiveSection] = useState<'reservation' | 'notifications' | 'profile'>('reservation');
  const [showLoginForm, setShowLoginForm] = useState(true);

  // Profile edit state
  const [editName, setEditName] = useState('');
  const [isEditingName, setIsEditingName] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);

  // Login state
  const [studentCode, setStudentCode] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Reservation state
  const [reservation, setReservation] = useState({
    labId: '',
    date: '',
    startTime: '08:00',
    endTime: '09:40',
    purpose: '',
    customName: ''
  });
  const [reservationError, setReservationError] = useState('');
  const [reservationSuccess, setReservationSuccess] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem('currentStudentUser');
    if (storedUser) {
      const user = JSON.parse(storedUser);
      if (user.role === 'student') {
        setCurrentUser(user);
        setShowLoginForm(false);
      }
    }
  }, []);

  const handleStudentLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    const user = authenticateUser(studentCode, password);

    if (!user) {
      setLoginError('Código de estudiante o contraseña incorrectos');
      return;
    }

    if (user.role !== 'student') {
      setLoginError('Solo los estudiantes pueden acceder aquí');
      return;
    }

    // FIX: excluir contraseña de lo que se guarda en localStorage
    const { password: _pwd, ...sessionUser } = user;
    setCurrentUser(user);
    localStorage.setItem('currentStudentUser', JSON.stringify(sessionUser));
    setShowLoginForm(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('currentStudentUser');
    setCurrentUser(null);
    setShowLoginForm(true);
    navigate('/');
  };

  const handleCreateReservation = (e: React.FormEvent) => {
    e.preventDefault();
    setReservationError('');

    if (!currentUser) return;

    // FIX: isLabAvailable() ya incluye la validación de almuerzo internamente
    if (!isLabAvailable(reservation.labId, reservation.date, reservation.startTime, reservation.endTime)) {
      setReservationError('El laboratorio no está disponible en ese horario (puede estar ocupado o caer en el horario de almuerzo 13:00–14:30)');
      return;
    }

    addReservationRequest({
      requestedBy: currentUser.id,
      requestedByRole: 'student',
      labId: reservation.labId,
      date: reservation.date,
      startTime: reservation.startTime,
      endTime: reservation.endTime,
      purpose: reservation.purpose,
      customName: reservation.customName
    });

    setReservationSuccess(true);
    setTimeout(() => {
      setReservationSuccess(false);
      setReservation({
        labId: '',
        date: '',
        startTime: '08:00',
        endTime: '09:40',
        purpose: '',
        customName: ''
      });
    }, 3000);
  };

  // FIX: contador para forzar re-render sin recargar la página
  const [tick, setTick] = useState(0);

  const handleMarkAsRead = (notificationId: string) => {
    markNotificationAsRead(notificationId);
    setTick(t => t + 1);
  };

  const handleUpdateName = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !editName.trim()) return;

    updateUser(currentUser.id, { name: editName.trim() });

    const updatedUser = { ...currentUser, name: editName.trim() };
    setCurrentUser(updatedUser);
    // FIX: guardar sesión sin contraseña (password ya no está en SessionUser)
    localStorage.setItem('currentStudentUser', JSON.stringify(updatedUser));

    setIsEditingName(false);
    setProfileSuccess(true);
    setTimeout(() => setProfileSuccess(false), 3000);
  };

  // FIX: renombrar la variable local para evitar que oculte el import 'notifications'
  const userNotifications = currentUser ? getUserNotifications(currentUser.id) : [];
  const unreadNotifications = userNotifications.filter(n => !n.read);

  // Login Form
  if (showLoginForm) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-full mb-4">
              <BookOpen className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Portal del Estudiante
            </h1>
            <p className="text-gray-600">
              Solicitudes y Notificaciones
            </p>
          </div>

          <form onSubmit={handleStudentLogin} className="space-y-6">
            <div>
              <label htmlFor="studentCode" className="block text-sm font-medium text-gray-700 mb-2">
                Código de Estudiante
              </label>
              <input
                type="text"
                id="studentCode"
                value={studentCode}
                onChange={(e) => {
                  setStudentCode(e.target.value);
                  setLoginError('');
                }}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
                placeholder="Ingresa tu código de estudiante"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Contraseña
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setLoginError('');
                }}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
                placeholder="Ingresa tu contraseña"
                required
              />
            </div>

            {loginError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition shadow-lg hover:shadow-xl"
            >
              Ingresar
            </button>

            <div className="pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
              >
                Volver al Inicio
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Dashboard
  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className={`bg-white border-r border-gray-200 transition-all duration-300 ${
        sidebarOpen ? 'w-64' : 'w-20'
      } fixed h-full z-20`}>
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          {sidebarOpen && (
            <h2 className="font-bold text-gray-900">Menú</h2>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        <nav className="p-4 space-y-2">
          <button
            onClick={() => setActiveSection('reservation')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${
              activeSection === 'reservation'
                ? 'bg-indigo-600 text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Calendar className="w-5 h-5 flex-shrink-0" />
            {sidebarOpen && <span>Solicitar Reserva</span>}
          </button>

          <button
            onClick={() => setActiveSection('notifications')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${
              activeSection === 'notifications'
                ? 'bg-indigo-600 text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Bell className="w-5 h-5 flex-shrink-0" />
            {sidebarOpen && (
              <div className="flex items-center justify-between flex-1">
                <span>Notificaciones</span>
                {unreadNotifications.length > 0 && (
                  <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                    {unreadNotifications.length}
                  </span>
                )}
              </div>
            )}
          </button>

          <button
            onClick={() => setActiveSection('profile')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${
              activeSection === 'profile'
                ? 'bg-indigo-600 text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <UserIcon className="w-5 h-5 flex-shrink-0" />
            {sidebarOpen && <span>Mi Perfil</span>}
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-20'}`}>
        {/* Header */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Portal del Estudiante</h1>
                  <p className="text-sm text-gray-500">{currentUser?.name}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <DigitalClock compact />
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

        <div className="p-6">
          {/* Solicitar Reserva Section */}
          {activeSection === 'reservation' && (
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Solicitar Reserva de Laboratorio</h2>

              {reservationSuccess ? (
                <div className="text-center py-8">
                  <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6">
                    <CheckCircle className="w-12 h-12 text-green-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">
                    ¡Solicitud Enviada!
                  </h3>
                  <p className="text-gray-600 mb-2">
                    Tu solicitud de reserva ha sido enviada exitosamente.
                  </p>
                  <p className="text-sm text-indigo-600">
                    El administrador la revisará pronto. Revisa la sección de Notificaciones para conocer el estado.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleCreateReservation} className="space-y-4">
                  <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4 mb-4">
                    <p className="text-sm text-indigo-900">
                      <strong>Estudiante:</strong> {currentUser?.name}
                    </p>
                    <p className="text-xs text-indigo-700 mt-1">
                      Código: {currentUser?.code}
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nombre de la Actividad <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={reservation.customName}
                      onChange={(e) => setReservation({ ...reservation, customName: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="Ej: Práctica de Programación, Tarea de Base de Datos..."
                      required
                    />
                    <p className="text-xs text-gray-500 mt-1">Este nombre aparecerá en el horario del laboratorio</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Laboratorio</label>
                    <select
                      value={reservation.labId}
                      onChange={(e) => setReservation({ ...reservation, labId: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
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
                      value={reservation.date}
                      onChange={(e) => setReservation({ ...reservation, date: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Hora Inicio</label>
                      <input
                        type="time"
                        value={reservation.startTime}
                        onChange={(e) => setReservation({ ...reservation, startTime: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Hora Fin</label>
                      <input
                        type="time"
                        value={reservation.endTime}
                        onChange={(e) => setReservation({ ...reservation, endTime: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Propósito de la Reserva</label>
                    <textarea
                      value={reservation.purpose}
                      onChange={(e) => setReservation({ ...reservation, purpose: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      rows={3}
                      placeholder="Describe el propósito de la reserva..."
                      required
                    />
                  </div>

                  {reservationError && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                      {reservationError}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition font-semibold"
                  >
                    Enviar Solicitud
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Notificaciones Section */}
          {activeSection === 'notifications' && (
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Mis Notificaciones</h2>

              {userNotifications.length === 0 ? (
                <div className="text-center py-12">
                  <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No tienes notificaciones</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {unreadNotifications.length > 0 && (
                    <div className="mb-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                        <span className="bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
                          {unreadNotifications.length}
                        </span>
                        Nuevas
                      </h3>
                      {unreadNotifications.map(notification => (
                        <div
                          key={notification.id}
                          className={`rounded-xl p-6 mb-4 shadow-lg transform transition-all hover:scale-[1.02] ${
                            notification.type === 'reservation-approved'
                              ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-400'
                              : notification.type === 'reservation-rejected'
                              ? 'bg-gradient-to-r from-red-50 to-rose-50 border-2 border-red-400'
                              : 'bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-400'
                          }`}
                        >
                          <div className="flex items-start gap-4">
                            <div className={`w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0 shadow-md ${
                              notification.type === 'reservation-approved'
                                ? 'bg-gradient-to-br from-green-400 to-emerald-500'
                                : notification.type === 'reservation-rejected'
                                ? 'bg-gradient-to-br from-red-400 to-rose-500'
                                : 'bg-gradient-to-br from-blue-400 to-indigo-500'
                            }`}>
                              {notification.type === 'reservation-approved' ? (
                                <CheckCircle className="w-9 h-9 text-white" />
                              ) : notification.type === 'reservation-rejected' ? (
                                <XCircle className="w-9 h-9 text-white" />
                              ) : (
                                <Bell className="w-9 h-9 text-white" />
                              )}
                            </div>

                            <div className="flex-1">
                              <div className={`inline-block px-4 py-2 rounded-full mb-3 font-bold text-lg ${
                                notification.type === 'reservation-approved'
                                  ? 'bg-green-500 text-white shadow-md'
                                  : notification.type === 'reservation-rejected'
                                  ? 'bg-red-500 text-white shadow-md'
                                  : 'bg-blue-500 text-white shadow-md'
                              }`}>
                                {notification.type === 'reservation-approved'
                                  ? '🎉 ¡Solicitud Aprobada!'
                                  : notification.type === 'reservation-rejected'
                                  ? '⚠️ Solicitud Rechazada'
                                  : notification.message}
                              </div>

                              {notification.reviewData && (
                                <div className={`rounded-lg p-4 mb-4 shadow-inner ${
                                  notification.type === 'reservation-approved'
                                    ? 'bg-white/70 border border-green-200'
                                    : notification.type === 'reservation-rejected'
                                    ? 'bg-white/70 border border-red-200'
                                    : 'bg-white/70 border border-blue-200'
                                }`}>
                                  <div className="grid grid-cols-1 gap-2">
                                    <div className="flex items-center gap-2">
                                      <span className={`font-bold ${
                                        notification.type === 'reservation-approved' ? 'text-green-700' : 'text-red-700'
                                      }`}>🏫 Laboratorio:</span>
                                      <span className="text-gray-800 font-semibold">{notification.reviewData.labName}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <span className={`font-bold ${
                                        notification.type === 'reservation-approved' ? 'text-green-700' : 'text-red-700'
                                      }`}>📅 Fecha:</span>
                                      <span className="text-gray-800 font-semibold">{notification.reviewData.date}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <span className={`font-bold ${
                                        notification.type === 'reservation-approved' ? 'text-green-700' : 'text-red-700'
                                      }`}>⏰ Horario:</span>
                                      <span className="text-gray-800 font-semibold">{notification.reviewData.startTime} - {notification.reviewData.endTime}</span>
                                    </div>
                                  </div>

                                  {notification.type === 'reservation-approved' && (
                                    <div className="mt-3 p-3 bg-green-100 border-l-4 border-green-500 rounded">
                                      <p className="text-green-800 font-semibold">
                                        ✅ Tu reserva ha sido confirmada. ¡Nos vemos en el laboratorio!
                                      </p>
                                    </div>
                                  )}

                                  {notification.reviewData.rejectionReason && (
                                    <div className="mt-3 p-3 bg-red-100 border-l-4 border-red-500 rounded">
                                      <p className="text-red-800 font-bold mb-1">📋 Motivo del rechazo:</p>
                                      <p className="text-red-700">{notification.reviewData.rejectionReason}</p>
                                    </div>
                                  )}
                                </div>
                              )}

                              <button
                                onClick={() => handleMarkAsRead(notification.id)}
                                className={`px-4 py-2 rounded-lg font-semibold transition-all shadow-md hover:shadow-lg ${
                                  notification.type === 'reservation-approved'
                                    ? 'bg-green-600 text-white hover:bg-green-700'
                                    : notification.type === 'reservation-rejected'
                                    ? 'bg-red-600 text-white hover:bg-red-700'
                                    : 'bg-indigo-600 text-white hover:bg-indigo-700'
                                }`}
                              >
                                ✓ Marcar como leída
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {userNotifications.filter(n => n.read).length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">Leídas</h3>
                      {userNotifications.filter(n => n.read).map(notification => (
                        <div
                          key={notification.id}
                          className="border border-gray-300 bg-gray-100 rounded-lg p-4 mb-3 opacity-70"
                        >
                          <div className="flex items-start gap-3">
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                              notification.type === 'reservation-approved'
                                ? 'bg-green-200'
                                : notification.type === 'reservation-rejected'
                                ? 'bg-red-200'
                                : 'bg-gray-200'
                            }`}>
                              {notification.type === 'reservation-approved' ? (
                                <CheckCircle className="w-7 h-7 text-green-600" />
                              ) : notification.type === 'reservation-rejected' ? (
                                <XCircle className="w-7 h-7 text-red-600" />
                              ) : (
                                <Bell className="w-7 h-7 text-gray-600" />
                              )}
                            </div>

                            <div className="flex-1">
                              <h4 className={`font-bold mb-2 ${
                                notification.type === 'reservation-approved'
                                  ? 'text-green-700'
                                  : notification.type === 'reservation-rejected'
                                  ? 'text-red-700'
                                  : 'text-gray-700'
                              }`}>
                                {notification.type === 'reservation-approved'
                                  ? '✅ Solicitud Aprobada'
                                  : notification.type === 'reservation-rejected'
                                  ? '❌ Solicitud Rechazada'
                                  : notification.message}
                              </h4>

                              {notification.reviewData && (
                                <div className="bg-white/50 rounded p-3 space-y-1">
                                  <p className="text-sm text-gray-700">
                                    <strong>Laboratorio:</strong> {notification.reviewData.labName}
                                  </p>
                                  <p className="text-sm text-gray-700">
                                    <strong>Fecha:</strong> {notification.reviewData.date}
                                  </p>
                                  <p className="text-sm text-gray-700">
                                    <strong>Horario:</strong> {notification.reviewData.startTime} - {notification.reviewData.endTime}
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Perfil Section */}
          {activeSection === 'profile' && (
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Mi Perfil</h2>

              {profileSuccess && (
                <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
                  ✓ Nombre actualizado exitosamente
                </div>
              )}

              <div className="space-y-6">
                {/* Información del usuario */}
                <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 bg-indigo-600 rounded-full flex items-center justify-center">
                      <UserIcon className="w-8 h-8 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-gray-900">{currentUser?.name}</h3>
                      <p className="text-sm text-gray-600">Código: {currentUser?.code}</p>
                      <p className="text-xs text-gray-500">{currentUser?.email}</p>
                    </div>
                  </div>
                </div>

                {/* Editar nombre */}
                <div className="border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Editar Nombre</h3>

                  {!isEditingName ? (
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Nombre actual:</p>
                        <p className="text-lg font-medium text-gray-900">{currentUser?.name}</p>
                      </div>
                      <button
                        onClick={() => {
                          setEditName(currentUser?.name || '');
                          setIsEditingName(true);
                        }}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                      >
                        Cambiar Nombre
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleUpdateName} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Nuevo Nombre
                        </label>
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                          placeholder="Ingresa tu nuevo nombre"
                          required
                          autoFocus
                        />
                      </div>
                      <div className="flex gap-3">
                        <button
                          type="submit"
                          className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                        >
                          Guardar
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsEditingName(false);
                            setEditName('');
                          }}
                          className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                        >
                          Cancelar
                        </button>
                      </div>
                    </form>
                  )}
                </div>

                {/* Información adicional */}
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Información de la Cuenta</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Rol:</span>
                      <span className="text-sm font-medium text-gray-900">Estudiante</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Código:</span>
                      <span className="text-sm font-medium text-gray-900">{currentUser?.code}</span>
                    </div>
                    {currentUser?.email && (
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Email:</span>
                        <span className="text-sm font-medium text-gray-900">{currentUser.email}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
