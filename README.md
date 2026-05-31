<div align="center">

# 🏥 MediCare — Doctor Appointment System

**A full-stack doctor appointment booking platform built with Spring Boot, React (TypeScript), and MySQL.**

[![Java](https://img.shields.io/badge/Java-21-orange?style=flat-square&logo=java)](https://openjdk.org/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.5-brightgreen?style=flat-square&logo=springboot)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-18-blue?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-blue?style=flat-square&logo=mysql)](https://www.mysql.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8?style=flat-square&logo=tailwindcss)](https://tailwindcss.com/)

</div>

---

## 📋 Table of Contents

- [Project Overview](#-project-overview)
- [Tech Stack](#-tech-stack)
- [Features](#-features)
- [Architecture](#-architecture)
- [Server Ports](#-server-ports)
- [Database Schema](#-database-schema)
- [API Endpoints](#-api-endpoints)
- [Prerequisites](#-prerequisites)
- [Run Commands](#-run-commands)
- [Default Credentials](#-default-credentials)
- [Project Structure](#-project-structure)
- [Screenshots](#-screenshots)

---

## 🌟 Project Overview

MediCare is a production-ready doctor appointment booking system that supports three user roles:

| Role | What they can do |
|------|-----------------|
| **Patient** | Register, browse doctors, book/cancel appointments, forgot password via OTP |
| **Doctor** | Manage availability slots, view appointments, mark complete/no-show |
| **Admin** | Full CRUD on users & doctors, view all appointments, analytics dashboard |

Key highlights:
- **JWT authentication** — stateless, role-based access control
- **Live slot filtering** — only future time slots shown for today's date
- **Double booking prevention** — `@Transactional` slot locking
- **Email notifications** — HTML emails on booking, cancellation, and OTP
- **Auto slot seeding** — slots refreshed for next 14 days on every backend startup
- **Framer Motion animations** — smooth page transitions and UI interactions

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Java 21, Spring Boot 3.2.5, Spring Security, Spring Data JPA |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, Framer Motion |
| Database | MySQL 8.0 |
| Authentication | JWT (jjwt 0.12.5), BCrypt password hashing |
| Email | Spring Mail — Gmail SMTP |
| API Docs | Swagger UI (SpringDoc OpenAPI 2.5.0) |
| HTTP Client | Axios with interceptors |
| Icons | Lucide React |
| Build Tools | Maven 3.9 (backend), npm + Vite (frontend) |

---

## ✨ Features

### 👤 Patient Features
- ✅ Register with name, email, password, phone (role: Patient)
- ✅ Login with JWT — auto-redirects based on role
- ✅ **Forgot Password** — 6-digit OTP sent to email, 10-minute expiry
- ✅ Browse doctors by specialty and consultation mode (Online / In-Person)
- ✅ View doctor profile — bio, rating, fee, experience
- ✅ Book appointment — select date → pick live time slot → confirm
- ✅ View all appointments grouped by date (Today / This Week / Earlier)
- ✅ Cancel appointment with confirmation dialog
- ✅ **Email on booking** — styled HTML confirmation email
- ✅ **Email on cancellation** — styled HTML cancellation email with rebook CTA
- ✅ Update profile (name, phone)

### 🩺 Doctor Features
- ✅ Doctor dashboard with stats (total / pending / completed)
- ✅ Manage availability slots — add/delete per date
- ✅ Mark appointments as Completed or No Show
- ✅ Update professional profile (specialty, fee, bio, mode, experience)

### 🔧 Admin Features
- ✅ Dashboard with 6 animated KPI cards + specialty chart
- ✅ **Manage Doctors** — Add, Edit, Delete with modal forms
- ✅ **Manage Users** — Table view, Edit (name/phone), Delete
- ✅ View all appointments with status filter tabs
- ✅ Mark appointments Complete / No Show
- ✅ Analytics — revenue by mode and specialty
- ✅ Daily reports page

### ⚙️ System Features
- ✅ Live slot filtering — past slots hidden for today (30-min buffer)
- ✅ Slot auto-refresh — seeds next 14 days on every startup
- ✅ Double booking prevention via `@Transactional`
- ✅ Role-based route protection (ProtectedRoute component)
- ✅ Skeleton loading states
- ✅ Responsive design — mobile hamburger menu
- ✅ Swagger UI for API testing

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT BROWSER                        │
│                                                             │
│   React 18 + TypeScript (Vite)   →   http://localhost:3000  │
│   ┌──────────────────────────────────────────────────────┐  │
│   │  AuthContext  │  Axios (JWT interceptor)  │  Router  │  │
│   └──────────────────────────────────────────────────────┘  │
└─────────────────────┬───────────────────────────────────────┘
                      │  HTTP/REST  (Bearer Token)
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                    SPRING BOOT BACKEND                       │
│                                                             │
│   http://localhost:8080/api                                 │
│   ┌──────────────────────────────────────────────────────┐  │
│   │  JwtAuthFilter  →  Controllers  →  Services  →  JPA  │  │
│   └──────────────────────────────────────────────────────┘  │
│                                                             │
│   Swagger UI: http://localhost:8080/swagger-ui.html         │
└─────────────────────┬───────────────────────────────────────┘
                      │  JDBC
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                       MySQL 8.0                              │
│                                                             │
│   localhost:3306  →  database: doctor_appointment_db        │
│   Tables: users │ doctors │ slots │ appointments            │
└─────────────────────────────────────────────────────────────┘
                      │  SMTP (port 587)
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                    Gmail SMTP Server                         │
│   Booking confirmation │ Cancellation │ OTP emails          │
└─────────────────────────────────────────────────────────────┘
```

> **Note:** This is a **monolith** (single Spring Boot service), not microservices. One backend handles all features.

---

## 🔌 Server Ports

| Service | Port | URL |
|---------|------|-----|
| **Frontend** (React/Vite) | `3000` | http://localhost:3000 |
| **Backend** (Spring Boot) | `8080` | http://localhost:8080 |
| **Swagger UI** | `8080` | http://localhost:8080/swagger-ui.html |
| **API Base** | `8080` | http://localhost:8080/api |
| **MySQL** | `3306` | localhost:3306/doctor_appointment_db |
| **Gmail SMTP** | `587` | smtp.gmail.com:587 (TLS) |

---

## 🗄 Database Schema

Database name: `doctor_appointment_db` (auto-created on first run)

### `users` table
```sql
CREATE TABLE users (
  id       BIGINT       PRIMARY KEY AUTO_INCREMENT,
  name     VARCHAR(255) NOT NULL,
  email    VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,          -- BCrypt hashed
  dob      DATE         NOT NULL,
  phone    VARCHAR(10)  NOT NULL,
  aadhaar  VARCHAR(12)  NOT NULL,
  role     ENUM('USER','ADMIN') DEFAULT 'USER'
);
```

### `doctors` table
```sql
CREATE TABLE doctors (
  id               BIGINT       PRIMARY KEY AUTO_INCREMENT,
  name             VARCHAR(255) NOT NULL,
  specialization   VARCHAR(255) NOT NULL,
  mode             ENUM('ONLINE','OFFLINE') NOT NULL,
  consultation_fee DOUBLE       NOT NULL
);
```

### `slots` table
```sql
CREATE TABLE slots (
  id        BIGINT   PRIMARY KEY AUTO_INCREMENT,
  doctor_id BIGINT   NOT NULL REFERENCES doctors(id),
  date      DATE     NOT NULL,
  time      TIME     NOT NULL,
  is_booked BOOLEAN  DEFAULT false
);
```

### `appointments` table
```sql
CREATE TABLE appointments (
  id              BIGINT       PRIMARY KEY AUTO_INCREMENT,
  user_id         BIGINT       NOT NULL REFERENCES users(id),
  doctor_id       BIGINT       NOT NULL REFERENCES doctors(id),
  slot_id         BIGINT       UNIQUE NOT NULL REFERENCES slots(id),
  mode            ENUM('ONLINE','OFFLINE') NOT NULL,
  status          ENUM('CONFIRMED','COMPLETED','CANCELLED','NO_SHOW') DEFAULT 'CONFIRMED',
  meeting_link    VARCHAR(255),   -- populated for ONLINE
  clinic_address  TEXT,           -- populated for OFFLINE
  created_at      DATETIME     NOT NULL
);
```

### Entity Relationships
```
users ──────────────────── appointments
  1                              N
                                 │
doctors ─────────────────── appointments
  1                              N
                                 │
slots ──────────────────── appointments
  1                              1  (UNIQUE — prevents double booking)
  │
  └── doctor_id → doctors
```

---

## 📡 API Endpoints

Base URL: `http://localhost:8080/api`

### 🔓 Authentication — Public (no token needed)

| Method | Endpoint | Request Body | Description |
|--------|----------|-------------|-------------|
| `POST` | `/auth/register` | `{name, email, password, phone, role}` | Register — returns JWT token |
| `POST` | `/auth/login` | `{email, password}` | Login — returns JWT token |
| `POST` | `/auth/forgot-password` | `{email}` | Send 6-digit OTP to email |
| `POST` | `/auth/reset-password` | `{email, otp, password}` | Verify OTP + set new password |
| `POST` | `/auth/refresh` | `{refreshToken}` | Refresh token |

### 👤 Users — Authenticated

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/users/profile` | Get current user profile |
| `PUT` | `/users/profile` | Update profile (name, phone) |
| `GET` | `/users/me` | Get current user (alias) |
| `PUT` | `/users/me` | Update current user (alias) |

### 🩺 Doctors — Public GET

| Method | Endpoint | Query Params | Description |
|--------|----------|-------------|-------------|
| `GET` | `/doctors` | `?mode=ONLINE&specialization=Cardiology&name=Dr.` | List doctors (paginated) |
| `GET` | `/doctors/{id}` | — | Get single doctor |
| `GET` | `/doctors/{id}/slots` | `?date=2026-04-22` | Available slots (past slots filtered for today) |

### 📅 Slots — Public

| Method | Endpoint | Query Params | Description |
|--------|----------|-------------|-------------|
| `GET` | `/slots/available` | `?doctorId=1&date=2026-04-22` | Available (unbooked) slots |
| `GET` | `/slots/all` | `?doctorId=1&date=2026-04-22` | All slots (booked + available) |

### 📋 Appointments — Authenticated

| Method | Endpoint | Request Body | Description |
|--------|----------|-------------|-------------|
| `POST` | `/appointments` | `{doctorId, slotId, mode, notes}` | Book appointment + send confirmation email |
| `POST` | `/appointments/book` | same | Book appointment (legacy alias) |
| `GET` | `/appointments/my` | — | Get current user's appointments |
| `GET` | `/appointments/{id}` | — | Get single appointment |
| `PUT` | `/appointments/{id}/cancel` | — | Cancel + free slot + send cancellation email |
| `PATCH` | `/appointments/{id}/status` | `{status}` | Update status (COMPLETED / NO_SHOW / CANCELLED) |

### 🔧 Admin — ADMIN role only

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/admin/dashboard` | KPI stats — revenue, counts, specialty breakdown |
| `GET` | `/admin/analytics` | Same as dashboard (legacy alias) |
| `GET` | `/admin/users` | All registered users |
| `GET` | `/admin/users/{id}` | Get user by ID |
| `PUT` | `/admin/users/{id}` | Edit user (name, phone) |
| `DELETE` | `/admin/users/{id}` | Delete user |
| `GET` | `/admin/doctors` | All doctors |
| `POST` | `/admin/doctors` | Add new doctor |
| `PUT` | `/admin/doctors/{id}` | Edit doctor |
| `DELETE` | `/admin/doctors/{id}` | Delete doctor |
| `GET` | `/admin/appointments` | All appointments (paginated) |
| `PUT` | `/admin/appointments/{id}/cancel` | Cancel appointment |
| `PUT` | `/admin/appointments/{id}/status` | Update status |
| `GET` | `/admin/reports` | Daily summary reports |

---

## 📦 Prerequisites

Make sure these are installed before running:

| Tool | Version | Download |
|------|---------|----------|
| Java JDK | 21+ | https://adoptium.net/ |
| Maven | 3.9+ | https://maven.apache.org/ |
| Node.js | 18+ | https://nodejs.org/ |
| MySQL | 8.0+ | https://dev.mysql.com/downloads/ |

---

## 🚀 Run Commands

### Option A — Quick Start (Windows .bat files)

Double-click these files in the `doctor-appointment-system/` folder:

```
start-backend.bat    ← starts Spring Boot on port 8080
start-frontend.bat   ← starts React on port 3000
```

---

### Option B — Manual Commands

#### Step 1 — Configure Database

Edit `backend/src/main/resources/application.properties`:
```properties
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD
```

#### Step 2 — Configure Email (for OTP + booking emails)

In the same `application.properties`:
```properties
spring.mail.username=your-gmail@gmail.com
spring.mail.password=your-gmail-app-password
```
> Generate an App Password at: https://myaccount.google.com/apppasswords

#### Step 3 — Start Backend

```bash
# Navigate to backend folder
cd doctor-appointment-system/backend

# Run Spring Boot
mvn spring-boot:run
```

✅ Backend starts at: **http://localhost:8080**  
✅ Swagger UI at: **http://localhost:8080/swagger-ui.html**  
✅ On first run: database + admin + 36 doctors + slots auto-created

#### Step 4 — Start Frontend

```bash
# Navigate to frontend folder
cd doctor-appointment-system/frontend

# Install dependencies (first time only)
npm install

# Start dev server
npm run dev
```

✅ Frontend starts at: **http://localhost:3000**

#### Step 5 — Build Frontend for Production

```bash
cd doctor-appointment-system/frontend
npm run build
```

---

### Option C — Run Both in One Terminal (Windows)

```cmd
start cmd /k "cd doctor-appointment-system\backend && mvn spring-boot:run"
start cmd /k "cd doctor-appointment-system\frontend && npm run dev"
```

---

## 🔑 Default Credentials

### Admin Account
```
URL:      http://localhost:3000/login
Email:    kalyanakash234@gmail.com
Password: 1234567890
```

### Register a Patient
```
URL:   http://localhost:3000/register
Role:  Patient
Email: any valid email
Pass:  minimum 6 characters
```

### Register a Doctor
```
URL:   http://localhost:3000/register
Role:  Doctor
→ After login, complete profile at /doctor/profile
```

---

## 📁 Project Structure

```
doctor-appointment-system/
│
├── start-backend.bat          ← Windows quick-start for backend
├── start-frontend.bat         ← Windows quick-start for frontend
├── README.md                  ← This file
├── DOCUMENTATION.md           ← Full technical documentation
│
├── backend/                   ← Spring Boot Application
│   ├── pom.xml
│   └── src/main/
│       ├── resources/
│       │   └── application.properties
│       └── java/com/doctorapp/
│           ├── config/        ← SecurityConfig, DataInitializer
│           ├── controller/    ← REST API endpoints
│           ├── service/       ← Business logic + Email + OTP
│           ├── model/         ← JPA entities (User, Doctor, Slot, Appointment)
│           ├── dto/           ← Request/Response objects
│           ├── repository/    ← Spring Data JPA repositories
│           ├── security/      ← JWT filter, JwtUtil
│           └── exception/     ← Global error handler
│
└── frontend/                  ← React + TypeScript Application
    ├── vite.config.ts
    ├── tailwind.config.js
    └── src/
        ├── api/axios.ts       ← HTTP client with JWT interceptor
        ├── contexts/          ← AuthContext (global auth state)
        ├── lib/               ← TypeScript types + utility functions
        ├── components/        ← Reusable UI components
        └── pages/
            ├── Home.tsx
            ├── Login.tsx      ← Login + Forgot Password (OTP flow)
            ├── Register.tsx
            ├── DoctorSearch.tsx
            ├── DoctorProfile.tsx
            ├── Booking.tsx
            ├── MyAppointments.tsx
            ├── Account.tsx
            ├── admin/         ← Dashboard, Doctors, Users, Appointments
            └── doctor/        ← Dashboard, ManageSlots, DoctorAccount
```

---

## 📸 Screenshots

> Add your screenshots to a `screenshots/` folder and they will appear here.

### 🏠 Home Page
![Home Page](screenshots/home.png)

### 🔐 Login Page
![Login](screenshots/login.png)

### 🔑 Forgot Password — OTP Flow
![Forgot Password](screenshots/forgot-password.png)

### 🩺 Find Doctors
![Doctor Search](screenshots/doctors.png)

### 📅 Doctor Profile & Slot Booking
![Doctor Profile](screenshots/doctor-profile.png)

### ✅ Booking Confirmation
![Booking](screenshots/booking-confirm.png)

### 📋 My Appointments
![My Appointments](screenshots/my-appointments.png)

### 🔧 Admin Dashboard
![Admin Dashboard](screenshots/admin-dashboard.png)

### 👥 Admin — Manage Users
![Admin Users](screenshots/admin-users.png)

### 🩺 Admin — Manage Doctors
![Admin Doctors](screenshots/admin-doctors.png)

### 📊 Admin — All Appointments
![Admin Appointments](screenshots/admin-appointments.png)

### 📧 Booking Confirmation Email
![Email](screenshots/email-confirmation.png)

---

## 📬 Email Notifications

The system sends 3 types of HTML emails:

| Trigger | Subject | Content |
|---------|---------|---------|
| Appointment booked | `Appointment Confirmed ✅ - MediCare` | Doctor name, date, time, mode, meeting link or clinic address |
| Appointment cancelled | `Appointment Cancelled ❌ - MediCare` | Cancelled appointment details + rebook CTA button |
| Forgot password | `Your Password Reset OTP - MediCare` | 6-digit OTP in styled box, expires in 10 minutes |

---

## 🔒 Security

- Passwords hashed with **BCrypt**
- All protected routes require `Authorization: Bearer <token>` header
- JWT expires in **24 hours** (`app.jwt.expiration=86400000`)
- Admin endpoints protected with `@PreAuthorize("hasRole('ADMIN')")`
- CORS configured for `localhost:3000` and `localhost:5173`
- OTP stored in-memory with 10-minute expiry, deleted after use

---

## 🐛 Troubleshooting

| Problem | Fix |
|---------|-----|
| `Cannot connect to server` | Make sure backend is running on port 8080 |
| `No slots showing` | Restart backend — it will seed slots for next 14 days |
| `Email not sending` | Check Gmail App Password in `application.properties` |
| `Access denied` | Clear localStorage and login again |
| `Port 8080 in use` | Change `server.port` in `application.properties` |
| `MySQL connection failed` | Check username/password in `application.properties` |

---

<div align="center">

Built with ❤️ using Spring Boot + React + MySQL

</div>
