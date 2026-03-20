# Quickstart: Pruebas locales multi-dispositivo

## 1) Preparar variables locales
Definir configuración local en backend y frontend:
- Credenciales SMTP institucionales para Gmail.
- Host de aplicación para enlaces de recuperación (IP local del equipo anfitrión).
- Puertos locales de frontend y backend.

## 2) Iniciar backend en host local
- Levantar backend escuchando en todas las interfaces de la red local del equipo anfitrión.
- Verificar que el puerto esté accesible desde otro dispositivo de la misma red.

## 3) Iniciar frontend en host local
- Levantar frontend en modo host para acceso por IP local.
- Confirmar URL local y URL de red mostradas por el servidor de desarrollo.

## 4) Ejecutar flujo de recuperación
1. Desde dispositivo A, abrir login por IP local del host.
2. Solicitar recuperación con correo válido.
3. Recibir correo en bandeja y abrir enlace de recuperación.
4. Establecer nueva contraseña y confirmar.
5. Validar acceso con nueva contraseña.

## 5) Validar casos críticos
- El mensaje de respuesta inicial no revela si el correo existe.
- El mismo enlace no puede usarse dos veces.
- Enlace expirado muestra error y opción de solicitar nuevo.
- Sesiones previas del usuario quedan cerradas tras cambio exitoso.

## 6) Prueba concurrente en LAN
- Repetir flujo desde al menos 2 dispositivos simultáneamente con cuentas distintas.
- Verificar que cada token solo afecta a su usuario correspondiente.
