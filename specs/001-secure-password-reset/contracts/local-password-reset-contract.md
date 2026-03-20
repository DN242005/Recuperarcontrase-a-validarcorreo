# Local Password Reset Contract (Functional)

## Objetivo
Definir el contrato funcional del módulo de restablecimiento de contraseña para ejecución local (localhost/LAN), sin detallar implementación específica.

## Flujo 1: Solicitar recuperación
- **Input**: correo electrónico ingresado por el usuario.
- **Comportamiento esperado**:
  - Responder siempre con mensaje genérico.
  - Si la cuenta está activa, generar enlace temporal de un solo uso y enviar correo.
  - Registrar evento de seguridad de solicitud.
- **Output visible**: mensaje neutral de confirmación de procesamiento.

## Flujo 2: Validar enlace temporal
- **Input**: token incluido en enlace del correo.
- **Comportamiento esperado**:
  - Aceptar solo tokens vigentes y no usados.
  - Rechazar tokens inválidos, expirados o ya consumidos.
- **Output visible**: acceso al formulario de nueva contraseña o mensaje de error recuperable.

## Flujo 3: Confirmar nueva contraseña
- **Input**: token, nueva contraseña, confirmación.
- **Comportamiento esperado**:
  - Validar política de contraseña y coincidencia de confirmación.
  - Actualizar credenciales de usuario.
  - Invalidar token tras éxito.
  - Cerrar sesiones activas del usuario.
  - Registrar evento de seguridad de cambio exitoso o fallido.
- **Output visible**: confirmación de restablecimiento o detalle de validación.

## Reglas transversales
- No revelar existencia de cuenta en la etapa de solicitud.
- Mantener trazabilidad de eventos de seguridad.
- Permitir ejecución y pruebas desde múltiples dispositivos en la misma red local.
