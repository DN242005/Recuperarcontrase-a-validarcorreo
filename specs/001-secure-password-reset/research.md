# Research: Restablecimiento seguro de contraseña local

## Decisión 1: Token temporal de un solo uso
- **Decision**: usar token aleatorio de alta entropía con expiración corta (recomendado: 15 minutos) y estado persistido (`vigente`, `usado`, `expirado`).
- **Rationale**: reduce riesgo de reutilización y limita ventana de exposición.
- **Alternatives considered**:
  - Token sin persistencia: descartado por no poder invalidar de forma robusta en primer uso.
  - Expiración larga (>1h): descartado por mayor riesgo de secuestro de enlace.

## Decisión 2: Respuesta genérica anti-enumeración
- **Decision**: respuesta uniforme para cualquier correo ingresado (existente/no existente/no activo).
- **Rationale**: evita revelar si una cuenta está registrada.
- **Alternatives considered**:
  - Mensajes diferenciados por estado de cuenta: descartado por riesgo de enumeración.

## Decisión 3: Operación local-only sin APIs públicas
- **Decision**: frontend y backend corren en host local; acceso de clientes por IP LAN del host.
- **Rationale**: cumple restricción explícita de pruebas locales y evita dependencia de exposición pública.
- **Alternatives considered**:
  - Exponer backend a internet temporalmente: descartado por política del alcance.

## Decisión 4: Envío de correo por Gmail institucional
- **Decision**: SMTP autenticado con cuenta institucional y credenciales de aplicación.
- **Rationale**: alinea con canal requerido y permite correo real durante pruebas.
- **Alternatives considered**:
  - Servicio mock de correo: útil en desarrollo, pero no valida recepción real en dispositivos.

## Decisión 5: URL de recuperación parametrizable
- **Decision**: construir enlace con `APP_HOST` (IP local + puerto frontend) para que el correo funcione en móviles/equipos de la red.
- **Rationale**: `localhost` en correo no funciona fuera del host emisor.
- **Alternatives considered**:
  - URL fija hardcodeada: descartada por fragilidad al cambiar de red o equipo.
