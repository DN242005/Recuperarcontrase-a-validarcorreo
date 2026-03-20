# Data Model: Restablecimiento seguro de contraseña local

## Entidades

## Usuario
- **Descripción**: Persona registrada (estudiante o personal) con acceso al sistema.
- **Atributos clave**:
  - `id`
  - `correo`
  - `passwordHash`
  - `estadoCuenta` (activa/inactiva/bloqueada)
  - `fechaActualizacionPassword`
- **Reglas**:
  - Solo cuentas activas pueden recibir token de recuperación válido.

## SolicitudDeRecuperacion
- **Descripción**: Intento de iniciar flujo de recuperación desde correo.
- **Atributos clave**:
  - `id`
  - `correoIngresado`
  - `fechaHoraSolicitud`
  - `resultadoInterno` (emitido/no-emitido)
  - `ipOrigen`
- **Reglas**:
  - La respuesta externa siempre es genérica.

## EnlaceTemporal
- **Descripción**: Token de recuperación asociado a un usuario.
- **Atributos clave**:
  - `id`
  - `usuarioId`
  - `tokenHash`
  - `estado` (vigente/usado/expirado/revocado)
  - `fechaCreacion`
  - `fechaExpiracion`
  - `fechaUso`
- **Reglas**:
  - Es de un solo uso.
  - Expira automáticamente al alcanzar `fechaExpiracion`.
  - Debe quedar inválido tras uso exitoso.

## EventoDeSeguridad
- **Descripción**: Registro auditable de acciones sensibles.
- **Atributos clave**:
  - `id`
  - `usuarioId` (nullable cuando no se resuelve cuenta)
  - `tipoEvento` (solicitud_reset, token_validado, reset_exitoso, reset_fallido, sesiones_cerradas)
  - `fechaHora`
  - `metadata`
- **Reglas**:
  - Debe registrarse para trazabilidad y soporte.

## Relaciones
- `Usuario` 1..N `EnlaceTemporal`
- `Usuario` 1..N `EventoDeSeguridad`
- `SolicitudDeRecuperacion` puede o no resolver a `Usuario`
