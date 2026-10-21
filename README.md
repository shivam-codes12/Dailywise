# DailyWise

A small daily learning app built with React, TypeScript, Tailwind CSS, Express, and MongoDB.

**Live app:** [dailywise-pi.vercel.app](https://dailywise-pi.vercel.app)

Read a short everyday maths lesson, answer three questions, and earn one daily reward. The app includes points, streaks, badges, saved drafts, and reward history. All points are demo points with no cash value.

## Quick start

Use Node.js 22 (22.12 or newer) and run these commands from the project root:

```sh
git clone https://github.com/Shivam1tripathi/Dailywise.git
cd Dailywise
npm ci
npm run dev
```

Open **http://localhost:5173**. One command starts the React client on port 5173 and the API on port 3001.

Without a MongoDB URI, development starts a real local MongoDB automatically, seeds fourteen lessons, and saves progress in `server/.data/mongo`. The first install/run needs internet access to download MongoDB. Run one development server per checkout; stop it with Ctrl+C.

## Project structure

```text
Dailywise/
├── client/                    React frontend
│   ├── public/                Static assets, such as the favicon
│   ├── src/
│   │   ├── components/        Reusable UI and illustrations
│   │   ├── context/           Guest session and shared app state
│   │   ├── pages/             Today, Learn, Result, Progress, About
│   │   ├── services/          HTTP requests to the API
│   │   ├── utils/             Browser date helpers
│   │   ├── App.tsx            Layout and page routes
│   │   ├── main.tsx           React entry point
│   │   └── index.css          Tailwind theme and shared styles
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
├── server/                    Express backend
│   ├── src/
│   │   ├── config/            Database connection, environment, paths
│   │   ├── controllers/       Handle HTTP requests and responses
│   │   ├── data/              Lesson content and database seeding
│   │   ├── middleware/        Guest auth, origin checks, error handling
│   │   ├── models/            MongoDB document types and collections
│   │   ├── routes/            API URLs and their controllers
│   │   ├── services/          Lessons, scoring, rewards, streaks, sessions
│   │   ├── utils/             API error class
│   │   ├── validators/        Request payload validation
│   │   ├── app.ts             Configure Express and register routes
│   │   └── server.ts          Start the API or production server
│   ├── scripts/seed.ts        Seed a configured MongoDB database
│   ├── tests/                 API integration and calendar tests
│   ├── .env.example
│   └── package.json
├── shared/types.ts            API types used by client and server
├── api/index.ts               Vercel deployment adapter
├── tests/e2e/                 Whole-app mobile and desktop tests
├── scripts/                   Accessibility, screenshot, production checks
├── docs/                      Explainer, build plan, verification notes
├── package.json               Commands that run both workspaces
└── vercel.json                Hosting configuration
```

The client and server each list their own dependencies. npm workspaces lets one `npm ci` at the root install both. You do not need to install each folder separately.

### Where to make changes

| Change                          | Start here                                  |
| ------------------------------- | ------------------------------------------- |
| Edit a screen                   | `client/src/pages/`                         |
| Change reusable UI              | `client/src/components/`                    |
| Adjust colours or shared styles | `client/src/index.css`                      |
| Change a frontend request       | `client/src/services/api.ts`                |
| Add or inspect an API endpoint  | `server/src/routes/api.routes.ts`           |
| Change scoring or rewards       | `server/src/services/completion.service.ts` |
| Change streak rules             | `server/src/services/calendar.service.ts`   |
| Edit lesson content             | `server/src/data/lessons.ts`                |
| Change database setup           | `server/src/config/database.ts`             |
| Update the API response types   | `shared/types.ts`                           |

A request follows **route → controller → service → MongoDB collection**. Controllers deal with HTTP; services contain the learning and reward rules. `app.ts` stays small. The backend uses the official MongoDB driver, so models describe documents and collections rather than Mongoose schemas.

## MongoDB configuration

Your database settings belong in **`server/.env`**. Copy `server/.env.example` there if the file is missing, then edit it locally:

```env
MONGODB_URI=<your MongoDB connection string>
MONGODB_DB=dailywise
PORT=3001
APP_ORIGIN=http://localhost:5173
```

For Atlas, create an application database user and configure network access for the connecting environment. Never commit the connection string or prefix it with `VITE_`.

```sh
npm run seed
npm run dev
```

Seeding creates indexes and inserts missing lessons without deleting progress. Development seeds automatically. Restart after changing `server/.env`. The environment file is resolved from the server package, so root commands and workspace commands read the same settings.

For a phone on the same Wi-Fi, use Vite's printed Network URL. Set `APP_ORIGIN` to that exact URL and restart. Switch it back when using localhost.

## Commands

Run these from the project root:

| Command                   | Purpose                                                               |
| ------------------------- | --------------------------------------------------------------------- |
| `npm run dev`             | Start client and server together.                                     |
| `npm run build`           | Type check everything and build `client/dist`.                        |
| `npm start`               | Serve the production frontend and API together; requires MongoDB.     |
| `npm run seed`            | Seed the database configured in `server/.env`.                        |
| `npm test`                | Run calendar and real-MongoDB API tests.                              |
| `npm run typecheck`       | Check both workspaces and root tooling.                               |
| `npm run test:e2e`        | Run mobile and desktop browser flows against the dev server.          |
| `npm run test:a11y`       | Scan all screens with axe against the dev server.                     |
| `npm run test:production` | Check built assets, production cookies, and a throttled browser flow. |
| `npm run screenshots`     | Save screenshots under ignored `artifacts/`.                          |
| `npm run format:check`    | Check source formatting.                                              |

You can also start one side with `npm run dev --workspace client` or `npm run dev --workspace server`.

Browser checks require `npx playwright install chromium`. Start `npm run dev` in another terminal before E2E, accessibility, or screenshot commands. The production smoke check uses port 3002 and its own temporary MongoDB; it needs a completed build. API tests never use or delete your Atlas data.

To run the browser, accessibility, or screenshot checks against a deployed site, set `BASE_URL` to its HTTPS origin. These checks create guest and completion records in the target app's database.

## Rewards and guest sessions

- A completed lesson earns 10 demo points, even if an answer is wrong. The score provides feedback; the reward recognises participation.
- One guest can earn once per calendar day. Days reset at midnight **Asia/Kolkata** (IST).
- Consecutive completed days extend the streak. Missing a full day resets the current streak; total points and longest streak remain.
- Badges recognise the first lesson and three- and seven-day streaks, without extra points.
- Each completion is also its reward record. A unique MongoDB index on `(guestId, date)` prevents duplicates. Points and streaks are calculated from saved completions.
- Scoring stays on the server. The client waits for confirmation and can safely retry a lost response.
- A random guest token is held in an HttpOnly, SameSite=Lax cookie, with Secure enabled in production. Only its hash is stored in MongoDB. Sessions last 30 days.

Clearing cookies, changing browsers, or session expiry creates a new guest. There is no account recovery or protection against one person creating multiple guests. This prototype has no cash redemption. In-progress answers are saved on the device; confirmed progress is saved in MongoDB.

## Deployment

Keep the Vercel project root at the **repository root**, not `client/`. The included configuration builds `client/dist` and sends `/api/*` to the Node adapter in `api/index.ts`.

1. Configure and seed an Atlas database.
2. Import the repository into Vercel and use the committed build command/output directory.
3. Set `MONGODB_URI`, `MONGODB_DB`, and `APP_ORIGIN` (the exact public HTTPS origin) in the deployment environment.
4. Use Node.js 22 and a function region near the database when available.
5. Verify guest entry, completion, retries, cookies, and refreshed page links on the public URL. Make sure reviewers can open it without deployment protection.

For another Node host, install dependencies, build, set the MongoDB variables and public `APP_ORIGIN`, then run `npm start`. The production server serves `client/dist` and the API from one origin. Local environment files, database storage, and generated test artifacts are ignored by Git and excluded from deployment.

The deployed frontend and Express API share [dailywise-pi.vercel.app](https://dailywise-pi.vercel.app). The API runs in Mumbai (`bom1`), in the same region as Atlas, on Node.js 22. Production environment variables are configured in Vercel; the connection string is a server-only secret. Pushes to `main` trigger a production deployment through the connected GitHub repository.

Vercel Hobby is for eligible personal, non-commercial projects. The public repository is [Shivam1tripathi/Dailywise](https://github.com/Shivam1tripathi/Dailywise).

## Submission documents

- [Written explainer](docs/EXPLAINER.md)
- [Verification results and limits](docs/VERIFICATION.md)
- [Build plan](docs/PLAN.md)

Codex assisted with planning, implementation, the structure refactor, styling, SVG art, lesson drafts, tests, and documentation. The applicant should review the generated code and lesson calculations before submission. The running app makes no AI requests.
