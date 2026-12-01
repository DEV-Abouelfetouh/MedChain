# GO_MedChain — Clinic Management System REST API

Production-grade RESTful API for a **Clinic Management System** built with **Go 1.22+**, **Gin**, **GORM**, **PostgreSQL**, **JWT (`golang-jwt/v5`)**, **bcrypt**, and **`go-playground/validator`**.

---

## Architecture & Layering

Strict unidirectional dependency flow (`handler -> service -> repository`):
- **`cmd/api/main.go`**: Entry point — loads `.env`, registers validators, connects PostgreSQL, auto-migrates models, seeds initial `admin_doctor`, wires DI constructors, starts HTTP server with graceful shutdown.
- **`internal/models`**: GORM domain models (`User`, `Patient`, `PatientDoctor`, `Session`, `AccessRequest`) split by entity.
- **`internal/dto`**: Request/response DTOs with validation tags (GORM models are never serialized directly).
- **`internal/repository`**: Interfaces + GORM implementations with `context.Context`, error wrapping, and atomic `TxManager`.
- **`internal/services`**: Business logic & defense-in-depth RBAC/assignment authorization rules.
- **`internal/middleware`**: JWT `Auth`, `RoleRequired`, `PatientAccessGuard`, `Logger`, `Recovery`, and `CORS`.
- **`internal/handler`**: Thin HTTP handlers binding DTOs, invoking services, and returning standardized JSON envelopes.
- **`internal/router`**: `/api/v1` route registration grouped by role.

### Standard JSON Envelope
```json
{
  "success": true,
  "message": "operation description",
  "data": {},
  "errors": null
}
```
Validation errors return HTTP `422 Unprocessable Entity` with field-level messages under `errors`.

---

## Environment Variables

Copy `.env.example` to `.env` and adjust values:

| Variable | Description | Default / Example |
|---|---|---|
| `PORT` | HTTP server port | `8080` |
| `GIN_MODE` | Gin mode (`debug`, `release`, `test`) | `debug` |
| `ALLOWED_ORIGINS` | Comma-separated CORS origins | `*` |
| `DB_HOST` | PostgreSQL host | `localhost` |
| `DB_PORT` | PostgreSQL port | `5432` |
| `DB_USER` | PostgreSQL user | `postgres` |
| `DB_PASSWORD` | PostgreSQL password | `postgres` |
| `DB_NAME` | PostgreSQL database name | `medchain` |
| `DB_SSLMODE` | PostgreSQL SSL mode | `disable` |
| `JWT_SECRET` | HS256 signing secret | `replace-with-a-strong-secret` |
| `ACCESS_TOKEN_TTL` | Access token duration | `15m` |
| `REFRESH_TOKEN_TTL` | Refresh token duration | `168h` |
| `SEED_ADMIN_NAME` | Initial super admin name | `Chief Admin Doctor` |
| `SEED_ADMIN_EMAIL` | Initial super admin email | `admin@medchain.local` |
| `SEED_ADMIN_PASSWORD` | Initial super admin password (min 8 chars) | `Admin@12345` |

---

## Setup & Running

```bash
# 1. Install dependencies
go mod tidy

# 2. Configure environment
cp .env.example .env

# 3. Run unit tests
go test ./internal/services/... -v

# 4. Start server (standard)
go run ./cmd/api

# 5. Start server with hot-reload (air)
air
```

---

## API Endpoints (`/api/v1`)

| Method | Path | Roles | Description |
|---|---|---|---|
| `POST` | `/api/v1/auth/login` | Public | Authenticate staff & issue JWT (`user_id`, `role`) |
| `POST` | `/api/v1/admin/doctors` | `admin_doctor` | Create a specialist doctor |
| `POST` | `/api/v1/admin/receptionists` | `admin_doctor` | Create a receptionist |
| `PATCH` | `/api/v1/admin/doctors/:id/status` | `admin_doctor` | Activate / deactivate a doctor (`is_active`) |
| `GET` | `/api/v1/admin/requests` | `admin_doctor` | List open/decided patient access requests (`?status=pending&page=1&limit=10`) |
| `PATCH` | `/api/v1/admin/requests/:id` | `admin_doctor` | Approve (`"yes"`) or reject (`"no"`) access request |
| `GET` | `/api/v1/admin/patients` | `admin_doctor` | Paginated, searchable (`?q=`) list of all patients |
| `POST` | `/api/v1/admin/patients` | `admin_doctor` | Create a patient (`Form_1`) |
| `POST` | `/api/v1/admin/patients/:id/assign` | `admin_doctor` | Assign an active doctor to a patient |
| `POST` | `/api/v1/patients` | `receptionist`, `admin_doctor` | Register a patient (`Form_1`) |
| `GET` | `/api/v1/patients/mine` | `receptionist`, `admin_doctor` | List basic info for patients created by caller |
| `GET` | `/api/v1/doctor/patients` | `doctor`, `admin_doctor` | List patients assigned to calling doctor |
| `GET` | `/api/v1/doctor/patients/:id` | `doctor`, `admin_doctor` | View assigned patient details (`404` if unassigned) |
| `PUT` | `/api/v1/doctor/patients/:id/onboarding` | `doctor`, `admin_doctor` | Submit `Form_2` medical onboarding |
| `POST` | `/api/v1/doctor/patients/:id/sessions` | `doctor`, `admin_doctor` | Create a session (`low`, `md`, `hi`) for assigned patient |
| `GET` | `/api/v1/doctor/patients/:id/sessions` | `doctor`, `admin_doctor` | List sessions for assigned patient |
| `PATCH` | `/api/v1/doctor/sessions/:id/notes` | `doctor`, `admin_doctor` | Update session notes (assigned patient only) |
| `POST` | `/api/v1/doctor/patients/:id/request-access` | `doctor` | Create an open request to be assigned a patient |

---

## `curl` Examples

### 1. Login as Seeded Super Admin
```bash
curl -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@medchain.local","password":"Admin@12345"}'
```

### 2. Admin: Create Doctor & Receptionist
```bash
curl -X POST http://localhost:8080/api/v1/admin/doctors \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"name":"Dr. House","email":"house@medchain.local","password":"Doctor@123","specialty":"Diagnostics"}'

curl -X POST http://localhost:8080/api/v1/admin/receptionists \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"name":"Pam Beesly","email":"pam@medchain.local","password":"Recep@123"}'
```

### 3. Receptionist: Create Patient (`Form_1`) & View Own Patients
```bash
curl -X POST http://localhost:8080/api/v1/patients \
  -H "Authorization: Bearer <RECEP_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Doe","national_id":"29901011234567","birth_date":"1999-01-01","phone_1":"+201012345678"}'

curl "http://localhost:8080/api/v1/patients/mine?page=1&limit=10" \
  -H "Authorization: Bearer <RECEP_TOKEN>"
```

### 4. Doctor: Request Access & Admin Approves (`Yes`)
```bash
curl -X POST http://localhost:8080/api/v1/doctor/patients/1/request-access \
  -H "Authorization: Bearer <DOCTOR_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"reason":"Referred from triage"}'

curl -X PATCH http://localhost:8080/api/v1/admin/requests/1 \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"approve":"yes"}'
```

### 5. Doctor: Complete Onboarding (`Form_2`), Create Session, Update Notes
```bash
curl -X PUT http://localhost:8080/api/v1/doctor/patients/1/onboarding \
  -H "Authorization: Bearer <DOCTOR_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"blood_type":"O+","allergies":"None","chronic_conditions":"Asthma"}'

curl -X POST http://localhost:8080/api/v1/doctor/patients/1/sessions \
  -H "Authorization: Bearer <DOCTOR_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"session_type":"Follow-up","status":"md","notes":"Lungs clear","medicine":"Salbutamol inhaler","date":"2026-11-27","estimated_time_to_medicine":"15m","next_session":"2026-12-15"}'

curl -X PATCH http://localhost:8080/api/v1/doctor/sessions/1/notes \
  -H "Authorization: Bearer <DOCTOR_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"notes":"Lungs clear; patient educated on inhaler technique"}'
```
