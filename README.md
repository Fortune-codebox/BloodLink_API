# 🩸 BloodLink API

> **Connecting hospitals that need blood with eligible, verified donors nearby — fast, safe, and free of commercialisation.**

BloodLink is a backend API for a blood donor matching and emergency request platform, built for the Nigerian healthcare context. Hospitals and blood banks post verified blood requests; compatible, eligible donors nearby are notified; donations are tracked; and every blood bag is QR-serialised and lab-screened before it can enter circulation.

This repository is the **backend** — a Node.js + Express + Sequelize (MySQL) REST API.

---

## Project Context

Nigeria needs an estimated **1.8–2 million units of blood a year** but collects only about **500,000**. Roughly three in four pints needed in hospitals are not available. Voluntary donors supply only a small share; most blood comes from relatives asked to donate at short notice ("replacement donors") or from paid donors found through informal agents around hospitals.

When a woman bleeds after childbirth, an accident victim arrives at A&E, or a sickle cell patient needs a transfusion, relatives run around asking friends, posting on WhatsApp and X, and sometimes paying agents. Precious hours are lost, and blood from unscreened commercial sources carries real risks.

**BloodLink solves this by:**
- Connecting hospitals and blood banks with **registered, eligible voluntary donors nearby**
- Verifying **facilities** before they can post requests
- Matching by **blood group compatibility, geo-radius, and eligibility**
- **Never allowing payment for donation** — the platform matches people, it does not store, transport, or sell blood
- **QR-serialising every blood bag** and gating it through a certified lab screening before it can be released

---

## Features

- User Authentication (Register, Login, Logout)
- Role-Based Access Control (RBAC)
- Password Reset Functionality
- Email Notifications
- Profile Management with Avatar Upload
- Input Validation
- Error Handling
- MySQL Database Integration with Sequelize
- JWT-based Authentication
- Secure Password Hashing
- File Upload Support

## Prerequisites

- Node.js (v14 or higher)
- MySQL
- npm

## Installation

1. Clone the repository:
\`\`\`bash
git clone <repository-url>
cd <project-directory>
\`\`\`

2. Install dependencies:
\`\`\`bash
npm install
\`\`\`

3. Create a MySQL database

4. Configure environment variables:
   - Copy `.env.example` to `.env`
   - Update the values in `.env` with your configuration

5. Start the server:
\`\`\`bash

# Development


npm run dev

# Production

npm start
\`\`\`

## API Endpoints

### Authentication

- POST /api/auth/register - Register a new user
- POST /api/auth/login - Login user
- POST /api/auth/forgot-password - Request password reset
- POST /api/auth/reset-password/:token - Reset password
- POST /api/auth/change-password - Change password (protected)

### Profile

- GET /api/profile - Get user profile
- PUT /api/profile - Update user profile
- POST /api/profile/avatar - Upload profile avatar
