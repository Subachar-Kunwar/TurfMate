# TurfMate

**Futsal Game Management and Expense Settlement System** — ST5007CEM Web Development.

TurfMate helps futsal groups organise weekly games, confirm players and substitutes, and settle group expenses.
Roles: **Organizer**, **Player**, **Substitute**, **Admin**.

## Tech stack

| Layer    | Tech                                                |
| -------- | --------------------------------------------------- |
| Frontend | React 19, Vite, React Router                        |
| Backend  | Node.js, Express 5, JWT (httpOnly cookie), bcryptjs |
| Database | PostgreSQL (`turfmate_db`)                          |

## Folder structure

```
TurfMate/
├── backendB/
│   ├── server.js
│   └── src/
│       ├── config/        db.js, initDb.js
│       ├── controllers/   authController.js, gameController.js
│       ├── middleware/    authMiddleware.js (protect), authorize.js (RBAC), errorHandler.js, logger.js, notFound.js
│       ├── models/        userModel.js, gameModel.js
│       ├── routes/        authRoutes.js, gameRoutes.js
│       ├── scripts/       seedAdmin.js, showUsers.js, resetUsers.js
│       └── utils/         AppError.js, token.js, validator.js
└── frontend/
    └── src/
        ├── api/           client.js, auth.js, games.js
        ├── components/    auth/, games/, landing/, layout/, ui/
        ├── context/       AuthContext.js, AuthProvider.jsx
        ├── hooks/         useAuth.js, useDebounce.js
        ├── pages/         Home, Login, Register, Dashboard, Games, Payments, Players, Profile, TermsAndConditions, NotFound
        ├── routes/        AppRoutes.jsx, GuestRoute.jsx, ProtectedRoute.jsx
        └── utils/         validators.js, formatters.js
```

## Getting started

Prerequisites: Node.js 20+ and PostgreSQL running locally.

```bash
# 1. Backend
cd backendB
cp .env.example .env        # then edit DB_PASSWORD and JWT_SECRET
npm install
npm run seed:admin          # creates the first admin (credentials from .env)
npm run dev                 # http://localhost:8000

# 2. Frontend (new terminal)
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

The database `turfmate_db` and its tables are created automatically on first start.
The Vite dev server proxies `/api` to the backend.

## Sprint 4 features

- **Validation** — login and registration validate every field on the client (inline messages) and again on the server.
- **CRUD** — Games: create, read (list, search, filter, single), update, delete.
- **RBAC** — enforced on the server (`protect` + `authorize`) and mirrored in the UI.

| Action                    | Admin    | Organizer    | Player | Substitute |
| ------------------------- | :------: | :----------: | :----: | :--------: |
| View games                | Yes      | Yes          | Yes    | Yes        |
| Create game               | Yes      | Yes          | No     | No         |
| Edit / delete game        | Any game | Own games    | No     | No         |
| Players page (`/players`) | Yes      | Yes          | No     | No         |

### API

| Method | Endpoint             | Access                                       |
| ------ | -------------------- | -------------------------------------------- |
| POST   | `/api/auth/register` | Public                                       |
| POST   | `/api/auth/login`    | Public                                       |
| POST   | `/api/auth/logout`   | Public                                       |
| GET    | `/api/auth/me`       | Logged in                                    |
| GET    | `/api/games`         | Logged in (`search`, `status`, `mine` query) |
| GET    | `/api/games/:id`     | Logged in                                    |
| POST   | `/api/games`         | Organizer, Admin                             |
| PUT    | `/api/games/:id`     | Organizer (own games), Admin                 |
| DELETE | `/api/games/:id`     | Organizer (own games), Admin                 |

## Environment variables

See `backendB/.env.example`. Never commit your real `.env`.
