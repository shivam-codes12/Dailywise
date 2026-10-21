# DailyWise — build explainer

DailyWise is a small daily learning app. Its promise is simple: learn one thing you can use today, in about two minutes. The first version teaches everyday maths, such as getting the right change, comparing packs in a shop, splitting a bill, and reading a timetable.

The daily flow is a short lesson, a worked example, and three questions. After submission, users get an explanation for every answer and ten demo points. Points recognise finishing the task, so an incorrect answer is a chance to learn rather than a reason to give up. A daily streak, three milestone badges, and visible upcoming lessons give people reasons to return.

I chose React and TypeScript for the frontend, Tailwind for styling, and a small Express API with MongoDB for persistence. There is no AI call, large image download, external font, or video in the experience. The interface uses short sentences, one question at a time, native form controls, clear tap targets, and no countdown timer. The layout adapts to a narrow phone screen and a larger desktop.

The most deliberate backend choice is how rewards are stored. Each completion is also its reward record. A MongoDB unique index allows one record per guest per date. Points and streaks are calculated from those records, rather than maintained through separate counters that can drift. If someone taps twice, opens two tabs, or retries after a connection failure, the server returns the same saved result. Answer keys and reward calculations stay on the server.

This matters on mobile data. A lost response does not mean the reward was lost: it may already be in the database. The interface waits for confirmation, keeps draft answers locally, and allows a safe retry. It never invents a successful credit. Daily boundaries use a fixed, documented timezone: midnight in Asia/Kolkata.

Reviewers can start as a guest without signing up. The tradeoff is that progress is tied to the browser's thirty-day session. Clearing the cookie or changing browsers creates a different guest. This release uses explicitly labelled demo points with no cash value. A real-money version would need persistent verified identity, stronger abuse controls, account recovery, and a separate payout design.

I kept the scope focused: fourteen reviewed lesson drafts, four core screens, daily points, streaks, badges, and reward history. I left out cash withdrawal, leaderboards, notifications, social features, an admin dashboard, and full offline synchronization so the core loop could be complete and understandable.

Automated checks cover reward races, retries, scoring, guest isolation, date boundaries, and streaks against a real local MongoDB. Browser tests exercise the flow on mobile and desktop, including losing a response after the database saved the completion. The verification file distinguishes completed local checks from any deployment or physical-device checks still needed.

AI disclosure: Codex helped plan the app and generate implementation, styling, lesson drafts, tests, and documentation. Before submitting, I will review the generated work, check the lesson calculations, and describe the parts I changed or verified myself. The application does not use AI at runtime.

Live app: [dailywise-pi.vercel.app](https://dailywise-pi.vercel.app). Repository: [Shivam1tripathi/Dailywise](https://github.com/Shivam1tripathi/Dailywise). This written explainer can be included directly with the submission.
