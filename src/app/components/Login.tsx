import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Computer, LogIn, Calendar, X, Lock } from 'lucide-react';
import { users, authenticateUser, labs, schedules, courses, getTimeBlocks } from '../data/mockData';
import { DigitalClock } from './DigitalClock';

export function Login() {
  const [userCode, setUserCode] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<'admin' | 'teacher' | 'student' | 'director' | 'support'>('admin');
  const [error, setError] = useState('');
  const [showSchedules, setShowSchedules] = useState(false);
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!userCode.trim()) {
      setError('Por favor ingresa tu código de usuario');
      return;
    }

    if (!password) {
      setError('Por favor ingresa tu contraseña');
      return;
    }

    const user = authenticateUser(userCode, password);

    if (user) {
      // Validar que el rol del usuario coincida con el rol seleccionado
      if (user.role !== selectedRole) {
        const roleNames = {
          admin: 'Administrador',
          teacher: 'Docente',
          student: 'Estudiante',
          director: 'Director',
          support: 'Soporte Técnico'
        };
        setError(`Este código no corresponde a un ${roleNames[selectedRole]}`);
        return;
      }

      // FIX: guardar sesión sin contraseña para evitar exposición en localStorage
      const { password: _pwd, ...sessionUser } = user;

      if (selectedRole === 'student') {
        localStorage.setItem('currentStudentUser', JSON.stringify(sessionUser));
        navigate('/student-reservation');
      } else if (selectedRole === 'admin') {
        localStorage.setItem('currentUser', JSON.stringify(sessionUser));
        navigate('/admin');
      } else if (selectedRole === 'director') {
        localStorage.setItem('currentUser', JSON.stringify(sessionUser));
        navigate('/director');
      } else if (selectedRole === 'support') {
        localStorage.setItem('currentUser', JSON.stringify(sessionUser));
        navigate('/support');
      } else {
        localStorage.setItem('currentUser', JSON.stringify(sessionUser));
        navigate('/dashboard');
      }
    } else {
      setError('Código de usuario o contraseña incorrectos');
    }
  };

  const getDayName = (day: number) => {
    const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    return days[day];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        {/* Logo y Título */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-full mb-4">
            <Computer className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Sistema de Laboratorios
          </h1>
          <p className="text-gray-600">
            Gestión de Laboratorios de Computación
          </p>
        </div>

        {/* Reloj Digital */}
        <div className="mb-6 flex justify-center">
          <DigitalClock compact subtle />
        </div>

        {/* Formulario de Login */}
        <form onSubmit={handleLogin} className="space-y-6">
          {/* Selector de Rol */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Selecciona tu Rol
            </label>
            <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
              <button
                type="button"
                onClick={() => setSelectedRole('admin')}
                className={`px-3 py-3 rounded-lg font-semibold transition text-sm ${
                  selectedRole === 'admin'
                    ? 'bg-purple-600 text-white shadow-lg'
                    : 'bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200'
                }`}
              >
                👑 Admin
              </button>
              <button
                type="button"
                onClick={() => setSelectedRole('teacher')}
                className={`px-3 py-3 rounded-lg font-semibold transition text-sm ${
                  selectedRole === 'teacher'
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200'
                }`}
              >
                👨‍🏫 Docente
              </button>
              <button
                type="button"
                onClick={() => setSelectedRole('student')}
                className={`px-3 py-3 rounded-lg font-semibold transition text-sm ${
                  selectedRole === 'student'
                    ? 'bg-green-600 text-white shadow-lg'
                    : 'bg-green-50 text-green-700 hover:bg-green-100 border border-green-200'
                }`}
              >
                👨‍🎓 Estudiante
              </button>
              <button
                type="button"
                onClick={() => setSelectedRole('director')}
                className={`px-3 py-3 rounded-lg font-semibold transition text-sm ${
                  selectedRole === 'director'
                    ? 'bg-red-600 text-white shadow-lg'
                    : 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'
                }`}
              >
                🎯 Director
              </button>
              <button
                type="button"
                onClick={() => setSelectedRole('support')}
                className={`px-3 py-3 rounded-lg font-semibold transition text-sm ${
                  selectedRole === 'support'
                    ? 'bg-orange-600 text-white shadow-lg'
                    : 'bg-orange-50 text-orange-700 hover:bg-orange-100 border border-orange-200'
                }`}
              >
                🔧 Soporte
              </button>
            </div>
          </div>

          {/* Campo de Código de Usuario */}
          <div>
            <label htmlFor="userCode" className="block text-sm font-medium text-gray-700 mb-2">
              Código de Usuario
            </label>
            <input
              type="text"
              id="userCode"
              value={userCode}
              onChange={(e) => {
                setUserCode(e.target.value);
                setError('');
              }}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
              placeholder="Ingresa tu código de usuario"
              required
            />
          </div>

          {/* Campo de Contraseña */}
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
                setError('');
              }}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
              placeholder="Ingresa tu contraseña"
              required
            />
          </div>

          {/* Mensaje de Error */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* Botón de Login */}
          <button
            type="submit"
            className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
          >
            <LogIn className="w-5 h-5" />
            Iniciar Sesión
          </button>
        </form>

        {/* Botones de Acceso Público */}
        <div className="mt-6">
          <button
            onClick={() => setShowSchedules(true)}
            className="w-full bg-white border-2 border-indigo-600 text-indigo-600 py-3 rounded-lg font-semibold hover:bg-indigo-50 transition flex items-center justify-center gap-2"
          >
            <Calendar className="w-5 h-5" />
            Ver Horarios Disponibles
          </button>
        </div>

        {/* Información de Credenciales según rol seleccionado */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <p className="text-xs text-gray-500 text-center mb-3">
            Credenciales de prueba para {
              selectedRole === 'admin' ? 'Administradores' :
              selectedRole === 'teacher' ? 'Docentes' :
              selectedRole === 'student' ? 'Estudiantes' :
              selectedRole === 'director' ? 'Director' :
              'Soporte Técnico'
            }:
          </p>
          <div className="text-xs text-gray-600">
            {selectedRole === 'admin' && (
              <div className="bg-purple-50 border border-purple-200 p-3 rounded-lg">
                <p className="font-semibold text-purple-900 mb-1">👑 Administradores</p>
                <p className="text-purple-700">Códigos: ADMIN1, ADMIN2, ADMIN3, ADMIN4</p>
                <p className="text-purple-700">Contraseña: admin123</p>
              </div>
            )}
            {selectedRole === 'teacher' && (
              <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg">
                <p className="font-semibold text-blue-900 mb-1">👨‍🏫 Docentes</p>
                <p className="text-blue-700">Códigos: DOC001, DOC002, DOC003</p>
                <p className="text-blue-700">Contraseña: inicio123</p>
              </div>
            )}
            {selectedRole === 'director' && (
              <div className="bg-red-50 border border-red-200 p-3 rounded-lg">
                <p className="font-semibold text-red-900 mb-1">🎯 Director</p>
                <p className="text-red-700">Código: DIR001</p>
                <p className="text-red-700">Contraseña: director123</p>
              </div>
            )}
            {selectedRole === 'support' && (
              <div className="bg-orange-50 border border-orange-200 p-3 rounded-lg">
                <p className="font-semibold text-orange-900 mb-1">🔧 Soporte Técnico</p>
                <p className="text-orange-700">Código: SOPORTE1</p>
                <p className="text-orange-700">Contraseña: soporte123</p>
              </div>
            )}
            {selectedRole === 'student' && (
              <div className="bg-green-50 border border-green-200 p-3 rounded-lg">
                <p className="font-semibold text-green-900 mb-1">👨‍🎓 Estudiantes</p>
                <p className="text-green-700">Códigos: EST001, EST002, EST003, etc.</p>
                <p className="text-green-700">Contraseña: su código en minúsculas (ej: est001)</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal de Horarios Públicos */}
      {showSchedules && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
            {/* Header del Modal */}
            <div className="bg-indigo-600 text-white p-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Calendar className="w-6 h-6" />
                <h2 className="text-2xl font-bold">Horarios de Laboratorios</h2>
              </div>
              <button
                onClick={() => setShowSchedules(false)}
                className="hover:bg-indigo-700 p-2 rounded-lg transition"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Contenido del Modal */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-100px)]">
              {/* Leyenda */}
              <div className="flex items-center justify-center gap-6 mb-6 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-green-500 rounded border-2 border-green-600"></div>
                  <span className="text-sm font-medium text-gray-700">Disponible</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-gray-400 rounded border-2 border-gray-500 flex items-center justify-center">
                    <Lock className="w-3 h-3 text-white" />
                  </div>
                  <span className="text-sm font-medium text-gray-700">Ocupado</span>
                </div>
              </div>

              <div className="grid gap-8">
                {labs.map(lab => {
                  const timeBlocks = getTimeBlocks();
                  const daysOfWeek = [1, 2, 3, 4, 5]; // Lunes a Viernes

                  const labSchedules = schedules.filter(s => s.labId === lab.id);

                  const isBlockOccupied = (day: number, blockStart: string, blockEnd: string) => {
                    return labSchedules.some(schedule => {
                      if (schedule.dayOfWeek !== day) return false;
                      return (blockStart >= schedule.startTime && blockStart < schedule.endTime) ||
                             (blockEnd > schedule.startTime && blockEnd <= schedule.endTime) ||
                             (blockStart <= schedule.startTime && blockEnd >= schedule.endTime);
                    });
                  };

                  return (
                    <div key={lab.id} className="border-2 border-gray-200 rounded-xl overflow-hidden">
                      <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 px-6 py-4">
                        <h3 className="text-xl font-bold text-white">{lab.name}</h3>
                        <p className="text-sm text-indigo-100">{lab.computers} computadoras disponibles</p>
                      </div>
                      <div className="p-6 overflow-x-auto">
                        <table className="w-full border-collapse">
                          <thead>
                            <tr>
                              <th className="border border-gray-300 bg-gray-100 px-3 py-2 text-xs font-semibold text-gray-700 min-w-[100px]">
                                Horario
                              </th>
                              {daysOfWeek.map(day => (
                                <th key={day} className="border border-gray-300 bg-gray-100 px-3 py-2 text-xs font-semibold text-gray-700 min-w-[80px]">
                                  {getDayName(day).slice(0, 3)}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {/* Bloques horarios */}
                            {timeBlocks.map((block, idx) => (
                              <tr key={idx}>
                                <td className="border border-gray-300 px-2 py-2 text-xs font-medium text-gray-700 bg-gray-50">
                                  {block.start} - {block.end}
                                </td>
                                {daysOfWeek.map(day => {
                                  const isOccupied = isBlockOccupied(day, block.start, block.end);

                                  return (
                                    <td
                                      key={day}
                                      className={`border border-gray-300 p-1 ${
                                        isOccupied
                                          ? 'bg-gray-400'
                                          : 'bg-green-500'
                                      }`}
                                    >
                                      <div className="flex items-center justify-center h-8">
                                        {isOccupied && (
                                          <Lock className="w-4 h-4 text-white" />
                                        )}
                                      </div>
                                    </td>
                                  );
                                })}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}
