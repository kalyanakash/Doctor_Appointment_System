$doc = '# MediCare - Doctor Appointment System
## Full Project Documentation

---

## TABLE OF CONTENTS

1. Project Overview
2. Tech Stack
3. Project Structure
4. Features List
5. Backend Files - Feature Mapping
6. Frontend Files - Feature Mapping
7. API Endpoints Reference
8. Database Schema
9. How to Run the Project
10. Default Credentials
11. Postman Testing Guide
12. MySQL Queries

---

## 1. PROJECT OVERVIEW

MediCare is a full-stack Doctor Appointment System built with Spring Boot + React (TypeScript) + MySQL.

### What it does:
- Patients register, login, browse doctors by specialty/mode, and book appointments
- Doctors manage their availability slots and view their appointments
- Admins manage users, doctors, appointments, and view analytics
- Supports Online (video link) and Offline (clinic address) consultations
- Slot locking with @Transactional prevents double booking
- JWT-based authentication with role-based access (PATIENT / DOCTOR / ADMIN)
- Email confirmation sent after every booking
- Email notification sent when appointment is cancelled
- Forgot password via OTP email flow
- Live slot filtering - only future slots shown for todays date
- Daily summary cron job runs at midnight
- Slots auto-refreshed every backend startup for next 14 days

---

## 2. TECH STACK

| Layer       | Technology                               |
|-------------|------------------------------------------|
| Backend     | Java 21, Spring Boot 3.2.5               |
| Frontend    | React 18 + TypeScript, Vite              |
| Styling     | Tailwind CSS, Framer Motion animations   |
| Database    | MySQL 8.0                                |
| Auth        | JWT (jjwt), Spring Security              |
| ORM         | Spring Data JPA / Hibernate              |
| Email       | Spring Mail (Gmail SMTP)                 |
| API Docs    | Swagger UI (SpringDoc OpenAPI)           |
| Build Tools | Maven 3.9 (backend), npm/Vite (frontend) |
| Icons       | Lucide React                             |

---

## 3. PROJECT STRUCTURE

```
doctor-appointment-system/
├── backend/
│   ├── pom.xml
│   └── src/main/
│       ├── resources/
│       │   └── application.properties
│       └── java/com/doctorapp/
│           ├── DoctorAppApplication.java
│           ├── config/
│           │   ├── DataInitializer.java
│           │   └── SecurityConfig.java
│           ├── controller/
│           │   ├── AuthController.java
│           │   ├── UserController.java
│           │   ├── DoctorController.java
│           │   ├── SlotController.java
│           │   ├── AppointmentController.java
│           │   └── AdminController.java
│           ├── service/
│           │   ├── AuthService.java
│           │   ├── UserService.java
│           │   ├── DoctorService.java
│           │   ├── SlotService.java
│           │   ├── AppointmentService.java
│           │   ├── AnalyticsService.java
│           │   ├── EmailService.java
│           │   └── PasswordResetService.java
│           ├── model/
│           │   ├── User.java
│           │   ├── Doctor.java
│           │   ├── Slot.java
│           │   └── Appointment.java
│           ├── dto/
│           │   ├── AuthResponse.java
│           │   ├── LoginRequest.java
│           │   ├── RegisterRequest.java
│           │   ├── UserDTO.java
│           │   ├── DoctorDTO.java
│           │   ├── SlotDTO.java
│           │   ├── AppointmentDTO.java
│           │   ├── AppointmentRequest.java
│           │   ├── AnalyticsDTO.java
│           │   └── UpdateUserRequest.java
│           ├── repository/
│           │   ├── UserRepository.java
│           │   ├── DoctorRepository.java
│           │   ├── SlotRepository.java
│           │   └── AppointmentRepository.java
│           ├── security/
│           │   ├── JwtUtil.java
│           │   ├── JwtAuthFilter.java
│           │   └── UserDetailsServiceImpl.java
│           └── exception/
│               ├── GlobalExceptionHandler.java
│               ├── ResourceNotFoundException.java
│               └── BadRequestException.java
│
└── frontend/
    ├── index.html
    ├── vite.config.ts
    ├── tailwind.config.js
    ├── package.json
    └── src/
        ├── main.tsx
        ├── App.tsx
        ├── index.css
        ├── api/
        │   └── axios.ts
        ├── contexts/
        │   └── AuthContext.tsx
        ├── lib/
        │   ├── types.ts
        │   └── utils.ts
        ├── components/
        │   ├── auth/
        │   │   └── ProtectedRoute.tsx
        │   ├── layout/
        │   │   ├── Navbar.tsx
        │   │   ├── Footer.tsx
        │   │   └── PageTransition.tsx
        │   └── ui/
        │       ├── Button.tsx
        │       ├── Input.tsx
        │       ├── ConfirmDialog.tsx
        │       ├── Skeleton.tsx
        │       └── StatusBadge.tsx
        └── pages/
            ├── Home.tsx
            ├── Login.tsx
            ├── Register.tsx
            ├── Specialties.tsx
            ├── DoctorSearch.tsx
            ├── DoctorProfile.tsx
            ├── Booking.tsx
            ├── MyAppointments.tsx
            ├── Account.tsx
            ├── admin/
            │   ├── Dashboard.tsx
            │   ├── AdminDoctors.tsx
            │   ├── AdminUsers.tsx
            │   ├── AdminAppointments.tsx
            │   └── AdminReports.tsx
            └── doctor/
                ├── Dashboard.tsx
                ├── DoctorAccount.tsx
                └── ManageSlots.tsx
```

---

## 4. FEATURES LIST

### Patient Features
| Feature | Description |
|---------|-------------|
| Register | Create account with name, email, password, phone |
| Login | JWT-based login with role redirect |
| Forgot Password | OTP sent to email, verify OTP, set new password |
| Browse Doctors | Search by name, filter by specialty and mode |
| View Specialties | Browse all medical specialties |
| Doctor Profile | View doctor details, bio, rating, fee |
| Book Appointment | Select date, pick available time slot, confirm |
| My Appointments | View all appointments grouped by date |
| Cancel Appointment | Cancel with confirmation dialog |
| Email on Booking | HTML confirmation email sent automatically |
| Email on Cancel | HTML cancellation email sent automatically |
| My Account | View and update profile (name, phone) |

### Doctor Features
| Feature | Description |
|---------|-------------|
| Doctor Dashboard | View upcoming appointments, stats |
| Manage Slots | Add/delete time slots per date |
| Mark Complete | Mark appointment as completed |
| Mark No Show | Mark patient as no-show |
| Profile Settings | Update specialization, fee, bio, mode |

### Admin Features
| Feature | Description |
|---------|-------------|
| Admin Dashboard | KPI cards with animated counters, specialty chart |
| Manage Doctors | Add, edit, delete doctors with modal forms |
| Manage Users | View all users, edit name/phone, delete users |
| All Appointments | View all appointments, mark complete/no-show |
| Analytics | Revenue, appointment counts by specialty |
| Daily Reports | Historical daily summaries |

### System Features
| Feature | Description |
|---------|-------------|
| Live Slot Filtering | Today slots only show future times (30-min buffer) |
| Slot Auto-Refresh | Backend seeds slots for next 14 days on every startup |
| Double Booking Prevention | @Transactional slot locking |
| Role-Based Access | PATIENT / DOCTOR / ADMIN routes protected |
| JWT Auth | Stateless authentication with Bearer tokens |
| CORS | Configured for localhost:3000 and localhost:5173 |

---

## 5. BACKEND FILES - FEATURE MAPPING

### Entry Point
| File | Feature | What it does |
|------|---------|-------------|
| DoctorAppApplication.java | App Startup | Starts Spring Boot, enables @Scheduled for cron jobs |

### Configuration
| File | Feature | What it does |
|------|---------|-------------|
| config/SecurityConfig.java | Security | JWT filter chain, CORS config, role-based URL rules, BCrypt encoder |
| config/DataInitializer.java | Data Seeding | Seeds admin user on first run; seeds 36 doctors; refreshes slots for next 14 days on every startup |
| resources/application.properties | Config | DB URL, JWT secret, Gmail SMTP, server port 8080 |

### Models (Database Tables)
| File | Table | Fields |
|------|-------|--------|
| model/User.java | users | id, name, email, password (BCrypt), dob, phone, aadhaar, role (USER/ADMIN) |
| model/Doctor.java | doctors | id, name, specialization, mode (ONLINE/OFFLINE), consultationFee |
| model/Slot.java | slots | id, doctor_id (FK), date, time, isBooked |
| model/Appointment.java | appointments | id, user_id (FK), doctor_id (FK), slot_id (FK, UNIQUE), mode, status, meetingLink, clinicAddress, createdAt |

### DTOs (Data Transfer Objects)
| File | Used For |
|------|---------|
| dto/AuthResponse.java | Login/Register response — accessToken, refreshToken, userId, name, email, phone, role |
| dto/LoginRequest.java | Login request body — email, password |
| dto/RegisterRequest.java | Register request body — name, email, password, phone, role, dob, aadhaar |
| dto/UserDTO.java | User data returned to frontend — id, name, email, phone, role |
| dto/DoctorDTO.java | Doctor data — id, name, specialization, specialtyName, mode, consultationFee, bio, rating, experienceYears |
| dto/SlotDTO.java | Slot data — id, doctorId, slotDate, startTime, endTime, isBooked, isLocked |
| dto/AppointmentDTO.java | Appointment data — patientName, doctorName, specialtyName, slotDate, startTime, mode, status, videoLink, clinicInstructions, bookedAt |
| dto/AppointmentRequest.java | Book appointment request — doctorId, slotId, mode, notes |
| dto/AnalyticsDTO.java | Admin dashboard stats — totalDoctors, totalPatients, confirmedCount, completedCount, totalRevenue, appointmentsBySpecialty |
| dto/UpdateUserRequest.java | Update user request — name, phone, dob, aadhaar |

### Repositories (Database Queries)
| File | Feature | Key Methods |
|------|---------|------------|
| repository/UserRepository.java | User DB | findByEmail(), existsByEmail() |
| repository/DoctorRepository.java | Doctor DB | findByMode(), findBySpecialization(), findByModeAndSpecialization() |
| repository/SlotRepository.java | Slot DB | findAvailableSlots(doctorId, date), findByDoctorAndDate(), findUpcomingSlots() |
| repository/AppointmentRepository.java | Appointment DB | findByUserId(), getTotalRevenue(), getRevenueByMode(), getAppointmentCountBySpecialization() |

### Services (Business Logic)
| File | Feature | What it does |
|------|---------|-------------|
| service/AuthService.java | Login + Register | Validates credentials, BCrypt password hashing, generates JWT, maps USER role to PATIENT for frontend |
| service/PasswordResetService.java | Forgot Password | Generates 6-digit OTP, stores with 10-min expiry in memory, sends OTP email, verifies OTP, resets password |
| service/UserService.java | User Management | Get/update/delete users, list all users for admin |
| service/DoctorService.java | Doctor Management | Add/edit/delete doctors, filter by mode and specialization, toDTO() maps all fields including defaults |
| service/SlotService.java | Slot Management | Get available slots (filters past times for today), add/delete slots, toDTO() maps slotDate/startTime/endTime |
| service/AppointmentService.java | Booking + Cancel | Books with slot locking (@Transactional), cancels and frees slot, sends emails using pre-loaded strings to avoid lazy-load issues |
| service/AnalyticsService.java | Analytics + Cron | Calculates all dashboard stats, runs daily summary cron at midnight |
| service/EmailService.java | Email Notifications | Sends HTML booking confirmation email, HTML cancellation email, OTP email for password reset |

### Controllers (REST API Endpoints)
| File | Base URL | Feature |
|------|----------|---------|
| controller/AuthController.java | /api/auth | POST /register, POST /login, POST /refresh, POST /forgot-password, POST /reset-password |
| controller/UserController.java | /api/users | GET /profile, PUT /profile, GET /me, PUT /me |
| controller/DoctorController.java | /api/doctors | GET / (paginated), GET /{id}, GET /{id}/slots?date= |
| controller/SlotController.java | /api/slots | GET /available?doctorId=&date=, GET /all?doctorId=&date= |
| controller/AppointmentController.java | /api/appointments | POST / (book), GET /my, GET /{id}, PUT /{id}/cancel, PATCH /{id}/status |
| controller/AdminController.java | /api/admin | GET/PUT/DELETE /users/{id}, GET/POST/PUT/DELETE /doctors/{id}, GET /appointments, GET /dashboard, GET /analytics, GET /reports |

### Security
| File | Feature | What it does |
|------|---------|-------------|
| security/JwtUtil.java | Token Generation | Creates and validates JWT tokens, extracts username |
| security/JwtAuthFilter.java | Request Filtering | Reads Bearer token from every request, sets Spring Security context |
| security/UserDetailsServiceImpl.java | User Loading | Loads user by email for Spring Security authentication |

### Exception Handling
| File | Feature | What it does |
|------|---------|-------------|
| exception/GlobalExceptionHandler.java | Error Handling | Catches all exceptions, returns JSON error responses with correct HTTP status codes |
| exception/ResourceNotFoundException.java | 404 Errors | Thrown when user/doctor/slot/appointment not found |
| exception/BadRequestException.java | 400 Errors | Thrown for business rule violations (double booking, wrong mode, invalid OTP) |

---

## 6. FRONTEND FILES - FEATURE MAPPING

### Core Files
| File | Feature | What it does |
|------|---------|-------------|
| src/main.tsx | App Entry | Mounts React app into DOM |
| src/App.tsx | Routing | Defines all routes, wraps with AuthProvider, AnimatePresence for page transitions |
| src/index.css | Global Styles | Tailwind base, skeleton animation, dot-pulse loader, scrollbar styling |
| vite.config.ts | Build Config | Vite setup, proxies /api to localhost:8080 |

### API Layer
| File | Feature | What it does |
|------|---------|-------------|
| src/api/axios.ts | HTTP Client | Axios instance with baseURL http://localhost:8080/api, attaches JWT to every request, auto-refresh on 401, getErrorMessage() helper |

### Auth State
| File | Feature | What it does |
|------|---------|-------------|
| src/contexts/AuthContext.tsx | Global Auth | React Context storing user + token in localStorage, provides signIn(), signUp(), signOut(), maps USER role to PATIENT |

### Type Definitions
| File | Feature | What it does |
|------|---------|-------------|
| src/lib/types.ts | TypeScript Types | Role, ConsultationMode, AppointmentStatus, UserProfile, Doctor, Slot, Appointment, AdminDashboard, DailySummary, SpringPage |
| src/lib/utils.ts | Utility Functions | getAvatarColor(), getInitials(), formatDate(), formatTime(), getDateGroupLabel(), generateDateOptions() (includes today, all 15 days) |

### Components
| File | Feature | What it does |
|------|---------|-------------|
| components/auth/ProtectedRoute.tsx | Route Guard | Redirects unauthenticated users to /login, redirects wrong-role users to their home |
| components/layout/Navbar.tsx | Navigation | Sticky navbar with role-based links (Patient/Doctor/Admin), mobile hamburger menu, sign out |
| components/layout/Footer.tsx | Footer | Links to services and company pages |
| components/layout/PageTransition.tsx | Animation | Framer Motion fade+slide wrapper for page transitions |
| components/ui/Button.tsx | Button | Primary/secondary/ghost variants with loading dot-pulse animation |
| components/ui/Input.tsx | Input + Textarea | Floating label inputs with focus/error states |
| components/ui/ConfirmDialog.tsx | Modal | Animated confirmation dialog with icon, message, confirm/cancel buttons |
| components/ui/Skeleton.tsx | Loading | Shimmer skeleton for DoctorCard and AppointmentCard loading states |
| components/ui/StatusBadge.tsx | Status | Animated badge for CONFIRMED/COMPLETED/CANCELLED/NO_SHOW |

### Pages - Patient
| File | Route | Feature | What it does |
|------|-------|---------|-------------|
| pages/Home.tsx | / | Landing Page | Hero section, specialty cards (loaded from doctors list), features, how-it-works, CTA |
| pages/Login.tsx | /login | Login + Forgot Password | Login form + 4-step inline forgot password flow (email → OTP → new password → done) |
| pages/Register.tsx | /register | Registration | Form with role selector (Patient/Doctor), validation, auto-login after register |
| pages/Specialties.tsx | /specialties | Browse Specialties | Grid of all specializations extracted from doctors list |
| pages/DoctorSearch.tsx | /doctors | Find Doctors | Search by name, filter by specialty + mode, paginated results, active filter chips, click-outside close |
| pages/DoctorProfile.tsx | /doctors/:id | Doctor Profile | Doctor details, date picker (today + 14 days), live slot grid (past slots hidden for today), proceed to booking |
| pages/Booking.tsx | /book/:doctorId | Confirm Booking | Summary card, optional notes, confirm → POST /appointments, success screen with confetti |
| pages/MyAppointments.tsx | /appointments | My Appointments | Grouped by date label, status filter tabs, cancel button with confirm dialog |
| pages/Account.tsx | /account | My Account | View/edit name and phone, read-only email and role |

### Pages - Doctor
| File | Route | Feature | What it does |
|------|-------|---------|-------------|
| pages/doctor/Dashboard.tsx | /doctor | Doctor Dashboard | Stats cards (total/pending/completed), appointments table with Mark Complete / No Show actions |
| pages/doctor/ManageSlots.tsx | /doctor/slots | Manage Availability | Date picker, slot grid per date, add slot modal (start/end time), delete slot, toggle lock |
| pages/doctor/DoctorAccount.tsx | /doctor/profile | Doctor Profile Settings | Edit name, phone, specialty, mode, fee, experience, bio, clinic address |

### Pages - Admin
| File | Route | Feature | What it does |
|------|-------|---------|-------------|
| pages/admin/Dashboard.tsx | /admin | Admin Dashboard | 6 animated KPI cards, appointments-by-specialty bar chart, quick action links |
| pages/admin/AdminDoctors.tsx | /admin/doctors | Manage Doctors | Card grid, Add Doctor modal, Edit Doctor modal (name/spec/mode/fee), Delete with confirm |
| pages/admin/AdminUsers.tsx | /admin/users | Manage Users | Table with role filter + search, Edit User modal (name/phone), Delete with confirm |
| pages/admin/AdminAppointments.tsx | /admin/appointments | All Appointments | Paginated list, status filter tabs, Mark Completed / No Show actions |
| pages/admin/AdminReports.tsx | /admin/reports | Daily Reports | Filter by date/mode, table of daily summaries |

---

## 7. API ENDPOINTS REFERENCE

### Authentication (Public - No token required)
| Method | URL | Description |
|--------|-----|-------------|
| POST | /api/auth/register | Register new user, returns JWT token |
| POST | /api/auth/login | Login, returns JWT token |
| POST | /api/auth/refresh | Refresh token (stub) |
| POST | /api/auth/forgot-password | Send OTP to email |
| POST | /api/auth/reset-password | Verify OTP and set new password |

### User (Authenticated)
| Method | URL | Description |
|--------|-----|-------------|
| GET | /api/users/profile | Get current user profile |
| PUT | /api/users/profile | Update current user profile |
| GET | /api/users/me | Get current user (alias) |
| PUT | /api/users/me | Update current user (alias) |

### Doctors (Public GET)
| Method | URL | Description |
|--------|-----|-------------|
| GET | /api/doctors | List doctors (paginated, filter by ?mode=&specialization=&name=) |
| GET | /api/doctors/{id} | Get single doctor |
| GET | /api/doctors/{id}/slots | Available slots for ?date=YYYY-MM-DD (past slots filtered for today) |

### Slots (Public)
| Method | URL | Description |
|--------|-----|-------------|
| GET | /api/slots/available | Available slots for ?doctorId=&date= |
| GET | /api/slots/all | All slots for ?doctorId=&date= |

### Appointments (Authenticated)
| Method | URL | Description |
|--------|-----|-------------|
| POST | /api/appointments | Book appointment (sends confirmation email) |
| POST | /api/appointments/book | Book appointment (legacy alias) |
| GET | /api/appointments/my | Get current user appointments |
| GET | /api/appointments/{id} | Get single appointment |
| PUT | /api/appointments/{id}/cancel | Cancel appointment (sends cancellation email) |
| PATCH | /api/appointments/{id}/status | Update status (COMPLETED/NO_SHOW/CANCELLED) |

### Admin (ADMIN role only)
| Method | URL | Description |
|--------|-----|-------------|
| GET | /api/admin/dashboard | Dashboard analytics |
| GET | /api/admin/analytics | Analytics (alias) |
| GET | /api/admin/users | All users |
| PUT | /api/admin/users/{id} | Edit user |
| DELETE | /api/admin/users/{id} | Delete user |
| GET | /api/admin/doctors | All doctors |
| POST | /api/admin/doctors | Add doctor |
| PUT | /api/admin/doctors/{id} | Edit doctor |
| DELETE | /api/admin/doctors/{id} | Delete doctor |
| GET | /api/admin/appointments | All appointments (paginated) |
| PUT | /api/admin/appointments/{id}/cancel | Cancel appointment |
| PUT | /api/admin/appointments/{id}/status | Update status |
| GET | /api/admin/reports | Daily summaries |

---

## 8. DATABASE SCHEMA

Database: `doctor_appointment_db`

### users
| Column   | Type         | Notes              |
|----------|--------------|--------------------|
| id       | BIGINT       | PK, AUTO_INCREMENT |
| name     | VARCHAR(255) | NOT NULL           |
| email    | VARCHAR(255) | UNIQUE, NOT NULL   |
| password | VARCHAR(255) | BCrypt hashed      |
| dob      | DATE         | NOT NULL           |
| phone    | VARCHAR(10)  | NOT NULL           |
| aadhaar  | VARCHAR(12)  | NOT NULL           |
| role     | ENUM         | USER / ADMIN       |

### doctors
| Column           | Type         | Notes              |
|------------------|--------------|--------------------|
| id               | BIGINT       | PK, AUTO_INCREMENT |
| name             | VARCHAR(255) | NOT NULL           |
| specialization   | VARCHAR(255) | NOT NULL           |
| mode             | ENUM         | ONLINE / OFFLINE   |
| consultation_fee | DOUBLE       | NOT NULL           |

### slots
| Column    | Type    | Notes              |
|-----------|---------|--------------------|
| id        | BIGINT  | PK, AUTO_INCREMENT |
| doctor_id | BIGINT  | FK -> doctors.id   |
| date      | DATE    | NOT NULL           |
| time      | TIME    | NOT NULL           |
| is_booked | BOOLEAN | DEFAULT false      |

### appointments
| Column         | Type         | Notes                                 |
|----------------|--------------|---------------------------------------|
| id             | BIGINT       | PK, AUTO_INCREMENT                    |
| user_id        | BIGINT       | FK -> users.id                        |
| doctor_id      | BIGINT       | FK -> doctors.id                      |
| slot_id        | BIGINT       | FK -> slots.id, UNIQUE                |
| mode           | ENUM         | ONLINE / OFFLINE                      |
| status         | ENUM         | CONFIRMED/COMPLETED/CANCELLED/NO_SHOW |
| meeting_link   | VARCHAR(255) | Set for ONLINE appointments           |
| clinic_address | TEXT         | Set for OFFLINE appointments          |
| created_at     | DATETIME     | Auto-set on insert                    |

---

## 9. HOW TO RUN THE PROJECT

### Prerequisites
- Java 21
- Maven 3.9+
- MySQL 8.0
- Node.js 18+

### Step 1 - Configure MySQL
Edit `backend/src/main/resources/application.properties`:
```
spring.datasource.username=root
spring.datasource.password=YOUR_PASSWORD
```

### Step 2 - Start Backend
```bash
cd doctor-appointment-system/backend
mvn spring-boot:run
```
- Backend: http://localhost:8080
- Swagger UI: http://localhost:8080/swagger-ui.html

### Step 3 - Start Frontend
```bash
cd doctor-appointment-system/frontend
npm install
npm run dev
```
- Frontend: http://localhost:3000

### On First Startup
- Database `doctor_appointment_db` is auto-created
- Admin account seeded automatically
- 36 doctors seeded across 12 specializations
- Slots seeded for today + next 14 days (12 slots per doctor per day)
- Every restart refreshes slots for upcoming 14 days

---

## 10. DEFAULT CREDENTIALS

### Admin Login
```
Email:    kalyanakash234@gmail.com
Password: 1234567890
```

### Register a New Patient
- Go to http://localhost:3000/register
- Select role: Patient
- Fill name, email, password (min 6 chars), phone

### Register a New Doctor
- Go to http://localhost:3000/register
- Select role: Doctor
- After login, complete profile at /doctor/profile

---

## 11. POSTMAN TESTING GUIDE

Base URL: `http://localhost:8080`
Swagger: `http://localhost:8080/swagger-ui.html`

For protected endpoints add header:
```
Authorization: Bearer <your_token>
```

### Step 1 - Register
```
POST http://localhost:8080/api/auth/register
{
  "name": "John Doe",
  "email": "john@gmail.com",
  "password": "Pass@1234",
  "phone": "9876543210",
  "role": "PATIENT"
}
```

### Step 2 - Login (copy token from response)
```
POST http://localhost:8080/api/auth/login
{
  "email": "john@gmail.com",
  "password": "Pass@1234"
}
```

### Step 3 - Forgot Password Flow
```
POST http://localhost:8080/api/auth/forgot-password
{ "email": "john@gmail.com" }

POST http://localhost:8080/api/auth/reset-password
{ "email": "john@gmail.com", "otp": "123456", "password": "NewPass@123" }
```

### Step 4 - Browse Doctors
```
GET http://localhost:8080/api/doctors
GET http://localhost:8080/api/doctors?mode=ONLINE
GET http://localhost:8080/api/doctors?specialization=Cardiology
GET http://localhost:8080/api/doctors/1
GET http://localhost:8080/api/doctors/1/slots?date=2026-04-22
```

### Step 5 - Book Appointment
```
POST http://localhost:8080/api/appointments
{
  "doctorId": 1,
  "slotId": 5,
  "mode": "ONLINE",
  "notes": "First consultation"
}
```

### Step 6 - My Appointments
```
GET  http://localhost:8080/api/appointments/my
PUT  http://localhost:8080/api/appointments/1/cancel
```

### Step 7 - Admin (login as admin first)
```
GET    http://localhost:8080/api/admin/dashboard
GET    http://localhost:8080/api/admin/users
PUT    http://localhost:8080/api/admin/users/2
DELETE http://localhost:8080/api/admin/users/2
GET    http://localhost:8080/api/admin/doctors
POST   http://localhost:8080/api/admin/doctors
PUT    http://localhost:8080/api/admin/doctors/1
DELETE http://localhost:8080/api/admin/doctors/1
GET    http://localhost:8080/api/admin/appointments
PATCH  http://localhost:8080/api/appointments/1/status
       Body: { "status": "COMPLETED" }
```

---

## 12. MYSQL QUERIES

```sql
USE doctor_appointment_db;

-- View all users
SELECT id, name, email, phone, role FROM users;

-- View all doctors
SELECT id, name, specialization, mode, consultation_fee FROM doctors;

-- View available slots for today
SELECT s.id, d.name, s.date, s.time
FROM slots s JOIN doctors d ON s.doctor_id = d.id
WHERE s.is_booked = false AND s.date = CURDATE()
ORDER BY d.name, s.time;

-- View all appointments with details
SELECT
  a.id,
  u.name AS patient,
  d.name AS doctor,
  d.specialization,
  s.date, s.time,
  a.mode, a.status,
  a.created_at
FROM appointments a
JOIN users u ON a.user_id = u.id
JOIN doctors d ON a.doctor_id = d.id
JOIN slots s ON a.slot_id = s.id
ORDER BY a.created_at DESC;

-- Count appointments by status
SELECT status, COUNT(*) AS count FROM appointments GROUP BY status;

-- Total revenue (excluding cancelled)
SELECT SUM(d.consultation_fee) AS total_revenue
FROM appointments a
JOIN doctors d ON a.doctor_id = d.id
WHERE a.status != '"'"'CANCELLED'"'"';

-- Revenue by specialization
SELECT d.specialization, SUM(d.consultation_fee) AS revenue
FROM appointments a
JOIN doctors d ON a.doctor_id = d.id
WHERE a.status != '"'"'CANCELLED'"'"'
GROUP BY d.specialization
ORDER BY revenue DESC;

-- Appointments per doctor
SELECT d.name, d.specialization, COUNT(a.id) AS total
FROM doctors d
LEFT JOIN appointments a ON d.id = a.doctor_id
GROUP BY d.id ORDER BY total DESC;
```
'
Set-Content -Path "doctor-appointment-system/DOCUMENTATION.md" -Value $doc -Encoding UTF8
Write-Host "Documentation written successfully"
Command
d:\Doctor System

$lines = @(
"# MediCare - Doctor Appointment System",
"## Full Project Documentation",
"",
"---",
"",
"## TABLE OF CONTENTS",
"",
"1. Project Overview",
"2. Tech Stack",
"3. Project Structure",
"4. Features List",
"5. Backend Files - Feature Mapping",
"6. Frontend Files - Feature Mapping",
"7. API Endpoints Reference",
"8. Database Schema",
"9. How to Run the Project",
"10. Default Credentials",
"11. Postman Testing Guide",
"12. MySQL Queries"
)
Set-Content -Path "doctor-appointment-system/DOCUMENTATION.md" -Value $lines -Encoding UTF8
Write-Host "Header written"
Write-Host "Header written";6b86bb79-6edd-4529-bc99-4af17af4711cAt line:21 char:2               + )Set-Content -Path "doctor-appointment-system/DOCUMENTATION.md" -Valu ...
+  ~~~~~~~~~~~
Unexpected token 'Set-Content' in expression or statement.