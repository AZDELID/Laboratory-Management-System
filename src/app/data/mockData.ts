// ─── Tipos ────────────────────────────────────────────────────────────────────

export type UserRole = 'admin' | 'teacher' | 'student' | 'director' | 'support';
export type ComputerStatus = 'operational' | 'failing' | 'maintenance';
export type ClassStatus = 'not-started' | 'active' | 'finished';

// Tipo de sesión guardada en localStorage (sin contraseña)
export type SessionUser = Omit<User, 'password'>;

export interface User {
  id: string;
  code: string;
  password: string;
  name: string;
  role: UserRole;
  email?: string;
  labId?: string;
}

export interface Computer {
  id: string;
  labId: string;
  number: number;
  status: ComputerStatus;
  observation?: string;
}

export interface Lab {
  id: string;
  name: string;
  computers: number;
}

export interface Course {
  id: string;
  name: string;
  teacherId: string;
  studentIds: string[];
  color: string;
}

export interface Schedule {
  id: string;
  courseId: string;
  labId: string;
  dayOfWeek: number; // 0-6 (domingo-sábado)
  startTime: string;
  endTime: string;
  type: 'fixed' | 'reserved';
  date?: string;
  customName?: string;
}

export interface ClassSession {
  id: string;
  scheduleId: string;
  courseId: string;
  labId: string;
  date: string;
  status: ClassStatus;
  startedAt?: string;
  finishedAt?: string;
}

export interface Attendance {
  id: string;
  studentId: string;
  courseId: string;
  labId: string;
  computerNumber: number;
  useType: 'lab-pc' | 'laptop';
  entryTime: string;
  exitTime?: string;
  duration?: number;
  sessionId?: string;
}

export interface Notification {
  id: string;
  userId: string;
  // FIX: se añadieron 'reservation-approved' y 'reservation-rejected' que faltaban
  type:
    | 'class-start'
    | 'class-confirm'
    | 'task-assigned'
    | 'reservation-request'
    | 'reservation-approved'
    | 'reservation-rejected';
  message: string;
  read: boolean;
  createdAt: string;
  relatedId?: string;
  requestData?: {
    requestedBy: string;
    requestedByName: string;
    requestedByRole: 'teacher' | 'student';
    labId: string;
    labName: string;
    date: string;
    startTime: string;
    endTime: string;
    purpose: string;
  };
  reviewData?: {
    labName: string;
    date: string;
    startTime: string;
    endTime: string;
    rejectionReason?: string;
  };
}

export interface Task {
  id: string;
  courseId: string;
  title: string;
  description: string;
  dueDate: string;
  createdAt: string;
  createdBy: string;
}

export interface ReservationRequest {
  id: string;
  requestedBy: string;
  requestedByRole: 'teacher' | 'student';
  labId: string;
  date: string;
  startTime: string;
  endTime: string;
  purpose: string;
  courseId?: string;
  customName?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  rejectionReason?: string;
}

export interface ProblemReport {
  id: string;
  reportedBy: string;
  reportedByRole: 'teacher' | 'student' | 'admin';
  labId: string;
  computerNumber?: number;
  description: string;
  status: 'pending' | 'in-progress' | 'resolved';
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
  resolvedBy?: string;
  resolvedAt?: string;
  resolution?: string;
}

// ─── Constantes de dominio ────────────────────────────────────────────────────

export const SCHEDULE_CONFIG = {
  START_HOUR: 7,
  END_HOUR: 20,
  BLOCK_DURATION_MINUTES: 50,
  LUNCH_START: '13:00',
  LUNCH_END: '14:30',
} as const;

// ─── Generador de IDs sin colisiones ─────────────────────────────────────────
// Date.now() tiene precisión de 1ms y puede colisionar cuando se crean varios
// registros en la misma llamada (p.ej. request + notification simultáneos).

let _idCounter = 0;
function generateId(prefix: string): string {
  _idCounter += 1;
  return `${prefix}_${Date.now()}_${_idCounter}`;
}

// ─── Datos iniciales ──────────────────────────────────────────────────────────

export let users: User[] = [
  { id: 'u1', code: 'ADMIN1', password: 'admin123', name: 'Administrador Laboratorio 1', role: 'admin', email: 'admin1@universidad.edu', labId: 'lab1' },
  { id: 'u2', code: 'ADMIN2', password: 'admin123', name: 'Administrador Laboratorio 2', role: 'admin', email: 'admin2@universidad.edu', labId: 'lab2' },
  { id: 'u3', code: 'ADMIN3', password: 'admin123', name: 'Administrador Laboratorio 3', role: 'admin', email: 'admin3@universidad.edu', labId: 'lab3' },
  { id: 'u4', code: 'ADMIN4', password: 'admin123', name: 'Administrador Laboratorio 4', role: 'admin', email: 'admin4@universidad.edu', labId: 'lab4' },
  { id: 'u5', code: 'DOC001', password: 'inicio123', name: 'María González', role: 'teacher', email: 'maria.gonzalez@universidad.edu' },
  { id: 'u6', code: 'DOC002', password: 'inicio123', name: 'Juan Pérez', role: 'teacher', email: 'juan.perez@universidad.edu' },
  { id: 'u7', code: 'DOC003', password: 'inicio123', name: 'Ana Martínez', role: 'teacher', email: 'ana.martinez@universidad.edu' },
  { id: 'u8', code: 'EST001', password: 'est001', name: 'Pedro Ramírez', role: 'student', email: 'pedro.ramirez@universidad.edu' },
  { id: 'u9', code: 'EST002', password: 'est002', name: 'Laura Torres', role: 'student', email: 'laura.torres@universidad.edu' },
  { id: 'u10', code: 'EST003', password: 'est003', name: 'Miguel Sánchez', role: 'student', email: 'miguel.sanchez@universidad.edu' },
  { id: 'u11', code: 'EST004', password: 'est004', name: 'Sofia López', role: 'student', email: 'sofia.lopez@universidad.edu' },
  { id: 'u12', code: 'EST005', password: 'est005', name: 'Diego Fernández', role: 'student', email: 'diego.fernandez@universidad.edu' },
  { id: 'u13', code: 'EST006', password: 'est006', name: 'Valentina Castro', role: 'student', email: 'valentina.castro@universidad.edu' },
  { id: 'u14', code: 'DIR001', password: 'director123', name: 'Carlos Rodríguez', role: 'director', email: 'director@universidad.edu' },
  { id: 'u15', code: 'SOPORTE1', password: 'soporte123', name: 'Andrea Vargas', role: 'support', email: 'soporte@universidad.edu' },
];

export let labs: Lab[] = [
  { id: 'lab1', name: 'Laboratorio 1', computers: 25 },
  { id: 'lab2', name: 'Laboratorio 2', computers: 30 },
  { id: 'lab3', name: 'Laboratorio 3', computers: 20 },
  { id: 'lab4', name: 'Laboratorio 4', computers: 28 },
];

export let computers: Computer[] = [
  ...Array.from({ length: 25 }, (_, i) => ({
    id: `pc-lab1-${i + 1}`,
    labId: 'lab1',
    number: i + 1,
    status: (i === 4 ? 'failing' : i === 12 ? 'maintenance' : 'operational') as ComputerStatus,
    observation: i === 4 ? 'Problema con teclado' : i === 12 ? 'Actualización de software' : undefined,
  })),
  ...Array.from({ length: 30 }, (_, i) => ({
    id: `pc-lab2-${i + 1}`,
    labId: 'lab2',
    number: i + 1,
    status: (i === 8 ? 'failing' : 'operational') as ComputerStatus,
    observation: i === 8 ? 'Monitor dañado' : undefined,
  })),
  ...Array.from({ length: 20 }, (_, i) => ({
    id: `pc-lab3-${i + 1}`,
    labId: 'lab3',
    number: i + 1,
    status: (i === 15 ? 'maintenance' : 'operational') as ComputerStatus,
    observation: i === 15 ? 'Limpieza programada' : undefined,
  })),
  ...Array.from({ length: 28 }, (_, i) => ({
    id: `pc-lab4-${i + 1}`,
    labId: 'lab4',
    number: i + 1,
    status: (i === 10 ? 'maintenance' : 'operational') as ComputerStatus,
    observation: i === 10 ? 'Mantenimiento preventivo' : undefined,
  })),
];

export let courses: Course[] = [
  { id: 'c1', name: 'Programación I', teacherId: 'u5', studentIds: ['u8', 'u9', 'u10'], color: '#3B82F6' },
  { id: 'c2', name: 'Base de Datos', teacherId: 'u5', studentIds: ['u8', 'u11', 'u12'], color: '#10B981' },
  { id: 'c3', name: 'Algoritmos', teacherId: 'u6', studentIds: ['u9', 'u10', 'u11', 'u13'], color: '#F59E0B' },
  { id: 'c4', name: 'Estructura de Datos', teacherId: 'u6', studentIds: ['u8', 'u12', 'u13'], color: '#8B5CF6' },
  { id: 'c5', name: 'Desarrollo Web', teacherId: 'u7', studentIds: ['u10', 'u11', 'u12', 'u13'], color: '#EF4444' },
];

export let schedules: Schedule[] = [];
export let classSessions: ClassSession[] = [];
export let notifications: Notification[] = [];
export let tasks: Task[] = [];
export let reservationRequests: ReservationRequest[] = [];
export let problemReports: ProblemReport[] = [];
export let attendances: Attendance[] = [];

// ─── Auth ─────────────────────────────────────────────────────────────────────

export function authenticateUser(code: string, password: string): User | null {
  return users.find(u => u.code === code && u.password === password) ?? null;
}

/** Devuelve el usuario sin contraseña para guardarlo en sesión. */
export function toSessionUser(user: User): SessionUser {
  const { password: _pwd, ...safe } = user;
  return safe;
}

// ─── Usuarios ─────────────────────────────────────────────────────────────────

export function addUser(user: Omit<User, 'id'>): User {
  const newUser: User = { ...user, id: generateId('u') };
  users.push(newUser);
  return newUser;
}

export function updateUser(id: string, updates: Partial<Omit<User, 'id'>>): void {
  const index = users.findIndex(u => u.id === id);
  if (index !== -1) {
    users[index] = { ...users[index], ...updates };
  }
}

export function deleteUser(id: string): void {
  users = users.filter(u => u.id !== id);
}

// ─── Horarios ─────────────────────────────────────────────────────────────────

export function addSchedule(schedule: Omit<Schedule, 'id'>): Schedule {
  const newSchedule: Schedule = { ...schedule, id: generateId('s') };
  schedules.push(newSchedule);
  return newSchedule;
}

export function deleteSchedule(id: string): void {
  schedules = schedules.filter(s => s.id !== id);
}

// ─── Asistencias ──────────────────────────────────────────────────────────────

export function addAttendance(attendance: Omit<Attendance, 'id'>): Attendance {
  const newAttendance: Attendance = { ...attendance, id: generateId('a') };
  attendances.push(newAttendance);
  return newAttendance;
}

export function updateAttendance(id: string, updates: Partial<Attendance>): void {
  const index = attendances.findIndex(a => a.id === id);
  if (index !== -1) {
    attendances[index] = { ...attendances[index], ...updates };
  }
}

export function getTeacherCourses(teacherId: string): Course[] {
  return courses.filter(c => c.teacherId === teacherId);
}

export function getStudentCourses(studentId: string): Course[] {
  return courses.filter(c => c.studentIds.includes(studentId));
}

export function getCourseSchedules(courseId: string): Schedule[] {
  return schedules.filter(s => s.courseId === courseId);
}

export function getCourseAttendances(courseId: string): Attendance[] {
  return attendances.filter(a => a.courseId === courseId);
}

export function getStudentAttendances(studentId: string): Attendance[] {
  return attendances.filter(a => a.studentId === studentId);
}

// ─── Cursos ───────────────────────────────────────────────────────────────────

export function addCourse(course: Omit<Course, 'id'>): Course {
  const newCourse: Course = { ...course, id: generateId('c') };
  courses.push(newCourse);
  return newCourse;
}

export function updateCourse(id: string, updates: Partial<Course>): void {
  const index = courses.findIndex(c => c.id === id);
  if (index !== -1) {
    courses[index] = { ...courses[index], ...updates };
  }
}

// ─── Computadoras ─────────────────────────────────────────────────────────────

export function updateComputer(id: string, updates: Partial<Computer>): void {
  const index = computers.findIndex(c => c.id === id);
  if (index !== -1) {
    computers[index] = { ...computers[index], ...updates };
  }
}

export function getLabComputers(labId: string): Computer[] {
  return computers.filter(c => c.labId === labId);
}

// ─── Sesiones de clase ────────────────────────────────────────────────────────

export function addClassSession(session: Omit<ClassSession, 'id'>): ClassSession {
  const newSession: ClassSession = { ...session, id: generateId('cs') };
  classSessions.push(newSession);
  return newSession;
}

export function updateClassSession(id: string, updates: Partial<ClassSession>): void {
  const index = classSessions.findIndex(s => s.id === id);
  if (index !== -1) {
    classSessions[index] = { ...classSessions[index], ...updates };
  }
}

export function getActiveSession(courseId: string, date: string): ClassSession | undefined {
  return classSessions.find(
    s => s.courseId === courseId && s.date === date && s.status === 'active',
  );
}

export function getTodayActiveSessions(): ClassSession[] {
  const today = new Date().toISOString().split('T')[0];
  return classSessions.filter(s => s.date === today && s.status === 'active');
}

// ─── Notificaciones ───────────────────────────────────────────────────────────

export function addNotification(notification: Omit<Notification, 'id' | 'createdAt'>): Notification {
  const newNotification: Notification = {
    ...notification,
    id: generateId('n'),
    createdAt: new Date().toISOString(),
  };
  notifications.push(newNotification);
  return newNotification;
}

export function getUserNotifications(userId: string): Notification[] {
  return notifications
    .filter(n => n.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function markNotificationAsRead(id: string): void {
  const notification = notifications.find(n => n.id === id);
  if (notification) {
    notification.read = true;
  }
}

export function getUnreadCount(userId: string): number {
  return notifications.filter(n => n.userId === userId && !n.read).length;
}

export function removeNotification(id: string): void {
  const index = notifications.findIndex(n => n.id === id);
  if (index !== -1) {
    notifications.splice(index, 1);
  }
}

// ─── Tareas ───────────────────────────────────────────────────────────────────

export function addTask(task: Omit<Task, 'id'>): Task {
  const newTask: Task = { ...task, id: generateId('task') };
  tasks.push(newTask);
  return newTask;
}

export function getCourseTasks(courseId: string): Task[] {
  return tasks
    .filter(t => t.courseId === courseId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function deleteTask(id: string): void {
  const index = tasks.findIndex(t => t.id === id);
  if (index !== -1) {
    tasks.splice(index, 1);
  }
}

// ─── Solicitudes de reserva ───────────────────────────────────────────────────

export function addReservationRequest(
  request: Omit<ReservationRequest, 'id' | 'createdAt' | 'status'>,
): ReservationRequest {
  const newRequest: ReservationRequest = {
    ...request,
    id: generateId('req'),
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  reservationRequests.push(newRequest);

  const lab = labs.find(l => l.id === request.labId);
  const admin = users.find(u => u.role === 'admin' && u.labId === request.labId);
  const requestor = users.find(u => u.id === request.requestedBy);

  // FIX: usar addNotification() en vez de push() manual para reutilizar lógica
  if (admin && lab && requestor) {
    addNotification({
      userId: admin.id,
      type: 'reservation-request',
      message: `Nueva solicitud de reserva de ${requestor.name}`,
      read: false,
      relatedId: newRequest.id,
      requestData: {
        requestedBy: requestor.id,
        requestedByName: requestor.name,
        requestedByRole: request.requestedByRole,
        labId: lab.id,
        labName: lab.name,
        date: request.date,
        startTime: request.startTime,
        endTime: request.endTime,
        purpose: request.purpose,
      },
    });
  }

  return newRequest;
}

export function updateReservationRequest(id: string, updates: Partial<ReservationRequest>): void {
  const index = reservationRequests.findIndex(r => r.id === id);
  if (index !== -1) {
    reservationRequests[index] = { ...reservationRequests[index], ...updates };
  }
}

export function getLabReservationRequests(labId: string): ReservationRequest[] {
  return reservationRequests.filter(r => r.labId === labId);
}

export function getUserReservationRequests(userId: string): ReservationRequest[] {
  return reservationRequests.filter(r => r.requestedBy === userId);
}

export function approveReservationRequest(id: string, adminId?: string): void {
  const request = reservationRequests.find(r => r.id === id);
  if (!request || request.status !== 'pending') return;

  request.status = 'approved';
  request.reviewedBy = adminId;
  request.reviewedAt = new Date().toISOString();

  // FIX: parsear fecha con hora local para evitar desfase de timezone
  addSchedule({
    courseId: request.courseId ?? '',
    labId: request.labId,
    dayOfWeek: new Date(`${request.date}T12:00:00`).getDay(),
    startTime: request.startTime,
    endTime: request.endTime,
    type: 'reserved',
    date: request.date,
    customName: request.customName,
  });

  const adminNotification = notifications.find(n => n.relatedId === id);
  if (adminNotification) removeNotification(adminNotification.id);

  const lab = labs.find(l => l.id === request.labId);
  addNotification({
    userId: request.requestedBy,
    type: 'reservation-approved',
    message: 'Tu solicitud de reserva ha sido aprobada',
    read: false,
    relatedId: id,
    reviewData: {
      labName: lab?.name ?? '',
      date: request.date,
      startTime: request.startTime,
      endTime: request.endTime,
    },
  });
}

export function rejectReservationRequest(id: string, adminId?: string, reason?: string): void {
  const request = reservationRequests.find(r => r.id === id);
  if (!request || request.status !== 'pending') return;

  request.status = 'rejected';
  request.reviewedBy = adminId;
  request.reviewedAt = new Date().toISOString();
  request.rejectionReason = reason;

  const adminNotification = notifications.find(n => n.relatedId === id);
  if (adminNotification) removeNotification(adminNotification.id);

  const lab = labs.find(l => l.id === request.labId);
  addNotification({
    userId: request.requestedBy,
    type: 'reservation-rejected',
    message: 'Tu solicitud de reserva ha sido rechazada',
    read: false,
    relatedId: id,
    reviewData: {
      labName: lab?.name ?? '',
      date: request.date,
      startTime: request.startTime,
      endTime: request.endTime,
      rejectionReason: reason,
    },
  });
}

// ─── Reportes de problemas ────────────────────────────────────────────────────

export function addProblemReport(
  report: Omit<ProblemReport, 'id' | 'createdAt' | 'status'>,
): ProblemReport {
  const newReport: ProblemReport = {
    ...report,
    id: generateId('prob'),
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  problemReports.push(newReport);
  return newReport;
}

export function updateProblemReport(id: string, updates: Partial<ProblemReport>): void {
  const index = problemReports.findIndex(p => p.id === id);
  if (index !== -1) {
    problemReports[index] = { ...problemReports[index], ...updates };
  }
}

export function getLabProblemReports(labId: string): ProblemReport[] {
  return problemReports.filter(p => p.labId === labId);
}

export function resolveProblemReport(id: string, adminId: string, resolution: string): void {
  const report = problemReports.find(p => p.id === id);
  if (!report) return;

  report.status = 'resolved';
  report.resolvedBy = adminId;
  report.resolvedAt = new Date().toISOString();
  report.resolution = resolution;
}

// ─── Utilitarios de horario ───────────────────────────────────────────────────

/** Genera bloques de 50 min entre 07:00 y 20:20, excluyendo el almuerzo. */
export function getTimeBlocks(): Array<{ start: string; end: string }> {
  const { START_HOUR, END_HOUR, BLOCK_DURATION_MINUTES, LUNCH_START, LUNCH_END } = SCHEDULE_CONFIG;

  const blocks: Array<{ start: string; end: string }> = [];
  const endMinutes = END_HOUR * 60 + 20;
  let cursor = START_HOUR * 60;

  while (cursor < endMinutes) {
    const startH = Math.floor(cursor / 60);
    const startM = cursor % 60;
    const endCursor = cursor + BLOCK_DURATION_MINUTES;
    const endH = Math.floor(endCursor / 60);
    const endM = endCursor % 60;

    const start = `${String(startH).padStart(2, '0')}:${String(startM).padStart(2, '0')}`;
    const end = `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`;

    if (start < LUNCH_END && start >= LUNCH_START) {
      // bloque cae dentro del almuerzo — saltar directamente al fin del almuerzo
      cursor = 14 * 60 + 30;
      continue;
    }

    blocks.push({ start, end });
    cursor += BLOCK_DURATION_MINUTES;

    // Si el cursor cae dentro del almuerzo, saltar al fin
    if (cursor > 13 * 60 && cursor < 14 * 60 + 30) {
      cursor = 14 * 60 + 30;
    }
  }

  return blocks;
}

/** Devuelve true si el rango [startTime, endTime) se solapa con el almuerzo. */
export function isLunchTime(startTime: string, endTime: string): boolean {
  return startTime < SCHEDULE_CONFIG.LUNCH_END && endTime > SCHEDULE_CONFIG.LUNCH_START;
}

/** Devuelve true si el laboratorio está disponible en la fecha y rango horario indicados. */
export function isLabAvailable(
  labId: string,
  date: string,
  startTime: string,
  endTime: string,
): boolean {
  if (isLunchTime(startTime, endTime)) return false;

  // FIX: usar T12:00:00 para evitar desfase de timezone en getDay()
  const dayOfWeek = new Date(`${date}T12:00:00`).getDay();

  const hasConflict = schedules.some(s => {
    if (s.labId !== labId) return false;
    const overlaps = startTime < s.endTime && endTime > s.startTime;

    if (s.type === 'fixed') return s.dayOfWeek === dayOfWeek && overlaps;
    if (s.type === 'reserved') return s.date === date && overlaps;
    return false;
  });

  return !hasConflict;
}
