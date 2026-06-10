# Guía de Contribución

¡Gracias por tu interés en contribuir al Sistema de Gestión de Laboratorios! 

## 🚀 Primeros Pasos

1. **Fork** el repositorio
2. **Clona** tu fork localmente
3. **Instala** las dependencias: `pnpm install`
4. **Crea** una rama para tu feature: `git checkout -b feature/mi-nueva-feature`

## 📝 Estándares de Código

### TypeScript
- Usa TypeScript para todos los archivos de componentes
- Define tipos e interfaces claramente
- Evita el uso de `any` cuando sea posible

### Componentes React
- Usa componentes funcionales con hooks
- Mantén los componentes pequeños y enfocados
- Separa la lógica de negocio de la presentación

### Estilos
- Usa Tailwind CSS para todos los estilos
- Sigue el sistema de diseño existente
- Mantén la consistencia visual

### Estructura de Archivos
```
src/
├── app/
│   ├── components/     # Componentes de UI
│   ├── data/          # Lógica y datos
│   └── routes.tsx     # Configuración de rutas
```

## 🧪 Testing

Antes de enviar tu PR:
- [ ] Verifica que no hay errores de TypeScript
- [ ] Prueba tu código en desarrollo (`pnpm dev`)
- [ ] Verifica que el build funciona (`pnpm build`)
- [ ] Prueba en diferentes roles (Admin, Docente, Estudiante)

## 📋 Proceso de Pull Request

1. Actualiza tu rama con la última versión de `main`
2. Asegúrate de que tu código sigue los estándares
3. Escribe un título descriptivo para tu PR
4. Describe los cambios realizados
5. Menciona cualquier issue relacionado

## 🐛 Reportar Bugs

Al reportar un bug, incluye:
- Descripción clara del problema
- Pasos para reproducir
- Comportamiento esperado vs actual
- Screenshots si aplica
- Rol de usuario (Admin/Docente/Estudiante)

## 💡 Sugerir Features

Para sugerir nuevas características:
- Describe el caso de uso
- Explica el beneficio para los usuarios
- Proporciona ejemplos si es posible

## 📚 Áreas de Mejora

- Integración con base de datos real
- Tests unitarios y de integración
- Modo offline/sincronización
- Exportación de reportes
- Notificaciones por email
- Sistema de permisos más granular

## 🤝 Código de Conducta

- Sé respetuoso y profesional
- Acepta críticas constructivas
- Enfócate en lo mejor para el proyecto

¡Gracias por contribuir!
