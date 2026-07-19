# JobBoard Pro - Premium Job Portal Platform

A full-stack, production-ready job portal platform featuring dedicated workflows and portals for **Job Seekers**, **Employers**, and **Platform Administrators**. Built using the MERN stack with modern web designs (glassmorphism, CSS variable themes, and HSL tailored palettes).

**Repository Link**: [https://github.com/karan2027/CodSoft-job-portal.git](https://github.com/karan2027/CodSoft-job-portal.git)

![JobBoard Pro Landing Page Screenshot](./screenshot.png)

---

## Technical Stack
- **Frontend**: React 19, React Router DOM (v7), Context API, Axios, Plain CSS, React Icons
- **Backend**: Node.js, Express.js, MongoDB Atlas (Mongoose), JWT Auth (with Refresh Token Rotation), Multer, Socket.io, Helmet
- **File Uploads**: Cloudinary (with automatic local folder storage fallback)
- **Emails**: Nodemailer (with node console fallback logger for offline development)

---

## Directory Architecture

```
JOBBOARD-PRO/
├── backend/                    # Node.js & Express server application
│   ├── config/                 # DB, Cloudinary, Mailer, and Socket.io setups
│   ├── controllers/            # Auth, Jobs, Companies, Applications, Users, Admin CRUD
│   ├── middleware/             # Security (Helmet), JWT decode, RBAC checks, rate limiters
│   ├── models/                 # Mongoose schemas (User, Company, Job, Application, OTP, etc.)
│   ├── routes/                 # Express REST endpoint maps
│   ├── services/               # File uploads and real-time Socket notifications dispatchers
│   ├── utils/                  # Cryptography token generators and OTP builders
│   └── server.js               # Application launcher
└── frontend/                   # React 19 Client SPA
    ├── public/                 # HTML Shell, icons, manifest
    ├── src/
    │   ├── assets/             # Vector icons and images
    │   ├── components/         
    │   │   ├── common/         # Universal UI Elements (Button, Input, Dropdown, Modal, Toast)
    │   │   ├── cards/          # Contextual Cards (JobCard, CompanyCard, StatsCard, NotiCard)
    │   │   └── layout/         # Scaffolding containers (Navbar, Footer, Sidebar)
    │   ├── context/            # Auth, Socket, and Theme (Light/Dark Switcher) Providers
    │   ├── services/           # Axios instance with RTR token refresh interceptors
    │   ├── styles/             # HSL tokens variables.css, animations.css, global.css
    │   ├── pages/              # Routing page views (Landing, Jobs Grid, Details, Dashboards)
    │   ├── App.jsx             # SPA Router and guards
    │   └── main.jsx            # DOM render mount point
```

---

## Local Development Setup

### Prerequisites
- Node.js installed locally (v18+ recommended)
- MongoDB instance running locally (`mongodb://127.0.0.1:27017/jobboard`) OR a MongoDB Atlas connection string.

### 1. Backend Initialization
1. Navigate to the `backend/` directory.
2. Create your `.env` file by copying the template:
   ```bash
   cp .env.example .env
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the server in hot-reload development mode:
   ```bash
   npm run dev
   ```
   *Note: If Cloudinary or SMTP values are left as template placehoders, the backend automatically registers local disk storage uploads under `backend/uploads/` and logs email OTPs directly to the terminal console.*

### 2. Frontend Initialization
1. Navigate to the `frontend/` directory.
2. Create your `.env` file by copying the template:
   ```bash
   cp .env.example .env
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Launch the Vite development server:
   ```bash
   npm run dev
   ```
5. Open your browser and navigate to `http://localhost:5173`.

---

## Security Features Built-in
1. **JWT & RTR**: JSON Web Tokens signed with high-entropy keys. Short-lived Access tokens and HTTP-Only cookies Refresh tokens implementing Refresh Token Rotation (preventing token reuse).
2. **NoSQL Injection Defenses**: `express-mongo-sanitize` strips query operators (e.g. `$`, `.`) automatically.
3. **Helmet Integrations**: Adds robust security headers (XSS filters, frame execution bans).
4. **API Rate Limiting**: Limiters throttle requests on public auth endpoints (10 attempts/min) and general endpoints.
