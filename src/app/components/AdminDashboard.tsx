import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  LogOut,
  Menu,
  X,
  Computer,
  FileText,
  AlertCircle,
  Unlock,
  Edit2,
  Lock,
  CheckCircle,
  XCircle,
  Bell,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { format, startOfWeek, addDays, isSameDay } from 'date-fns';
import { es } from 'date-fns/locale';
import { DigitalClock } from "./DigitalClock";
import {
  users,
  labs,
  courses,
  schedules,
  computers,
  getLabComputers,
  updateComputer,
  User,
  getTimeBlocks,
  isLunchTime,
  reservationRequests,
  problemReports,
  approveReservationRequest,
  rejectReservationRequest,
  resolveProblemReport,
  getUserNotifications,
  markNotificationAsRead,
} from "../data/mockData";
import { getNowInLima, formatHHMM } from "../utils/time";

export function AdminDashboard() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeSection, setActiveSection] = useState<"lab" | "reservations" | "problems">("lab");
  const [showNotifications, setShowNotifications] = useState(false);
  const [currentWeekStart, setCurrentWeekStart] = useState(() => startOfWeek(new Date(), { weekStartsOn: 1 }));
  // FIX: contador de re-render para reflejar mutaciones de mockData sin recargar página
  const [tick, setTick] = useState(0);
  const forceRefresh = () => setTick(t => t + 1);

  useEffect(() => {
    const raw = localStorage.getItem("currentUser");
    if (!raw) { navigate("/"); return; }
    let user: User;
    try { user = JSON.parse(raw); } catch { navigate("/"); return; }
    if (user.role !== "admin") { navigate("/"); return; }
    setCurrentUser(user);
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    navigate("/");
  };

  const handleUnlockPC = (pcId: string) => {
    updateComputer(pcId, { status: 'operational', observation: undefined });
    forceRefresh();
  };

  const handleEditPC = (pcId: string) => {
    const obs = window.prompt('Ingresa la observación o motivo de bloqueo:');
    if (obs === null) return;
    updateComputer(pcId, { status: 'maintenance', observation: obs.trim() || 'Sin descripción' });
    forceRefresh();
  };

  const handleApproveReservation = (requestId: string) => {
    approveReservationRequest(requestId, currentUser?.id);
    forceRefresh();
  };

  const handleRejectReservation = (requestId: string) => {
    rejectReservationRequest(requestId, currentUser?.id);
    forceRefresh();
  };

  const handleApproveFromNotification = (requestId: string, notificationId: string) => {
    approveReservationRequest(requestId, currentUser?.id);
    markNotificationAsRead(notificationId);
    setShowNotifications(false);
    forceRefresh();
  };

  const handleRejectFromNotification = (requestId: string, notificationId: string) => {
    rejectReservationRequest(requestId, currentUser?.id);
    markNotificationAsRead(notificationId);
    setShowNotifications(false);
    forceRefresh();
  };

  const handleResolveProblem = (reportId: string) => {
    if (!currentUser) return;
    const resolution = window.prompt('Describe la resolución del problema:');
    if (resolution === null) return;
    resolveProblemReport(reportId, currentUser.id, resolution.trim() || 'Resuelto sin descripción');
    forceRefresh();
  };

  const handlePreviousWeek = () => {
    setCurrentWeekStart(prev => addDays(prev, -7));
  };

  const handleNextWeek = () => {
    setCurrentWeekStart(prev => addDays(prev, 7));
  };

  const handleToday = () => {
    setCurrentWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }));
  };

  // Generar fechas de la semana actual (Lunes a Viernes)
  const weekDates = Array.from({ length: 5 }, (_, i) => addDays(currentWeekStart, i));

  // Obtener el laboratorio del admin actual
  const myLab = labs.find(
    (lab) => lab.id === currentUser?.labId,
  );

  // Filtrar horarios solo del laboratorio del admin
  const myLabSchedules = schedules.filter(
    (s) => s.labId === currentUser?.labId,
  );

  // Filtrar solicitudes solo del laboratorio del admin
  const myLabReservations = reservationRequests.filter(
    (r) => r.labId === currentUser?.labId,
  );
  const pendingReservations = myLabReservations.filter(
    (r) => r.status === "pending",
  );

  // Filtrar reportes solo del laboratorio del admin
  const myLabProblems = problemReports.filter(
    (p) => p.labId === currentUser?.labId,
  );
  // FIX: usar p.status en vez de p.resolved (propiedad inexistente)
  const unresolvedProblems = myLabProblems.filter(
    (p) => p.status !== 'resolved',
  );

  // Obtener notificaciones del administrador
  const myNotifications = currentUser
    ? getUserNotifications(currentUser.id).filter(
        (n) => !n.read,
      )
    : [];
  const unreadNotifications = myNotifications.filter(
    (n) => n.type === "reservation-request",
  );

  // FIX: memoizar timeBlocks — el resultado nunca cambia, no hay que recalcularlo cada render
  const timeBlocks = useMemo(() => getTimeBlocks(), []);

  const isBlockInUse = (date: Date, blockStart: string, blockEnd: string) => {
    // FIX: usar utilidad centralizada en lugar de duplicar la lógica de Lima
    const nowInLima = getNowInLima();
    if (!isSameDay(date, nowInLima)) return false;
    const currentTime = formatHHMM(nowInLima);
    return currentTime >= blockStart && currentTime < blockEnd;
  };

  const getCourseForBlock = (
    date: Date,
    startTime: string,
    endTime: string,
  ) => {
    const dayOfWeek = date.getDay();
    const dateString = format(date, 'yyyy-MM-dd');

    const schedule = myLabSchedules.find((s) => {
      const matchesTime = s.startTime <= startTime && s.endTime >= endTime;

      // Para reservas con fecha específica
      if (s.type === 'reserved' && s.date) {
        return s.date === dateString && matchesTime;
      }

      // Para horarios fijos por día de la semana
      return s.dayOfWeek === dayOfWeek && matchesTime;
    });

    if (schedule) {
      const course = courses.find(
        (c) => c.id === schedule.courseId,
      );
      return {
        course: course || null,
        customName: schedule.customName,
        color: course?.color || "#6366F1", // Indigo por defecto para reservas personalizadas
        schedule: schedule, // Retornar también el schedule completo
      };
    }
    return null;
  };

  // FIX: usar datos reales de computadoras en lugar de Math.random()
  const labComputers = useMemo(
    () => currentUser?.labId ? getLabComputers(currentUser.labId) : [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentUser?.labId, tick],
  );

  if (!currentUser || !myLab) return null;

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside
        className={`bg-white border-r border-gray-200 transition-all duration-300 ${
          sidebarOpen ? "w-64" : "w-20"
        } fixed h-full z-20`}
      >
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          {sidebarOpen && (
            <h2 className="font-bold text-gray-900">Menú</h2>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            {sidebarOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>

        <nav className="p-4 space-y-2">
          <button
            onClick={() => setActiveSection("lab")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${
              activeSection === "lab"
                ? "bg-indigo-600 text-white"
                : "text-gray-700 hover:bg-gray-100"
            }`}
          >
            <Computer className="w-5 h-5 flex-shrink-0" />
            {sidebarOpen && <span>Mi Laboratorio</span>}
          </button>

          <button
            onClick={() => setActiveSection("reservations")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${
              activeSection === "reservations"
                ? "bg-indigo-600 text-white"
                : "text-gray-700 hover:bg-gray-100"
            }`}
          >
            <FileText className="w-5 h-5 flex-shrink-0" />
            {sidebarOpen && (
              <div className="flex items-center justify-between flex-1">
                <span>Solicitudes</span>
                {pendingReservations.length > 0 && (
                  <span className="bg-yellow-500 text-white text-xs px-2 py-1 rounded-full">
                    {pendingReservations.length}
                  </span>
                )}
              </div>
            )}
          </button>

          <button
            onClick={() => setActiveSection("problems")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${
              activeSection === "problems"
                ? "bg-indigo-600 text-white"
                : "text-gray-700 hover:bg-gray-100"
            }`}
          >
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            {sidebarOpen && (
              <div className="flex items-center justify-between flex-1">
                <span>Reportes</span>
                {unresolvedProblems.length > 0 && (
                  <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                    {unresolvedProblems.length}
                  </span>
                )}
              </div>
            )}
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <div
        className={`flex-1 transition-all duration-300 ${sidebarOpen ? "ml-64" : "ml-20"}`}
      >
        {/* Header */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
                  <Computer className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">
                    {myLab.name}
                  </h1>
                  <p className="text-sm text-gray-500">
                    {currentUser.name}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <DigitalClock compact />

                {/* Notificaciones */}
                <div className="relative">
                  <button
                    onClick={() =>
                      setShowNotifications(!showNotifications)
                    }
                    className="relative p-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadNotifications.length > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                        {unreadNotifications.length}
                      </span>
                    )}
                  </button>

                  {/* Panel de notificaciones */}
                  {showNotifications && (
                    <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-xl border border-gray-200 z-50 max-h-[600px] overflow-y-auto">
                      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                        <h3 className="font-bold text-gray-900">
                          Notificaciones
                        </h3>
                        <button
                          onClick={() =>
                            setShowNotifications(false)
                          }
                          className="text-gray-400 hover:text-gray-600"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>

                      {unreadNotifications.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">
                          No tienes notificaciones nuevas
                        </div>
                      ) : (
                        <div className="divide-y divide-gray-200">
                          {unreadNotifications.map(
                            (notification) => (
                              <div
                                key={notification.id}
                                className="p-4 hover:bg-gray-50"
                              >
                                <div className="flex items-start gap-3 mb-3">
                                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                                    <Bell className="w-5 h-5 text-blue-600" />
                                  </div>
                                  <div className="flex-1">
                                    <p className="font-semibold text-gray-900 mb-1">
                                      Nueva Solicitud de Reserva
                                    </p>
                                    <p className="text-sm text-gray-600 mb-2">
                                      {
                                        notification.requestData
                                          ?.requestedByName
                                      }{" "}
                                      (
                                      {notification.requestData
                                        ?.requestedByRole ===
                                      "student"
                                        ? "Estudiante"
                                        : "Docente"}
                                      )
                                    </p>
                                  </div>
                                </div>

                                {notification.requestData && (
                                  <div className="ml-13 space-y-2 mb-3">
                                    <div className="bg-gray-50 p-3 rounded-lg space-y-1">
                                      <p className="text-sm">
                                        <strong className="text-gray-700">
                                          Fecha:
                                        </strong>{" "}
                                        {
                                          notification
                                            .requestData.date
                                        }
                                      </p>
                                      <p className="text-sm">
                                        <strong className="text-gray-700">
                                          Horario:
                                        </strong>{" "}
                                        {
                                          notification
                                            .requestData
                                            .startTime
                                        }{" "}
                                        -{" "}
                                        {
                                          notification
                                            .requestData.endTime
                                        }
                                      </p>
                                      <p className="text-sm">
                                        <strong className="text-gray-700">
                                          Propósito:
                                        </strong>{" "}
                                        {
                                          notification
                                            .requestData.purpose
                                        }
                                      </p>
                                    </div>
                                  </div>
                                )}

                                <div className="ml-13 flex gap-2">
                                  <button
                                    onClick={() =>
                                      handleApproveFromNotification(
                                        notification.relatedId!,
                                        notification.id,
                                      )
                                    }
                                    className="flex items-center gap-1 px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition text-sm flex-1"
                                  >
                                    <CheckCircle className="w-4 h-4" />
                                    Aceptar
                                  </button>
                                  <button
                                    onClick={() =>
                                      handleRejectFromNotification(
                                        notification.relatedId!,
                                        notification.id,
                                      )
                                    }
                                    className="flex items-center gap-1 px-3 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition text-sm flex-1"
                                  >
                                    <XCircle className="w-4 h-4" />
                                    Rechazar
                                  </button>
                                </div>
                              </div>
                            ),
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>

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
          {/* Mi Laboratorio Section */}
          {activeSection === "lab" && (
            <div className="space-y-6">
              {/* Navegación de Semanas */}
              <div className="bg-white rounded-lg shadow-lg p-4">
                <div className="flex items-center justify-between">
                  <button
                    onClick={handlePreviousWeek}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
                  >
                    <ChevronLeft className="w-5 h-5" />
                    Semana Anterior
                  </button>

                  <div className="text-center">
                    <p className="text-sm text-gray-600">Semana del</p>
                    <p className="text-lg font-bold text-gray-900">
                      {format(weekDates[0], "d 'de' MMMM", { locale: es })} - {format(weekDates[4], "d 'de' MMMM 'de' yyyy", { locale: es })}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={handleToday}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition"
                    >
                      Hoy
                    </button>
                    <button
                      onClick={handleNextWeek}
                      className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
                    >
                      Semana Siguiente
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Matrix View */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  Horario Semanal
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr>
                        <th className="border border-gray-300 bg-gray-100 p-2 text-sm">
                          Horario
                        </th>
                        {weekDates.map((date, idx) => {
                          const isToday = isSameDay(date, new Date());
                          return (
                            <th
                              key={idx}
                              className={`border border-gray-300 p-2 text-sm ${
                                isToday ? 'bg-indigo-100 text-indigo-900 font-bold' : 'bg-gray-100'
                              }`}
                            >
                              <div className="text-center">
                                <div>{format(date, 'EEEE', { locale: es })}</div>
                                <div className={isToday ? 'font-bold' : ''}>{format(date, 'd/MM')}</div>
                              </div>
                            </th>
                          );
                        })}
                      </tr>
                    </thead>
                    <tbody>
                      {timeBlocks.map((block, blockIdx) => {
                        // FIX: pasar ambos argumentos requeridos
                        const isLunch = isLunchTime(block.start, block.end);
                        return (
                          <tr key={blockIdx}>
                            <td className="border border-gray-300 bg-gray-50 p-2 text-xs font-medium text-center whitespace-nowrap">
                              {block.start} - {block.end}
                            </td>
                            {weekDates.map((date, dayIdx) => {
                              const isToday = isSameDay(date, new Date());

                              if (isLunch) {
                                return (
                                  <td
                                    key={dayIdx}
                                    className={`border border-gray-300 bg-yellow-100 p-2 text-center ${
                                      isToday ? 'ring-2 ring-indigo-400 ring-inset' : ''
                                    }`}
                                  >
                                    <div className="flex items-center justify-center gap-1">
                                      <Lock className="w-3 h-3 text-yellow-700" />
                                      <span className="text-xs text-yellow-700">
                                        Almuerzo
                                      </span>
                                    </div>
                                  </td>
                                );
                              }

                              const blockInfo =
                                getCourseForBlock(
                                  date,
                                  block.start,
                                  block.end,
                                );

                              if (blockInfo) {
                                const isReserved = blockInfo.schedule?.type === 'reserved';
                                const inUse = isBlockInUse(date, block.start, block.end);

                                // Determinar color y texto
                                let bgColor = blockInfo.color;
                                let textColor = 'text-white';
                                let displayText = blockInfo.course?.name || blockInfo.customName;
                                let iconColor = 'text-white';

                                if (inUse && isReserved) {
                                  // En uso (reserva actual)
                                  bgColor = '#3B82F6'; // Azul
                                  displayText = 'En uso';
                                } else if (isReserved) {
                                  // Reservado (reserva futura)
                                  bgColor = '#FCD34D'; // Amarillo
                                  textColor = 'text-gray-900';
                                  iconColor = 'text-gray-900';
                                  displayText = 'Reservado';
                                }

                                return (
                                  <td
                                    key={dayIdx}
                                    className={`border border-gray-300 p-2 text-center ${
                                      isToday ? 'ring-2 ring-indigo-400 ring-inset' : ''
                                    }`}
                                    style={{ backgroundColor: bgColor }}
                                  >
                                    <div className="flex flex-col items-center justify-center gap-0.5">
                                      <div className="flex items-center gap-1">
                                        <Lock className={`w-3 h-3 ${iconColor}`} />
                                        <span className={`text-xs font-bold ${textColor}`}>
                                          {displayText}
                                        </span>
                                      </div>
                                      {blockInfo.customName && isReserved && (
                                        <span className={`text-xs ${textColor}`}>
                                          {blockInfo.customName}
                                        </span>
                                      )}
                                    </div>
                                  </td>
                                );
                              }

                              return (
                                <td
                                  key={dayIdx}
                                  className={`border border-gray-300 bg-green-500 p-2 ${
                                    isToday ? 'ring-2 ring-indigo-400 ring-inset' : ''
                                  }`}
                                >
                                  <span className="text-xs text-white block text-center">
                                    Libre
                                  </span>
                                </td>
                              );
                            })}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* PCs Table */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  Computadoras ({labComputers.length})
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">PC</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Observación</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {labComputers.map((pc) => (
                        <tr key={pc.id}>
                          <td className="px-4 py-3 text-sm font-medium text-gray-900">PC {pc.number}</td>
                          <td className="px-4 py-3 text-sm">
                            <span
                              className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                pc.status === 'failing'
                                  ? 'bg-red-100 text-red-800'
                                  : pc.status === 'maintenance'
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : 'bg-green-100 text-green-800'
                              }`}
                            >
                              {pc.status === 'operational' ? 'Operativa' : pc.status === 'failing' ? 'Con fallo' : 'Mantenimiento'}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500">{pc.observation ?? '—'}</td>
                          <td className="px-4 py-3 text-sm">
                            <div className="flex gap-2">
                              {pc.status !== 'operational' && (
                                <button
                                  onClick={() => handleUnlockPC(pc.id)}
                                  className="flex items-center gap-1 px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition text-xs"
                                >
                                  <Unlock className="w-3 h-3" />
                                  Marcar OK
                                </button>
                              )}
                              <button
                                onClick={() => handleEditPC(pc.id)}
                                className="flex items-center gap-1 px-3 py-1 bg-gray-600 text-white rounded hover:bg-gray-700 transition text-xs"
                              >
                                <Edit2 className="w-3 h-3" />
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
            </div>
          )}

          {/* Solicitudes Section */}
          {activeSection === "reservations" && (
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Solicitudes de Reserva
              </h2>
              {myLabReservations.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  No hay solicitudes para tu laboratorio
                </p>
              ) : (
                <div className="space-y-4">
                  {myLabReservations.map((request) => {
                    const requestor = users.find(
                      (u) => u.id === request.requestedBy,
                    );
                    return (
                      <div
                        key={request.id}
                        className="border border-gray-200 rounded-lg p-4"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-semibold text-gray-900">
                                {requestor?.name}
                              </h3>
                              <span
                                className={`px-2 py-1 rounded-full text-xs font-medium ${
                                  request.status === "pending"
                                    ? "bg-yellow-100 text-yellow-800"
                                    : request.status ===
                                        "approved"
                                      ? "bg-green-100 text-green-800"
                                      : "bg-red-100 text-red-800"
                                }`}
                              >
                                {request.status === "pending"
                                  ? "Pendiente"
                                  : request.status ===
                                      "approved"
                                    ? "Aprobada"
                                    : "Rechazada"}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600 mb-1">
                              <strong>Fecha:</strong>{" "}
                              {request.date}
                            </p>
                            <p className="text-sm text-gray-600 mb-1">
                              <strong>Horario:</strong>{" "}
                              {request.startTime} -{" "}
                              {request.endTime}
                            </p>
                            <p className="text-sm text-gray-600 mb-1">
                              <strong>Propósito:</strong>{" "}
                              {request.purpose}
                            </p>
                            <p className="text-xs text-gray-500">
                              Solicitado por:{" "}
                              {request.requestedByRole ===
                              "teacher"
                                ? "Docente"
                                : "Estudiante"}
                            </p>
                          </div>
                          {request.status === "pending" && (
                            <div className="flex gap-2">
                              <button
                                onClick={() =>
                                  handleApproveReservation(
                                    request.id,
                                  )
                                }
                                className="flex items-center gap-1 px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition text-sm"
                              >
                                <CheckCircle className="w-4 h-4" />
                                Aprobar
                              </button>
                              <button
                                onClick={() =>
                                  handleRejectReservation(
                                    request.id,
                                  )
                                }
                                className="flex items-center gap-1 px-3 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition text-sm"
                              >
                                <XCircle className="w-4 h-4" />
                                Rechazar
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Reportes Section */}
          {activeSection === "problems" && (
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Reportes de Problemas
              </h2>
              {myLabProblems.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  No hay reportes para tu laboratorio
                </p>
              ) : (
                <div className="space-y-4">
                  {myLabProblems.map((report) => {
                    const reporter = users.find(
                      (u) => u.id === report.reportedBy,
                    );
                    return (
                      <div
                        key={report.id}
                        className="border border-gray-200 rounded-lg p-4"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-semibold text-gray-900">
                                {reporter?.name}
                              </h3>
                              <span
                                className={`px-2 py-1 rounded-full text-xs font-medium ${
                                  report.priority === "high"
                                    ? "bg-red-100 text-red-800"
                                    : report.priority ===
                                        "medium"
                                      ? "bg-yellow-100 text-yellow-800"
                                      : "bg-blue-100 text-blue-800"
                                }`}
                              >
                                {report.priority === "high"
                                  ? "Alta"
                                  : report.priority === "medium"
                                    ? "Media"
                                    : "Baja"}
                              </span>
                              {/* FIX: usar report.status en vez de report.resolved */}
                              {report.status === 'resolved' && (
                                <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                  Resuelto
                                </span>
                              )}
                            </div>
                            {/* FIX: usar computerNumber en vez de pcNumber */}
                            {report.computerNumber && (
                              <p className="text-sm text-gray-600 mb-1">
                                <strong>PC:</strong>{" "}
                                {report.computerNumber}
                              </p>
                            )}
                            <p className="text-sm text-gray-600 mb-1">
                              <strong>Descripción:</strong>{" "}
                              {report.description}
                            </p>
                            <p className="text-xs text-gray-500">
                              Reportado por:{" "}
                              {report.reportedByRole ===
                              "teacher"
                                ? "Docente"
                                : "Estudiante"}
                            </p>
                          </div>
                          {/* FIX: usar report.status */}
                          {report.status !== 'resolved' && (
                            <button
                              onClick={() =>
                                handleResolveProblem(report.id)
                              }
                              className="flex items-center gap-1 px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition text-sm"
                            >
                              <CheckCircle className="w-4 h-4" />
                              Resolver
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}