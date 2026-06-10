import { useState } from 'react';
import { X, Calendar } from 'lucide-react';
import { labs, addSchedule, Course } from '../data/mockData';
import { ScheduleMatrix } from './ScheduleMatrix';

interface ScheduleViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  course: Course;
  currentUserId: string;
}

export function ScheduleViewModal({ isOpen, onClose, course, currentUserId }: ScheduleViewModalProps) {
  const [selectedLab, setSelectedLab] = useState('lab1');
  const [showReserveModal, setShowReserveModal] = useState(false);
  const [reservation, setReservation] = useState({
    dayOfWeek: 1,
    startTime: '08:00',
    endTime: '09:40'
  });

  if (!isOpen) return null;

  const handleBlockClick = (day: number, startTime: string, endTime: string) => {
    setReservation({
      dayOfWeek: day,
      startTime,
      endTime
    });
    setShowReserveModal(true);
  };

  const handleConfirmReservation = () => {
    addSchedule({
      courseId: course.id,
      labId: selectedLab,
      dayOfWeek: reservation.dayOfWeek,
      startTime: reservation.startTime,
      endTime: reservation.endTime,
      type: 'reserved',
      date: new Date().toISOString().split('T')[0]
    });

    alert('✅ Reserva creada exitosamente');
    setShowReserveModal(false);
    onClose();
    window.location.reload();
  };

  const getDayName = (day: number) => {
    const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    return days[day];
  };

  return (
    <>
      {/* Overlay */}
      <div className="fixed inset-0 bg-black bg-opacity-50 z-40" onClick={onClose}></div>

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-2xl max-w-7xl w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: course.color + '40' }}
              >
                <Calendar className="w-6 h-6" style={{ color: course.color }} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Horarios y Disponibilidad - {course.name}
                </h2>
                <p className="text-sm text-gray-500">
                  Selecciona un bloque libre para reservar un horario
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition"
            >
              <X className="w-6 h-6 text-gray-500" />
            </button>
          </div>

          {/* Contenido */}
          <div className="p-6">
            {/* Selector de Laboratorio */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Seleccionar Laboratorio
              </label>
              <select
                value={selectedLab}
                onChange={(e) => setSelectedLab(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {labs.map(lab => (
                  <option key={lab.id} value={lab.id}>{lab.name}</option>
                ))}
              </select>
            </div>

            {/* Información */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-900">
                <strong>Instrucciones:</strong> Haz clic en un bloque horario <span className="bg-green-100 px-2 py-0.5 rounded">LIBRE</span> para crear una reserva. 
                Los bloques ocupados muestran el curso y docente asignado.
              </p>
            </div>

            {/* Matriz de Horarios */}
            <ScheduleMatrix 
              labId={selectedLab}
              currentUserId={currentUserId}
              onBlockClick={handleBlockClick}
              editable={true}
            />
          </div>
        </div>
      </div>

      {/* Modal de Confirmación de Reserva */}
      {showReserveModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-900">Confirmar Reserva</h3>
              <button 
                onClick={() => setShowReserveModal(false)} 
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-4 h-4 rounded" 
                      style={{ backgroundColor: course.color }}
                    ></div>
                    <p className="text-sm font-semibold text-gray-900">
                      {course.name}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Laboratorio:</p>
                      <p className="font-semibold text-gray-900">
                        {labs.find(l => l.id === selectedLab)?.name}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600">Día:</p>
                      <p className="font-semibold text-gray-900">
                        {getDayName(reservation.dayOfWeek)}
                      </p>
                    </div>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm">Horario:</p>
                    <p className="font-semibold text-gray-900 text-lg">
                      {reservation.startTime} - {reservation.endTime}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <p className="text-xs text-yellow-800">
                  <strong>Nota:</strong> Esta reserva estará disponible para iniciar clase cuando llegue el horario programado.
                </p>
              </div>

              <button
                onClick={handleConfirmReservation}
                className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-semibold shadow-lg hover:shadow-xl"
              >
                ✓ Confirmar Reserva
              </button>
              <button
                onClick={() => setShowReserveModal(false)}
                className="w-full border border-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-50 transition"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
