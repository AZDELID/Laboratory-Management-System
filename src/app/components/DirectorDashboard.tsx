import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Computer, Calendar, LogOut, Home, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { labs, schedules, courses, User, getTimeBlocks, problemReports, computers } from '../data/mockData';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { DigitalClock } from './DigitalClock';

type Section = 'schedules' | 'computers' | 'reports';

export function DirectorDashboard() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeSection, setActiveSection] = useState<Section>('schedules');
  const navigate = useNavigate();

  useEffect(() => {
    const raw = localStorage.getItem('currentUser');
    if (!raw) { navigate('/'); return; }
    let user: User;
    try { user = JSON.parse(raw); } catch { navigate('/'); return; }
    if (user.role !== 'director') { navigate('/'); return; }
    setCurrentUser(user);
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    navigate('/');
  };

  const timeBlocks = getTimeBlocks();
  const daysOfWeek = [1, 2, 3, 4, 5]; // Lunes a Viernes

  const getDayName = (day: number) => {
    const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    return days[day];
  };

  const isBlockOccupied = (labId: string, day: number, blockStart: string, blockEnd: string) => {
    const labSchedules = schedules.filter(s => s.labId === labId);
    return labSchedules.some(schedule => {
      if (schedule.dayOfWeek !== day) return false;
      return (blockStart >= schedule.startTime && blockStart < schedule.endTime) ||
             (blockEnd > schedule.startTime && blockEnd <= schedule.endTime) ||
             (blockStart <= schedule.startTime && blockEnd >= schedule.endTime);
    });
  };

  const isBlockInUse = (labId: string, day: number, blockStart: string, blockEnd: string) => {
    const now = new Date();
    const currentDay = now.getDay();
    const currentTime = format(now, 'HH:mm');

    if (currentDay !== day) return false;

    return isBlockOccupied(labId, day, blockStart, blockEnd) &&
           currentTime >= blockStart &&
           currentTime < blockEnd;
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center">
              <Home className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-gray-900">Panel Director</h2>
              <p className="text-xs text-gray-600">Supervisión General</p>
            </div>
          </div>
          {currentUser && (
            <div className="mt-3 pt-3 border-t border-gray-200">
              <p className="text-sm font-medium text-gray-900">{currentUser.name}</p>
              <p className="text-xs text-gray-600">Director</p>
            </div>
          )}
        </div>

        <nav className="flex-1 p-4">
          <button
            onClick={() => setActiveSection('schedules')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition mb-2 ${
              activeSection === 'schedules'
                ? 'bg-red-50 text-red-700 font-medium'
                : 'text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Calendar className="w-5 h-5" />
            <span>Horarios</span>
          </button>

          <button
            onClick={() => setActiveSection('computers')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition mb-2 ${
              activeSection === 'computers'
                ? 'bg-red-50 text-red-700 font-medium'
                : 'text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Computer className="w-5 h-5" />
            <span>Computadoras</span>
          </button>

          <button
            onClick={() => setActiveSection('reports')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition mb-2 ${
              activeSection === 'reports'
                ? 'bg-red-50 text-red-700 font-medium'
                : 'text-gray-700 hover:bg-gray-50'
            }`}
          >
            <FileText className="w-5 h-5" />
            <span>Reportes</span>
          </button>
        </nav>

        <div className="p-4 border-t border-gray-200">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {activeSection === 'schedules' && 'Horarios de Laboratorios'}
                {activeSection === 'computers' && 'Estado de Computadoras'}
                {activeSection === 'reports' && 'Reportes de Problemas'}
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                {activeSection === 'schedules' && 'Vista consolidada de todos los laboratorios'}
                {activeSection === 'computers' && 'Estado de todas las computadoras'}
                {activeSection === 'reports' && 'Historial completo de reportes'}
              </p>
            </div>
            <DigitalClock compact />
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-auto p-6">
          {/* Horarios Section */}
          {activeSection === 'schedules' && (
            <div className="space-y-6">
              {labs.map(lab => {
                return (
                  <div key={lab.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="bg-gradient-to-r from-red-600 to-red-700 px-6 py-4">
                      <h2 className="text-xl font-bold text-white">{lab.name}</h2>
                      <p className="text-red-100 text-sm mt-1">
                        {lab.computers} computadoras
                      </p>
                    </div>

                    <div className="p-6">
                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse">
                          <thead>
                            <tr>
                              <th className="border border-gray-300 bg-gray-50 px-2 py-2 text-xs font-semibold text-gray-700 w-24">
                                Horario
                              </th>
                              {daysOfWeek.map((day) => (
                                <th key={day} className="border border-gray-300 bg-gray-50 px-2 py-2 text-xs font-semibold text-gray-700">
                                  {getDayName(day)}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {timeBlocks.map((block, idx) => (
                              <tr key={idx}>
                                <td className="border border-gray-300 px-2 py-1 text-xs font-medium text-gray-600 bg-gray-50 whitespace-nowrap">
                                  {block.start} - {block.end}
                                </td>
                                {daysOfWeek.map((day) => {
                                  const isOccupied = isBlockOccupied(lab.id, day, block.start, block.end);
                                  const inUse = isBlockInUse(lab.id, day, block.start, block.end);

                                  let bgColor = 'bg-green-500';
                                  let text = 'Libre';

                                  if (inUse) {
                                    bgColor = 'bg-blue-500';
                                    text = 'En uso';
                                  } else if (isOccupied) {
                                    bgColor = 'bg-yellow-400';
                                    text = 'Reservado';
                                  }

                                  return (
                                    <td
                                      key={day}
                                      className={`border border-gray-300 p-2 text-center ${bgColor}`}
                                    >
                                      <span className="text-xs font-bold text-white">
                                        {text}
                                      </span>
                                    </td>
                                  );
                                })}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Computadoras Section */}
          {activeSection === 'computers' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {labs.map(lab => {
                const labComputers = computers.filter(c => c.labId === lab.id);
                const operational = labComputers.filter(c => c.status === 'operational').length;
                const failing = labComputers.filter(c => c.status === 'failing').length;
                const maintenance = labComputers.filter(c => c.status === 'maintenance').length;

                return (
                  <div key={lab.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="bg-gradient-to-r from-red-600 to-red-700 px-6 py-4">
                      <h2 className="text-xl font-bold text-white">{lab.name}</h2>
                      <p className="text-red-100 text-sm mt-1">
                        {operational} de {lab.computers} operativas
                      </p>
                    </div>

                    <div className="p-6">
                      <div className="grid grid-cols-3 gap-4 mb-6">
                        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <CheckCircle className="w-5 h-5 text-green-600" />
                            <span className="text-sm font-semibold text-green-900">Operativas</span>
                          </div>
                          <p className="text-2xl font-bold text-green-600">{operational}</p>
                        </div>

                        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <AlertCircle className="w-5 h-5 text-red-600" />
                            <span className="text-sm font-semibold text-red-900">Fallo</span>
                          </div>
                          <p className="text-2xl font-bold text-red-600">{failing}</p>
                        </div>

                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <Clock className="w-5 h-5 text-yellow-600" />
                            <span className="text-sm font-semibold text-yellow-900">Mantenim.</span>
                          </div>
                          <p className="text-2xl font-bold text-yellow-600">{maintenance}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2">
                        {labComputers.map((pc) => {
                          const statusColor =
                            pc.status === 'operational' ? 'bg-green-100 border-green-300 text-green-700' :
                            pc.status === 'failing' ? 'bg-red-100 border-red-300 text-red-700' :
                            'bg-yellow-100 border-yellow-300 text-yellow-700';

                          return (
                            <div
                              key={pc.id}
                              className={`aspect-square flex items-center justify-center rounded-lg border-2 ${statusColor}`}
                              title={pc.observation || pc.status}
                            >
                              <span className="text-xs font-bold">{pc.number}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Reportes Section */}
          {activeSection === 'reports' && (
            <div className="space-y-4">
              {problemReports.length === 0 ? (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                  <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600 text-lg">No hay reportes registrados</p>
                </div>
              ) : (
                problemReports.map(report => {
                  const lab = labs.find(l => l.id === report.labId);

                  return (
                    <div key={report.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-start gap-4 flex-1">
                          <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                            report.status === 'pending' ? 'bg-yellow-100' :
                            report.status === 'in-progress' ? 'bg-blue-100' :
                            'bg-green-100'
                          }`}>
                            {report.status === 'pending' ? (
                              <AlertCircle className="w-6 h-6 text-yellow-600" />
                            ) : report.status === 'in-progress' ? (
                              <Clock className="w-6 h-6 text-blue-600" />
                            ) : (
                              <CheckCircle className="w-6 h-6 text-green-600" />
                            )}
                          </div>

                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-bold text-gray-900">{lab?.name}</h3>
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                report.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                report.status === 'in-progress' ? 'bg-blue-100 text-blue-800' :
                                'bg-green-100 text-green-800'
                              }`}>
                                {report.status === 'pending' ? 'Pendiente' :
                                 report.status === 'in-progress' ? 'En Progreso' :
                                 'Resuelto'}
                              </span>
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                report.priority === 'high' ? 'bg-red-100 text-red-800' :
                                report.priority === 'medium' ? 'bg-orange-100 text-orange-800' :
                                'bg-gray-100 text-gray-800'
                              }`}>
                                {report.priority === 'high' ? 'Alta' :
                                 report.priority === 'medium' ? 'Media' :
                                 'Baja'}
                              </span>
                            </div>

                            <p className="text-gray-700 mb-3">{report.description}</p>

                            <div className="flex items-center gap-4 text-sm text-gray-600">
                              {report.computerNumber && (
                                <div className="flex items-center gap-1">
                                  <Computer className="w-4 h-4" />
                                  <span>PC {report.computerNumber}</span>
                                </div>
                              )}
                              <div className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                <span>{format(new Date(report.createdAt), "d 'de' MMMM, yyyy", { locale: es })}</span>
                              </div>
                            </div>

                            {report.resolution && (
                              <div className="mt-3 p-3 bg-green-50 rounded-lg border border-green-200">
                                <p className="text-sm text-green-900">
                                  <span className="font-semibold">Resolución:</span> {report.resolution}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
