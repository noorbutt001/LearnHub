# LearnHub — (MERN Stack Final Project)
https://learn-hub-one-omega.vercel.app

A MERN Learning Management System for browsing, viewing, and managing courses.
This package implements **Question 1 only**. Question 2 (JWT, role-based dashboards,
protected routes, enrollment, lessons, analytics, and deployment) will be added as
a separate extension after Question 1 is working.

## Features
- React + Vite frontend with React Router
- Home, Courses, Course Details, Login, Register pages
- Express REST API and MongoDB/Mongoose models
- User registration/login (bcrypt password hashing; JWT authorization is intentionally
  reserved for Question 2)
- Course create, list, view, update, and delete
- Axios API integration, validation, loading and error feedback
- Responsive CSS and sample course seed script

## Requirements
- Node.js 18.18+ (Node 20 LTS recommended)
- npm
- MongoDB local installation **or** a MongoDB Atlas connection string

## 1. Configure the backend
Open a terminal in `backend`:

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and set your MongoDB connection:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/learnhub
CLIENT_URL=http://localhost:5173
```

For MongoDB Atlas, replace `MONGODB_URI` with your Atlas connection string.
Do not upload `.env` to GitHub.

Start the backend:

```bash
npm run dev
```

Expected message: `MongoDB connected` and `LearnHub API running on port 5000`.

## 2. Configure the frontend
Open a **second** terminal in the project root:

```bash
cd frontend
npm install
```

Create `frontend/.env` from `.env.example`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start React:

```bash
npm run dev
```

Open the URL printed by Vite, normally http://localhost:5173.

## 3. Try the application
1. Open Register and create a user.
2. Open Courses to see the database-backed course list.
3. Open a course to view its details.
4. Use the instructor tools on the Courses page to add a course (sign in first).
5. Edit or delete a course using its course detail page when signed in as its creator.

Question 1 is a teaching/demo build. Course write endpoints require a logged-in user
identity supplied by the frontend but do not yet have JWT authorization. Question 2
will replace this temporary identity mechanism with JWT middleware and role checks.
Do not deploy this Question 1 version publicly as a secure production system.

## API endpoints
Base URL: `http://localhost:5000/api`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/courses` | List courses; supports `?search=` and `?category=` |
| GET | `/courses/:id` | Get one course |
| POST | `/courses` | Create course |
| PUT | `/courses/:id` | Update course |
| DELETE | `/courses/:id` | Delete course |
| POST | `/register` | Register user |
| POST | `/login` | Login user |
| GET | `/health` | API health check |

Example course request:
```json
{
  "title": "Web Development with MERN",
  "description": "Learn MongoDB, Express, React and Node.js by building a project.",
  "category": "Web Development",
  "price": 0
}
```

## Seed sample courses
After configuring backend `.env` and installing dependencies:

```bash
cd backend
npm run seed
```

This inserts sample courses with a demo instructor account:
- Email: `instructor@learnhub.demo`
- Password: `LearnHub123!`

Use this account to test course creation/editing. The seed script skips duplicate
courses and reuses the demo account if it already exists. Change the password for
any real use.

## Common problems
- **MongoDB connection refused:** start your local MongoDB service, or check Atlas
  URI, database user/password, IP access list, and network connection.
- **Port in use:** change `PORT` in `backend/.env`; update `VITE_API_URL` only if
  the API host/port changes.
- **CORS error:** ensure `CLIENT_URL` exactly matches the Vite URL.
- **No courses:** run `npm run seed` in `backend`, or add a course through the UI.
- **API not reachable:** check backend terminal and visit `http://localhost:5000/api/health`.

## Project structure
```text
LearnHub_Question1/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/errorMiddleware.js
│   ├── models/User.js
│   ├── models/Course.js
│   ├── routes/
│   ├── scripts/seed.js
│   ├── utils/asyncHandler.js
│   ├── .env.example
│   └── server.js
└── frontend/
    ├── src/components/
    ├── src/pages/
    ├── src/routes/
    ├── src/services/api.js
    ├── src/context/AuthContext.jsx
    ├── src/App.jsx
    └── ...
```

## Evidence checklist for submission
Take your own screenshots after running the app:
1. Project structure in VS Code.
2. Home page in browser.
3. Course listing and course details.
4. Register and login working.
5. Backend terminal showing MongoDB connected and server running.
6. Postman/Thunder Client GET and POST course API responses.
7. Frontend showing a course added through the API.

Do not use fabricated screenshots. Include actual screenshots from your running application
in your final PDF report as requested by the assignment.
