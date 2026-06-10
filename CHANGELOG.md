# Changelog

Todos los cambios notables en este proyecto serán documentados en este archivo.

## [1.2.0] - 2026-05-12

### ✨ Agregado
- **Horarios con fechas reales**: Los horarios ahora muestran las fechas de la semana actual (Lun 12/05, Mar 13/05, etc.)
- **Navegación de semanas**: Botones para navegar entre semanas (Anterior, Hoy, Siguiente)
- **Sincronización de fechas**: Resaltado del día actual en los horarios
- **Visualización de reservas por fecha específica**: Las reservas aprobadas se muestran en la fecha exacta solicitada
- **Estado "En uso" (Azul)**: Las reservas se muestran en color azul con el texto "En uso" cuando es el día y hora actual
- **Estado "Reservado" (Amarillo)**: Las reservas se muestran en color amarillo con el texto "Reservado" para horarios futuros
- Indicador visual del día actual (borde destacado y fondo índigo)
- Detección automática de hora actual sincronizada con Lima, Perú (GMT-5)
- Leyenda actualizada con los nuevos estados de reservas

### 🔄 Cambiado
- Los horarios semanales ahora son dinámicos y muestran la semana seleccionada
- Las reservas se filtran por fecha específica en lugar de solo día de la semana
- Formato de fecha mejorado con nombres de días en español
- Visualización mejorada de reservas con estados diferenciados por color y tiempo
- Los cursos fijos mantienen su color original, las reservas usan amarillo/azul según su estado

## [1.1.0] - 2026-04-28

### ✨ Agregado
- Campo de nombre personalizado para reservas de estudiantes
- Sistema de notificaciones automáticas para aprobación/rechazo de solicitudes
- Visualización de reservas de estudiantes en el horario semanal
- Leyenda diferenciada para cursos y reservas personalizadas en la matriz de horarios
- **Sección "Mi Perfil" para estudiantes**: Los estudiantes ahora pueden editar su nombre de perfil
- Visualización de reservas aprobadas con nombre personalizado en ScheduleMatrix
- Integración completa de reservas de estudiantes en todos los horarios semanales (AdminDashboard y MainDashboard)

### 🚫 Eliminado
- Horarios predefinidos manuales del sistema
- Sesiones de clase de ejemplo
- Registros de asistencia de ejemplo

### 🔄 Cambiado
- Sistema completamente automático: todos los horarios se generan únicamente a través de solicitudes de reserva aprobadas
- Los laboratorios inician sin horarios asignados
- Los docentes y estudiantes deben solicitar reservas para usar los laboratorios
- Cuando el admin aprueba/rechaza una solicitud, se envía automáticamente una notificación al solicitante
- Las reservas aprobadas ahora se reflejan automáticamente en el horario semanal del laboratorio

### 🐛 Corregido
- Las reservas de estudiantes ahora se visualizan correctamente en la matriz de horarios
- El horario semanal ahora muestra tanto horarios fijos como reservas aprobadas

## [1.0.0] - 2024-04-28

### ✨ Características Iniciales

#### Sistema de Autenticación
- Login con selección de rol (Administrador, Docente, Estudiante)
- Validación por rol y credenciales
- Redirección automática según el tipo de usuario

#### Panel de Administrador
- Vista exclusiva del laboratorio asignado
- Horario semanal en formato matriz (bloques de 50 minutos)
- Gestión de computadoras (desbloqueo y edición)
- Aprobación/rechazo de solicitudes de reserva
- Gestión de reportes de problemas técnicos
- Sistema de notificaciones en tiempo real
- Sidebar colapsable con navegación

#### Panel de Docente
- Gestión de cursos propios (crear/eliminar)
- Selección de color personalizado para cada curso
- Solicitudes de reserva de laboratorio
- Reporte de problemas técnicos
- Vista de todas las solicitudes propias
- Vista de horarios de los 4 laboratorios

#### Portal de Estudiante
- Solicitudes de reserva de laboratorio
- Sistema de notificaciones visuales
- Notificaciones aprobadas (verde) y rechazadas (rojo)
- Vista de historial de notificaciones
- Sidebar con navegación

#### Características Generales
- 4 Laboratorios con diferentes capacidades
- Horarios de 08:00 a 20:20 en bloques de 50 minutos
- Horario de almuerzo reservado (13:00 - 14:30)
- Reloj digital sincronizado con Lima, Perú (GMT-5)
- Vista pública de horarios disponibles
- Sistema de notificaciones bidireccional
- Validación de disponibilidad de horarios
- Diseño responsivo con Tailwind CSS

#### Datos del Sistema
- 4 Administradores (uno por laboratorio)
- 3 Docentes de ejemplo
- 6 Estudiantes de ejemplo
- Cursos pre-cargados con colores
- Horarios de ejemplo

### 🎨 Interfaz de Usuario
- Diseño moderno con gradientes y sombras
- Componentes reutilizables
- Iconos de Lucide React
- Notificaciones con animaciones y efectos visuales
- Esquema de colores coherente por rol

### 🔧 Tecnologías
- React 18.3.1
- TypeScript
- React Router 7.13.0
- Tailwind CSS 4.1.12
- Vite 6.3.5
- date-fns 3.6.0
- Lucide React 0.487.0

### 📝 Documentación
- README completo con instrucciones
- Guía de contribución
- Licencia MIT
- Credenciales de prueba documentadas

---

## Formato del Changelog

Este changelog sigue los principios de [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/),
y este proyecto adhiere a [Semantic Versioning](https://semver.org/lang/es/).

### Tipos de Cambios
- `✨ Agregado` para nuevas características
- `🔄 Cambiado` para cambios en funcionalidad existente
- `🗑️ Deprecado` para características que serán eliminadas
- `🚫 Eliminado` para características eliminadas
- `🐛 Corregido` para corrección de bugs
- `🔒 Seguridad` para vulnerabilidades
