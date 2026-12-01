# MedChain 🏥🔗
### Clinic Management System | DEPI – Go Blockchain Developer

MedChain is a clinic management system designed to organize patient registration, staff administration, doctor assignments, medical onboarding, access requests, and clinical sessions through a role-based web application and a Go REST API.

The project focuses on secure access to patient information, clear clinical workflows, and reliable audit records. A lightweight blockchain-style mechanism for tamper-evident records and additional patient-data protection is planned as a future enhancement.

---

## 📋 Project Information

| Field | Details |
|---|---|
| Initiative | Digital Egypt Pioneers Initiative (DEPI) |
| Team | Team 2 |
| Group | `YAT836_ONL5_SWD10_G1_DEPI5` |
| Group Number | `836` |
| Track | Software Development – Go Blockchain Developer |
| Project Name | **MedChain** |
| Instructor | Hesham Mohamed |
| Batch | R5 |

## 👥 Team Members

| # | Name | Role |
|---:|---|---|
| 1 | AbouelFetouh Ashraf Moussa | **Team Leader** |
| 2 | Ahmed El-Jazzar | Team Member |
| 3 | Ahmed Abdel-Mardhi | Team Member |
| 4 | Hazem Mahmoud El-Sayed | Team Member |

---

## 🎯 Project Overview

MedChain provides a centralized workflow for clinic staff to register patients, manage staff accounts, assign doctors, control access to medical records, and document patient sessions.

The application has three main user roles:

- **Admin Doctor** – manages staff and patients, assigns doctors, and reviews doctor access requests.
- **Doctor** – views assigned patients, completes medical onboarding, requests access when needed, and manages clinical sessions.
- **Receptionist** – registers patients and views only the patients registered by that receptionist.

Patients do not currently have a direct login or self-service interface.

## 💡 The Problem

Clinic workflows need a reliable way to coordinate patient registration, doctor assignment, medical information, and staff permissions. Without clear access boundaries, sensitive patient information may be exposed to staff who do not need it.

## ✅ Proposed Solution

MedChain connects a role-aware frontend to a Go REST API. The backend enforces permissions and patient-access rules, while the application provides separate workflows for receptionists, doctors, and administrators.

---

## 👤 User Roles & Features

### 1. Admin Doctor

**Staff Management**
- Add doctor and receptionist accounts.
- Activate or deactivate doctor accounts.
- Filter staff by role or account status.

**Patient Management**
- View all clinic patients.
- Add a new patient.
- Assign a doctor to a patient who does not currently have one.

**Access Request Management**
- Review doctors' requests to access patients not assigned to them.
- Approve or reject requests.
- Record a decision reason.

### 2. Doctor

**My Patients**
- View patients assigned to the logged-in doctor.
- View basic patient information, blood type, and onboarding status.

**Request Access**
- Request access to a patient who is not assigned to the doctor.
- Provide a reason and wait for an administrator's decision.

**Medical Onboarding**
- Record initial medical information, including blood type, allergies, and chronic conditions.

**Clinical Sessions**
- Create patient sessions.
- Record session type, severity level (low, medium, or high), notes, prescribed medication, and the next appointment date.
- Update session notes.

### 3. Receptionist

**Patient Registration**
- Register a patient with basic information, including name, national ID, date of birth, and phone numbers.
- View only patients registered by the logged-in receptionist.

---

## 🔄 Main Business Workflow

```mermaid
flowchart LR
    A[Receptionist registers patient] --> B[Patient appears in Admin list]
    B --> C[Admin assigns doctor]
    C --> D[Doctor views assigned patient]
    D --> E[Doctor completes medical onboarding]
    E --> F[Doctor creates clinical sessions]
    G[Another doctor requests access] --> H[Admin reviews request]
    H -->|Approved| I[Access is granted according to policy]
    H -->|Rejected| J[Request is rejected with reason]
```

---

## 🏗️ System Architecture

The backend follows a layered architecture to separate HTTP handling, business rules, and data access.

```mermaid
flowchart TB
    U[Web Users: Admin / Doctor / Receptionist]
    FE[Frontend: React Web Application]
    API[REST API: Go + Gin]
    H[Handler Layer]
    S[Service Layer]
    R[Repository Layer]
    DB[(Relational Database)]

    U --> FE
    FE --> API
    API --> H
    H --> S
    S --> R
    R --> DB
```

### Backend Layer Responsibilities

| Layer | Responsibility |
|---|---|
| Handler | Receives HTTP requests, parses input, and returns API responses. |
| Service | Implements business rules and coordinates application operations. |
| Repository | Handles database queries and persistence. |
| Middleware / Guards | Enforces authentication, role permissions, and patient-access rules. |

---

## 🧰 Technology Stack

### Backend

| Technology | Purpose |
|---|---|
| **Go (Golang) 1.22+** | Backend programming language |
| **Gin** | HTTP framework for REST API |
| **GORM** | Object-relational mapper |
| **PostgreSQL*** | Relational database in the detailed backend specification |
| **JWT (`golang-jwt/v5`)** | Token-based authentication |
| **bcrypt** | Password hashing |
| **go-playground/validator** | Request and input validation |

### Frontend

| Technology | Purpose |
|---|---|
| **React** | Web application UI |

The earlier project specification also mentioned **SQLite**, while the later detailed backend specification identifies **PostgreSQL with GORM**. Confirm the database actually configured in the repository and update this README to show only the database in use. Vite was inferred from a local development URL and is therefore not listed as a confirmed dependency.

---

## 🔐 Security & Data Protection

The backend specification describes the following security controls:

- **Role-Based Access Control (RBAC):** Middleware restricts operations according to the authenticated user's role.
- **PatientAccessGuard:** Prevents doctors from viewing or modifying patients who are not assigned to them or otherwise authorized. The described behavior returns `404` for inaccessible patient records to avoid revealing whether a record exists.
- **Receptionist data isolation:** Receptionists can access only patients they registered.
- **JWT authentication:** Tokens carry the user's ID and role.
- **Password hashing:** bcrypt is used to hash passwords rather than storing them as plain text.
- **Input validation:** Request data is validated before business operations are performed.

### Token Lifetimes in the Supplied Specification

| Token | Lifetime |
|---|---|
| Access Token | 15 minutes |
| Refresh Token | 7 days |

> **Security note:** These are the values described in the supplied project specification. Verify the actual implementation and configuration before relying on them in production.

---

## 🔗 Blockchain & Patient-Data Integrity (Future Enhancement)

A simple blockchain-style mechanism is planned for a future version of MedChain.

Possible goals include:

- Make important audit records tamper-evident.
- Link records using cryptographic hashes.
- Help detect unauthorized changes to recorded events.
- Preserve a verifiable history of selected medical-record actions.

### Important Design Principle

Blockchain does **not** automatically encrypt patient information. A future implementation should keep sensitive medical data encrypted using established encryption methods and use the blockchain-style ledger to verify integrity or record audit events.

Patient data should not be placed directly on a public or immutable ledger. The design should store protected data off-chain and record only appropriate hashes or references, subject to privacy, access-control, and retention requirements.

**Status:** Future enhancement; do not interpret this section as confirmation that blockchain encryption or a blockchain ledger is already implemented.

---

## 🖥️ User Interface

The frontend is described as a modern, responsive-style single-page clinic interface with role-aware navigation.

The supplied UI description includes:

- A sidebar whose navigation items depend on the user's role.
- Data tables with search, filters, and pagination.
- Staff account status controls.
- Patient assignment actions.
- Access-request status indicators such as pending, approved, and rejected.
- Separate screens and workflows for administrators, doctors, and receptionists.

---

## 🗃️ Main Data Areas

The functional specification identifies these main data areas:

- Users and staff roles
- Patients and basic patient information
- Doctor-patient assignments
- Medical onboarding information
- Doctor access requests and decisions
- Clinical sessions, notes, medication, and follow-up dates
- Audit and activity logs

> This is a conceptual list derived from the described features, not a confirmed database schema. Refer to the migrations and models in the repository for the exact tables, columns, and relationships.

---

## 🚀 Getting Started

The exact repository structure, environment-variable names, database configuration, and startup commands were not included in the supplied project description. The following is a general setup outline; use the actual scripts and configuration in the repository.

### Prerequisites

- Go 1.22 or later
- Node.js and npm (for the React frontend)
- The database configured by the backend project (confirm PostgreSQL or SQLite)
- Git

### 1. Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd <YOUR_REPOSITORY_DIRECTORY>
```

### 2. Configure the Backend

Open the backend directory, review its configuration and environment-variable example, and set the database connection and other required values.

```bash
cd <BACKEND_DIRECTORY>
go mod download
```

Start the backend using the command defined by the project. For example, if the application entry point is `main.go`:

```bash
go run main.go
```

### 3. Configure the Frontend

Open a second terminal:

```bash
cd <FRONTEND_DIRECTORY>
npm install
npm run dev
```

Use the local URL printed by the frontend development server.

### 4. Configure the Database

Create or configure the database using the method supported by the repository. Apply the project's migrations or initialization process, if provided.

> Do not commit real credentials, signing secrets, database passwords, or patient information to GitHub. Use environment variables and a safe local configuration file excluded through `.gitignore`.

---

## 🧪 Testing

Testing should cover the implemented behavior, especially:

- Authentication and token validation.
- Role-based authorization.
- Patient ownership and doctor assignment checks.
- Receptionist access isolation.
- Admin approval and rejection of access requests.
- Medical onboarding and session operations.
- Input validation and error responses.

Run the test commands documented in the repository. For Go projects, a common test command is:

```bash
go test ./...
```

This command is a standard Go test invocation; actual test coverage depends on the tests included in the project.

---

## 🗺️ Project Scope & Future Improvements

Potential future improvements, subject to project planning:

- Simple blockchain-style, hash-linked audit records.
- Encryption for sensitive patient data, with secure key management.
- Stronger audit-history verification.
- Additional monitoring, backup, and recovery capabilities.
- A patient-facing portal, if added to the project scope.

Only the blockchain-style integrity and additional data protection ideas are identified here as future directions; the other items are suggestions, not confirmed deliverables.

---

## 📌 Current Scope Notes

- The system currently has three staff roles: Admin Doctor, Doctor, and Receptionist.
- Patients do not currently use the system directly.
- The detailed backend specification identifies Go 1.22+, Gin, GORM, and PostgreSQL.
- The earlier project notes mention SQLite; confirm the actual database before publishing the repository documentation.
- The frontend is identified as React in the earlier project specification.
- The blockchain-based patient-data integrity mechanism is a future enhancement, not a claim of current implementation.

---

## 🤝 Contribution

Contributions from the project team should follow the repository's agreed workflow:

1. Create a branch for the change.
2. Keep changes focused and descriptive.
3. Test the affected functionality.
4. Open a pull request for review.
5. Update documentation when behavior or setup instructions change.

---

## 🎓 Acknowledgment

Developed as a team project for the **Digital Egypt Pioneers Initiative (DEPI)**, under the **Software Development – Go Blockchain Developer** track.

**Instructor:** Hesham Mohamed  
**Team:** Team 2  
**Project:** MedChain

---

<p align="center">
  <strong>MedChain — Better Care, Greater Trust.</strong><br>
  Secure workflows. Controlled access. Reliable medical records.
</p>
