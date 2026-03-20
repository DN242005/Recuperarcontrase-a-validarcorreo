# RF-12 - Guia breve de despliegue y ejecucion

Este documento resume como ejecutar el sistema en:
- Web
- Aplicacion movil Android (Capacitor)
- CLI de autenticacion

Tambien incluye escenarios de despliegue en:
- Maquina local
- Servidor institucional
- Contenedor Docker
- Infraestructura cloud

## 1. Requisitos generales

- Node.js 20 o superior
- npm
- Para Android: Android Studio + SDK + JDK 17
- Para correo: cuenta SMTP configurada (Gmail institucional)

## 2. Configuracion de variables

Backend:
1. Copiar backend/.env.example a backend/.env
2. Configurar al menos:
   - PORT
   - APP_PROTOCOL
   - APP_HOST
   - FRONTEND_PORT
   - APP_BASE_URL
   - SMTP_HOST
   - SMTP_PORT
   - SMTP_USER
   - SMTP_PASS
   - SMTP_FROM

Frontend:
1. Copiar frontend/.env.example a frontend/.env
2. Configurar al menos:
   - VITE_API_URL (opcion recomendada)
   - o VITE_BACKEND_PROTOCOL, VITE_BACKEND_HOST y VITE_BACKEND_PORT

## 3. Ejecucion por canal (Web, Movil, CLI)

### 3.1 Web

Instalar dependencias:

```powershell
cd backend
npm install
cd ..\frontend
npm install
```

Iniciar servicios (dos terminales):

```powershell
# Terminal 1
cd backend
npm run dev

# Terminal 2
cd frontend
npm run dev
```

Acceso:
- Frontend: http://localhost:5173
- Backend health: http://localhost:4000/health

Atajo en Windows:

```powershell
./start-local-test.ps1
```

### 3.2 Aplicacion movil (Android)

Generar APK debug:

```powershell
cd frontend
npm install
npm run apk:debug
```

Salida esperada:
- frontend/android/app/build/outputs/apk/debug/app-debug.apk

Generar APK release firmado:

```powershell
cd frontend/android
keytool -genkeypair -v -keystore app/release/rf12-release.jks -alias rf12 -keyalg RSA -keysize 2048 -validity 10000
```

Luego:
1. Copiar frontend/android/keystore.properties.example a frontend/android/keystore.properties
2. Completar storeFile, storePassword, keyAlias, keyPassword
3. Ejecutar:

```powershell
cd frontend
npm run apk:release
```

Salida esperada:
- frontend/android/app/build/outputs/apk/release/app-release.apk

### 3.3 CLI

La CLI esta en backend/src/cli/auth-cli.js y usa el script npm run cli:auth.

Ejemplos:

```powershell
cd backend

# Login
npm run cli:auth -- login --email usuario@gmail.com --password TuClave123!

# Registro
npm run cli:auth -- register --firstName Juan --lastName Perez --email usuario@gmail.com --password TuClave123!

# Solicitar recuperacion
npm run cli:auth -- forgot --email usuario@gmail.com

# Validar token
npm run cli:auth -- validate-token --token TOKEN_AQUI

# Confirmar reset
npm run cli:auth -- reset --token TOKEN_AQUI --password Nueva123! --confirmPassword Nueva123!
```

Para apuntar a otro backend sin cambiar codigo:

```powershell
$env:API_BASE_URL="http://IP_O_HOST:4000"
npm run cli:auth -- login --email usuario@gmail.com --password TuClave123!
```

## 4. Escenarios de despliegue

### 4.1 Maquina local (desarrollo/pruebas)

Uso recomendado:
- backend en puerto 4000
- frontend en puerto 5173
- APP_HOST=localhost (o IP LAN)

Permite pruebas en misma red si APP_HOST y VITE_API_URL apuntan a la IP local del equipo.

### 4.2 Servidor institucional (on-premise)

Flujo sugerido:
1. Instalar Node.js 20 LTS y npm en el servidor.
2. Clonar proyecto y configurar backend/.env y frontend/.env con dominios/IP institucionales.
3. Compilar frontend:

```powershell
cd frontend
npm install
npm run build
```

4. Levantar backend con gestor de procesos (PM2 o servicio del sistema).
5. Publicar frontend dist con Nginx/Apache o proxy reverso.
6. Configurar TLS (HTTPS), firewall y CORS_ORIGIN restringido.

### 4.3 Contenedor Docker

Estado actual:
- El proyecto no incluye Dockerfile ni docker-compose en este repositorio.

Estrategia recomendada:
1. Crear una imagen para backend Node (puerto 4000).
2. Crear una imagen para frontend (build con Vite y servir dist con Nginx).
3. Inyectar variables por entorno (no hardcodear secretos).
4. Orquestar ambos servicios con Docker Compose.

Variables minimas a inyectar:
- Backend: PORT, APP_HOST, APP_PROTOCOL, FRONTEND_PORT, APP_BASE_URL, SMTP_*
- Frontend: VITE_API_URL

### 4.4 Infraestructura cloud

Patron recomendado:
1. Backend en servicio de contenedores o VM (Azure App Service, AWS ECS/EC2, GCP Cloud Run/Compute).
2. Frontend estatico en CDN/object storage (Azure Static Web Apps, S3+CloudFront, Cloud Storage+CDN).
3. DNS y certificados TLS administrados.
4. Secretos en vault del proveedor (no en repositorio).
5. Logs y metricas centralizadas (errores backend, envios SMTP, eventos de seguridad).

Checklist minimo de salida a produccion:
- HTTPS habilitado
- CORS_ORIGIN restringido al dominio real
- Variables SMTP y credenciales en secreto seguro
- APP_BASE_URL y VITE_API_URL apuntando a endpoints publicos correctos
- Prueba completa: register, login, forgot, validate-token, reset

## 5. Solucion de problemas comunes (Windows)

- Error Android por rutas con caracteres no ASCII: agregar android.overridePathCheck=true en frontend/android/gradle.properties
- Error SDK location not found:
  1. Abrir proyecto Android con npm run cap:open
  2. Verificar frontend/android/local.properties con sdk.dir valido

## 6. Nota de seguridad

- No subir credenciales reales en archivos .env al repositorio.
- Si alguna credencial ya fue expuesta, rotarla inmediatamente.
