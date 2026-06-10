import { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

interface DigitalClockProps {
  compact?: boolean;
  subtle?: boolean;
}

export function DigitalClock({ compact = false, subtle = false }: DigitalClockProps) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Convertir a zona horaria de Lima, Perú (GMT-5)
  const limaTime = new Date(time.toLocaleString('en-US', { timeZone: 'America/Lima' }));

  const hours = limaTime.getHours().toString().padStart(2, '0');
  const minutes = limaTime.getMinutes().toString().padStart(2, '0');
  const seconds = limaTime.getSeconds().toString().padStart(2, '0');

  const day = limaTime.getDate().toString().padStart(2, '0');
  const month = (limaTime.getMonth() + 1).toString().padStart(2, '0');
  const year = limaTime.getFullYear();

  const dayNames = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const dayName = dayNames[limaTime.getDay()];

  if (compact && subtle) {
    return (
      <div className="bg-gray-100 border border-gray-300 rounded-lg px-3 py-2">
        <div className="flex items-center gap-2">
          <Clock className="w-3 h-3 text-gray-500" />
          <div className="text-xs font-mono text-gray-700">
            {hours}:{minutes}:{seconds}
          </div>
        </div>
      </div>
    );
  }

  if (compact) {
    return (
      <div className="bg-gradient-to-br from-indigo-600 to-indigo-700 rounded-lg px-4 py-2 text-white shadow">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4" />
          <div className="text-sm font-mono font-medium">
            {hours}:{minutes}:{seconds}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-indigo-600 to-indigo-700 rounded-xl p-6 text-white shadow-lg">
      <div className="flex items-center justify-center gap-2 mb-3">
        <Clock className="w-5 h-5" />
        <span className="text-sm font-medium">Lima, Perú (GMT-5)</span>
      </div>

      <div className="text-center">
        <div className="text-4xl font-bold tracking-wider mb-2 font-mono">
          {hours}:{minutes}:{seconds}
        </div>
        <div className="text-sm opacity-90">
          {dayName}, {day}/{month}/{year}
        </div>
      </div>
    </div>
  );
}
