# Tasks: Restablecimiento seguro de contraseña local

**Input**: Design documents from `/specs/001-secure-password-reset/`
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/local-password-reset-contract.md`

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: User story mapping (`US1`, `US2`, `US3`)

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Inicializar estructura web local y configuración base para pruebas en localhost/LAN.

- [ ] T001 Create backend structure in `backend/src/{models,services,routes,middlewares,config}` and `backend/tests/{unit,integration}`
- [ ] T002 Create frontend structure in `frontend/src/{pages,components,services,styles}` and `frontend/tests/{unit,integration}`
- [ ] T003 [P] Initialize backend dependencies in `backend/package.json` (Express, Nodemailer, dotenv, bcrypt, CORS)
- [ ] T004 [P] Initialize frontend dependencies in `frontend/package.json` (React, Vite, router, test libs)
- [ ] T005 Configure local environment templates in `backend/.env.example` and `frontend/.env.example` (including LAN host/IP variables)
- [ ] T006 Create backend bootstrap server in `backend/src/app.js` and `backend/src/server.js` listening on localhost/LAN
- [ ] T007 Create frontend bootstrap app in `frontend/src/main.jsx` and `frontend/src/App.jsx` with route placeholders

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Implementar cimientos de seguridad, persistencia y contratos internos antes de historias.

**⚠️ CRITICAL**: No user story work starts before this phase completes.

- [ ] T008 Implement core user model/repository in `backend/src/models/user.model.js` and `backend/src/services/user.repository.js`
- [ ] T009 Implement password reset token model/repository in `backend/src/models/reset-token.model.js` and `backend/src/services/reset-token.repository.js`
- [ ] T010 [P] Implement security event model/repository in `backend/src/models/security-event.model.js` and `backend/src/services/security-event.repository.js`
- [ ] T011 Implement password policy validator in `backend/src/services/password-policy.service.js`
- [ ] T012 [P] Implement generic response helper and error mapping in `backend/src/middlewares/error-handler.js` and `backend/src/services/response.service.js`
- [ ] T013 Implement local-only configuration loader in `backend/src/config/env.js` and `frontend/src/services/env.js`
- [ ] T014 Implement SMTP transport factory for institutional Gmail in `backend/src/services/mail-transport.service.js`
- [ ] T015 Implement LAN/localhost URL builder for email links in `backend/src/services/reset-link.service.js`

**Checkpoint**: Foundation ready.

---

## Phase 3: User Story 1 - Solicitar restablecimiento por correo (Priority: P1) 🎯 MVP

**Goal**: Permitir solicitud de recuperación con mensaje genérico y envío de correo para cuentas activas.

**Independent Test**: Desde la pantalla “¿Olvidaste tu contraseña?” ingresar correos válidos/no válidos y verificar respuesta genérica + emisión de correo cuando aplica.

### Tests for User Story 1

- [ ] T016 [P] [US1] Add integration test for generic response behavior in `backend/tests/integration/request-reset.generic-response.test.js`
- [ ] T017 [P] [US1] Add integration test for active account token generation in `backend/tests/integration/request-reset.active-account.test.js`
- [ ] T018 [P] [US1] Add frontend test for forgot-password form submission in `frontend/tests/integration/forgot-password-form.test.jsx`

### Implementation for User Story 1

- [ ] T019 [US1] Implement request-reset service in `backend/src/services/request-reset.service.js`
- [ ] T020 [US1] Implement email template builder (button + fallback link) in `backend/src/services/reset-email-template.service.js`
- [ ] T021 [US1] Implement request-reset route/controller in `backend/src/routes/password-reset.routes.js`
- [ ] T022 [US1] Wire route registration in `backend/src/app.js`
- [ ] T023 [US1] Implement forgot-password page in `frontend/src/pages/ForgotPasswordPage.jsx`
- [ ] T024 [US1] Implement frontend reset-request client in `frontend/src/services/password-reset.api.js`
- [ ] T025 [US1] Add navigation entry from login to forgot-password in `frontend/src/pages/LoginPage.jsx`
- [ ] T026 [US1] Register security event logging for request-reset in `backend/src/services/security-event.service.js`

**Checkpoint**: US1 works independently as MVP.

---

## Phase 4: User Story 2 - Restablecer contraseña con enlace temporal (Priority: P2)

**Goal**: Validar token temporal y actualizar contraseña con revocación de token.

**Independent Test**: Abrir enlace del correo, establecer nueva contraseña válida, confirmar éxito; intentar reuso y verificar rechazo.

### Tests for User Story 2

- [ ] T027 [P] [US2] Add integration test for valid token reset flow in `backend/tests/integration/confirm-reset.valid-token.test.js`
- [ ] T028 [P] [US2] Add integration test for expired/used token rejection in `backend/tests/integration/confirm-reset.invalid-token.test.js`
- [ ] T029 [P] [US2] Add frontend test for reset-password form validations in `frontend/tests/integration/reset-password-form.test.jsx`

### Implementation for User Story 2

- [ ] T030 [US2] Implement token validation service in `backend/src/services/validate-reset-token.service.js`
- [ ] T031 [US2] Implement confirm-reset service in `backend/src/services/confirm-reset.service.js`
- [ ] T032 [US2] Add validate-token and confirm-reset endpoints in `backend/src/routes/password-reset.routes.js`
- [ ] T033 [US2] Implement reset-password page in `frontend/src/pages/ResetPasswordPage.jsx`
- [ ] T034 [US2] Implement token-aware frontend calls in `frontend/src/services/password-reset.api.js`
- [ ] T035 [US2] Add route handling for `/reset?token=...` in `frontend/src/App.jsx`
- [ ] T036 [US2] Record success/failure security events in `backend/src/services/security-event.service.js`

**Checkpoint**: US1 and US2 are independently functional.

---

## Phase 5: User Story 3 - Pruebas locales multi-dispositivo en LAN (Priority: P3)

**Goal**: Asegurar operación concurrente desde múltiples dispositivos usando IP local del host.

**Independent Test**: Ejecutar flujo simultáneo desde al menos dos dispositivos en la misma red local.

### Tests for User Story 3

- [ ] T037 [P] [US3] Add backend integration test for concurrent reset requests in `backend/tests/integration/request-reset.concurrency.test.js`
- [ ] T038 [P] [US3] Add manual LAN test script/checklist in `specs/001-secure-password-reset/quickstart.md`

### Implementation for User Story 3

- [ ] T039 [US3] Implement local host/IP runtime configuration in `backend/src/config/network.config.js`
- [ ] T040 [US3] Implement frontend runtime base URL resolution for LAN in `frontend/src/services/http-client.js`
- [ ] T041 [US3] Ensure email link generation uses LAN host variable in `backend/src/services/reset-link.service.js`
- [ ] T042 [US3] Add startup docs for host mode and LAN verification in `README.md`

**Checkpoint**: All user stories work in localhost/LAN multi-device tests.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Cierre de calidad, seguridad y validación final.

- [ ] T043 [P] Refine user-facing error messages in `frontend/src/pages/ForgotPasswordPage.jsx` and `frontend/src/pages/ResetPasswordPage.jsx`
- [ ] T044 Harden rate-limiting for repeated reset requests in `backend/src/middlewares/rate-limit.middleware.js`
- [ ] T045 Verify session invalidation behavior post-reset in `backend/src/services/session.service.js`
- [ ] T046 [P] Add final regression checklist for RF-12 in `specs/001-secure-password-reset/checklists/requirements.md`
- [ ] T047 Execute quickstart validation and document evidence in `specs/001-secure-password-reset/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- Setup (Phase 1): starts immediately.
- Foundational (Phase 2): depends on Setup and blocks US1/US2/US3.
- User Stories (Phase 3-5): depend on Foundational completion.
- Polish (Phase 6): depends on completed stories.

### User Story Dependencies

- US1 (P1): starts after Phase 2 and delivers MVP.
- US2 (P2): starts after Phase 2; uses token and policy foundations.
- US3 (P3): starts after Phase 2; validates LAN concurrency and host behavior.

### Parallel Opportunities

- Phase 1 tasks marked [P] can run in parallel.
- Phase 2 tasks T010, T012 run in parallel with model/repository tasks.
- US1 test tasks T016-T018 can run together.
- US2 test tasks T027-T029 can run together.
- US3 tasks T037-T038 can run together.

## Implementation Strategy

### MVP First (US1)

1. Complete Phase 1 + Phase 2.
2. Complete US1 tasks.
3. Validate independent behavior for generic response and email delivery.

### Incremental Delivery

1. Deliver US1 (request reset).
2. Deliver US2 (confirm reset with one-time token).
3. Deliver US3 (LAN multi-device validation).
4. Finish with Phase 6 hardening and quickstart verification.

## Notes

- Scope remains local-only: localhost/LAN testing.
- No public API exposure is included.
- Gmail SMTP is used for real email delivery during local test runs.
