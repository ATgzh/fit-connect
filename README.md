# Fitness coaching app

A mobile coaching project focused on helping a client see today's workout, follow exercise demonstrations, and record sets with minimal effort. The product name is undecided.

## Current status

Project documentation is prepared. No application code or dependencies have been generated or installed. FITNESS_COACHING_HANDOFF.md preserves the supplied planning document.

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

## Planned first milestone

Build a local Expo / React Native / TypeScript demo under mobile/ with fictional coaching data: Today, a three-exercise Push Day player, set logging, skippable rest, persisted progress, completion results, and demo reset. Use a labeled video placeholder unless a permitted local clip is available.

No account, backend, API key, or paid service is needed for this milestone. There is no app launch command yet; add exact installation, verification, and launch commands when the app is implemented.

## Project notes

- FITNESS_COACHING_HANDOFF.md — original planning context and acceptance checks.
- AGENTS.md — engineering conventions and teaching preferences.
- docs/ARCHITECTURE.md — proposed architecture and design decisions.
- docs/ROADMAP.md — milestone boundaries.
- docs/PROGRESS.md — verified state and next task.
