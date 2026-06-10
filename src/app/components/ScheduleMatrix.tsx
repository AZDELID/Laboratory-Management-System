import {
  schedules,
  courses,
  users,
  labs,
} from "../data/mockData";
import { format, isSameDay } from 'date-fns';

interface TimeBlock {
  start: string;
  end: string;
  label: string;
}

const TIME_BLOCKS: TimeBlock[] = [
  { start: "08:00", end: "08:50", label: "08:00 - 08:50" },
  { start: "08:50", end: "09:40", label: "08:50 - 09:40" },
  { start: "09:40", end: "10:30", label: "09:40 - 10:30" },
  { start: "10:30", end: "11:20", label: "10:30 - 11:20" },
  { start: "11:20", end: "12:10", label: "11:20 - 12:10" },
  { start: "12:10", end: "13:00", label: "12:10 - 13:00" },
  { start: "13:00", end: "13:50", label: "13:00 - 13:50" },
  { start: "14:30", end: "15:20", label: "14:30 - 15:20" },
  { start: "15:20", end: "16:10", label: "15:20 - 16:10" },
  { start: "16:10", end: "17:00", label: "16:10 - 17:00" },
  { start: "17:00", end: "17:50", label: "17:00 - 17:50" },
  { start: "17:50", end: "18:40", label: "17:50 - 18:40" },
  { start: "18:40", end: "19:30", label: "18:40 - 19:30" },
  { start: "19:30", end: "20:20", label: "19:30 - 20:20" },
  { start: "20:20", end: "21:10", label: "20:20 - 21:10" },
];

const DAYS = [
  { value: 1, label: "Lunes" },
  { value: 2, label: "Martes" },
  { value: 3, label: "Miércoles" },
  { value: 4, label: "Jueves" },
  { value: 5, label: "Viernes" },
];

interface ScheduleMatrixProps {
  labId: string;
  currentUserId?: string;
  onBlockClick?: (
    day: number,
    timeStart: string,
    timeEnd: string,
  ) => void;
  editable?: boolean;
  selectedBlocks?: Array<{
    labId: string;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
  }>;
}

export function ScheduleMatrix({
  labId,
  currentUserId,
  onBlockClick,
  editable = false,
  selectedBlocks = [],
}: ScheduleMatrixProps) {
  const labSchedules = schedules.filter(
    (s) => s.labId === labId,
  );

  const isBlockInUse = (day: number, blockStart: string, blockEnd: string) => {
    const now = new Date();
    const nowInLima = new Date(now.toLocaleString('en-US', { timeZone: 'America/Lima' }));

    // Verificar si es el mismo día de la semana (1=Lunes, 2=Martes, etc.)
    if (nowInLima.getDay() !== day) {
      return false;
    }

    // Obtener hora actual en formato HH:mm
    const currentTime = format(nowInLima, 'HH:mm');

    // Verificar si la hora actual está dentro del bloque
    return currentTime >= blockStart && currentTime < blockEnd;
  };

  const isBlockOccupied = (
    day: number,
    blockStart: string,
    blockEnd: string,
  ) => {
    return labSchedules.find((schedule) => {
      if (schedule.dayOfWeek !== day) return false;

      const scheduleStart = schedule.startTime;
      const scheduleEnd = schedule.endTime;

      // Verificar si hay solapamiento
      return !(
        blockEnd <= scheduleStart || blockStart >= scheduleEnd
      );
    });
  };

  const getBlockStatus = (
    day: number,
    blockStart: string,
    blockEnd: string,
  ) => {
    const occupyingSchedule = isBlockOccupied(
      day,
      blockStart,
      blockEnd,
    );

    if (!occupyingSchedule) {
      return { type: "free", schedule: null };
    }

    const course = courses.find(
      (c) => c.id === occupyingSchedule.courseId,
    );
    const isOwnCourse =
      currentUserId && course?.teacherId === currentUserId;
    const isReserved = occupyingSchedule.type === 'reserved';
    const inUse = isBlockInUse(day, blockStart, blockEnd);

    return {
      type: isOwnCourse ? "own" : "occupied",
      schedule: occupyingSchedule,
      course,
      customName: occupyingSchedule.customName,
      isReserved,
      inUse,
    };
  };

  const isBlockSelected = (
    day: number,
    blockStart: string,
    blockEnd: string,
  ) => {
    return selectedBlocks.some(
      (block) =>
        block.labId === labId &&
        block.dayOfWeek === day &&
        block.startTime === blockStart &&
        block.endTime === blockEnd,
    );
  };

  const handleBlockClick = (
    day: number,
    blockStart: string,
    blockEnd: string,
  ) => {
    if (!editable || !onBlockClick) return;

    const status = getBlockStatus(day, blockStart, blockEnd);
    // Permitir hacer clic en bloques libres o en bloques ya seleccionados (para deseleccionar)
    if (
      status.type === "free" ||
      isBlockSelected(day, blockStart, blockEnd)
    ) {
      onBlockClick(day, blockStart, blockEnd);
    }
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse bg-white shadow-lg rounded-lg overflow-hidden">
        <thead>
          <tr className="bg-gray-100">
            <th className="border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-700 w-32">
              Horario
            </th>
            {DAYS.map((day) => (
              <th
                key={day.value}
                className="border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-700"
              >
                {day.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {TIME_BLOCKS.map((block, blockIndex) => (
            <tr key={blockIndex}>
              <td className="border border-gray-300 px-4 py-3 text-xs font-medium text-gray-600 bg-gray-50">
                {block.label}
              </td>
              {DAYS.map((day) => {
                const status = getBlockStatus(
                  day.value,
                  block.start,
                  block.end,
                );
                const teacher = status.course
                  ? users.find(
                      (u) => u.id === status.course!.teacherId,
                    )
                  : null;
                const isSelected = isBlockSelected(
                  day.value,
                  block.start,
                  block.end,
                );

                return (
                  <td
                    key={`${day.value}-${blockIndex}`}
                    className={`border border-gray-300 p-2 text-xs transition ${
                      isSelected
                        ? "bg-indigo-200 hover:bg-indigo-300 cursor-pointer ring-2 ring-indigo-500"
                        : status.type === "free"
                          ? editable
                            ? "bg-green-50 hover:bg-green-100 cursor-pointer"
                            : "bg-white"
                          : ""
                    }`}
                    onClick={() =>
                      handleBlockClick(
                        day.value,
                        block.start,
                        block.end,
                      )
                    }
                  >
                    {status.type === "free" ? (
                      <div
                        className={`text-center font-medium h-16 flex items-center justify-center ${
                          isSelected
                            ? "text-indigo-900"
                            : "text-green-600"
                        }`}
                      >
                        {isSelected
                          ? "✓ Seleccionado"
                          : editable
                            ? "Libre"
                            : ""}
                      </div>
                    ) : (
                      <div
                        className="rounded p-2 h-16 flex flex-col justify-center"
                        style={{
                          backgroundColor: status.inUse && status.isReserved
                            ? "#3B82F6"
                            : status.isReserved
                            ? "#FCD34D"
                            : status.course?.color + "20",
                          borderLeft: `4px solid ${
                            status.inUse && status.isReserved
                              ? "#2563EB"
                              : status.isReserved
                              ? "#F59E0B"
                              : status.course?.color
                          }`,
                        }}
                      >
                        <p
                          className={`font-bold truncate ${
                            status.inUse && status.isReserved
                              ? "text-white"
                              : status.isReserved
                              ? "text-gray-900"
                              : "text-gray-900"
                          }`}
                        >
                          {status.inUse && status.isReserved
                            ? "En uso"
                            : status.isReserved
                            ? "Reservado"
                            : status.course?.name}
                        </p>
                        {status.customName && status.isReserved && (
                          <p
                            className={`text-xs truncate ${
                              status.inUse ? "text-white" : "text-gray-700"
                            }`}
                          >
                            {status.customName}
                          </p>
                        )}
                        {!status.isReserved && teacher && (
                          <p className="text-gray-600 text-xs truncate">
                            {teacher?.name}
                          </p>
                        )}
                      </div>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Leyenda */}
      <div className="mt-4 flex gap-6 text-sm flex-wrap">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-50 border border-green-200 rounded"></div>
          <span className="text-gray-700">Libre</span>
        </div>
        {selectedBlocks.length > 0 && (
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-indigo-200 border-2 border-indigo-500 rounded"></div>
            <span className="text-gray-700">Seleccionado</span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-gray-200 border border-gray-300 rounded"></div>
          <span className="text-gray-700">Ocupado</span>
        </div>
        {currentUserId && (
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-blue-100 border-l-4 border-blue-500 rounded"></div>
            <span className="text-gray-700">Tus cursos</span>
          </div>
        )}
      </div>
    </div>
  );
}