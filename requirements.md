# MedChain — Business & Software Requirements

**Project:** MedChain — Clinic Management System  
**Initiative:** Digital Egypt Pioneers Initiative (DEPI)  
**Team:** Team 2  
**Group:** `YAT836_ONL5_SWD10_G1_DEPI5`  
**Group Number:** `836`  
**Track:** Software Development – Go Blockchain Developer  
**Instructor:** Hesham Mohamed  
**Status:** Draft based on the project description supplied by the team

---

## 1. Purpose

This document defines the business context, scope, users, functional requirements, business rules, and quality requirements for MedChain.

MedChain is a clinic management system that supports patient registration, staff administration, doctor assignment, controlled access to patient records, medical onboarding, and clinical session documentation.

This document records requirements explicitly described by the team. Items that require confirmation are marked **TBD** and must not be treated as implemented behavior.

## 2. Business Background

Clinic staff need a coordinated process for registering patients, assigning doctors, recording medical information, and controlling access to patient records.

MedChain provides role-specific workflows for:
- Receptionists who register patients.
- Admin Doctors who manage staff, patients, assignments, and access requests.
- Doctors who manage their assigned patients and document clinical sessions.

Patients do not currently access the system directly.

## 3. Business Objectives

1. Centralize clinic patient and staff workflows.
2. Support patient registration and doctor assignment.
3. Restrict patient information access according to user roles and patient assignments.
4. Allow doctors to request access to patients outside their assignments.
5. Allow administrators to review and decide access requests.
6. Support medical onboarding and clinical session documentation.
7. Provide a foundation for future tamper-evident audit records and stronger patient-data protection.

## 4. Scope

### 4.1 In Scope

- Staff account creation and administration.
- Doctor account activation/deactivation.
- Patient registration.
- Patient listing and doctor assignment.
- Doctor access requests and administrator decisions.
- Doctor patient lists.
- Initial medical onboarding.
- Clinical session creation and note updates.
- Authentication and role-based authorization.
- Patient-level access enforcement.
- Receptionist patient-data isolation.
- Audit/activity log visibility as described in the project specification.

### 4.2 Out of Scope / Not Currently Specified

- Patient login or patient self-service portal.
- Online patient appointment booking by patients.
- Payments, billing, insurance, or pharmacy integration.
- Laboratory, radiology, or external hospital integrations.
- Telemedicine or video consultations.
- Notifications (email, SMS, push).
- A production blockchain network.
- Confirmed encryption architecture or key-management design.
- Deployment platform, hosting provider, and production operations.

These items may be considered later, but they are not confirmed current requirements.

## 5. Stakeholders and User Roles

### 5.1 Admin Doctor

The Admin Doctor oversees clinic users, patient records, doctor assignments, and access requests.

Responsibilities:
- Add doctors and receptionists.
- Activate or deactivate doctor accounts.
- Filter staff by role or status.
- View all patients.
- Add patients.
- Assign a doctor to a patient who does not have one.
- Review doctor access requests.
- Approve or reject requests and record a decision reason.
- View system users and relevant activity/access logs.

### 5.2 Doctor

The Doctor provides care to assigned patients and records clinical information.

Responsibilities:
- View assigned patients.
- View basic patient information, blood type, and onboarding status.
- Complete medical onboarding.
- Create and update clinical sessions.
- Record session type, severity, notes, prescribed medication, and next appointment date.
- Request access to a patient who is not assigned to the doctor, with a reason.

### 5.3 Receptionist

The Receptionist registers patients and views patients registered by that receptionist.

Responsibilities:
- Register a patient using the defined basic information.
- View only patients registered by the logged-in receptionist.

### 5.4 Patient

Patients are represented in the system as records but do not currently have a user account or direct system access.

## 6. Functional Requirements

Priority definitions:
- **Must:** Essential to the described core workflow.
- **Should:** Described capability that should be included, but implementation detail needs confirmation.
- **TBD:** Requires a product/business decision.

### 6.1 Authentication and Accounts

| ID | Requirement | Priority |
|---|---|---|
| FR-AUTH-01 | The system shall authenticate staff users before granting access to protected functions. | Must |
| FR-AUTH-02 | The system shall identify the authenticated user's role. | Must |
| FR-AUTH-03 | The system shall support JWT-based authentication as described in the backend specification. | Must |
| FR-AUTH-04 | Passwords shall be stored using secure password hashing (bcrypt is specified). | Must |
| FR-AUTH-05 | The system shall support access-token and refresh-token lifetimes of 15 minutes and 7 days respectively, subject to verification against implementation. | Should |
| FR-USER-01 | An Admin Doctor shall be able to add doctor and receptionist accounts. | Must |
| FR-USER-02 | An Admin Doctor shall be able to activate or deactivate doctor accounts. | Must |
| FR-USER-03 | An Admin Doctor shall be able to filter staff by role or account status. | Should |

### 6.2 Patient Registration and Management

| ID | Requirement | Priority |
|---|---|---|
| FR-PAT-01 | A Receptionist shall be able to register a patient. | Must |
| FR-PAT-02 | Patient registration shall capture the patient's name, national ID, date of birth, and phone number(s). | Must |
| FR-PAT-03 | A Receptionist shall be able to view only patients registered by that receptionist. | Must |
| FR-PAT-04 | An Admin Doctor shall be able to view all patients. | Must |
| FR-PAT-05 | An Admin Doctor shall be able to add a patient. | Must |
| FR-PAT-06 | An Admin Doctor shall be able to assign a doctor to a patient who does not currently have one. | Must |
| FR-PAT-07 | A Doctor shall be able to view patients assigned to that doctor. | Must |
| FR-PAT-08 | A Doctor shall be able to view the basic patient information, blood type, and onboarding status permitted by their access. | Must |

### 6.3 Medical Onboarding

| ID | Requirement | Priority |
|---|---|---|
| FR-MED-01 | An authorized Doctor shall be able to record initial medical information for an assigned patient. | Must |
| FR-MED-02 | Medical onboarding shall include blood type, allergies, and chronic conditions. | Must |
| FR-MED-03 | The system shall display whether a patient's onboarding is complete. | Must |
| FR-MED-04 | The system shall prevent unauthorized users from viewing or changing medical onboarding information. | Must |

### 6.4 Doctor Access Requests

| ID | Requirement | Priority |
|---|---|---|
| FR-ACCESS-01 | A Doctor shall be able to request access to a patient not assigned to that Doctor. | Must |
| FR-ACCESS-02 | An access request shall include a reason supplied by the requesting Doctor. | Must |
| FR-ACCESS-03 | An Admin Doctor shall be able to view pending access requests. | Must |
| FR-ACCESS-04 | An Admin Doctor shall be able to approve or reject an access request. | Must |
| FR-ACCESS-05 | The administrator's decision shall include a reason. | Must |
| FR-ACCESS-06 | The system shall enforce the resulting access decision according to the approved access policy. | Must |
| FR-ACCESS-07 | The system shall retain the request and decision history for review. | Should |

### 6.5 Clinical Sessions

| ID | Requirement | Priority |
|---|---|---|
| FR-SESSION-01 | An authorized Doctor shall be able to create a session for an accessible patient. | Must |
| FR-SESSION-02 | A session shall support a session type. | Must |
| FR-SESSION-03 | A session shall support a severity level of low, medium, or high. | Must |
| FR-SESSION-04 | A session shall support clinical notes. | Must |
| FR-SESSION-05 | A session shall support prescribed medication information. | Must |
| FR-SESSION-06 | A session shall support a next appointment date. | Must |
| FR-SESSION-07 | An authorized Doctor shall be able to update session notes. | Must |

### 6.6 Administration and Audit

| ID | Requirement | Priority |
|---|---|---|
| FR-ADMIN-01 | An Admin Doctor shall be able to view all system users. | Must |
| FR-ADMIN-02 | An Admin Doctor shall be able to review all patients. | Must |
| FR-ADMIN-03 | An Admin Doctor shall be able to inspect system activity/access logs as supported by the implementation. | Should |
| FR-AUDIT-01 | Important access and administrative actions should be recorded in an audit history. | Should |
| FR-AUDIT-02 | The audit history should make unauthorized or unexpected changes detectable. | Should |

## 7. Business Rules

| ID | Rule |
|---|---|
| BR-01 | The system has three staff roles: Admin Doctor, Doctor, and Receptionist. |
| BR-02 | Patients do not currently log in to the system. |
| BR-03 | A Receptionist can view only patients registered by that Receptionist. |
| BR-04 | A Doctor can view and modify patient information only when the Doctor has an authorized relationship/access to that patient. |
| BR-05 | An Admin Doctor can view all patients. |
| BR-06 | Doctor access to an unassigned patient requires an access request and administrator decision. |
| BR-07 | An access request must include a reason. |
| BR-08 | An administrator's approval or rejection must include a decision reason, according to the supplied specification. |
| BR-09 | A patient without an assigned doctor can be assigned by an Admin Doctor. |
| BR-10 | Medical onboarding and clinical sessions are performed by an authorized Doctor. |
| BR-11 | The backend must enforce authorization; hiding frontend navigation items alone is not sufficient. |
| BR-12 | A denied patient-access request is described as returning HTTP 404 to avoid disclosing the existence of an inaccessible patient record. |

## 8. Non-Functional Requirements

The following requirements are based on the supplied technical/security description or are recommended quality expectations. Recommended items must be validated with the team.

### 8.1 Security

- Enforce role-based access control on protected backend operations.
- Enforce patient-level access checks on patient-specific operations.
- Hash passwords using bcrypt.
- Use signed, expiring JWTs.
- Validate incoming request data.
- Do not expose sensitive patient information in logs or error messages.
- Keep secrets and database credentials outside source control.

### 8.2 Privacy

- Limit access to patient data to authorized staff.
- Apply receptionist ownership restrictions.
- Avoid storing patient medical information in a public or immutable blockchain.
- Define data retention, backup, and deletion policies before production use.

### 8.3 Maintainability

- Keep Handler, Service, and Repository responsibilities separated.
- Keep business rules in the service layer rather than duplicating them in UI components.
- Document API contracts and configuration.

### 8.4 Reliability and Performance

Target response times, availability, supported concurrent users, backup frequency, and recovery objectives are **TBD** and should be agreed before production deployment.

## 9. Data Requirements

The described features imply the following conceptual data areas. This is not a physical database schema.

| Data Area | Example Information |
|---|---|
| User | Identity, credentials hash, role, account status |
| Patient | Name, national ID, date of birth, phone numbers |
| Patient Assignment | Patient, assigned doctor, assignment metadata |
| Medical Onboarding | Blood type, allergies, chronic conditions, completion status |
| Access Request | Patient, requesting doctor, reason, status, reviewer, decision reason |
| Clinical Session | Patient, doctor, type, severity, notes, medication, next appointment |
| Audit Event | Actor, action, target record, timestamp, outcome |

Exact fields, relationships, constraints, and indexes must be confirmed from the code and migrations.

## 10. Acceptance Criteria — Core Workflows

### Patient Registration
- Given a logged-in Receptionist, when valid patient details are submitted, the patient is created.
- The Receptionist can see the newly registered patient.
- The Receptionist cannot retrieve patients registered by another Receptionist.

### Doctor Assignment
- Given a patient without an assigned doctor, when an Admin Doctor assigns a Doctor, the assignment is saved.
- The assigned Doctor can see the patient in their patient list.
- Other Doctors cannot access the patient unless authorized.

### Access Request
- Given a Doctor who is not assigned to a patient, the Doctor can submit an access request with a reason.
- An Admin Doctor can approve or reject the request with a decision reason.
- The backend enforces the resulting access state.

### Medical Onboarding and Session
- An authorized Doctor can record blood type, allergies, and chronic conditions.
- An authorized Doctor can create a session with type, severity, notes, medication, and next appointment date.
- An unauthorized Doctor cannot access or modify the patient's medical information.

### Staff Management
- An Admin Doctor can add Doctor and Receptionist accounts.
- An Admin Doctor can activate or deactivate Doctor accounts.
- A user without administrator permission cannot perform these operations.

## 11. Open Questions / Decisions Required

1. **Database:** Is the implemented database PostgreSQL or SQLite? The detailed backend notes specify PostgreSQL + GORM, while earlier project notes specified SQLite.
2. **Frontend tooling:** Is the frontend definitely React? Is Vite used? The earlier project notes identify React; Vite was inferred from a local URL and must be verified.
3. **Admin role:** Is “Admin Doctor” the exact role name in code, or is it simply “Admin”?
4. **Patient assignment:** Can a patient have more than one assigned Doctor at a time?
5. **Access approval:** Does approval create a permanent assignment, a temporary grant, or a separate access permission?
6. **Access duration:** If access is temporary, when does it expire and who can revoke it?
7. **Session editing:** Can only the session's author edit notes, or can other authorized Doctors/Admins edit them?
8. **Patient identity:** What should happen when a national ID already exists?
9. **Required fields:** Which registration and onboarding fields are mandatory?
10. **Appointments:** Is appointment booking currently implemented, and who can create or change appointments?
11. **Audit logs:** Which events are recorded, who can view them, and can records be amended?
12. **Blockchain:** Is the hash-chain feature already implemented, or is it entirely planned?
13. **Encryption:** Which data must be encrypted at rest and in transit, and how will encryption keys be managed?
14. **Deployment:** What are the target hosting environment, domain, and deployment process?

---

## 12. Document Control

This is a requirements baseline drafted from the project description and technical notes supplied by the team. Before treating it as a final specification, compare each requirement with the actual source code, API routes, database migrations, UI screens, and tests.

**End of document.**
