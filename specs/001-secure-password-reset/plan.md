# Implementation Plan: Restablecimiento seguro de contraseña local

**Branch**: `001-secure-password-reset` | **Date**: 2026-03-04 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-secure-password-reset/spec.md`

## Summary

Implementar un módulo de recuperación de contraseña seguro con enlace temporal de un solo uso, ejecutado únicamente en entorno local para pruebas (localhost/red local). El enfoque técnico usa frontend React para formularios de solicitud y reset, backend Node.js + Express para emitir/validar tokens y actualizar contraseña, y envío de correo por SMTP Gmail institucional con enlace de recuperación apuntando al host local accesible por IP en la red.

## Technical Context

**Language/Version**: JavaScript (Node.js 20 LTS, React 18+)  
**Primary Dependencies**: Express, React, Vite, Nodemailer, bcrypt, jsonwebtoken/crypto, dotenv, CORS  
**Storage**: Base de datos local existente del proyecto (o archivo local para pruebas si no hay BD aún)  
**Testing**: Vitest + React Testing Library (frontend), Supertest + Vitest/Jest (backend), pruebas manuales multi-dispositivo en LAN  
**Target Platform**: Windows/Linux/macOS en red local de pruebas  
**Project Type**: Aplicación web (frontend + backend local)  
**Performance Goals**: Procesar solicitud de recuperación en < 3 segundos en entorno local; soportar 20 solicitudes concurrentes de prueba  
**Constraints**: Sin APIs públicas externas; ejecución solo localhost/LAN; token de un solo uso con expiración; no revelar existencia de cuenta  
**Scale/Scope**: Módulo RF-12 para usuarios registrados (estudiante/personal), pruebas simultáneas multi-dispositivo en una misma red

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

La constitución actual en `.specify/memory/constitution.md` está sin definir (placeholders), por lo que no impone gates activos verificables en esta iteración. Se aplica criterio de mínima complejidad, seguridad por defecto y validación funcional por escenarios del spec.

## Project Structure

### Documentation (this feature)

```text
specs/001-secure-password-reset/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── local-password-reset-contract.md
└── tasks.md
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── models/
│   ├── services/
│   ├── routes/
│   ├── middlewares/
│   └── app.js
└── tests/
    ├── integration/
    └── unit/

frontend/
├── src/
│   ├── pages/
│   ├── components/
│   ├── services/
│   └── App.jsx
└── tests/
    ├── integration/
    └── unit/
```

**Structure Decision**: Se adopta estructura web de dos proyectos (`frontend` y `backend`) porque el requerimiento exige UI React y servidor local Node/Express. El backend expone endpoints solo en red local, y el frontend consume únicamente el backend local de la misma instancia.

## Phase 0: Research

1. Definir política de token temporal: longitud, expiración, revocación y un solo uso.
2. Definir estrategia de respuesta genérica para evitar enumeración de correos.
3. Definir configuración SMTP Gmail institucional para entorno local de pruebas.
4. Definir estrategia de host/IP local para pruebas desde múltiples dispositivos (LAN).

## Phase 1: Design & Contracts

1. Modelar entidades `Usuario`, `SolicitudDeRecuperacion`, `EnlaceTemporal`, `EventoDeSeguridad`.
2. Definir contratos funcionales internos del flujo:
   - Solicitar recuperación
   - Validar token
   - Restablecer contraseña
3. Definir reglas de negocio de error y mensajes al usuario.
4. Definir quickstart operativo de pruebas locales multi-dispositivo.

## Phase 2 Preview (for /speckit.tasks)

1. Implementar formulario "Olvidaste tu contraseña" en frontend.
2. Implementar envío de solicitud de recuperación a backend local.
3. Implementar generación y persistencia de token de un solo uso.
4. Implementar envío de correo con plantilla (botón + enlace alternativo).
5. Implementar pantalla de reset con nueva contraseña + confirmación.
6. Implementar validaciones de token, política de contraseña y revocación.
7. Implementar cierre de sesiones activas y logging de seguridad.
8. Ejecutar pruebas unitarias/integración y validación LAN multi-dispositivo.

## Risks & Mitigations

- **Riesgo**: SMTP Gmail bloquea envío en pruebas locales por configuración de cuenta.  
  **Mitigación**: validar cuenta institucional y credenciales de aplicación antes de pruebas funcionales.
- **Riesgo**: Enlace de correo usa host no alcanzable desde móviles en LAN.  
  **Mitigación**: parametrizar `APP_HOST` con IP local del equipo anfitrión.
- **Riesgo**: Reutilización de token por carrera de solicitudes.  
  **Mitigación**: invalidación transaccional en primer uso exitoso.

## Complexity Tracking

No se identifican violaciones de constitución activa ni complejidad excepcional para esta fase.
