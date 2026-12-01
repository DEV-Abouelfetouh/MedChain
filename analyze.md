# MedChain — Business Analysis

**Project:** MedChain — Clinic Management System  
**Team:** Team 2  
**DEPI Group:** `YAT836_ONL5_SWD10_G1_DEPI5`  
**Track:** Software Development – Go Blockchain Developer  
**Instructor:** Hesham Mohamed  
**Document Type:** Business Analysis / Product Analysis  
**Status:** Draft based on supplied project description

---

## 1. Executive Summary

MedChain is a role-based clinic management system intended to coordinate patient registration, staff administration, doctor assignment, controlled access to patient records, medical onboarding, and clinical session documentation.

Its main business value is the definition and enforcement of clear responsibilities between Receptionists, Doctors, and Admin Doctors. The backend is described as a Go REST API using Gin and a layered Handler → Service → Repository architecture. The detailed backend specification names PostgreSQL and GORM; earlier notes name SQLite, so the actual database remains to be confirmed. The frontend is identified as React in the earlier project description.

A simple blockchain-style mechanism for tamper-evident audit records and additional patient-data protection is a future direction. It must not be represented as an existing feature unless verified in the code.

## 2. Business Problem

A clinic needs to coordinate several related activities:

- Register patients and collect basic identifying information.
- Ensure patients are assigned to the appropriate doctor.
- Allow doctors to document medical onboarding and clinical sessions.
- Handle cases where a doctor needs access to a patient outside their assignment.
- Prevent staff from viewing patient data outside their responsibilities.
- Maintain a trustworthy record of important system activity.

The central problem is therefore not only record keeping. It is also **controlled access and workflow coordination across different staff roles**.

## 3. Proposed Business Solution

MedChain provides one application with three role-specific workspaces connected to a backend REST API.

1. Reception creates patient records.
2. Admin reviews the patient list and assigns a doctor.
3. The assigned Doctor completes medical onboarding and records sessions.
4. Another Doctor can request access to a patient when there is a valid need.
5. Admin reviews the request and approves or rejects it.
6. Backend authorization checks enforce the permitted access.

This process makes the administrator the control point for patient assignment and exceptional access.

## 4. Stakeholder Analysis

| Stakeholder | Main Need | Expected Benefit |
|---|---|---|
| Clinic administrator / Admin Doctor | Manage staff, patients, assignments, and access decisions | Central oversight and controlled access |
| Doctor | View assigned patients and record clinical care | Organized patient follow-up |
| Receptionist | Register patients and retrieve own registrations | Faster, clearly scoped registration workflow |
| Patient | Accurate handling of their medical information | Indirect benefit; no direct system account is currently specified |
| Project team | Maintain a clear, secure, testable system | Defined responsibilities and technical boundaries |
| Instructor / DEPI | Understand the project scope and implementation | Clear project documentation and demonstration |

## 5. Business Scope Analysis

### Included in the described system

- Staff account administration.
- Patient registration and patient lists.
- Doctor assignment.
- Doctor access requests.
- Administrator approval/rejection.
- Medical onboarding.
- Clinical sessions and notes.
- Role-based and patient-level access control.
- Activity/access logs as described.

### Not confirmed or not currently included

- Patient portal.
- Patient self-registration.
- Online payments and billing.
- Pharmacy, laboratory, insurance, or hospital integrations.
- Notifications.
- Appointment scheduling details beyond the earlier brief mention of booking.
- Production blockchain network.
- Confirmed encryption implementation.
- Production deployment and operations.

**Scope recommendation:** Keep the first release focused on the three staff roles and the complete patient lifecycle from registration to clinical session documentation. Treat additional integrations and patient self-service as separate future scope.

## 6. User Journey Analysis

### Journey A — New Patient

```mermaid
flowchart TD
    A[Receptionist signs in] --> B[Enter patient details]
    B --> C[Submit registration]
    C --> D[Patient record created]
    D --> E[Admin views all patients]
    E --> F[Admin assigns doctor]
    F --> G[Patient appears in assigned Doctor's list]
    G --> H[Doctor completes medical onboarding]
    H --> I[Doctor records clinical sessions]
```

**Business outcome:** A new patient moves from registration to an assigned clinical owner and can then receive documented care.

### Journey B — Doctor Needs Access to Another Patient

```mermaid
flowchart TD
    A[Doctor identifies patient outside own assignment]
    A --> B[Submit access request with reason]
    B --> C[Admin reviews request]
    C --> D{Decision}
    D -->|Approve| E[Backend grants the approved access]
    D -->|Reject| F[Request rejected with reason]
    E --> G[Authorized work can continue]
```

**Business outcome:** Exceptional access is reviewed rather than being automatically available to every Doctor.

**Decision required:** Clarify whether approval transfers patient assignment, adds another Doctor, or creates a separate permission. These are different business behaviors.

### Journey C — Staff Administration

```mermaid
flowchart LR
    A[Admin signs in] --> B[Open Staff Management]
    B --> C[Add Doctor or Receptionist]
    B --> D[Filter by role or status]
    B --> E[Activate / Deactivate Doctor]
```

**Business outcome:** Staff accounts and access status are managed centrally.

## 7. Role and Permission Analysis

| Capability | Admin Doctor | Doctor | Receptionist |
|---|---:|---:|---:|
| Add Doctor account | Yes | No | No |
| Add Receptionist account | Yes | No | No |
| Activate/deactivate Doctor | Yes | No | No |
| View all patients | Yes | No | No |
| Add patient | Yes | Not specified | Yes |
| Assign Doctor | Yes | No | No |
| View assigned patients | Yes (all-patient oversight) | Yes | No |
| View own registered patients | Not applicable | No | Yes |
| Complete medical onboarding | Not specified | Yes, for authorized patient | No |
| Create/update clinical sessions | Not specified | Yes, for authorized patient | No |
| Request access to unassigned patient | No | Yes | No |
| Approve/reject access request | Yes | No | No |
| View system logs | Yes | Not specified | Not specified |

“Not specified” does not necessarily mean technically impossible. It means the supplied description does not define that permission. Confirm the matrix against backend middleware, service logic, and frontend behavior.

## 8. Core Business Rules

1. Only authenticated staff users can use protected system features.
2. Every staff user has a role that determines permitted operations.
3. Receptionists can see only the patients they registered.
4. Doctors can access only patients assigned to them or otherwise explicitly authorized.
5. Admin Doctors can oversee all patients and manage assignments.
6. Doctors request access when a patient is outside their assignment.
7. Admin Doctors decide whether such access is approved or rejected.
8. Medical onboarding and clinical sessions require authorized Doctor access.
9. Authorization must be enforced in the backend, not only in the frontend.
10. The supplied backend notes specify a `404` response for inaccessible patient records to avoid disclosing record existence.

## 9. Functional Capability Breakdown

| Capability | Business Purpose | Main Actor |
|---|---|---|
| Authentication | Identify staff users securely | All staff |
| Staff Management | Control clinic staff accounts | Admin Doctor |
| Patient Registration | Create a patient record | Receptionist, Admin Doctor |
| Patient Directory | Locate and oversee patients | Admin Doctor |
| Patient Assignment | Establish a Doctor-patient relationship | Admin Doctor |
| My Patients | Show a Doctor's authorized patient list | Doctor |
| Medical Onboarding | Capture initial medical information | Doctor |
| Access Requests | Request exceptional patient access | Doctor |
| Access Decisions | Review and decide requests | Admin Doctor |
| Clinical Sessions | Document care and follow-up | Doctor |
| Activity / Audit Logs | Review important system events | Admin Doctor, subject to implementation |

## 10. Data and Information Analysis

The business workflows require these conceptual information groups:

| Information Group | Key Information |
|---|---|
| Staff identity | User identity, role, account status |
| Patient identity | Name, national ID, date of birth, phone numbers |
| Assignment | Patient, assigned Doctor, assignment status |
| Medical onboarding | Blood type, allergies, chronic conditions, completion status |
| Access request | Requesting Doctor, patient, reason, decision, decision reason |
| Clinical session | Patient, Doctor, session type, severity, notes, medication, next appointment |
| Audit event | Actor, action, affected record, timestamp, result |

The actual database schema is not supplied. This table is a business-level data inventory, not a statement of confirmed SQL tables.

## 11. Technical Architecture Analysis

### Described Backend

- Go (Golang) 1.22+
- Gin REST API
- GORM ORM
- PostgreSQL in the detailed backend specification
- JWT authentication (`golang-jwt/v5`)
- bcrypt password hashing
- `go-playground/validator`
- Handler → Service → Repository layering

### Described Frontend

- React, according to the earlier project specification.
- Role-aware sidebar navigation.
- Searchable, filterable, paginated data tables.
- Status indicators and action controls.

The Vite build tool was inferred from a `localhost:5173` screenshot URL, not explicitly confirmed. Do not list it as a verified dependency until checking the frontend package configuration.

### Database Conflict

Earlier project information stated `SQLite`; the later detailed backend description stated `PostgreSQL` with GORM.

**Required action:** Inspect `go.mod`, configuration files, database initialization, GORM driver imports, migrations, and deployment setup. Document the database actually used by the current codebase. Do not claim both databases are active unless the application truly supports both.

## 12. Security and Privacy Analysis

### Existing controls described in the backend specification

- RBAC middleware.
- Patient-level access guard.
- Receptionist ownership restriction.
- JWT access and refresh tokens.
- bcrypt password hashing.
- Request validation.
- Restricted patient responses for unauthorized access.

### Security observations

**Positive design choices**
- Backend-side authorization is explicitly considered.
- Patient-level authorization goes beyond role-only checks.
- Receptionist data visibility is restricted by ownership.
- Short-lived access tokens are specified.
- Password hashing is included in the technical design.

**Areas requiring verification**
- JWT signing algorithm, key storage, rotation, and revocation.
- Refresh-token rotation and logout behavior.
- Rate limiting and brute-force protection.
- CORS and secure transport configuration.
- Audit-log completeness and protection from modification.
- Database backups, encryption at rest, and access to backups.
- Sensitive-data exposure in application logs and API errors.
- Validation of national ID uniqueness and patient identity matching.
- Session and access-request authorization edge cases.

### Blockchain and Encryption Clarification

Blockchain and encryption solve different problems:

- **Encryption** protects confidentiality: unauthorized parties should not be able to read the data.
- **Hash-linked audit records / blockchain-style ledger** can help detect whether recorded events have been changed.

A sensible future direction is to keep medical records in a protected database, encrypt sensitive information using established cryptographic practices, and use a hash-linked audit trail for integrity verification. Avoid placing patient medical data directly on an immutable/public ledger.

This is a design recommendation for future work, not confirmation that the current system implements it.

## 13. Risks and Mitigations

| Risk | Impact | Suggested Mitigation |
|---|---|---|
| Incorrect patient access rules | Exposure of sensitive medical data | Centralize authorization checks and test every role/patient combination |
| Ambiguous access approval behavior | Doctors may receive broader access than intended | Define assignment vs. additional access vs. temporary grant |
| Database documentation mismatch | Setup failures and inaccurate project claims | Confirm actual database driver and migrations |
| Incomplete audit history | Actions may be difficult to investigate | Define auditable events and restrict log modification |
| Patient duplicate records | Fragmented medical history | Define national ID uniqueness and duplicate-resolution workflow |
| Unclear session editing rights | Medical notes may be changed inappropriately | Define authorship, edit permissions, and history |
| Blockchain overclaim | Misleading security expectations | Label blockchain as future work until implemented and tested |
| Missing recovery procedures | Potential loss of clinic records | Define backup and restore requirements before production |

## 14. Recommended MVP Priorities

A practical release order based on the described workflow:

### Priority 1 — Foundation
- Authentication and role identification.
- Staff account management.
- Patient registration.
- Backend authorization middleware.
- Patient ownership and assignment rules.

### Priority 2 — Clinical Workflow
- Admin patient directory and doctor assignment.
- Doctor's patient list.
- Medical onboarding.
- Clinical session creation and note updates.

### Priority 3 — Controlled Exceptional Access
- Doctor access requests.
- Admin approval/rejection with reasons.
- Correct enforcement of the resulting access decision.
- Audit visibility for important actions.

### Priority 4 — Hardening and Future Work
- Security and authorization test coverage.
- Audit integrity improvements.
- Encryption and key-management design.
- Simple hash-linked audit mechanism, if approved as a future feature.
- Deployment, backup, and operational readiness.

This is a recommended prioritization, not a claim about the team's completed development schedule.

## 15. Suggested Success Measures

The team should consider measuring:

- All three roles can complete their permitted core workflows.
- Unauthorized patient access is denied by the backend.
- Receptionists cannot retrieve another receptionist's patients.
- Doctor assignment is reflected consistently in the Doctor's patient list.
- Access requests retain their reasons and decisions.
- Clinical sessions retain the required information.
- Critical authorization and workflow tests pass.
- Setup instructions allow another developer to run the project.

Numerical targets (response time, availability, error rate, throughput, and recovery time) are TBD and should be agreed after the expected usage is known.

## 16. Key Questions for the Product Owner / Team

These decisions are important before finalizing the business requirements:

1. Is the active database PostgreSQL or SQLite?
2. Is “Admin Doctor” the exact role name?
3. Can one patient have multiple assigned Doctors?
4. Does an approved access request change assignment or grant separate access?
5. Can an access grant expire or be revoked?
6. Who can edit a clinical session after it is saved?
7. Are appointments actually part of the current application, or is only a next-appointment date stored in a session?
8. Which fields are mandatory during patient registration and onboarding?
9. Which events are written to audit logs?
10. Is blockchain/hash-chain logging implemented now or planned for a later version?
11. What does “encrypt patient data” mean in the intended future design: encryption at rest, field-level encryption, or both?
12. What is the target deployment environment?

## 17. Overall Assessment

MedChain has a coherent core business workflow: Reception registers patients, Admin manages assignment and exceptional access, and Doctors provide care for authorized patients.

The strongest aspect of the design is its emphasis on backend-enforced access boundaries, especially patient-level restrictions. The most important unresolved business decision is the exact meaning and duration of access granted after an Admin approves a Doctor's request. The most important documentation issue is the PostgreSQL-versus-SQLite discrepancy.

The next best step is to validate the role-permission matrix and access-request lifecycle against the actual API implementation, then align the README, requirements, frontend behavior, and tests with that verified behavior.

---

**End of analysis.**
