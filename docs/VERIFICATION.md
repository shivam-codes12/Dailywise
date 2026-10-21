# DailyWise verification

Checked locally on 21 October 2026 using Node.js 22.20.0 on Windows. Browser checks used the configured MongoDB Atlas `dailywise` database; API integration tests and the production smoke check used their own isolated MongoDB processes.

## Confirmed checks

| Check                            | Result                            | Evidence                                                                                                                                                          |
| -------------------------------- | --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TypeScript and production build  | Passed                            | `npm run build` type checks frontend, API, shared contracts, scripts, and tests, then builds Vite assets.                                                         |
| Calendar and API tests           | 27 passed                         | `npm test`: 9 calendar tests and 18 API integration tests.                                                                                                        |
| Mobile and desktop browser flows | 4 passed                          | `npm run test:e2e`, Chromium at 360×800 and 1440×1000.                                                                                                            |
| MongoDB Atlas persistence        | Passed                            | Fourteen seeded lessons, saved guest and completion, verified server score, one ten-point reward after a retry, and progress restored with only the guest cookie. |
| Public Vercel deployment         | Passed                            | Frontend and API accessible without a Vercel login; all four mobile/desktop tests and six accessibility scans passed against the production origin.               |
| Accessibility scans              | No violations found in six states | `npm run test:a11y`, axe WCAG 2 A/AA and WCAG 2.1 AA tags on Today, Progress, About, lesson intro, question, and Result.                                          |
| Visual inspection                | Completed                         | Desktop and 360px screenshots of the five principal screen states; no horizontal overflow or page script errors in the screenshot walkthrough.                    |
| Production flow                  | Passed                            | `npm run test:production` starts the actual production entrypoint with built assets and a separate MongoDB, completes a lesson, and reloads `/progress`.          |
| Production session flags         | Passed                            | Secure, HttpOnly, SameSite=Lax cookie observed in the browser.                                                                                                    |
| Simulated constrained device     | Full flow passed                  | 4× CPU slowdown, 200 KiB/s download, 80 KiB/s upload, 150ms latency. Lesson action available in about 5.2 seconds in the latest local run.                        |
| Third-party resources            | None observed                     | Production smoke test observed zero external resource requests.                                                                                                   |

The production JavaScript is approximately 97.4 kB gzipped, plus 7.0 kB gzipped CSS. Hosting compression/cache settings affect actual transfer. The local production smoke server transferred approximately 345.3 kB without compression middleware. The timing above is a single simulated measurement, not a physical-device benchmark or Lighthouse score.

## Reward and recovery evidence

Integration tests launch their own temporary MongoDB, use generated test databases, and never use the configured Atlas database. They cover:

- Twelve concurrent submissions create one completion and exactly ten points.
- Retries return the original score and reward even when later answers differ.
- The browser test lets a submission reach MongoDB, then drops its response. A retry still produces one ten-point history entry.
- Wrong answers earn the documented completion reward and receive explanations.
- Unknown choices, duplicate questions, missing answers, and client-supplied scores, points, or guest IDs are rejected.
- Guest history is isolated; expired sessions and cross-origin mutations are rejected.
- First submissions for expired days are rejected, while previously saved results remain recoverable after midnight.
- New days earn a new reward, repeated seeds preserve progress, and database failures never produce confirmed completion responses.

Calendar tests cover IST midnight, month/year boundaries, leap days, duplicates, yesterday's active streak, a missed full day, and longest previous streaks.

## Issues resolved during verification

- Development proxy origin mismatch: the API now uses an explicit localhost frontend origin in development.
- Radio inputs now span their full answer card so pointer selection and keyboard interaction work reliably.
- Low-contrast calendar dates, badge labels, and helper text were darkened. All six states passed the subsequent scans.
- The mobile question layout was tightened while keeping answer targets above 44 pixels.

## Remaining checks

- A physical low-end Android phone and carrier data connection have not been tested. Browser simulation does not establish real-device performance.
- Automated accessibility scans find only some issues; manual assistive-technology testing and the applicant's final code/content review remain outstanding.

Screenshots and traces are in ignored `artifacts/` and `test-results/` directories. No credentials or session tokens are included in this report.

## Structure refactor

The frontend now lives under `client/`; the backend lives under `server/`. Routes, controllers, services, models, validation, and middleware have named folders. The root npm scripts still run the full app. Database configuration moved to `server/.env`, and the existing local database moved to `server/.data/mongo`. See the root README for the current directory map.

After this refactor, all 27 backend tests, four browser tests, six accessibility scans, the TypeScript/production build, and the actual production-entrypoint walkthrough passed again. The root development command was also started successfully with the preserved local MongoDB data.

## Atlas verification

After configuring Atlas, the development server was restarted and connected to `dailywise`. All 27 backend tests, four browser tests, six accessibility scans, the production build, and the production walkthrough passed again.

A separate browser walkthrough queried Atlas directly to confirm the guest and completion were stored, the score matched the server's answer key, and the unique `(guestId, date)` index was present. Repeating the submission returned the original completion and kept the balance at ten points. A new browser context with the same guest cookie and empty local storage restored one completed lesson, ten points, a one-day streak, and the first badge.

The sanitized result is saved in ignored `artifacts/atlas-verification.json`, with mobile screenshots in `artifacts/atlas-mobile-today.png` and `artifacts/atlas-mobile-progress.png`. Browser checks against the development server create test guest and completion records in its configured database; the API integration tests and production smoke check remain isolated.

The public source repository is [Shivam1tripathi/Dailywise](https://github.com/Shivam1tripathi/Dailywise). Local credentials, MongoDB data, dependencies, screenshots, and test artifacts are excluded from Git. The unrelated Flow Director files are preserved in the sibling `Dailywise-extras` folder.

## Public deployment

The production app is [dailywise-pi.vercel.app](https://dailywise-pi.vercel.app). Vercel serves the built React frontend and the Express API from the same origin, with Node.js 22 and the API in Mumbai (`bom1`). Atlas reports its database region as AWS `AP_SOUTH_1`. The GitHub repository is connected to Vercel, and pushes to `main` deploy automatically. Production credentials are stored in Vercel environment variables, with the MongoDB URI marked secret.

Verification on 21 October 2026 confirmed:

- Anonymous requests to `/`, `/api/health`, `/progress`, and `/about` returned HTTP 200. The health endpoint returned JSON from the API.
- All four browser tests passed against the production origin, including saved drafts, a lost submission response, retries, reward history, and refreshed page links.
- Six production screen states passed the automated accessibility scans.
- A separate mobile walkthrough confirmed the deployed guest and completion directly in Atlas, verified scoring against the stored answer key, and observed exactly one completion and ten points after a retry.
- A fresh browser context with only the guest cookie restored the saved points, one-day streak, and first badge. Production cookies had Secure, HttpOnly, and SameSite=Lax enabled.
- A mutation with an untrusted Origin returned HTTP 403. No page script errors or horizontal overflow occurred in the mobile walkthrough.

The first live browser run exceeded the tests' original five-second readiness limit while requests were still loading. The API initially ran in the US while Atlas was in Mumbai. The deployment was changed to Mumbai, and browser assertions now allow fifteen seconds for network requests. All four tests passed after those changes.

Set `BASE_URL=https://dailywise-pi.vercel.app` in the shell before running `npm run test:e2e`, `npm run test:a11y`, or `npm run screenshots` to target production. These checks create test guest and completion records. The sanitized direct-Atlas result is saved in ignored `artifacts/deployed-verification.json`, with mobile screenshots in `artifacts/deployed-mobile-today.png` and `artifacts/deployed-mobile-progress.png`.
