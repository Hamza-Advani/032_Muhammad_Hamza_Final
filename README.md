# Student Task Tracker

Full-stack CRUD web application built for the **Web Technologies Lab — Final Term (Fall 2026)**, Al Ghazali University.

| | |
|---|---|
| **Student** | Muhammad Hamza |
| **Roll No** | 2622-4CS-032 |
| **Option** | A — Student Task Tracker |
| **Stack** | React (Vite) · Node.js + Express · Firebase Firestore · Vercel (frontend and backend as separate projects) |
| **GitHub** | https://github.com/Hamza-Advani/032_Muhammad_Hamza_Final |
| **Live App** | https://032-muhammad-hamza-final.vercel.app |
| **Live API** | https://032-muhammad-hamza-api.vercel.app |

## Features

- Create, view, edit and delete tasks (title, description, priority, due date, status)
- One-click **Done / Pending** toggle
- Live **pending task counter** and dashboard summary (pending, completed, total, overdue)
- **Filter** by status (All / Pending / Done), **search** by title or description, sort by due date, priority or newest
- Client-side and server-side validation with clear error messages
- Loading state, friendly error state with retry, confirmation before delete
- **Priority filter** (High / Medium / Low) that combines with status filter and search
- **Bulk actions:** mark all shown tasks as done, clear completed tasks (with confirmation)
- **Export to CSV** of the tasks currently shown (opens in Excel)
- **Duplicate task** with one click (creates a pending copy)
- **Up next** banner showing the nearest pending deadline
- **Dark mode** toggle, remembered across visits
- **Keyboard shortcuts:** `N` new task, `/` focus search
- Responsive layout for mobile, tablet and desktop

## Project structure

```
032_Muhammad_Hamza_Final/
├── frontend/          React + Vite app (deployed on Vercel)
│   └── src/
│       ├── components/   Header, DashboardStats, TaskForm, TaskList, TaskCard,
│       │                 SearchBar, FilterTabs, ConfirmationModal, Modal, StatusViews
│       ├── pages/        DashboardPage
│       ├── services/     taskService (all calls to the REST API)
│       ├── hooks/        useTasks, useToast
│       └── utils/        validation, date and sorting helpers
├── backend/           Express REST API (deployed on Render)
│   ├── src/
│   │   ├── config/       env + Firebase Admin initialisation
│   │   ├── controllers/  task handlers
│   │   ├── routes/       /api/tasks routes
│   │   ├── middleware/   error handling, request logging
│   │   ├── validators/   task validation
│   │   ├── repositories/ Firestore data access
│   │   ├── app.js        Express app (CORS, JSON, routes)
│   │   └── server.js     entry point
│   └── tests/         automated API and validator tests
├── documentation/     README, screenshots, Postman collection and test results
└── render.yaml        Render deployment blueprint
```

## API

Base URL: `http://localhost:5000` locally. `/api/items` is accepted as an alias of `/api/tasks`.

| Method | Endpoint | Body | Success | Errors |
|---|---|---|---|---|
| GET | `/api/health` | — | 200 | 503 if the database is unreachable |
| GET | `/api/tasks?status=&priority=&search=` | optional query filters | 200 | 400 (invalid filter), 500 |
| GET | `/api/tasks/stats` | — (total, pending, done, overdue, dueToday, pendingByPriority, completionRate) | 200 | 500 |
| GET | `/api/tasks/:id` | — | 200 | 404, 500 |
| POST | `/api/tasks` | `{ title, description?, priority, dueDate, status? }` | 201 | 400, 500 |
| PUT | `/api/tasks/:id` | any subset of the task fields | 200 | 400, 404, 500 |
| DELETE | `/api/tasks/:id` | — | 200 | 404, 500 |

Field rules: `title` required (max 100 chars) · `description` optional (max 500) · `priority` one of `Low`, `Medium`, `High` · `dueDate` valid `YYYY-MM-DD` · `status` one of `Pending`, `Done` (defaults to `Pending`).

Errors are JSON, for example `{ "message": "Task not found" }`.

## Run locally

Requirements: Node.js 20+ and a Firebase project with Firestore enabled.

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env      # then fill in the Firebase service-account values
npm run dev               # http://localhost:5000
npm test                  # automated tests (no database needed)
```

### 2. Frontend (in a second terminal)

```bash
cd frontend
npm install
cp .env.example .env      # VITE_API_URL=http://localhost:5000
npm run dev               # http://localhost:5173
```

## Environment variables

| Where | Variable | Purpose |
|---|---|---|
| backend | `PORT` | Port the API listens on (Render sets this automatically) |
| backend | `FRONTEND_URL` | Allowed CORS origin(s), comma-separated |
| backend | `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` | Firebase Admin SDK service account |
| frontend | `VITE_API_URL` | Base URL of the backend API |

`.env` files are git-ignored; production values are set in the Vercel and Render dashboards.

## Deployment

The frontend and backend are deployed as **two separate Vercel projects** from this repository; every push to `main` redeploys both.

- **Backend → Vercel project `032-muhammad-hamza-api`:** root directory `backend`, framework Express (entry `src/server.js` exports the app). Environment variables: `FIREBASE_PROJECT_ID`, `FIREBASE_API_KEY` (or the service-account variables), `FRONTEND_URL`.
- **Frontend → Vercel project `032-muhammad-hamza-final`:** root directory `frontend`, framework Vite. Environment variable: `VITE_API_URL=https://032-muhammad-hamza-api.vercel.app`.
- **Alternative backend host → Render:** `render.yaml` is a ready Blueprint (New → Blueprint → this repository), using the same environment variables.
