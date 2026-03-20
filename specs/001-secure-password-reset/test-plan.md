# Plan de pruebas (Unitarias e Integración)

## 1. Objetivo
Validar que el flujo de autenticación y recuperación de contraseña funcione de forma correcta, segura y estable en entorno local/LAN.

## 2. Alcance
- Backend: validaciones, generación/consumo de tokens, persistencia en archivos JSON, envío de correo y rutas HTTP.
- Frontend: formularios de login, registro, recuperación y reset de contraseña.
- Integración extremo a extremo por API en entorno local.

## 3. Estrategia
- **Pruebas unitarias**: validar funciones y servicios de forma aislada.
- **Pruebas de integración**: validar interacción entre rutas, servicios y persistencia.
- **Prioridad**: primero casos críticos de seguridad (token, contraseña, respuesta genérica), luego casos de UX.

## 4. Entorno de pruebas
- Node.js 20+
- Backend en puerto 4000
- Frontend en puerto 5173
- Archivos de datos: `backend/data/users.json`, `backend/data/reset-tokens.json`, `backend/data/security-events.json`
- Variables `.env` alineadas con la IP de red activa

## 5. Casos de prueba unitarios (propuestos)

### U-01 Validación de correo en recuperación
- **Módulo**: `validation.service.js`
- **Dado** correo vacío o inválido
- **Entonces** retorna error de validación

### U-02 Política de contraseña fuerte
- **Módulo**: `validation.service.js`
- **Dado** contraseña sin mayúscula/minúscula/número/símbolo
- **Entonces** rechaza la contraseña

### U-03 Generación de token de recuperación
- **Módulo**: `token.service.js`
- **Dado** solicitud válida
- **Entonces** token no vacío, único y con expiración

### U-04 Repositorio de tokens
- **Módulo**: `reset-token.repository.js`
- **Dado** creación y lectura de token
- **Entonces** persiste y recupera correctamente

### U-05 Repositorio de usuarios
- **Módulo**: `user.repository.js`
- **Dado** actualización de contraseña
- **Entonces** el hash queda actualizado para el usuario correcto

### U-06 Registro de eventos de seguridad
- **Módulo**: `security-event.repository.js`
- **Dado** evento de solicitud/reset
- **Entonces** se almacena con timestamp y tipo esperado

## 6. Casos de prueba de integración (propuestos)

### I-01 Solicitud de recuperación con respuesta genérica
- **Endpoint**: `POST /auth/forgot-password`
- **Dado** correo existente y no existente
- **Entonces** respuesta genérica en ambos casos (sin filtrar existencia)

### I-02 Generación de token para cuenta activa
- **Endpoint**: `POST /auth/forgot-password`
- **Dado** correo activo
- **Entonces** se genera token en `reset-tokens.json` y evento de seguridad

### I-03 Validación de token
- **Endpoint**: `GET /auth/reset-password/validate?token=...`
- **Dado** token válido
- **Entonces** respuesta de token válido

### I-04 Rechazo de token inválido/expirado/usado
- **Endpoint**: `GET /auth/reset-password/validate?token=...`
- **Entonces** retorna error controlado

### I-05 Confirmación de restablecimiento exitoso
- **Endpoint**: `POST /auth/reset-password/confirm`
- **Dado** token válido + contraseña fuerte + confirmación correcta
- **Entonces** actualiza contraseña, invalida token y registra evento

### I-06 Reutilización de token consumido
- **Endpoint**: `POST /auth/reset-password/confirm`
- **Dado** token ya usado
- **Entonces** rechaza operación

### I-07 Login con contraseña nueva
- **Endpoint**: `POST /auth/login`
- **Dado** contraseña recién restablecida
- **Entonces** login exitoso

### I-08 Login con contraseña anterior
- **Endpoint**: `POST /auth/login`
- **Dado** contraseña antigua
- **Entonces** login rechazado

## 7. Datos de prueba mínimos
- Usuario activo de prueba: `usuario.test@gmail.com`
- Contraseña válida ejemplo: `Uvtest#2026`
- Token válido, expirado y usado (preparados durante pruebas)

## 8. Criterios de aceptación
- 100% de casos críticos (I-01 a I-06) aprobados.
- Ninguna prueba debe exponer si el correo existe o no existe.
- Todo reset exitoso debe invalidar token y registrar evento.

## 9. Ejecución sugerida
1. Limpiar datos de prueba (`users.json`, `reset-tokens.json`, `security-events.json`) o usar respaldos.
2. Levantar backend y frontend.
3. Ejecutar unitarias backend: `cd backend && npm test`.
4. Ejecutar integración backend: `cd backend && npm test` (cuando estén separadas por carpeta, ejecutar por patrón).
5. Ejecutar validación manual frontend de flujo completo.

## 10. Riesgos y mitigación
- **Cambio de red/IP LAN**: desalineación de `.env` entre frontend/backend.
  - Mitigación: verificar IP activa antes de correr pruebas.
- **Dependencia SMTP**: fallos por credenciales o bloqueo de proveedor.
  - Mitigación: usar cuenta de prueba y revisar logs de envío.
- **Persistencia en archivos JSON**: datos sucios entre ejecuciones.
  - Mitigación: resetear datos antes de cada corrida de regresión.
