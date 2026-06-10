# Arquitectura del Sistema

## 📐 Visión General

El Sistema de Gestión de Laboratorios es una aplicación web SPA (Single Page Application) construida con React y TypeScript que gestiona la reserva y administración de laboratorios de computación.

## 🏗️ Estructura del Proyecto

```
sistema-laboratorios/
│
├── src/
│   ├── app/
│   │   ├── components/          # Componentes React
│   │   │   ├── Login.tsx        # Autenticación y selección de rol
│   │   │   ├── MainDashboard.tsx        # Dashboard principal (docentes)
│   │   │   ├── AdminDashboard.tsx       # Panel administrativo
│   │   │   ├── TeacherDashboard.tsx     # Panel de docente
│   │   │   ├── StudentDashboard.tsx     # Portal de estudiante
│   │   │   ├── StudentNotifications.tsx # Notificaciones (legacy)
│   │   │   ├── StudentReservation.tsx   # Reservas (legacy)
│   │   │   ├── DigitalClock.tsx         # Componente de reloj
│   │   │   └── NotFound.tsx             # Página 404
│   │   │
│   │   ├── data/
│   │   │   └── mockData.ts      # Datos, tipos y lógica de negocio
│   │   │
│   │   ├── routes.tsx           # Configuración de React Router
│   │   └── App.tsx              # Componente raíz
│   │
│   ├── styles/
│   │   ├── index.css            # Estilos globales
│   │   ├── fonts.css            # Fuentes personalizadas
│   │   └── theme.css            # Variables de tema
│   │
│   └── main.tsx                 # Punto de entrada de la aplicación
│
├── public/                      # Archivos estáticos
├── index.html                   # HTML principal
├── vite.config.ts              # Configuración de Vite
├── package.json                # Dependencias y scripts
├── tsconfig.json               # Configuración de TypeScript
└── tailwind.config.js          # Configuración de Tailwind (si existe)
```

## 🔄 Flujo de Datos

### Almacenamiento de Estado
- **LocalStorage**: Gestión de sesiones de usuario
  - `currentUser`: Usuario actual (admin/teacher)
  - `currentStudentUser`: Usuario estudiante
  
- **Variables en Memoria** (mockData.ts):
  - `users[]`: Usuarios del sistema
  - `labs[]`: Laboratorios
  - `courses[]`: Cursos
  - `schedules[]`: Horarios
  - `reservationRequests[]`: Solicitudes de reserva
  - `problemReports[]`: Reportes de problemas
  - `notifications[]`: Notificaciones

### Flujo de Autenticación

```
Usuario → Login Component
  ↓
Selecciona Rol (Admin/Teacher/Student)
  ↓
Ingresa Credenciales
  ↓
authenticateUser(code, password)
  ↓
Validación de Rol
  ↓
localStorage.setItem('currentUser', user)
  ↓
Redirección según Rol:
  - Admin → /admin
  - Teacher → /dashboard
  - Student → /student-reservation
```

### Flujo de Reservas

```
Docente/Estudiante crea solicitud
  ↓
addReservationRequest()
  ↓
Crea notificación para Admin
  ↓
Admin recibe notificación en dashboard
  ↓
Admin aprueba/rechaza
  ↓
approveReservationRequest() o rejectReservationRequest()
  ↓
Crea notificación para solicitante
  ↓
Solicitante recibe notificación
```

## 🎨 Componentes Principales

### Login.tsx
**Responsabilidad**: Autenticación y enrutamiento inicial
- Selector de rol visual
- Validación de credenciales por rol
- Vista pública de horarios
- Redirección condicional

**Estado Local**:
- `selectedRole`: Rol seleccionado
- `userCode`, `password`: Credenciales
- `showSchedules`: Modal de horarios

### AdminDashboard.tsx
**Responsabilidad**: Panel de administración de laboratorio
- Vista exclusiva del laboratorio asignado
- Gestión de solicitudes y problemas
- Sistema de notificaciones

**Secciones**:
- `lab`: Horario y gestión de PCs
- `reservations`: Solicitudes pendientes
- `problems`: Reportes técnicos

**Estado Local**:
- `activeSection`: Sección activa
- `sidebarOpen`: Estado del sidebar
- `showNotifications`: Panel de notificaciones

### TeacherDashboard.tsx
**Responsabilidad**: Panel de gestión de docente
- Gestión de cursos propios
- Solicitudes de reserva
- Reportes de problemas

**Secciones**:
- `courses`: Gestión de cursos
- `reservations`: Solicitudes de reserva
- `problems`: Reportes técnicos

**Estado Local**:
- `activeTab`: Pestaña activa
- `showCourseModal`: Modal de agregar curso
- `showReservationModal`: Modal de reserva
- `showProblemModal`: Modal de reporte

### StudentDashboard.tsx
**Responsabilidad**: Portal del estudiante
- Autenticación inicial
- Solicitudes de reserva
- Notificaciones visuales

**Secciones**:
- `reservation`: Formulario de solicitud
- `notifications`: Lista de notificaciones

**Estado Local**:
- `activeSection`: Sección activa
- `showLoginForm`: Estado de login
- `reservationSuccess`: Estado de éxito

### MainDashboard.tsx
**Responsabilidad**: Vista de horarios para docentes
- Visualización de los 4 laboratorios (solo laboratorio asignado para admin)
- Matriz de horarios semanal
- Acceso rápido a paneles específicos

## 🗄️ Modelo de Datos

### User
```typescript
interface User {
  id: string;
  code: string;        // Código de usuario (ADMIN1, DOC001, EST001)
  password: string;
  name: string;
  role: 'admin' | 'teacher' | 'student';
  email?: string;
  labId?: string;      // Solo para administradores
}
```

### Lab
```typescript
interface Lab {
  id: string;
  name: string;
  computers: number;   // Cantidad de computadoras
}
```

### Course
```typescript
interface Course {
  id: string;
  name: string;
  teacherId: string;
  studentIds: string[];
  color: string;       // Color hexadecimal para visualización
}
```

### Schedule
```typescript
interface Schedule {
  id: string;
  courseId: string;
  labId: string;
  dayOfWeek: number;   // 1-6 (Lunes-Sábado)
  startTime: string;   // "08:00"
  endTime: string;     // "08:50"
  type: 'fixed' | 'reserved';
  date?: string;       // Solo para reservas
}
```

### ReservationRequest
```typescript
interface ReservationRequest {
  id: string;
  requestedBy: string;
  requestedByRole: 'teacher' | 'student';
  labId: string;
  date: string;
  startTime: string;
  endTime: string;
  purpose: string;
  courseId?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  rejectionReason?: string;
}
```

### Notification
```typescript
interface Notification {
  id: string;
  userId: string;
  type: 'reservation-request' | 'reservation-approved' | 'reservation-rejected';
  message: string;
  read: boolean;
  createdAt: string;
  relatedId?: string;
  requestData?: {...};  // Datos de la solicitud
  reviewData?: {...};   // Datos de la revisión
}
```

## 🔐 Sistema de Roles

### Administrador
- **Acceso**: Panel de administración específico de su laboratorio
- **Permisos**:
  - Ver/gestionar horarios de su laboratorio
  - Aprobar/rechazar solicitudes
  - Gestionar computadoras
  - Resolver reportes de problemas
  - Recibir notificaciones de nuevas solicitudes

### Docente
- **Acceso**: Dashboard principal + panel de docente
- **Permisos**:
  - Ver horarios de todos los laboratorios
  - Crear/eliminar cursos propios
  - Solicitar reservas de laboratorio
  - Reportar problemas técnicos
  - Recibir notificaciones de estado de solicitudes

### Estudiante
- **Acceso**: Portal de estudiante
- **Permisos**:
  - Solicitar reservas de laboratorio
  - Ver estado de solicitudes
  - Recibir notificaciones de aprobación/rechazo

## ⏰ Sistema de Horarios

### Bloques de Tiempo
- **Duración**: 50 minutos por bloque
- **Horario**: 08:00 - 20:20
- **Almuerzo**: 13:00 - 14:30 (no disponible)

### Generación de Bloques
```typescript
getTimeBlocks(): Array<{ start: string; end: string }>
```

Genera bloques desde las 08:00 saltando el horario de almuerzo.

### Validación de Disponibilidad
```typescript
isLabAvailable(labId, date, startTime, endTime): boolean
```

Verifica que:
1. No haya horarios fijos en ese bloque
2. No haya reservas aprobadas
3. No esté en horario de almuerzo

## 🔔 Sistema de Notificaciones

### Flujo de Notificaciones

1. **Solicitud de Reserva**
   - Se crea solicitud → Notificación al admin del laboratorio

2. **Aprobación**
   - Admin aprueba → Notificación verde al solicitante
   - Se elimina notificación del admin
   - Se agrega horario al calendario

3. **Rechazo**
   - Admin rechaza → Notificación roja al solicitante
   - Se elimina notificación del admin

### Características
- Badge con contador en sidebar
- Notificaciones visuales diferenciadas por tipo
- Separación entre leídas/no leídas
- Acción directa desde notificación (aprobar/rechazar)

## 🎯 Patrones de Diseño Utilizados

### Component Pattern
Componentes funcionales con hooks de React

### Container/Presentational Pattern
Separación de lógica (mockData.ts) y presentación (componentes)

### Conditional Rendering
Renderizado basado en roles y estados

### Controlled Components
Formularios controlados con estado local

## 🚀 Optimizaciones Futuras

### Backend
- Integración con base de datos (PostgreSQL, MongoDB)
- API REST o GraphQL
- Autenticación JWT
- WebSockets para notificaciones en tiempo real

### Frontend
- Context API o Redux para estado global
- React Query para caché de datos
- Lazy loading de componentes
- PWA para uso offline

### Features
- Sistema de permisos granular
- Notificaciones por email/SMS
- Calendario interactivo
- Exportación de reportes (PDF, Excel)
- Dashboard de analíticas
- Historial de uso de laboratorios
- Sistema de rating/feedback

## 📝 Notas Técnicas

- **Time Zone**: Todas las fechas usan zona horaria de Lima (GMT-5)
- **IDs**: Generados con timestamp (`Date.now()`)
- **Persistencia**: Solo en memoria (reinicia al recargar)
- **Routing**: Client-side routing con React Router
- **Estilos**: Utility-first con Tailwind CSS
