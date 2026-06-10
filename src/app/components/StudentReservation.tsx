import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Home, CheckCircle, XCircle } from 'lucide-react';
import {
  labs,
  users,
  authenticateUser,
  addReservationRequest,
  isLabAvailable
} from '../data/mockData';

export function StudentReservation() {
  const navigate = useNavigate();
  const [step, setStep] = useState<'login' | 'reservation'>('login');
  const [studentCode, setStudentCode] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [authenticatedStudent, setAuthenticatedStudent] = useState<any>(null);
  const [success, setSuccess] = useState(false);

  const [reservation, setReservation] = useState({
    labId: '',
    date: '',
    startTime: '08:00',
    endTime: '09:40',
    purpose: ''
  });

  const handleStudentLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const user = authenticateUser(studentCode, password);

    if (!user) {
      setError('Código de estudiante o contraseña incorrectos');
      return;
    }

    if (user.role !== 'student') {
      setError('Solo los estudiantes pueden solicitar reservas aquí');
      return;
    }

    setAuthenticatedStudent(user);
    setStep('reservation');
  };

  const handleCreateReservation = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!authenticatedStudent) return;

    // Validar horario de almuerzo
    if (reservation.startTime >= '13:00' && reservation.startTime < '13:50') {
      setError('No se pueden hacer reservas durante el horario de almuerzo (13:00 - 13:50)');
      return;
    }

    // Verificar disponibilidad
    const available = isLabAvailable(
      reservation.labId,
      reservation.date,
      reservation.startTime,
      reservation.endTime
    );

    if (!available) {
      setError('El laboratorio no está disponible en el horario seleccionado');
      return;
    }

    addReservationRequest({
      requestedBy: authenticatedStudent.id,
      requestedByRole: 'student',
      labId: reservation.labId,
      date: reservation.date,
      startTime: reservation.startTime,
      endTime: reservation.endTime,
      purpose: reservation.purpose
    });

    setSuccess(true);
  };

  const handleReset = () => {
    setStep('login');
    setStudentCode('');
    setPassword('');
    setAuthenticatedStudent(null);
    setReservation({
      labId: '',
      date: '',
      startTime: '08:00',
      endTime: '09:40',
      purpose: ''
    });
    setSuccess(false);
    setError('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-full mb-4">
            <Calendar className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Solicitud de Reserva
          </h1>
          <p className="text-gray-600">
            Para Estudiantes
          </p>
        </div>

        {!success ? (
          <>
            {step === 'login' && (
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
                      setError('');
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
                      setError('');
                    }}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
                    placeholder="Ingresa tu contraseña"
                    required
                  />
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition shadow-lg hover:shadow-xl"
                >
                  Continuar
                </button>

                <div className="pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => navigate('/')}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
                  >
                    <Home className="w-5 h-5" />
                    Volver al Inicio
                  </button>
                </div>
              </form>
            )}

            {step === 'reservation' && (
              <form onSubmit={handleCreateReservation} className="space-y-4">
                <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4 mb-4">
                  <p className="text-sm text-indigo-900">
                    <strong>Estudiante:</strong> {authenticatedStudent?.name}
                  </p>
                  <p className="text-xs text-indigo-700 mt-1">
                    Código: {authenticatedStudent?.code}
                  </p>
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

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                  <p className="text-xs text-yellow-800">
                    <strong>Nota:</strong> No se permiten reservas entre 13:00 - 13:50 (horario de almuerzo)
                  </p>
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                    {error}
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 transition"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition"
                  >
                    Enviar Solicitud
                  </button>
                </div>
              </form>
            )}
          </>
        ) : (
          <div className="text-center py-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6">
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              ¡Solicitud Enviada!
            </h2>
            <p className="text-gray-600 mb-6">
              Tu solicitud de reserva ha sido enviada exitosamente. El administrador del laboratorio la revisará pronto.
            </p>
            <div className="space-y-3">
              <button
                onClick={handleReset}
                className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition"
              >
                Hacer Otra Solicitud
              </button>
              <button
                onClick={() => navigate('/')}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
              >
                <Home className="w-5 h-5" />
                Volver al Inicio
              </button>
            </div>
          </div>
        )}

        {!success && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-500 text-center">
              Cada estudiante tiene su propia contraseña asignada
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
