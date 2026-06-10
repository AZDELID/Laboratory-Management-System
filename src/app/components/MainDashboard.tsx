import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, Home, LogOut, AlertCircle, Computer, ChevronLeft, ChevronRight } from 'lucide-react';
import { labs, schedules, courses, User, getTimeBlocks } from '../data/mockData';
import { format, startOfWeek, addDays, isSameDay, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

export function MainDashboard() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentWeekStart, setCurrentWeekStart] = useState(() => startOfWeek(new Date(), { weekStartsOn: 1 }));
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      const user = JSON.parse(storedUser);
      setCurrentUser(user);

      // Si es admin, redirigir a su panel de administración
      if (user.role === 'admin') {
        navigate('/admin');
      }
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    navigate('/');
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

  const timeBlocks = getTimeBlocks();

  const isBlockInRange = (blockStart: string, blockEnd: string, startTime: string, endTime: string) => {
    return (blockStart >= startTime && blockStart < endTime) ||
           (blockEnd > startTime && blockEnd <= endTime) ||
           (blockStart <= startTime && blockEnd >= endTime);
  };

  const isLunchBlock = (time: string) => {
    return time >= '13:00' && time < '14:30';
  };

  const isBlockInUse = (date: Date, blockStart: string, blockEnd: string) => {
    const now = new Date();
    const nowInLima = new Date(now.toLocaleString('en-US', { timeZone: 'America/Lima' }));

    // Verificar si es el mismo día
    if (!isSameDay(date, nowInLima)) {
      return false;
    }

    // Obtener hora actual en formato HH:mm
    const currentTime = format(nowInLima, 'HH:mm');

    // Verificar si la hora actual está dentro del bloque
    return currentTime >= blockStart && currentTime < blockEnd;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Panel Principal</h1>
                <p className="text-sm text-gray-600">Horarios de Laboratorios</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {currentUser && (
                <>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">{currentUser.name}</p>
                    <p className="text-xs text-gray-600">
                      {currentUser.role === 'admin' ? 'Administrador' : 'Docente'}
                    </p>
                  </div>
                  {currentUser.role === 'admin' && (
                    <button
                      onClick={() => navigate('/admin')}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition flex items-center gap-2"
                    >
                      <Computer className="w-4 h-4" />
                      Mi Laboratorio
                    </button>
                  )}
                  {currentUser.role === 'teacher' && (
                    <button
                      onClick={() => navigate('/teacher')}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition flex items-center gap-2"
                    >
                      <Home className="w-4 h-4" />
                      Mi Dashboard
                    </button>
                  )}
                  <button
                    onClick={handleLogout}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    Salir
                  </button>
                </>
              )}
              {!currentUser && (
                <button
                  onClick={() => navigate('/')}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                >
                  Iniciar Sesión
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navegación de Semanas */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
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

        {/* Laboratories Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {labs
            .filter(lab => {
              // Si es administrador, solo mostrar su laboratorio asignado
              if (currentUser?.role === 'admin') {
                return lab.id === currentUser.labId;
              }
              // Si es docente, mostrar todos los laboratorios
              return true;
            })
            .map(lab => {
            const labSchedules = schedules.filter(s => s.labId === lab.id);

            return (
              <div key={lab.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                {/* Lab Header */}
                <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 px-6 py-4">
                  <h2 className="text-xl font-bold text-white">{lab.name}</h2>
                  <p className="text-indigo-100 text-sm mt-1">
                    {lab.computers} computadoras disponibles
                  </p>
                </div>

                {/* Schedule Matrix */}
                <div className="p-6">
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr>
                          <th className="border border-gray-300 bg-gray-50 px-2 py-2 text-xs font-semibold text-gray-700 w-24">
                            Horario
                          </th>
                          {weekDates.map((date, idx) => {
                            const isToday = isSameDay(date, new Date());
                            return (
                              <th
                                key={idx}
                                className={`border border-gray-300 px-2 py-2 text-xs font-semibold ${
                                  isToday ? 'bg-indigo-100 text-indigo-900' : 'bg-gray-50 text-gray-700'
                                }`}
                              >
                                <div className="text-center">
                                  <div>{format(date, 'EEE', { locale: es })}</div>
                                  <div className={isToday ? 'font-bold' : ''}>{format(date, 'd/MM')}</div>
                                </div>
                              </th>
                            );
                          })}
                        </tr>
                      </thead>
                      <tbody>
                        {timeBlocks.map((block, idx) => (
                          <tr key={idx}>
                            <td className="border border-gray-300 px-2 py-1 text-xs font-medium text-gray-600 bg-gray-50 whitespace-nowrap">
                              {block.start} - {block.end}
                            </td>
                            {weekDates.map((date, dayIdx) => {
                              const dayOfWeek = date.getDay();
                              const dateString = format(date, 'yyyy-MM-dd');

                              // Buscar horarios que coincidan con este día y hora
                              const scheduleInSlot = labSchedules.find(s => {
                                const matchesTime = isBlockInRange(block.start, block.end, s.startTime, s.endTime);

                                // Para reservas con fecha específica
                                if (s.type === 'reserved' && s.date) {
                                  return s.date === dateString && matchesTime;
                                }

                                // Para horarios fijos por día de la semana
                                return s.dayOfWeek === dayOfWeek && matchesTime;
                              });

                              const course = scheduleInSlot ? courses.find(c => c.id === scheduleInSlot.courseId) : null;
                              const isLunch = isLunchBlock(block.start);
                              const isReserved = scheduleInSlot?.type === 'reserved';
                              const inUse = scheduleInSlot && isBlockInUse(date, block.start, block.end);
                              const isToday = isSameDay(date, new Date());

                              // Determinar color y texto
                              let bgColor = 'white';
                              let textColor = 'text-gray-700';
                              let displayText = '';

                              if (isLunch) {
                                bgColor = '#FEF3C7';
                              } else if (inUse && isReserved) {
                                // En uso (reserva actual)
                                bgColor = '#3B82F6'; // Azul
                                textColor = 'text-white';
                                displayText = 'En uso';
                              } else if (isReserved) {
                                // Reservado (reserva futura)
                                bgColor = '#FCD34D'; // Amarillo
                                textColor = 'text-gray-900';
                                displayText = 'Reservado';
                              } else if (course) {
                                // Curso fijo
                                bgColor = course.color + '20';
                              }

                              return (
                                <td
                                  key={dayIdx}
                                  className={`border border-gray-300 p-1 text-xs ${isToday ? 'ring-2 ring-indigo-400 ring-inset' : ''}`}
                                  style={{ backgroundColor: bgColor }}
                                >
                                  {isLunch ? (
                                    <div className="text-center text-amber-700 font-medium">
                                      🍽️
                                    </div>
                                  ) : inUse && isReserved ? (
                                    <div className="text-center">
                                      <div className={`text-xs font-bold px-1 py-0.5 rounded ${textColor}`}>
                                        {displayText}
                                      </div>
                                      {scheduleInSlot.customName && (
                                        <div className="text-xs text-white mt-0.5">
                                          {scheduleInSlot.customName}
                                        </div>
                                      )}
                                    </div>
                                  ) : isReserved ? (
                                    <div className="text-center">
                                      <div className={`text-xs font-bold px-1 py-0.5 rounded ${textColor}`}>
                                        {displayText}
                                      </div>
                                      {scheduleInSlot.customName && (
                                        <div className="text-xs text-gray-700 mt-0.5">
                                          {scheduleInSlot.customName}
                                        </div>
                                      )}
                                    </div>
                                  ) : course ? (
                                    <div className="text-center">
                                      <div
                                        className="text-xs font-semibold px-1 py-0.5 rounded"
                                        style={{ color: course.color }}
                                      >
                                        {course.name}
                                      </div>
                                    </div>
                                  ) : null}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Legend */}
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <h4 className="text-xs font-semibold text-gray-700 mb-2">Leyenda:</h4>
                    <div className="flex flex-wrap gap-3">
                      {/* Estados de reservas */}
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 rounded" style={{ backgroundColor: '#3B82F6' }} />
                        <span className="text-xs font-medium text-gray-700">En uso</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 rounded" style={{ backgroundColor: '#FCD34D' }} />
                        <span className="text-xs font-medium text-gray-700">Reservado</span>
                      </div>

                      {/* Separador */}
                      <div className="border-l border-gray-300 h-4 mx-2" />

                      {/* Mostrar cursos únicos */}
                      {Array.from(new Set(
                        labSchedules
                          .map(s => courses.find(c => c.id === s.courseId))
                          .filter(c => c)
                      )).map(course => (
                        <div key={course!.id} className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: course!.color }}
                          />
                          <span className="text-xs text-gray-700">{course!.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
