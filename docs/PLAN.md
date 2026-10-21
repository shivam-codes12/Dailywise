# DailyWise implementation plan

Status: implemented locally on 21 October 2026. React/TypeScript/Tailwind UI, Express/MongoDB API, fourteen lessons, reward history, streaks, and badges are complete. See docs/VERIFICATION.md for checks. Public deployment and remote repository setup remain pending configuration.

## Product and scope

DailyWise helps someone learn one useful everyday maths skill in about two minutes. Each day has a short lesson, three multiple-choice questions, explanations, and a completion reward.

The first release covers change, comparing unit prices, splitting bills, simple discounts, quantities, and time. Use short English sentences and concrete examples. Seed fourteen lessons with three reviewed questions each; rotate the lessons on a documented schedule without a cron job.

The submission is a learning prototype. Points have no cash value, and this must be visible in the app.

### Core daily loop

1. Open Today and continue as a guest.
2. Read a short lesson and one worked example.
3. Answer three questions, one at a time, with no countdown timer.
4. Submit the answers for server validation and scoring.
5. See the score, correct answers, explanations, and confirmed reward.
6. Return tomorrow for the next daily lesson.

### Reward rules

- A completed daily challenge earns 10 demo points, including when answers are wrong. The score gives learning feedback; the fixed reward encourages participation.
- Award at most once per guest and calendar day.
- Refreshing, opening another tab, or retrying a submission cannot create another reward.
- Reopening a completed day shows its saved result and explanations.
- Use Asia/Kolkata for daily boundaries and streaks, and display the reset timezone clearly.
- Count consecutive completed calendar days. An unfinished current day preserves yesterday's streak until the current day ends; a missed full day resets the current streak.
- Compute longest streak and total completed days from saved completions.
- Three badges: first completion, three-day streak, and seven-day streak. Badges carry no extra points.

## Technology choices

| Concern     | Choice                                                               | Reason                                                                 |
| ----------- | -------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Frontend    | React, TypeScript, Vite                                              | Matches the requested stack and produces a small static frontend.      |
| Styling     | Tailwind CSS with shared theme tokens and reusable React components  | Keep spacing, colours, typography, and responsive layouts consistent.  |
| Routing     | React Router                                                         | Clear Today, Learn, Result, and Progress routes.                       |
| Client data | Native fetch and React state                                         | The first release has few requests and needs little shared state.      |
| Backend     | Node.js, Express, TypeScript                                         | A small, familiar REST API with separately testable application logic. |
| Validation  | Zod                                                                  | Validate incoming data and keep API contracts explicit.                |
| Database    | MongoDB Atlas, official Node.js driver                               | Durable lesson and completion storage with explicit indexes.           |
| Tests       | Vitest, Supertest, isolated MongoDB test database                    | Test reward correctness, date boundaries, and API behavior.            |
| Hosting     | Vercel static frontend and Node function adapter; Atlas Free cluster | Aim for one public origin, with the frontend calling /api.             |

Keep the Express application independent of its local listener and deployment adapter. Verify the frontend/API routing with an early deployed health endpoint before building the full UI. Do not use an experimental hosting feature for this project.

Vercel Hobby is intended for personal, non-commercial projects; this portfolio prototype is the planned use. Confirm account availability and plan eligibility before provisioning. MongoDB Atlas credentials and network access must be configured before live database verification. Reuse the MongoDB client across warm requests and keep its connection pool small.

## Screens and interaction states

| Screen   | Content and actions                                                                                                 |
| -------- | ------------------------------------------------------------------------------------------------------------------- |
| Today    | Daily topic, two-minute estimate, 10-point reward, current streak, points total, Start/Continue/View result button. |
| Learn    | Short lesson, worked example, three questions, question progress, large answer buttons, Back/Next/Submit.           |
| Result   | Score, per-question explanations, confirmed reward, streak change, link to Progress.                                |
| Progress | Current and longest streaks, completed-day calendar, three badges, dated reward history.                            |

Guest creation should be quiet and require no form. Explain that progress belongs to this browser and can be lost if its session cookie is cleared.

Use a warm, simple visual direction: cream background, deep green primary actions, dark text, and restrained amber reward accents. Use system fonts and small SVG icons. Prefer a narrow reading column, large tap targets, visible focus, and text labels alongside icons. Respect reduced-motion settings.

Required states:

- Initial loading, empty progress, and useful API error messages.
- Unanswered question and disabled submit while a request is pending.
- Expired daily challenge with a clear route back to today's lesson.
- Lost connection during submission: retain answers and offer a safe retry.
- Server saved the reward but the response was lost: retry returns the saved result.
- Refresh during a challenge: restore a local draft for the same guest and challenge date.
- A completed challenge opened in another tab: show the existing completion.

Only confirmed server data may increase the displayed points or streak. Store only the in-progress answers locally; MongoDB owns completed progress. Full offline completion and background synchronization are outside the first release.

## Backend and database design

Use three collections.

### guests

- _id
- sessionTokenHash, with a unique index
- createdAt
- expiresAt

Create a cryptographically random opaque session token and store only its hash. Send the token in an HttpOnly, SameSite=Lax cookie, with Secure enabled in production. Check expiry in the API. Derive the guest ID from the session rather than accepting it from the request body. Protect mutation routes with same-origin checks.

Guest identity is suitable for a demo, but clearing cookies can create a new identity. This release does not provide real-money identity verification, account recovery, or protection against one person creating multiple guest identities.

### lessons

- _id and immutable version
- rotationIndex, with a unique index
- topic, title, short lesson, worked example
- questions: stable question ID, prompt, choices, correct choice ID, explanation

The public challenge response excludes correct answers and explanations until submission. Keep published lesson versions stable so saved results stay consistent. The seed command creates the indexes and upserts the content idempotently; it must not erase user progress.

### completions

- _id
- guestId
- challengeDate, a server-issued YYYY-MM-DD date in the product timezone
- lessonId and lessonVersion
- submitted answers
- score and question count
- pointsAwarded: 10
- completedAt, a UTC timestamp

Create a unique compound index on (guestId, challengeDate). Each completion is also the reward ledger entry. Calculate the points balance, streaks, and badges from these entries instead of updating separate balance or streak fields.

This design makes one successful insert the durable completion and reward event. If a concurrent insert hits the unique index, load and return the saved completion. Do not use an application-only 'check then insert' as the duplicate guard. A new guest/day submission uses the server's current challenge; do not trust client-supplied scores, points, dates, or lesson selection.

For an already completed date, a retry may return that saved completion after midnight. A first submission for an expired date receives a clear challenge-expired response. Document this rule and test it.

### API routes

| Method and path       | Behavior                                                                           |
| --------------------- | ---------------------------------------------------------------------------------- |
| GET /api/health       | Minimal deployment health response, with no secrets.                               |
| POST /api/session     | Create or resume the guest session.                                                |
| GET /api/today        | Return server date/reset time, lesson, questions, and any saved completion.        |
| POST /api/completions | Validate three answers, calculate score, insert once, and return the saved result. |
| GET /api/progress     | Return points, streaks, badges, completed dates, and reward history.               |

Validate exactly one recognised choice for each of the three expected question IDs. Reject missing, extra, and duplicate question IDs. Return consistent, readable errors. Use no-store for responses containing guest progress; do not put database credentials or answer keys into the client bundle. Persist expiry and retry checks on the server rather than relying on the browser clock.

## Repository structure

The current layout separates the frontend and backend:

```text
Dailywise/
  client/
    src/
      components/
      context/
      pages/
      services/
      utils/
      App.tsx
      main.tsx
      index.css
    public/
    package.json
  server/
    src/
      config/
      controllers/
      data/
      middleware/
      models/
      routes/
      services/
      utils/
      validators/
      app.ts
      server.ts
    scripts/seed.ts
    tests/
    .env.example
    package.json
  shared/types.ts
  api/index.ts
  scripts/
  tests/e2e/
  docs/
  package.json
  README.md
```

Run one install and the common commands from the root. Each workspace lists its own dependencies. The server reads configuration from `server/.env`; local MongoDB files live in `server/.data/mongo`. The client build goes to `client/dist`. The API adapter stays at the root for Vercel.

## Delivery sequence and time budget

Target about 5 hours 30 minutes of active build effort. Account setup or deployment troubleshooting may require additional time; record actual effort honestly.

| Step | Work                                                                                            | Target | Completion checkpoint                                   |
| ---- | ----------------------------------------------------------------------------------------------- | ------ | ------------------------------------------------------- |
| 1    | Scaffold, local scripts, env example, Mongo connection, health endpoint, early deployment check | 35 min | Frontend and API run; deployed API can reach Atlas.     |
| 2    | Lesson content, seed command, collections, indexes, guest session                               | 40 min | Repeatable seed; guest can fetch today's lesson.        |
| 3    | Submission, score, duplicate prevention, progress, streaks                                      | 60 min | A real completion is stored once and returned on retry. |
| 4    | Responsive Today, Learn, Result, Progress screens                                               | 85 min | Complete daily flow works from a phone-sized viewport.  |
| 5    | Reward/date tests and network/mobile verification                                               | 60 min | Critical correctness and recovery checks pass.          |
| 6    | Final deployment, README, explainer, AI disclosure                                              | 50 min | Public link and repository are ready to submit.         |

Build the complete loop before adding badges or visual flourishes. If time gets tight, simplify the calendar to a seven-day strip and keep badge presentation minimal. Keep reward correctness, explanations, and readable mobile interaction in scope.

## Verification and acceptance criteria

- New guest completes today's lesson and receives exactly 10 points.
- Incorrect answers receive useful explanations and the documented completion reward.
- Sequential retries, parallel requests, and two browser tabs produce one completion and one reward.
- A lost response followed by retry returns the original score and reward.
- Invalid question IDs, invalid choices, client-supplied reward amounts, and unauthenticated requests cannot grant points.
- Guest A cannot read or submit as guest B by changing request fields.
- Tests use an injected clock to cover same-day repetition, yesterday's active streak, a missed day, midnight, month/year changes, and longest streak.
- Integration tests use a clearly isolated test database and never erase deployment data.
- Refresh preserves the current draft and confirmed progress comes back from MongoDB.
- A database failure does not display a successful reward.
- The UI works at 360px width, with keyboard navigation, readable contrast, and no horizontal scrolling.
- Check an actual phone when available, plus a throttled mobile browser session. Record any hardware verification limitation.
- Run type checking, critical tests, and a production build. Check client bundle size and investigate avoidable heavy dependencies.
- The public URL opens without a reviewer login, works through the API, and supports refreshed deep links.
- The README lets another developer clone, configure MongoDB, seed, run, test, and build the app.

## Submission materials

README: project purpose, prerequisites and supported runtime, exact setup commands, required environment variables, Atlas/network configuration, seed instructions, scripts, reward rules, timezone, guest identity limitations, architecture, tests, deployment, and AI assistance.

Explainer: a short written walkthrough or a 2-3 minute script covering the user problem, the daily learning loop, mobile/language decisions, the reward-record design, tested failure cases, and deliberate scope cuts. Explain exactly how AI helped and what was reviewed manually.

Final handoff: public live link, repository URL, and explainer link/file. Confirm that the repository is accessible to the reviewers. The provided email does not establish its original received date, so the submission deadline must be checked from the email itself.

## Outside the first release

Cash redemption, payments, competitive leaderboards, referrals, social feeds, password accounts, push notifications, an admin dashboard, AI-generated lessons, and full offline synchronization.

Optional later additions are more lesson categories, account recovery, localisation, and spaced review of missed questions.

## Verified reference documentation

Checked on 19 October 2026; recheck hosting availability when deploying.

- [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite)
- [Vercel Functions quickstart](https://vercel.com/docs/functions/quickstart)
- [Node.js runtime](https://vercel.com/docs/functions/runtimes/node-js)
- [Vercel Hobby plan](https://vercel.com/docs/plans/hobby)
- [MongoDB Atlas Free clusters](https://www.mongodb.com/docs/atlas/tutorial/deploy-free-tier-cluster/)
- [MongoDB atomicity and unique indexes](https://www.mongodb.com/docs/manual/core/write-operations-atomicity/)
