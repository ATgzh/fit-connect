# Fitness app project guide

Read README.md, docs/PROGRESS.md, and FITNESS_COACHING_HANDOFF.md before changing this project. Treat the handoff as planning context; the user's current request determines which work is authorized.

## Scope and workflow

- This is separate from the Steady investing app. Work inside this folder and preserve unrelated work.
- The app has no official product name. Use fictional people and local sample data initially.
- Build one milestone at a time, in small, testable steps. The local workout, coach and review demos are implemented. Read docs/PROGRESS.md for remaining device checks before starting connected work.
- Explain major decisions, dependency choices, and data flow in plain language. Help Amlake understand and explain the code. After a working milestone, provide one small hands-on exercise.
- Inspect existing files and Git status first. Verify current official documentation and compatible versions before installing dependencies.
- Default stack: Expo, React Native, TypeScript under mobile/. Introduce FastAPI under api/ and Supabase migrations only when connected accounts are needed.
- Separate workout prescriptions from session progress and actual results. Keep workout transitions separate from UI components.
- Prioritize accessible controls, readable text, muted playback, deliberate set logging, and locally saved progress.
- Defer payments, hosted services, infrastructure, and additional features until needed. Do not publish or contact people without the user's instruction.

## Continuity and verification

- Keep setup and launch commands in README.md.
- Update docs/PROGRESS.md with verified features, commands that worked, limitations, and the next task.
- Record architecture decisions in docs/ARCHITECTURE.md and scope in docs/ROADMAP.md.
- Test meaningful workout transitions and run available type checks, lint, and tests. Distinguish automated verification from simulator or phone checks.
- Never claim playback, persistence, device behavior, or product performance has been verified without evidence.
- End implementation sessions with changed files, checks, exact launch commands, remaining gaps, and what the user should see.
