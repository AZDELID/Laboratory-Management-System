# Sistema de Gestión de Laboratorios de Computación

Sistema web completo para la gestión y reserva de laboratorios de computación, desarrollado con React, TypeScript y Tailwind CSS.

## 🚀 Características

> **✨ Nuevo en v1.1.0**: El sistema inicia completamente vacío, sin horarios predefinidos. Todos los horarios se generan automáticamente a través de solicitudes de reserva aprobadas por los administradores.

### 👑 Panel de Administrador
- **Gestión de Laboratorio**: Cada administrador gestiona un laboratorio específico
- **Vista Matriz**: Visualización del horario semanal en bloques de 50 minutos
- **Gestión de PCs**: Desbloqueo y edición del estado de computadoras
- **Aprobación de Solicitudes**: Revisar y aprobar/rechazar reservas de docentes y estudiantes
- **Reportes de Problemas**: Gestión de incidencias técnicas

### 👨‍🏫 Panel de Docente
- **Gestión de Cursos**: Crear y eliminar cursos propios con colores personalizados
- **Solicitudes de Reserva**: Solicitar reservas de laboratorio para sus cursos
- **Reporte de Problemas**: Reportar incidencias técnicas en los laboratorios
- **Notificaciones**: Recibir notificaciones sobre el estado de sus solicitudes

### 👨‍🎓 Portal de Estudiante
- **Solicitar Reservas**: Solicitar uso de laboratorios con autenticación
- **Notificaciones**: Recibir notificaciones cuando sus solicitudes son aprobadas o rechazadas
- **Vista de Horarios**: Consultar disponibilidad de laboratorios

### 🔧 Funcionalidades Generales
- **Sistema de Roles**: Administradores, Docentes y Estudiantes
- **Horarios por Bloques**: Bloques de 50 minutos desde 08:00 hasta 20:20
- **Horarios con Fechas Reales**: Visualización de la semana actual con fechas sincronizadas
- **Navegación de Semanas**: Navega entre semanas pasadas y futuras
- **Estados de Reservas Inteligentes**:
  - 🔵 **En uso** (Azul): Reservas activas en el día y hora actual
  - 🟡 **Reservado** (Amarillo): Reservas programadas para horarios futuros
- **Horario de Almuerzo**: Bloque reservado de 13:00 a 14:30
- **Reloj Sincronizado**: Hora de Lima, Perú (GMT-5)
- **Vista Pública**: Horarios disponibles sin necesidad de login
- **Notificaciones en Tiempo Real**: Sistema de notificaciones para aprobaciones/rechazos
- **Indicador de Día Actual**: El día de hoy se resalta automáticamente en los horarios

## 📋 Estructura del Proyecto

```
sistema-laboratorios/
├── src/
│   ├── app/
│   │   ├── components/          # Componentes React
│   │   │   ├── Login.tsx        # Página de inicio de sesión
│   │   │   ├── MainDashboard.tsx        # Panel principal (docentes)
│   │   │   ├── AdminDashboard.tsx       # Panel de administrador
│   │   │   ├── TeacherDashboard.tsx     # Panel de docente
│   │   │   ├── StudentDashboard.tsx     # Portal de estudiante
│   │   │   ├── DigitalClock.tsx         # Reloj digital
│   │   │   └── ...
│   │   ├── data/
│   │   │   └── mockData.ts      # Datos y lógica del sistema
│   │   ├── routes.tsx           # Configuración de rutas
│   │   └── App.tsx              # Componente principal
│   └── styles/                  # Estilos Tailwind CSS
├── package.json
├── vite.config.ts
└── README.md
```

## 🛠️ Tecnologías

- **React 18** - Biblioteca de interfaz de usuario
- **TypeScript** - Tipado estático
- **React Router 7** - Enrutamiento
- **Tailwind CSS 4** - Estilos
- **Vite** - Build tool
- **Lucide React** - Iconos
- **date-fns** - Manejo de fechas

## 📦 Instalación

### Requisitos Previos
- Node.js 18+ 
- pnpm (recomendado) o npm

### Pasos de Instalación

1. **Clonar el repositorio**
```bash
git clone https://github.com/tu-usuario/sistema-laboratorios.git
cd sistema-laboratorios
```

2. **Instalar dependencias**
```bash
pnpm install
# o
npm install
```

3. **Ejecutar en modo desarrollo**
```bash
pnpm dev
# o
npm run dev
```

4. **Abrir en el navegador**
```
http://localhost:5173
```

## 🔑 Credenciales de Prueba

### Administradores
| Usuario | Contraseña | Laboratorio |
|---------|-----------|-------------|
| ADMIN1  | admin123  | Laboratorio 1 |
| ADMIN2  | admin123  | Laboratorio 2 |
| ADMIN3  | admin123  | Laboratorio 3 |
| ADMIN4  | admin123  | Laboratorio 4 |

### Docentes
| Usuario  | Contraseña |
|----------|-----------|
| DOC001   | inicio123 |
| DOC002   | inicio123 |
| DOC003   | inicio123 |

### Estudiantes
| Usuario  | Contraseña |
|----------|-----------|
| EST001   | est001    |
| EST002   | est002    |
| EST003   | est003    |
| EST004   | est004    |
| EST005   | est005    |
| EST006   | est006    |

## 🎯 Uso del Sistema

### Iniciar Sesión
1. Accede a la página principal
2. Selecciona tu rol: **Administrador**, **Docente** o **Estudiante**
3. Ingresa tu código de usuario y contraseña
4. Haz clic en "Iniciar Sesión"

### Como Administrador
1. Serás redirigido automáticamente a "Mi Laboratorio"
2. Visualiza el horario semanal en formato matriz
3. Gestiona las computadoras (desbloquear/editar)
4. Revisa solicitudes de reserva en la sección "Solicitudes"
5. Gestiona reportes de problemas en "Reportes"
6. Recibe notificaciones de nuevas solicitudes

### Como Docente
1. **Gestiona tus cursos**: 
   - Ve a "Mis Cursos"
   - Agrega nuevos cursos con nombre y color
   - Elimina cursos que ya no uses
2. **Solicita reservas**:
   - Selecciona un curso
   - Elige laboratorio, fecha y horario
   - Describe el propósito
3. **Reporta problemas técnicos**
4. **Revisa el estado de tus solicitudes**

### Como Estudiante
1. **Solicita reservas**:
   - Ingresa con tu código de estudiante y contraseña
   - Completa el formulario con:
     * Nombre de la actividad (aparecerá en el horario del laboratorio)
     * Laboratorio deseado
     * Fecha y horario
     * Propósito de la reserva
   - Espera la aprobación del administrador
2. **Revisa notificaciones**:
   - Recibirás notificaciones automáticas cuando tu solicitud sea aprobada o rechazada
   - Ve los detalles de la reserva aprobada
   - Lee los motivos del rechazo si aplica
3. **Gestiona tu perfil**:
   - Accede a "Mi Perfil" desde el menú lateral
   - Visualiza tu información de cuenta
   - Edita tu nombre de perfil en cualquier momento
   - Los cambios se reflejan inmediatamente en todo el sistema

## 🏗️ Compilar para Producción

```bash
pnpm build
# o
npm run build
```

Los archivos compilados estarán en la carpeta `dist/`

## 📝 Datos del Sistema

### Laboratorios
- **Laboratorio 1**: 25 computadoras
- **Laboratorio 2**: 30 computadoras
- **Laboratorio 3**: 20 computadoras
- **Laboratorio 4**: 28 computadoras

### Horarios
- **Bloques**: 50 minutos cada uno
- **Horario**: 08:00 - 20:20
- **Almuerzo**: 13:00 - 14:30 (no disponible para reservas)
- **Días**: Lunes a Viernes

## 🔄 Flujo de Reservas

1. **Solicitud**: Docente/Estudiante solicita reserva
2. **Notificación**: Administrador del laboratorio recibe notificación
3. **Revisión**: Administrador revisa disponibilidad y detalles
4. **Decisión**: Administrador aprueba o rechaza
5. **Notificación**: Solicitante recibe notificación del resultado
6. **Confirmación**: Si es aprobada, la reserva se agrega al horario

## 🎨 Estados de Visualización de Reservas

El sistema muestra las reservas con diferentes colores según su estado:

### 🔵 En uso (Azul)
- **Cuándo**: La reserva está activa en este momento
- **Color**: Azul (#3B82F6)
- **Condición**: El día actual coincide con la fecha de la reserva Y la hora actual está dentro del rango reservado
- **Ejemplo**: Si una reserva es de 10:00-11:00 y son las 10:30 del día de la reserva, se muestra "En uso"

### 🟡 Reservado (Amarillo)
- **Cuándo**: La reserva está programada pero aún no es su hora
- **Color**: Amarillo (#FCD34D)
- **Condición**: La reserva existe pero aún no ha llegado el día/hora, o el día llegó pero la hora no
- **Ejemplo**: Si una reserva es para mañana a las 10:00, se muestra "Reservado"

### 🎨 Cursos Fijos
- **Cuándo**: Son horarios regulares de clases (se repiten cada semana)
- **Color**: Color personalizado del curso
- **Muestra**: Nombre del curso

## 🐛 Solución de Problemas

### El servidor no inicia
```bash
# Limpia caché y reinstala
rm -rf node_modules pnpm-lock.yaml
pnpm install
pnpm dev
```

### Errores de TypeScript
```bash
# Verifica que todas las dependencias estén instaladas
pnpm install
```

### Puerto en uso
Si el puerto 5173 está ocupado, Vite automáticamente usará el siguiente disponible (5174, 5175, etc.)

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.

## 👥 Autor

Desarrollado como sistema de gestión de laboratorios universitarios.

## 📞 Soporte

Para reportar problemas o sugerencias, por favor abre un issue en GitHub.

---

**Nota**: Este sistema utiliza datos en memoria (mockData) para demostración. Para un entorno de producción, se recomienda integrar con una base de datos real.
