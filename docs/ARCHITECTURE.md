# Proposed architecture

These are planning defaults, not implemented components.

## Local demo

Use one Expo app with React Native and TypeScript under mobile/. Keep fictional workout definitions separate from session state, so logging actual results never changes the prescribed workout. Keep state transitions independent of UI components so duplicate taps, undo, completion, and rest behavior can be tested directly.

Persist progress locally after changes. Represent rest with a deadline rather than a decrementing counter so remaining time can be recalculated after backgrounding. Swiping changes the visible exercise only; logging a set is an explicit action.

Use a bundled, permitted video or clearly labeled placeholder. Support local playback and document where the user can add their own clip. Do not claim playback is tested until a real clip has been exercised.

## Connected pilot, later

Introduce a small FastAPI service for protected coaching workflows, Supabase Auth for identity, PostgreSQL for structured data, and protected Storage for media. Avoid duplicate APIs for routine database operations. Preserve assigned prescriptions so template edits cannot rewrite session history.

Do not provision these services for the local demo. Verify official documentation and compatible dependency versions at implementation time.
