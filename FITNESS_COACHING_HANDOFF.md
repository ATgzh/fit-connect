# Fitness coaching app | Handoff for Codex on macOS

## Start here

I'm Amlake, a software engineer building a mobile coaching app as a startup experiment and a way to practice backend and mobile engineering. I work out and will use it myself. I want to understand the code, explain the design in interviews, and put a working demo in front of fitness creators. I prefer simple explanations and small, testable changes.

This document captures a planning conversation. No fitness app code, brand name, repository, credentials, or deployed services were confirmed in that conversation. Inspect my actual Mac project before making changes. This is separate from Steady, my investing project. If the selected folder is Steady or an unrelated project, leave it untouched and ask me to open the fitness project folder. Read relevant AGENTS.md files, the README, package manifests, existing project notes and Git status. Keep my work intact. Reuse what's already there.

**Your first task is to implement the local workout demo in Milestone 1.** Briefly describe the plan, then code and test it. If it already works, verify it and tackle the first missing acceptance check. If all checks pass, report that and identify the next milestone. Work on one milestone at a time. Treat my current instructions and the actual project as the source of truth.

## The product

A fitness creator should be able to publish coaching content as easily as posting a short vertical video. A client at the gym should immediately know what to do, see how to do it, and record a set with very little typing. The familiar swipe gesture is useful for navigating exercises. During a workout, the client controls the pace and follows a finite sequence.

Start with independent coaches who already sell programs through DMs, PDFs, spreadsheets or group chats. They can invite existing clients. A public recommendation algorithm is unnecessary for the pilot. Test whether this experience saves enough work for a coach to switch and whether clients keep using it. These are hypotheses. No paying customers or performance results have been established.

### A concrete example

A coach records a short portrait clip of a bench press, gives it a title, sets three sets of ten with 90 seconds of rest, and saves it for reuse. They combine that clip with two others in a Push Day workout and assign it to a client. The client opens Today and taps Start. They see a looping demonstration, set 1 of 3, ten target reps, and their previous weight if available. They can adjust actual reps and weight, then tap Complete set. The rest timer starts, the next step is visible, and they can skip rest. If a machine is busy they can preview another exercise without losing their place. At the end, both people can see what was completed. Later the client can attach a private form video to that exercise for their coach to review.

### Product goals to measure

- Under 60 seconds for a coach to publish and assign a workout from existing clips. Time recording and uploading separately.
- Under 10 seconds from opening the signed-in app to seeing the first assigned exercise.
- One tap to log a set when the suggested values are correct. Make changes and undo easy.
- Under 30 seconds for a coach to find clients who requested help or missed assigned sessions.

Measure real attempts. A completed build does not establish that we met the targets.

## Technical direction

Use these defaults for a new project. If there is already a working stack, explain any meaningful conflict before changing it.

- Mobile app for iOS and Android using React Native, Expo and TypeScript. Start with a single app and role-specific views. Favor accessible controls, readable type, good contrast, safe areas and one-handed use. Keep audio off by default.
- Use a small Python FastAPI backend when real accounts and assignments are introduced. I chose this for backend practice and to keep business rules in one place. Supabase alone is also a viable simpler approach. Do not create a second API for every database operation.
- Use Supabase Auth, PostgreSQL and Storage for the connected pilot. Use Git for version control. No need to set up hosted services for the first demo.
- For a fresh project, use mobile/ for Expo, api/ for FastAPI when needed, supabase/migrations/ for schema changes, and docs/ for decisions and progress. Use existing lockfiles and package managers. Verify current official documentation and compatible versions before installing dependencies. Keep setup local and reproducible on macOS.
- Start with a single backend and a single database. Add tools for a measured need. Defer Docker, CI infrastructure, cloud deployments, caching, dedicated video transcoding, microservices and Kubernetes. Consider a video service later if playback quality, bandwidth or upload processing becomes a problem.

## Milestone 1 | Build the client workout demo first

Prove the most important interaction before building a platform. This milestone should run locally without an account, API keys, a backend or a network connection during the workout.

1. Inspect the folder and development tools. In an empty dedicated folder, initialize a minimal Expo TypeScript app. Explain any missing prerequisites. Use the simplest navigation and playback tools compatible with the chosen Expo version.
2. Seed a fictional coach, one client and one assigned Push Day workout with three exercises. Include example sets, target reps, rest durations and optional last-used weights. Separate workout definitions from session progress. Keep data access simple so real assignments can replace the sample data later.
3. Build Today with the coach, workout name, estimated time, progress and one prominent Start or Resume button. Start goes directly into the first exercise. Show a completed summary when finished.
4. Build a full-screen portrait exercise player. Show the exercise name, position, current set, reps, weight with units, previous values when known and a prominent Complete set button. Support play, pause, replay, mute and manual next/previous navigation alongside vertical swipes. Only the visible clip should play. Do not let typing or scrolling change exercises accidentally.
5. Use a small bundled, permitted local clip if available. Otherwise provide a clearly labeled demo placeholder with the same layout, wire up local playback support and document the exact file and steps to add my own clip. Never copy another creator's content. Be clear if real video playback remains untested.
6. Log actual results per set. Prevent duplicate taps. Let me correct a mistake. Completing a set starts a skippable countdown, except after the final set of the session. Show the upcoming set or exercise during rest. Store the rest deadline so backgrounding the phone does not freeze the timer. Reaching zero never records another set.
7. Save progress locally on changes. Reopening the app should resume the correct session. Swiping only navigates. A workout is complete when all planned sets are logged. Show actual results in a summary. Provide an explicit demo reset so I can repeat a presentation.
8. Keep workout logic separate from UI components. Test transitions, then run available type checks, lint and tests. Run the app on an available simulator or device when possible. Report exactly which checks ran and which still require a phone.

### Acceptance checks for the demo

| Action | Expected behavior |
| --- | --- |
| Tap Start from Today | First exercise opens without another choice |
| Change reps, complete a set, then tap quickly again | One result is saved and rest starts once |
| Swipe away and back | Entered values and completed sets remain correct |
| Background and reopen while resting | Remaining time reflects elapsed time and stays at or above zero |
| Close and relaunch mid-session | Resume restores progress without creating another workout |
| Skip rest or undo a set | No extra set is logged and progress remains consistent |
| Finish all planned sets | Summary reflects actual results and no final timer runs |
| Reset the demo | The original assignment is ready for a new walkthrough |

## Milestone 2 | Let a coach build and assign a workout

Start with a local demo role switcher, clearly marked for development only. A coach can choose an existing clip or select their own, add exercise details, reorder exercises, save a reusable workout and assign it to the sample client. Switching to the client shows that exact workout. A coach can see the client's completion and results. Keep the demo simple enough to present in two minutes. Publishing a workout from clips should require no duplicate data entry.

## Milestone 3 | Connect two real accounts

Implement authentication, invitations, coach-client relationships, private video storage, assignments and durable session history. Test on two accounts before expanding. The first real pilot needs a clear way for clients to ask for help and coaches to reply. Start with a private exercise-specific thread and optional video. Public posts, subscriber access, group challenges and broader discovery can wait.

### Proposed architecture for the connected version

The mobile app signs in with Supabase Auth and sends the user's access token to FastAPI for protected operations. The API verifies identity and checks permissions for the specific relationship, assignment or session. Use user-scoped database access with row-level security where practical. For media, send bytes directly to protected storage using scoped authorization. Keep object references in the database and authorize access before issuing expiring playback links. Keep private client clips separate from publicly shared creator demonstrations.

A starting data model is profiles, coach-client relationships, exercises, workouts, ordered workout exercises, assignments, workout sessions and set logs. Add media records and feedback when needed. Store prescribed targets separately from actual results. Preserve the prescription assigned to the client so a coach editing a template cannot rewrite completed history. Make set submission safe to retry on a weak gym connection.

Test that a different client or unrelated coach cannot read or modify private workouts, form videos or results. Never trust a role selected in the UI for access control. Never ship privileged credentials in the mobile bundle. Use sample data until privacy, consent, access and deletion flows are ready for real clients. Do not provision paid services, publish the app or contact anyone on my behalf without my instruction.

## Pilot and later ideas

I will use the app at the gym, count taps and track what interrupts a workout. During development I can interview creators about their existing routines and show the demo. Start with one coach and five real clients. Observe how long publishing takes, which sets clients abandon, whether they come back for another session, and whether the coach will pay to keep using it. A four-to-six-week MVP at 15–20 hours a week was a rough planning estimate, not a commitment.

Possible future features include a separate Discover feed, following coaches, paid subscriptions, coach-approved substitutions, a queue of feedback requests, video annotations and AI-assisted drafts of workouts from a creator's own clips. Coaches should review drafts before publishing. Test pricing with creators before building payments. A 10% platform fee was an example, not a decision. Leave nutrition, automatic form assessment, livestreaming, wearables and recommendation systems out of the initial scope.

## How I want to work with Codex

Explain the most important design decision in plain language. Implement it in small steps and give me one hands-on exercise after a working milestone. Avoid unnecessary abstractions and unrelated rewrites. Don't assume I have a particular simulator, paid account or secret configured.

Keep a short docs/PROGRESS.md in the fitness repository with verified features, commands that worked, known gaps and the next task. Keep setup and launch instructions in README.md. End each session with the changed files, checks performed, exact commands to run the app on my Mac, and what I should see. If a test cannot run, say why. This record should let a fresh Codex session continue without chat history.
