# Feature Specification: Restablecimiento seguro de contraseña local

**Feature Branch**: `001-secure-password-reset`  
**Created**: 2026-03-04  
**Status**: Draft  
**Input**: User description: "Restablecimiento seguro de contraseña por enlace temporal con pruebas en localhost/red local, múltiples dispositivos y envío de correo con cuenta Gmail institucional"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Solicitar restablecimiento por correo (Priority: P1)

Como usuario registrado, quiero solicitar el restablecimiento de mi contraseña ingresando mi correo para recuperar acceso sin soporte manual.

**Why this priority**: Es el punto de entrada principal del flujo de recuperación y desbloquea todo el valor de la funcionalidad.

**Independent Test**: Se valida ingresando un correo en la opción "¿Olvidaste tu contraseña?" y verificando que el sistema siempre entregue una respuesta genérica y, para cuentas activas, emita un correo con enlace temporal.

**Acceptance Scenarios**:

1. **Given** un usuario en la pantalla de acceso, **When** selecciona "¿Olvidaste tu contraseña?" e ingresa un correo válido, **Then** el sistema responde con un mensaje genérico que no confirma si la cuenta existe.
2. **Given** un correo asociado a una cuenta activa, **When** se procesa la solicitud, **Then** el sistema genera un enlace temporal de un solo uso y envía el correo de recuperación.

---

### User Story 2 - Restablecer contraseña desde enlace temporal (Priority: P2)

Como usuario que recibió el correo, quiero abrir el enlace temporal y definir una nueva contraseña para recuperar el acceso de forma segura.

**Why this priority**: Completa el objetivo del usuario y resuelve el problema de acceso.

**Independent Test**: Se valida abriendo el enlace recibido, ingresando nueva contraseña y confirmación, y verificando actualización efectiva de credenciales.

**Acceptance Scenarios**:

1. **Given** un enlace temporal válido y no usado, **When** el usuario envía una nueva contraseña que cumple política y su confirmación, **Then** el sistema actualiza la contraseña, invalida el enlace y muestra confirmación de éxito.
2. **Given** un enlace expirado, inválido o ya utilizado, **When** el usuario intenta restablecer la contraseña, **Then** el sistema rechaza la operación con mensaje claro y opción de solicitar un nuevo enlace.

---

### User Story 3 - Operar en pruebas locales multi-dispositivo (Priority: P3)

Como equipo de pruebas, queremos ejecutar el flujo completo en entorno local y acceder desde varios dispositivos en la misma red para validar comportamiento real sin depender de servicios públicos.

**Why this priority**: Permite validación funcional colaborativa del requerimiento antes de despliegues mayores.

**Independent Test**: Se valida iniciando la solución en equipo anfitrión, accediendo por IP local desde al menos dos dispositivos, solicitando y consumiendo enlaces de recuperación en paralelo.

**Acceptance Scenarios**:

1. **Given** la solución iniciada en equipo anfitrión de la red local, **When** usuarios acceden mediante IP local desde distintos dispositivos, **Then** todos pueden completar el flujo de recuperación sin conflictos de sesión.
2. **Given** un entorno de pruebas local, **When** se ejecutan solicitudes concurrentes de recuperación para cuentas distintas, **Then** cada cuenta recibe su propio enlace temporal y cada enlace solo afecta a su cuenta.

### Edge Cases

- Correo con formato inválido o campo vacío en la solicitud de recuperación.
- Solicitudes repetidas de recuperación para la misma cuenta en ventana corta de tiempo.
- Intento de reutilizar un enlace ya consumido exitosamente.
- Cambio de contraseña con confirmación no coincidente.
- Contraseña nueva que incumple política de complejidad.
- Cuenta no activa al momento de solicitar recuperación.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El sistema DEBE permitir que un usuario registrado solicite restablecimiento de contraseña ingresando su correo.
- **FR-002**: El sistema DEBE responder siempre con un mensaje genérico al solicitar recuperación, sin revelar si el correo existe o no.
- **FR-003**: Para cuentas activas, el sistema DEBE generar un enlace temporal de restablecimiento de un solo uso.
- **FR-004**: El sistema DEBE enviar al correo del usuario un mensaje de recuperación con botón principal y enlace alternativo en texto.
- **FR-005**: El enlace temporal DEBE tener vigencia limitada y quedar inválido al primer uso exitoso o al expirar.
- **FR-006**: El sistema DEBE permitir ingresar nueva contraseña y confirmación desde el enlace recibido.
- **FR-007**: El sistema DEBE validar política de contraseña antes de aceptar el cambio.
- **FR-008**: Al completar el restablecimiento, el sistema DEBE actualizar credenciales y cerrar sesiones activas previas del usuario.
- **FR-009**: El sistema DEBE registrar eventos de seguridad asociados a solicitud y restablecimiento de contraseña.
- **FR-010**: El flujo DEBE funcionar completamente en entorno local (localhost/red local) para pruebas, permitiendo acceso simultáneo desde múltiples dispositivos de la misma red.
- **FR-011**: La funcionalidad DEBE operar sin exponer ni depender de APIs públicas externas durante las pruebas locales.
- **FR-012**: El sistema DEBE usar la cuenta de correo institucional configurada para enviar mensajes de recuperación durante pruebas.

### Key Entities *(include if feature involves data)*

- **Usuario**: Persona registrada (estudiante o personal) con estado de cuenta, correo y credenciales de acceso.
- **SolicitudDeRecuperacion**: Evento iniciado por el usuario para recuperar contraseña, con fecha/hora y resultado genérico.
- **EnlaceTemporal**: Credencial temporal asociada a un usuario, con estado (vigente/usado/expirado), fecha de creación y expiración.
- **EventoDeSeguridad**: Registro auditable de acciones sensibles del flujo (solicitud, validación, cambio de contraseña, cierre de sesiones).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 95% de usuarios que reciben el correo completan el restablecimiento exitosamente en menos de 5 minutos.
- **SC-002**: 100% de solicitudes de recuperación muestran respuesta genérica sin revelar existencia de cuenta.
- **SC-003**: 100% de enlaces utilizados exitosamente quedan invalidados para usos posteriores.
- **SC-004**: El flujo soporta al menos 20 usuarios simultáneos en pruebas de red local sin impedir la finalización de recuperación.
- **SC-005**: 100% de restablecimientos exitosos generan cierre de sesiones activas previas y registro de evento de seguridad.

## Assumptions

- Los dispositivos de prueba están conectados a la misma red local que el equipo anfitrión.
- Existe una cuenta institucional de correo habilitada para envío de mensajes de recuperación.
- La política de contraseña vigente de la institución ya está definida por el negocio.
- Las pruebas de esta fase son funcionales en entorno local y no incluyen exposición a internet pública.
