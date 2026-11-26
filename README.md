# FixFlow – Smart Service & Maintenance Management System

<div align="center">

![FixFlow Banner](https://img.shields.io/badge/FixFlow-Smart%20Maintenance-3b82f6?style=for-the-badge&logo=wrench)
![React](https://img.shields.io/badge/React-18.3-61dafb?style=flat-square&logo=react)
![FastAPI](https://img.shields.io/badge/FastAPI-0.111-009688?style=flat-square&logo=fastapi)
![SQLite](https://img.shields.io/badge/SQLite-3-003B57?style=flat-square&logo=sqlite)

**A full-stack SaaS web application for managing maintenance complaints and service requests.**
Designed for apartments, colleges, hospitals, offices, and companies.

</div>

---

## 📋 Project Overview

FixFlow is a professional maintenance management system with three user roles — **Customer**, **Technician**, and **Admin** — each with their own dashboard, workflows, and permissions. All data flows through a real FastAPI backend with SQLite storage and JWT authentication.

---

## 🚀 Tech Stack

| Layer        | Technology |
|---|---|
| **Frontend** | React 18 + Vite |
| **Backend**  | Python FastAPI |
| **Database** | SQLite (via SQLAlchemy ORM) |
| **Auth**     | JWT tokens + bcrypt password hashing |
| **Charts**   | Recharts |
| **Styling**  | Custom CSS — no UI framework |

---

## ✨ Features

### Customer
- Register and log in
- Submit maintenance complaints with category, location, priority
- View complaint status with a visual progress bar
- View assigned technician details
- Track full activity history

### Admin
- Full dashboard with summary stats
- View, filter, search all complaints
- Assign technicians to complaints
- Change priority and status
- View analytics: category, priority, monthly trend, technician workload
- Manage all users

### Technician
- View assigned work orders
- Accept work and update status (Assigned → In Progress → Resolved)
- Add progress notes
- View complete complaint and customer info

---

## 📁 Project Structure

```
FixFlow/
├── backend/
│   ├── app/
│   │   ├── core/
│   │   │   ├── config.py       # Settings and secrets
│   │   │   ├── database.py     # SQLAlchemy setup
│   │   │   └── security.py     # JWT + bcrypt utilities
│   │   ├── models/
│   │   │   ├── user.py         # User table model
│   │   │   └── complaint.py    # Complaint + ComplaintUpdate models
│   │   ├── routes/
│   │   │   ├── auth.py         # /api/auth/login, /register, /me
│   │   │   ├── complaints.py   # /api/complaints CRUD
│   │   │   ├── users.py        # /api/users
│   │   │   └── analytics.py    # /api/analytics
│   │   ├── schemas/
│   │   │   ├── user.py         # Pydantic request/response schemas
│   │   │   └── complaint.py    # Complaint schemas
│   │   └── main.py             # FastAPI app entrypoint
│   ├── seed.py                 # Demo data seeder
│   └── requirements.txt
│
└── frontend/
    ├── src/
    │   ├── components/layout/  # AdminLayout, TechLayout, CustomerLayout
    │   ├── context/            # AuthContext (JWT state)
    │   ├── pages/
    │   │   ├── auth/           # Login, Register
    │   │   ├── admin/          # Dashboard, Complaints, Analytics, Users
    │   │   ├── technician/     # Dashboard, Complaints, Detail
    │   │   └── customer/       # Dashboard, Complaints, New, Detail
    │   ├── services/
    │   │   ├── api.js          # Axios instance + all API functions
    │   │   └── helpers.js      # Date formatting, badge helpers
    │   └── styles/
    │       └── global.css      # Full CSS design system
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## ⚙️ Installation & Setup

### Prerequisites
- **Python 3.9+** — `python --version`
- **Node.js 18+** — `node --version`
- **npm** or **pnpm**

---

### 1. Clone / Open the project
```
cd C:\Users\user\OneDrive\Desktop\FixFlow
```

### 2. Backend Setup

```bash
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Seed the database with demo data
python seed.py

# Start the backend server
uvicorn app.main:app --reload --port 8000
```

The API will be available at: **http://localhost:8000**
Interactive docs: **http://localhost:8000/docs**

### 3. Frontend Setup

Open a **new terminal window** and run:

```bash
cd frontend

# Install Node.js dependencies
npm install

# Start the development server
npm run dev
```

The app will be available at: **http://localhost:5173**

---

## 🔑 Demo Login Credentials

| Role       | Email                       | Password    |
|---|---|---|
| **Admin**      | admin@fixflow.com       | `Demo@1234` |
| **Technician** | technician@fixflow.com  | `Demo@1234` |
| **Customer**   | customer@fixflow.com    | `Demo@1234` |

> Passwords are stored as **bcrypt hashes** — never in plain text.

---

## 🗄️ Database Tables

| Table              | Purpose |
|---|---|
| `users`            | Stores admins, technicians, and customers |
| `complaints`       | All service requests with status and assignment |
| `complaint_updates`| Activity log / notes for each complaint |

---

## 🔐 Security

- Passwords hashed with **bcrypt** (passlib)
- JWT tokens signed with HS256
- Role-based authorization enforced **in the backend** (not just frontend)
- CORS configured for local development
- Each role can only access its own data

---

## 📊 API Endpoints

| Method | Endpoint                           | Role           |
|---|---|---|
| POST   | `/api/auth/register`               | Public         |
| POST   | `/api/auth/login`                  | Public         |
| GET    | `/api/auth/me`                     | Authenticated  |
| GET    | `/api/complaints`                  | All roles      |
| POST   | `/api/complaints`                  | Customer       |
| GET    | `/api/complaints/{id}`             | All roles      |
| PATCH  | `/api/complaints/{id}`             | Admin          |
| POST   | `/api/complaints/{id}/notes`       | Tech + Customer|
| GET    | `/api/users/technicians`           | Admin          |
| GET    | `/api/analytics/summary`           | Admin          |
| GET    | `/api/analytics/by-category`       | Admin          |
| GET    | `/api/analytics/monthly-trend`     | Admin          |
| GET    | `/api/analytics/technician-workload`| Admin         |

---

## 🎨 Design

- Navy blue `#0f172a` sidebar with accent blue `#3b82f6`
- Clean white card-based layout with subtle shadows
- Color-coded priority dots (green → yellow → orange → red)
- Status badges with contextual color
- Interactive Recharts visualizations on the analytics page
- Responsive layout — works on tablet and mobile

---

Built for software engineering placement interview demonstrations.
