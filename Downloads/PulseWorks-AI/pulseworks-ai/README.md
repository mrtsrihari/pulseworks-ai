# PulseWorks AI

A role-based workspace task manager built with the MERN stack (MongoDB, Express, React, Node.js).

- **Auth:** bcrypt-hashed passwords (12 salt rounds), JWT stored in an **HTTP-only cookie** (a Bearer header also works for Postman)
- **Layouts:** `PublicLayout` (Login/Signup), `AppLayout` (SystemBanner + Navbar + Sidebar), `ProtectedRoute` guard that remembers where you were going
- **RBAC:** `member` and `admin`. The Admin link and `/admin` page appear for admins only, and `/api/v1/admin/*` returns **403** for anyone else
- **Screens:** SCR-01 Login, SCR-03 Tasks dashboard, SCR-04 New Task modal, SCR-05 Task detail with attachments, AI summary and "Ask your documents"
- **Uploads:** PNG/JPG only, max 5 MB. Checked on the client, then again on the server (MIME type, file extension, file signature and size)

---

## 1. Prerequisites

- **Node.js 18 or newer** (`node -v`)
- **MongoDB**: either a local install (Community Server or Docker) or a free **MongoDB Atlas** cluster

Docker one-liner for a local MongoDB:
```bash
docker run -d --name pulseworks-mongo -p 27017:27017 mongo:7
```

## 2. Run it

```bash
# Terminal 1 – API
cd server
cp .env.example .env        # Windows: copy .env.example .env
# edit .env: set JWT_SECRET (and MONGO_URI if you use Atlas)
npm install
npm run seed                # optional demo data and accounts
npm run dev                 # http://localhost:5000

# Terminal 2 – React client
cd client
npm install
npm run dev                 # http://localhost:5173
```

Open **http://localhost:5173**. Vite forwards `/api` requests to port 5000, so the auth cookie stays same-origin.

### Demo accounts (after `npm run seed`)

| Role   | Email                | Password      |
|--------|----------------------|---------------|
| admin  | admin@college.edu    | Admin@1234    |
| member | member@college.edu   | Member@1234   |

New sign-ups get the `member` role. Any email listed in `ADMIN_EMAILS` in `.env` gets `admin` when it signs up.

### Tests
```bash
cd server
npm test     # API smoke test: auth, CRUD, uploads and RBAC, against an in-memory MongoDB
```
The first run downloads a MongoDB binary through `mongodb-memory-server`. To use your own database instead, run `TEST_MONGO_URI=mongodb://127.0.0.1:27017/pw_test npm test`. Use a separate database, because the test creates users.

---

## 3. Folder structure

```
pulseworks-ai/
├── server/
│   ├── config/        env.js, db.js, constants.js
│   ├── controllers/   auth, task (CRUD + attachments + AI), activity, admin
│   ├── middleware/    auth (JWT), requireRole (RBAC 403), upload (multer), errorHandler
│   ├── models/        User, Task (+ attachment sub-docs), Activity
│   ├── routes/        authRoutes, taskRoutes, activityRoutes, adminRoutes
│   ├── utils/         ApiError, asyncHandler
│   ├── scripts/       seed.js, smoke-test.js
│   ├── uploads/       uploaded files (git-ignored)
│   ├── app.js         Express app + middleware chain
│   └── index.js       entrypoint (connect DB → listen)
└── client/
    └── src/
        ├── components/  Button, Badge, Modal, Spinner, SystemBanner, Navbar, Sidebar,
        │                TaskCard, TaskFormModal, ActivityFeed, AttachmentManager
        ├── context/     AuthContext (user, login, signup, logout)
        ├── layouts/     PublicLayout, AppLayout
        ├── routes/      AppRoutes, ProtectedRoute, PublicOnlyRoute
        ├── pages/       Login, Signup, TasksDashboard, TaskDetail, Analytics, Settings, Admin
        ├── services/    api (axios), authService, taskService, adminService
        ├── utils/       format.js (dates, sizes, labels)
        └── index.jsx
```

---

## 4. API reference

Base URL: `/api/v1`. Every response uses the shape `{ success, ... }`. Errors look like `{ success:false, message }`.

| Method | Endpoint | Access | Notes |
|---|---|---|---|
| POST | `/auth/signup` | Public | `{ name, email, password }` (password ≥ 8 chars) → 201, sets cookie, returns `{ token, user }` |
| POST | `/auth/login` | Public | `{ email, password }` → 200, or 401 "Invalid email or password" |
| POST | `/auth/logout` | Auth | Clears the cookie |
| GET | `/auth/me` | Auth | Current user profile and role |
| GET | `/tasks` | Auth | Filters: `?status=todo\|doing\|done&priority=low\|medium\|high\|urgent&q=search` |
| POST | `/tasks` | Auth | `{ title (3–120), description, status, priority, dueDate ("dd-mm-yyyy") }` → 201 |
| GET | `/tasks/:id` | Auth | Includes `attachments[]` |
| PATCH | `/tasks/:id` | Auth | Any subset of the fields above |
| DELETE | `/tasks/:id` | Auth | Also deletes the task's files from disk |
| POST | `/tasks/:id/attachments` | Auth | `multipart/form-data`, field `file`; PNG/JPG ≤ 5 MB → 201 |
| DELETE | `/tasks/:id/attachments/:attachmentId` | Auth | Removes the sub-document and the file on disk |
| GET | `/tasks/:id/attachments/:attachmentId/file` | Auth | View or download the file (owner only) |
| POST | `/tasks/:id/summary` | Auth | Simulated AI summary |
| POST | `/tasks/:id/ask` | Auth | `{ question }` → `{ answer, sources[] }` |
| GET | `/activity` | Auth | Activity feed (`?limit=20`) |
| GET | `/admin/users` | **Admin** | `?page=1&limit=10` → `{ data, pagination }`; members get **403** |

**Data ownership:** members can only see and change their own tasks (another user's task returns 404). Admins can open any task.

---

## 5. How the rubric items are met

| Rubric area | Where it lives |
|---|---|
| bcrypt hashing | `models/User.js` `pre('save')` → `bcrypt.genSalt(12)` + `bcrypt.hash` |
| No exposed credentials | `password` has `select:false` and is removed in `toJSON`; the JWT holds only `{ sub, role }`; login uses one generic error message |
| Secure token persistence | HTTP-only, `SameSite=Lax` cookie (`Secure` in production), so the token never sits in localStorage |
| Logout | Server clears the cookie; `AuthContext.logout` resets the user state |
| ProtectedRoute + redirect back | `client/src/routes/ProtectedRoute.jsx` saves `state.from`; `LoginPage` navigates back to it |
| Admin UI hidden | `Sidebar.jsx` (renders only when `isAdmin`), `<ProtectedRoute roles={['admin']}>` |
| Admin API 403 | `routes/adminRoutes.js` → `requireAuth, requireRole('admin')` |
| Title 3–120 chars | Client: inline error on blur and submit (`TaskFormModal`). Server: controller check + Mongoose `minlength`/`maxlength` |
| Upload validation | Client: `AttachmentManager.validate`. Server: `middleware/upload.js` (MIME + extension + magic bytes + 5 MB limit) |

---

## 6. Notes and possible extensions

- **AI features are simulated locally.** The summary picks out key sentences from the description; "Ask" matches your keywords against the description paragraphs and attachment names, then cites them. To use a real LLM, replace the bodies of `summarise` and `ask` in `taskController.js`.
- The Due date field accepts typed `dd-mm-yyyy`, and the 📅 button opens the browser's date picker.
- For production, set `NODE_ENV=production`, use a strong `JWT_SECRET`, run `npm run build` in `client/`, and serve `client/dist` behind the same domain as the API.
