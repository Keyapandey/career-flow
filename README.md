# CareerFlow

**A job and internship tracker for students.** Browse openings, apply, move every application through its stages, plan follow-ups on a calendar, and keep your documents and skills in one place.

**Live app:** https://career-flow-a-863b.vercel.app
**API health check:** https://career-flow-7gyf.onrender.com/api/health

> The backend is on Render's free tier and sleeps when idle, so the first request after a quiet period can take 30-60 seconds. Open the health check link first to wake it, then use the app.

Built as my submission for the Software Developer Intern selection at Frigga Labs, with the **Code0** VS Code extension used for part of the development (see [AI development experience](#ai-development-experience-code0)).

**Quick links:** [Features](#features) · [Tech stack](#technologies-used) · [Architecture](#architecture) · [Setup](#setup-and-installation) · [Run](#running-the-application) · [Screenshots](#screenshots) · [Code0](#ai-development-experience-code0) · [Limitations](#known-limitations)

---

## Why I built it

Applying for internships quickly turns into a mess of tabs, spreadsheets and half-remembered deadlines. CareerFlow puts the whole process in one place: where I applied, what stage each application is at, what I need to do next, and which resume I sent.

## Features

**Accounts and security**
- Sign up, log in and change your password. Passwords are hashed with bcrypt and sessions use JWTs that expire after 7 days.
- Every user only ever sees their own data. All queries are filtered by the logged-in user's ID.
- Rate limiting on login, signup and password change, input validation on every endpoint and one central error handler.

**Finding opportunities**
- Browse **Jobs** and **Internships** with category filters (Developer, Marketing, Content, Design, Data, Business, Sales, HR).
- The category cards on the home page jump straight to the matching, filtered list.
- A search bar in the top bar searches jobs, companies and internships.

**Tracking applications**
- Apply to a listing in one click, or add an application for any company yourself (a listing isn't required).
- Move each application through **Applied → Shortlisted → Interview → Selected / Rejected**. Every change is kept in a status history.
- A job can only be applied to once per user (enforced by a unique database index).
- Overview cards with your application stats.

**Planning**
- A calendar and an activity timeline built from your real data: application dates, status changes and follow-up dates.
- Choose the week start day and the date format in Settings.

**Documents and profile**
- Upload resumes and other files (PDF, Word or images, up to 5 MB), view them and delete them.
- Profile with your skills saved in the database.

**Settings**
- Preferences saved per user, including the default status and preferred job type that pre-fill the Add Application form.
- Light and dark themes.

## Technologies used

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, React Router, Lucide icons, plain CSS |
| Backend | Node.js, Express 5 |
| Database | MongoDB with Mongoose |
| Authentication | JSON Web Tokens, bcryptjs |
| Security | helmet, express-rate-limit, CORS limited to one origin |
| File uploads | multer (disk storage, type and size checks) |
| Testing | Jest, Supertest, mongodb-memory-server |
| Hosting | Vercel (frontend), Render (backend), MongoDB Atlas (database) |
| AI-assisted development | Code0 (VS Code extension) |

## Architecture

```
┌──────────────────────────┐     HTTPS + JSON       ┌────────────────────────────────┐      ┌───────────────┐
│  React + Vite client     │  Authorization:        │  Express API                   │      │ MongoDB Atlas │
│  (Vercel)                │  Bearer <JWT>          │  (Render)                      │      │  (Mongoose)   │
│                          │ ─────────────────────▶ │                                │ ───▶ │               │
│  AuthContext keeps the   │                        │  helmet → CORS → rate limit    │      │  users        │
│  token in localStorage   │ ◀───────────────────── │  → routes → validation         │ ◀─── │  applications │
│                          │      JSON / errors     │  → controllers → error handler │      │  jobs, skills │
└──────────────────────────┘                        └────────────────────────────────┘      │  documents    │
                                                                                            └───────────────┘
```

**How a request flows:** the client attaches the JWT to every API call. The `auth` middleware verifies it and sets `req.userId`, and controllers use that ID to read and write only that user's records. Validation problems return `400`, rate-limit hits return `429`, and unexpected errors go to one central handler that returns `{ "message": "..." }` with no stack trace. The client treats a `401` as "session expired" and logs the user out, so the API never uses `401` for anything except authentication failures.

**Project structure**

```
career-flow/
├── client/
│   ├── src/
│   │   ├── pages/            Home, Jobs, Internships, Applications, Planning,
│   │   │                     Documents, Profile, Settings, Search
│   │   ├── component/        sidebar, topbar, auth modal, job and internship cards
│   │   ├── AuthContext.jsx   session state (user + JWT in localStorage)
│   │   └── api.js            fetch helper: adds the token, handles 401
│   ├── vercel.json           SPA rewrite so deep links work on refresh
│   └── .env.example
├── server/
│   ├── config/               database connection
│   ├── controllers/          auth, applications, documents, jobs, profile, settings, skills
│   ├── routes/
│   ├── middleware/           auth, validate, errorHandler, authRateLimit, upload
│   ├── models/               User, Application, Job, Skill, Document
│   ├── tests/                Jest + Supertest API tests
│   ├── seed.js               sample jobs and internships
│   ├── seedSkills.js         sample skills
│   ├── server.js
│   └── .env.example
├── code0.md                  detailed Code0 log: prompts, plans, what I verified
├── AI-Usage.pdf              the same log with Code0 screenshots
├── UI-Screenshots.pdf        screenshots of the main pages
└── README.md
```

**API overview** (all under `/api`)

| Area | Endpoints | Auth |
|---|---|---|
| Auth | `POST /auth/signup`, `POST /auth/login`, `PUT /auth/password` | password change only |
| Jobs and skills | `GET /jobs`, `GET /skills` | public |
| Applications | `GET /applications`, `GET /applications/stats`, `GET/PUT/DELETE /applications/:id`, `POST /applications` | required |
| Documents | `GET /documents`, `POST /documents`, `GET /documents/:id/file`, `DELETE /documents/:id` | required |
| Profile | `GET /profile`, `PUT /profile` | required |
| Settings | `GET /settings`, `PUT /settings` | required |

## Setup and installation

**You need:** Node.js 18 or newer, and either a local MongoDB or a free MongoDB Atlas cluster.

**1. Clone the repo**

```bash
git clone https://github.com/Keyapandey/career-flow.git
cd career-flow
```

**2. Set up the backend**

```bash
cd server
npm install
```

Copy `.env.example` to `.env` and fill in your values:

| Variable | What it does |
|---|---|
| `PORT` | API port (default `5000`) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | long random string used to sign tokens |
| `CLIENT_ORIGIN` | the one frontend origin allowed by CORS (default `http://localhost:5173`) |
| `TRUST_PROXY` | set to `1` when running behind a proxy such as Render, otherwise `0` |
| `AUTH_RATE_LIMIT_WINDOW_MS` | rate-limit window in ms (default 15 minutes) |
| `AUTH_RATE_LIMIT_MAX` | allowed attempts per window (default 10) |

The server refuses to start, with a clear message, if `JWT_SECRET` or `MONGO_URI` is missing. You can generate a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Load the sample listings and skills (this only replaces the `jobs` and `skills` collections, never your users):

```bash
node seed.js
node seedSkills.js
```

**3. Set up the frontend**

```bash
cd ../client
npm install
```

Copy `.env.example` to `.env`. It sets `VITE_API_URL=http://localhost:5000/api`.

## Running the application

Use two terminals.

```bash
# Terminal 1: API on http://localhost:5000
cd server
npm run dev
```

```bash
# Terminal 2: app on http://localhost:5173
cd client
npm run dev
```

Open http://localhost:5173, create an account and start tracking.

**Run the tests**

```bash
cd server
npm test -- --runInBand
```

The tests run against an in-memory MongoDB, so they never touch a real database or your `.env`. There are 28 passing tests covering signup, login, creating applications, status changes, protected routes, input validation, rate limiting, CORS and settings.

**Production build of the frontend**

```bash
cd client
npm run build
```

**Deployment:** MongoDB Atlas holds the data, Render runs the `server` folder (`npm install` / `npm start`) and Vercel serves the `client` folder with `VITE_API_URL` pointing at the Render API. On Render, `CLIENT_ORIGIN` is set to the Vercel URL and `TRUST_PROXY` to `1`.

## Screenshots

Screenshots of the main pages (Home, Jobs, Internships, Applications and Planning) are in [`UI-Screenshots.pdf`](./UI-Screenshots.pdf).

To try it yourself, open the [live app](https://career-flow-a-863b.vercel.app), sign up with any email, apply to a job and watch it appear in Applications and Planning.

## AI development experience (Code0)

I used the **Code0** VS Code extension for the backend quality work: tests, validation, error handling, security and one feature fix. I treated it like a teammate whose work I had to check. For every task I wrote a specific prompt that included the rules it must follow, read its plan before approving it, let it build on a separate branch, and only merged after I had run the tests and tried the result in the app myself.

**What worked well**
- Reading the codebase and planning. The plan-then-approve step made it easy to catch problems before any code was written.
- Going beyond the prompt in useful ways. In the security task it made successful logins not count towards the rate limit and added a `TRUST_PROXY` setting, which I needed later when deploying behind Render.
- Writing tests alongside every change. I used passing tests as the checkpoint before merging.

**Where I had to step in**
- It ran `npm test` from the wrong folder and then kept retrying the same failing command. I stopped it and redirected it.
- It couldn't fix a Jest-only MongoDB error. I narrowed the problem down with a standalone script, found the cause with help outside Code0, and applied the fix myself.
- It doesn't remember project quirks. My client logs users out on any `401`, so I had to put "never use 401 for validation or rate limits" into every prompt.

The full record, with my exact prompts, the plans, what went wrong and what I verified for each task, is in [`code0.md`](./code0.md) and [`AI-Usage.pdf`](./AI-Usage.pdf).

## Code0 tasks

| # | Task | What I verified myself | Tests after | Commit |
|---|------|------------------------|-------------|--------|
| 1 | **Explain how login works end to end.** Traced the real auth flow through the code. | Tried valid and invalid logins by hand. The "never return 401 for validation" rule I took from this shaped all later prompts. | n/a | none |
| 2 | **Jest + Supertest test suite** with an in-memory MongoDB. | Ran the suite from `server`. Confirmed it never touches my real database. Fixed a Jest-specific driver error by hand. | 7 | `b106c04` |
| 3 | **Input validation and central error handling.** | Read the plan against my rules, uploaded an unsupported file, checked statuses on Applications and Planning, and re-tested login. | 18 | `a3f3c72` |
| 4 | **Security hardening:** helmet, strict CORS, rate limiting, fail-fast env checks, `.env.example`. | Hit the rate limit in the real app (the 11th wrong login shows a clear message and does not log out), and confirmed `.env` is not tracked by Git. | 23 | `e35c60c` |
| 5 | **Wire Settings defaults into the Add Application form**, fixing a mismatch between Settings options and the real values. | Changed the settings, opened the form and confirmed it pre-filled correctly, including with old invalid saved values. | 28 | `1048f85` |

## Known limitations

I would rather list these than hide them.

- **Uploaded files are not permanent.** Documents are stored on the server's disk, and Render's free tier wipes the disk on every redeploy. A production version would use cloud storage such as S3 or Cloudinary.
- **Slow first load.** The free Render instance sleeps when idle, so the first request can take up to a minute.
- **No real notifications yet.** The bell icon in the top bar is a placeholder, and the notification toggles and reminder setting in Settings are saved but don't trigger anything.
- **Listings are seed data.** Jobs and internships come from `seed.js`, not from a live job feed.
- **Tests cover the API only.** The frontend has no automated tests, so I checked the UI by hand.
- **Rate limiting is per IP**, so users behind one shared IP share a limit. CORS also only restricts browsers, not server-to-server requests.
- **The session token lives in `localStorage`**, which is simple but more exposed to XSS than an httpOnly cookie.
- **Not built for a very large number of users yet.** There is no pagination on the jobs and applications lists.

## Possible next steps

- Real notifications and email reminders for follow-up dates.
- Cloud file storage for documents.
- Pagination and search filters on the server side.
- Frontend tests and a CI pipeline that runs the API tests on every push.

## Author

**Keya Pandey**, third-year B.Tech Computer Science student.
GitHub: [@Keyapandey](https://github.com/Keyapandey)