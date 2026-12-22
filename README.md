# Fitness coaching app

A mobile coaching project focused on helping a client see today's workout, follow exercise demonstrations, and record sets with minimal effort. The product name is undecided.

## Current status

The local Expo demo includes trainee workouts, a coach builder and timestamped form review. Both roles share one device and one active assignment. Use fictional data and permitted sample videos only. There are no connected accounts or uploads in the mobile app.

## Open the project on macOS

Open this folder in Codex:

```text
/Users/amlaketamrat/Documents/ChatGPT/StartUp/fitness-app
```

Read AGENTS.md and docs/PROGRESS.md before continuing.

## GitHub repository

The project repository is [ATgzh/fit-connect](https://github.com/ATgzh/fit-connect). This folder is a separate Git repository with `origin` pointing to GitHub and local `main` tracking `origin/main`.

Git works outside the agent sandbox. If the agent reports an `xcrun` error inside the sandbox, retry with approved access before diagnosing a missing installation.

To get another checkout, run from your chosen projects directory:

```sh
git clone https://github.com/ATgzh/fit-connect.git
cd fit-connect
```

To check and publish changes from this folder:

```sh
git status
git add README.md docs/PROGRESS.md
git commit -m "Update project notes"
git push
```

## Run the demo

Use Node 24 and npm. On a fresh checkout run `npm ci` inside `mobile` first. To start a local browser preview on this Mac, run

```sh
cd /Users/amlaketamrat/Documents/ChatGPT/StartUp/fitness-app/mobile
npx expo start --localhost --port 8094
```

Open [the preview](http://localhost:8094). For a phone on the same Wi-Fi, run `npm start` instead and scan the QR code in a compatible Expo Go client for SDK 58. Development startup needs Metro. The session uses local data and bundled samples. A standalone offline launch still needs a device check.

**Trainee walkthrough.** Today opens on Push Day. Start, change reps, swipe on the video, then return and complete a set. Skip rest, undo or return to Today and resume. Finish all nine sets to see actual results. Reset demo clears the current session and reviews while preserving the assignment and saved templates.

**Coach and review walkthrough.**

1. From Today choose **Demo · Coach → New workout**. Enter Squat Day. Add Back squat and Bench press in that order so rest runs after the third squat. Save the template and assign to Alex. Replacing a started session clears its results and reviews after confirmation.
2. Start, complete the first two sets and skip both rests. Choose **Attach clip · Set 3 → Use animated sample**. Tap **Complete set**. You can also attach a clip after logging from Today under Logged sets.
3. Choose **Today → Demo · Coach → Open clip**. Try half speed. Pause and seek to 00:08 using the slider or +1s controls, enter feedback and save.
4. Return to Coach, switch to **Demo · Trainee**, and reload. Tap the note under Form review. The video should open paused at 00:08. Delete review to remove the clip and note while retaining the set.
5. For your own short, permitted video, use **Choose local video** in the builder or attachment panel. The four bundled silent animations are UI samples. They cannot establish form clarity or audio quality.

**Checks.** From `mobile` run

```sh
npm test
npm run typecheck
npm run lint
npx expo export --platform all
```

The separate [Mux sample tool](tools/mux-sample/README.md) is for the next device experiment. Read the [video plan](docs/VIDEO_PLAN.md) before using any provider.

## Project notes

- FITNESS_COACHING_HANDOFF.md — original planning context and acceptance checks.
- AGENTS.md — engineering conventions and teaching preferences.
- docs/ARCHITECTURE.md — proposed architecture and design decisions.
- docs/ROADMAP.md — milestone boundaries.
- docs/PROGRESS.md — verified state and next task.
