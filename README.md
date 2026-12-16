# Project 02 – Guest House Management Application (GreenNest)

A full-stack web application with separate **Admin** and **Resident (User)** panels for weekly kitchen
cleaning, washing machine usage, bed vacancy, guest house location, and issue reporting with HR escalation.

> All commands and file paths below are inside the `Project_02_Guest_House_Management` folder.

## Live demo

| | Link |
|---|---|
| Application (Vercel) | https://greennest-guesthouse-frontend.vercel.app |
| API (Render, public status board) | https://greennest-guesthouse.onrender.com/api/public/board |
| Source code | https://github.com/vishakan79/greennest-guesthouse |

The server runs on Render's free plan and sleeps when idle, so the **first request can take about a
minute**. Sign in with the demo credentials below. The demo is public and shared: please do not enter
real personal data.

## Technologies

| Layer | Used |
|---|---|
| Backend | Java 17, Spring Boot 3.5 (Web, Data JPA, Validation, Security, Mail), Maven |
| Database | H2 file locally; PostgreSQL (Neon) when deployed |
| Frontend | React 19 (JavaScript), Tailwind CSS 3, React Router, Phosphor icons|
| Design | Geist font and Phosphor two-tone icons (both bundled); pine green theme with light and dark mode |
| Build | webpack 5 and Babel (pure JavaScript, no native build binaries) |

## Run

**Needs:** JDK 17 or newer. Internet on the first run (Maven downloads dependencies).

* Windows: double-click `run.bat`
* macOS / Linux: `./run.sh`

Then open **http://localhost:8080**. The React app is already built into the backend, so Node.js is not
needed to run it. To reset the demo data, stop the app and delete `backend/data` (uploaded photos are stored in the database too).

### Frontend development (optional, Node 22+)

```
cd frontend
npm install
npm run dev      # http://localhost:5173, proxies /api to port 8080
npm run build    # writes the production build into backend/src/main/resources/static
```

## Demo credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@greennest.test | Admin@123 |
| Resident | priya@greennest.test (has this week's cleaning) | User@123 |
| Resident | arun@greennest.test | User@123 |

Also `karthik@`, `divya@`, `rahul@greennest.test` (password `User@123`).
Each login page has one-click buttons for its demo accounts. Each browser tab keeps its own session, so
open a **new tab** (not "duplicate tab") to use a second account side by side.

## 3-minute demo script

1. Tab 1: Priya → Laundry → **Start Using**. Tab 2: Arun sees Priya's name and start time, and has no Start button.
2. Priya → Cleaning → **Start cleaning** → upload a photo → submit. Admin → **Verify** → Approve.
3. Priya → Issues → **Raise issue** with a photo. Admin → Issues → **Forward to HR** → record the reply → **Mark Resolved**.
4. Priya sees the new status and the full timeline.

## API testing (Postman)

The collection [`postman/GreenNest_API.postman_collection.json`](Project_02_Guest_House_Management/postman/GreenNest_API.postman_collection.json)
covers the REST API in 42 ordered requests. Import it into Postman and send them in number order: the
login tokens and record IDs are saved automatically. `baseUrl` points to the live Render server, so
running it adds sample records to the demo data. For requests 24 and 31, choose a photo under
**Body → form-data**.

**Admin login**
![Admin login returns 200 with a token and the user](Project_02_Guest_House_Management/postman/screenshots/01-login-admin.png)

**Resident login**
![Resident login returns 200](Project_02_Guest_House_Management/postman/screenshots/02-login-resident.png)

**Start the washing machine**
![Washing machine shows in use by Priya with the start time](Project_02_Guest_House_Management/postman/screenshots/03-washing-start.png)

## Implemented features

**Light and dark mode** – switch on every screen; the choice is remembered.

**Home pages** – residents get a task list (cleaning, laundry, report a problem, beds, location); the admin gets a "needs your attention" list plus the house figures.

**Front page** – product landing page with a live, anonymous status bar (beds free, washing machine, next cleaning) and separate **Resident** (`/login/resident`)
and **Admin** (`/login/admin`) sign-in pages. The server rejects an account used on the wrong page.

**Resident sign-up** (`/register`) – a resident creates an account with name, employee ID, department,
email, mobile and password. It cannot sign in until the admin approves it (Users → Approve or Reject).

**Resident panel** – dashboard; weekly cleaning schedule with start, photo submission and "request an
earlier day"; live washing machine start/release; bed availability with search and filter; location with
map and directions; raising issues with category, date/time and optional photo; own issue history.

**Admin panel** – dashboard counts; add / edit / activate / deactivate users; weekly schedules,
reassign and reschedule, approve change requests, verify photo proof; machine status, history and force
release; add / assign / vacate beds; issue workflow, HR email, HR response and resolution; edit location.

### Business rules (enforced on the server)

* One cleaning per week; no past dates; only the assignee can start or submit.
* A change request must be for an earlier day, and needs admin approval.
* The machine is claimed with one conditional `UPDATE`, so simultaneous starts give exactly one winner.
* A resident can hold one bed; an occupied bed cannot be assigned again.
* Issue status follows a fixed workflow: Submitted → Under Review → Forwarded to HR → In Progress → Resolved → Closed
  (steps can be skipped where it makes sense; see `IssueStatus.java`).
* Deactivating a user signs them out and frees their bed and washing machine.

### Security

BCrypt password hashes, random bearer tokens (stored hashed, expire in 12 hours), role checks on every
`/api/admin/**` call, residents see only their own issues, and uploads are checked by file content and size.

## Verified before submission

Login and role checks; shared washing machine state between two residents; cleaning change request,
photo submission and admin verification; schedule create and reassign; the full issue flow through HR
email, response, resolution and closure; user add, search, edit, deactivate and activate; bed add,
assign, vacate and filter; location edit; and layouts from 360 px to desktop width.

## Simulations and limitations

* **HR email is simulated** by default: it is saved and shown inside the issue (with the photo). Set the
  `spring.mail.*` values in `application.properties` to send real email; that path has not been tested
  against a live SMTP server.
* **The washing machine is not connected to hardware**; its state is what residents report.
* Live updates use polling every 3 seconds, not WebSockets.
* The guest house name, address, coordinates, people and phone numbers are sample data.
* The map (OpenStreetMap) needs an internet connection.
* Not included: password self-reset, pagination, and automatic weekly rota generation. A deactivated
  user's upcoming cleaning must be reassigned by the admin.

## Project structure

Both sides are organised by feature.

```
backend/src/main/java/com/greennest/guesthouse/
  bed/  cleaning/  washing/  issue/  user/  house/  dashboard/  publicinfo/  security/  files/
      controller/   REST endpoints
      service/      business rules
      repository/   database access
      entity/       JPA entities and enums
      dto/          request and response objects
  common/exception/   error handling
  config/             application setup and demo data

frontend/src/
  api/  context/  hooks/  utils/
  components/         shared UI (buttons, forms, modal, app shell)
  features/           landing, auth, dashboard, users, cleaning, washing, beds, issues, location
```

A folder has only the layers its feature needs (for example, the dashboard stores nothing, so it has no entity).

## Deployment (Vercel + Render + Neon)

The browser only talks to Vercel. Vercel forwards `/api/*` to the Java server on Render, which stores
everything, photos included, in PostgreSQL on Neon.

| Part | Host | Settings |
|---|---|---|
| Frontend | Vercel | Root Directory `Project_02_Guest_House_Management/frontend`; rewrites are in `vercel.json` |
| Backend | Render (Docker, Singapore) | Root Directory `Project_02_Guest_House_Management/backend` |
| Database | Neon PostgreSQL (Singapore) | Tables and demo data are created on first start |

Backend environment variables on Render (never committed to the repository):

* `DB_URL` = `jdbc:postgresql://<neon-host>/neondb?sslmode=require`
* `DB_USERNAME` = `neondb_owner`
* `DB_PASSWORD` = the Neon password

A push to `main` redeploys automatically. To use a different backend, change the URL in
`frontend/vercel.json`.

### Deployment screenshots

**Vercel: frontend in production**
![Vercel shows the production deployment as Ready](Project_02_Guest_House_Management/docs/screenshots/vercel-overview.png)

**Render: backend live**
![Render deploy log ending with the service live](Project_02_Guest_House_Management/docs/screenshots/render-live.png)

**Render: environment variables (values hidden)**
![Render environment variables with masked values](Project_02_Guest_House_Management/docs/screenshots/render-env.png)

**Neon: PostgreSQL monitoring**
![Neon monitoring page showing the database active](Project_02_Guest_House_Management/docs/screenshots/neon-monitoring.png)
