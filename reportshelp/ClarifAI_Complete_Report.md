# TITLE PAGE

- Project Title: ClarifAI – A Mobile Health Assistant for Document Understanding, Reminders, and Emergency Support
- Department: Department of Computer Science, Christ University
- Degree/Programme: BCA
- Batch/Year: 2024–2025
- Student: [Your Name]
- Register No.: [Your Register Number]
- Guide/Supervisor: [Guide Name], [Designation]
- Institution: Christ (Deemed to be University)
- Place: [City]
- Date: [Month Year]

---

# CERTIFICATE

This is to certify that the project report entitled “ClarifAI – A Mobile Health Assistant for Document Understanding, Reminders, and Emergency Support” submitted by [Your Name], Register Number [Your Register Number], in partial fulfillment of the requirements for the award of the degree of Bachelor of Computer Applications (BCA), is a record of the candidate’s own work carried out under my supervision and guidance.

Supervisor: [Guide Name], [Designation]

Department of Computer Science, Christ University

Date: [Date]

---

# ACKNOWLEDGEMENTS

I would like to express my sincere gratitude to my guide [Guide Name] for consistent support, insightful feedback, and encouragement throughout the development of this project. I am grateful to the faculty and staff of the Department of Computer Science, Christ University for providing necessary facilities and a conducive academic environment.

I thank my peers and family for their motivation and assistance. Finally, I acknowledge all open‑source communities, framework authors, and cloud providers whose tools made this work possible.

---

# ABSTRACT

ClarifAI is a cross‑platform mobile application that helps users understand medical documents, manage medication reminders, and trigger emergency alerts with location context. Built with React Native (Expo Router) and powered by Firebase Authentication & Firestore, the app enables users to scan medical documents via the Google Vision API (OCR), stores reports locally, and provides an AI assistant to explain report contents in simple language. Users can create and manage medication reminders with push notifications using Expo Notifications and maintain personal health information and emergency contacts.

The solution streamlines patient self‑care by combining document understanding, health data organization, and timely reminders within a single, user‑friendly interface. It addresses common pain points such as difficulty interpreting medical jargon, missed medications due to poor reminder systems, and the lack of rapid emergency communication. This report details the analysis, design, implementation, and testing of ClarifAI, along with limitations and future enhancements.

Keywords: Mobile Health, OCR, AI Assistant, React Native, Firebase, Expo, Notifications.

---

# TABLE OF CONTENTS

- Title Page
- Certificate
- Acknowledgements
- Abstract
- Table of Contents
- List of Tables
- List of Figures
- List of Abbreviations (optional)
- 1. INTRODUCTION
  - 1.1 Overview of the System
- 2. SYSTEM ANALYSIS
  - 2.1 Existing System
  - 2.1.1 Limitations of Existing System
  - 2.2 Proposed System
  - 2.3 Literature Review
  - 2.4 Functional Requirements
  - 2.5 Software and Hardware Requirements
- 3. SYSTEM DESIGN
  - 3.1 Block Diagram
  - 3.2 Database Design
  - 3.3 ER Diagram
  - 3.4 Data Flow Diagram
  - 3.5 Use Case Diagram
  - 3.6 User Interface Design
- 4. IMPLEMENTATION
  - 4.1 Source Code
  - 4.2 Screen Shots
- 5. TESTING
  - 5.1 Test Strategies
    - 5.1.1 Unit Testing
    - 5.1.2 Functional Testing
    - 5.1.3 Integration Testing
  - 5.2 Test Cases and Reports
    - 5.2.1 Unit Testing
    - 5.2.2 Functional Testing
    - 5.2.3 Integration Testing
- 6. CONCLUSION
- REFERENCES
- APPENDICES

---

# LIST OF TABLES

- Table 1. Module Overview and Responsibilities
- Table 2. Functional Requirements Traceability Matrix
- Table 3. Test Case Summary

---

# LIST OF FIGURES

- Fig 1. High‑Level Architecture Block Diagram
- Fig 2. ER Diagram (Conceptual)
- Fig 3. Data Flow Diagram (Level 0)
- Fig 4. Use Case Diagram
- Fig 5. Key UI Screens (Scanner, Reports, Chat, Reminders, Emergency)

---

# LIST OF ABBREVIATIONS (optional)

- OCR – Optical Character Recognition
- LLM – Large Language Model
- UI – User Interface
- UX – User Experience
- DB – Database
- API – Application Programming Interface

---

# 1. INTRODUCTION

ClarifAI is a personal mobile health assistant designed to reduce friction in interpreting medical information and managing personal health tasks. It provides:

- Document scanning and OCR to extract text from medical documents (prescriptions, lab results, discharge summaries).
- AI‑assisted explanations, enabling users to ask questions about a selected report.
- Medication reminder management with local persistence and notifications.
- Emergency alert flow with location context and quick actions.

## 1.1 OVERVIEW OF THE SYSTEM

The application follows a modular architecture using React Native (Expo Router). The core flows include authentication (email/password; OTP mock), profile setup, scanning and saving reports, AI chat for report understanding, reminders scheduling, and emergency alerts.

Key directories:

- `app/` – Navigation and screens (auth, tabs, profile setup, emergency, chat/report views)
- `contexts/` – `AuthContext`, `LanguageContext`, `ReminderContext`
- `services/` – `ocrService`, `reportService`, `chatService`, `notificationService`
- `types/`, `constants/` – Data models and color palette

---

# 2. SYSTEM ANALYSIS

## 2.1 EXISTING SYSTEM

Patients often rely on manual workflows: paper prescriptions, ad‑hoc reminders, and searching the web for explanations. Traditional apps either focus narrowly (e.g., pill reminders) or lack AI‑backed clarifications for medical content. OCR integration is inconsistent, and emergency features are typically separate tools.

## 2.1.1 LIMITATIONS OF EXISTING SYSTEM

- Limited personalization and guidance to interpret medical documents
- Fragmented experience (multiple apps for scanning, reminders, emergency)
- Sparse use of modern OCR and AI for simplified explanations
- Weak offline resilience and limited local persistence
- Minimal inclusion of language localization

## 2.2 PROPOSED SYSTEM

ClarifAI unifies OCR‑based scanning, AI‑assisted explanations, reminders, and emergency flows. It provides a single point of interaction for users managing their reports and medications, while ensuring data is available locally via `AsyncStorage`.

### 2.3 LITERATURE REVIEW (SELECTED)

- Generative AI in consumer applications improves accessibility of complex content by simplifying explanations and enabling natural language queries.
- OCR + NLP pipelines are a common pattern to transcribe and analyze semi‑structured documents.
- Mobile health apps benefit from timely notifications and intuitive UX to improve adherence.

(See References for representative sources. Prior works in `reportshelp/additionalcontexts/` informed the requirements and UI/UX decisions.)

## 2.4 FUNCTIONAL REQUIREMENTS

- User Authentication: Email/password signup, login; profile setup.
- Report Management: Scan/import, OCR extraction, save, view, search.
- AI Assistant: Ask questions based on a selected report.
- Reminders: CRUD reminders, schedule notifications.
- Emergency: Countdown alert, quick call, location display.
- Localization: Basic language switch with persistence.

Non‑functional requirements:

- Usability: Consistent, accessible UI; simple language explanations.
- Reliability: Offline storage via `AsyncStorage`; graceful error handling.
- Performance: Efficient image handling, responsive UI.
- Security: Move API keys to secure storage; respect privacy in AI requests.

## 2.5 SOFTWARE AND HARDWARE REQUIREMENTS

- Platform: React Native (Expo SDK 53), TypeScript
- Libraries: Expo Router, TanStack Query, Firebase, Expo Notifications/Location
- Services: Google Vision API (OCR), hosted LLM endpoint for chat
- Hardware: Android/iOS devices or emulator; development workstation with Node/Bun

---

# 3. SYSTEM DESIGN

## 3.1 BLOCK DIAGRAM (HIGH‑LEVEL)

- Mobile App (UI Layer)
  - Auth Screens, Tabs (Home, Scanner, Reports, Reminders, Profile), Emergency, Chat
- Context Layer
  - `AuthContext`, `LanguageContext`, `ReminderContext`
- Service Layer
  - OCR (`ocrService`), Reports (`reportService`), Notifications (`notificationService`), Chat (`chatService`)
- External Services
  - Firebase Auth/Firestore, Google Vision API, LLM endpoint

## 3.2 DATABASE DESIGN

- Local storage via `AsyncStorage` for reports and reminders
- Firestore for user profiles and persistence across devices (extensible)

### 3.3 ER DIAGRAM (CONCEPTUAL)

- User (uid, email, profileComplete, personalInfo)
- Report (id, title, content, imageUri, type, userId, createdAt, updatedAt)
- Reminder (id, userId, medicationName, dosage, frequency, time, isActive, nextDose)
- EmergencyContact (future: userId, name, phone, relation)

### 3.4 DATA FLOW DIAGRAM (LEVEL 0)

- User → Scanner → OCR Service → Report Service → Reports List
- User → Reports → Chat Service → AI Response
- User → Reminders → Notification Service → Local Notification
- User → Emergency → Location → Alert UI

### 3.5 USE CASE DIAGRAM (PRIMARY)

- Actors: User
- Use cases: Login, Complete Profile, Scan Document, Save Report, Ask AI, Manage Reminders, Trigger Emergency

### 3.6 USER INTERFACE DESIGN

- Consistent color palette (`constants/colors.ts`)
- Accessible typography and spacing
- Screens: Profile Setup, Scanner, Reports list/detail, Chat, Reminders, Emergency

---

# 4. IMPLEMENTATION

## 4.1 SOURCE CODE

- Entry: `app/_layout.tsx` with providers and stack routes
- Tabs protection: `app/(tabs)/_layout.tsx`
- Contexts: `contexts/AuthContext.tsx`, `contexts/LanguageContext.tsx`, `contexts/ReminderContext.tsx`
- Services: `services/ocrService.ts`, `services/chatService.ts`, `services/reportService.ts`, `services/notificationService.ts`

Key implementation notes:

- `AuthContext` integrates Firebase Auth & Firestore; `updateProfile()` merges `personalInfo` and sets `profileComplete`.
- `ocrService` calls Google Vision API with base64‑encoded image; returns extracted text.
- `chatService` posts system+user messages to the LLM endpoint with the report content context.
- `ReminderContext` stores reminders in `AsyncStorage` and schedules notifications (web‑no‑op guards).

## 4.2 SCREEN SHOTS

Include representative screens (to be embedded in final DOCX/PDF):

- Login/Signup, Profile Setup
- Scanner (capture/pick), OCR result view
- Reports list and detail
- Chat with AI assistant about a report
- Reminders list/edit
- Emergency alert screen with countdown and location

---

# 5. TESTING

## 5.1 TEST STRATEGIES

- Unit Testing: Utility functions and service method behavior with mocks
- Functional Testing: End‑to‑end UI flows on device/emulator
- Integration Testing: Contexts with services; OCR → Reports → Chat handoff

### 5.1.1 UNIT TESTING

- `reportService`: CRUD behavior over `AsyncStorage`
- `ocrService`: Error handling when no text detected
- `ReminderContext`: State updates and scheduling calls

### 5.1.2 FUNCTIONAL TESTING

- New user: signup → profile setup → tabs redirect
- Scan → save report → open report → chat
- Create/edit/delete reminder → verify notification scheduling
- Emergency alert → countdown cancel/confirm behaviors

### 5.1.3 INTEGRATION TESTING

- OCR text becomes available in report and is accessible to chat
- Language change persists and updates UI strings

## 5.2 TEST CASES AND REPORTS

Provide tabular summaries (ID, Pre‑Condition, Steps, Expected, Actual, Status) for:

- Unit Tests (services/contexts)
- Functional flows (auth, scan, reports, chat, reminders, emergency)
- Integration (OCR→Report→Chat, reminders scheduling)

---

# 6. CONCLUSION

This project demonstrates how a mobile application can unify medical document understanding, AI‑assisted explanations, reminders, and emergency support into an accessible experience. ClarifAI lowers the barrier to understanding complex medical information and improves adherence via reminders while providing safety‑oriented emergency features.

Limitations include reliance on third‑party OCR and LLM endpoints, storage of reports locally (no multi‑device sync by default), and a mocked phone‑OTP flow. Future enhancements include secure key management, Firestore‑backed reports/reminders for multi‑device access, true phone‑number authentication, scheduled notifications with precise triggers, and expanded multilingual support.

---

# REFERENCES

[1] Mobile OCR and NLP pipelines for document analysis – representative industry and academic resources.

[2] Expo & React Native documentation for Notifications, Router, and platform APIs.

[3] Firebase Auth & Firestore documentation for mobile apps.

[4] Prior coursework artifacts in `reportshelp/additionalcontexts/` (SRS, UI Design, System Architecture, Synopsis, Presentation) that guided requirements and design decisions.

(Apply bracketed numeric in‑text citations where appropriate in the final DOCX.)

---

# APPENDICES

Appendix A: User Manual (Getting Started; Scanning; Managing Reports; AI Chat; Reminders; Emergency; Language)

Appendix B: Additional Diagrams (detailed DFDs, sequence diagrams)

Appendix C: Planning artefacts (Gantt chart, division of work)

---

NOTE ON FORMATTING (FOR FINAL DOCX/PDF)

- Font: Times New Roman; Body size 12; Chapter Title 16 bold (ALL CAPS, centered); Side headings 12 bold (ALL CAPS)
- Line Spacing: 1.5; Paper: A4; One‑side printing
- Margins: Left 1.5", Right 1", Top 1", Bottom 1"
- Page numbering: Roman (front matter from Acknowledgements), Arabic (from Chapter 1)
- Header: Project Name (left) and Page number (right) – size 10 with border line
- Footer: “Department of Computer Science, Christ University” – size 10 with border line
- Figures/Tables captioning as per guidelines
