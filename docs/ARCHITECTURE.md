# Architecture

The mobile app is a local demo. The separate Mux experiment does not share data with it.

## Local demo

Expo Router presents Today, Workout, Coach, Builder and Review in a single React Native app. The development role switcher provides no authentication. All screens share one local record.

- `mobile/src/workout.ts` holds immutable workout transitions. Assigning a template starts a session with that prescription. Template edits create new objects, so the active assignment keeps its original targets. A set key combines exercise position and set number within this session. Only an explicit, valid completion for the expected key can add a result. Rest uses an absolute deadline.
- `mobile/src/reviews.ts` links one clip and optional millisecond note to a set key. Only logged sets appear in the inbox. Undo removes the associated review. Deleting a review preserves results. A connected version needs globally unique durable IDs.
- `mobile/src/store.tsx` serializes AsyncStorage writes. The app saves metadata first, then removes unreferenced local copies. Expo FileSystem stores selected native files in app documents. The browser stores blobs in IndexedDB and recreates playback URLs on demand. An interrupted copy can leave an orphan. Clearing app data removes the demo.
- `mobile/src/Player.tsx` uses expo-video for one visible clip at a time. `mobile/src/app/review.tsx` pauses and seeks when a saved note opens. Original silent animations are bundled under `mobile/assets`.
- `tools/mux-sample` is a separate FastAPI experiment for three sample slots. Its local test page sends bytes directly to Mux. Slots live in memory and access is restricted to the loopback origin. This tool has no production authorization or durable upload queue.

## Connected pilot, later

Use Mux first for connected video. Keep app-owned media IDs and separate provider copies so feedback survives a provider change. See the [video implementation plan](VIDEO_PLAN.md).

Introduce a small FastAPI service for protected coaching workflows, Supabase Auth for identity, PostgreSQL for structured data, and Mux for private video. Avoid duplicate APIs for routine database operations. Preserve assigned prescriptions so template edits cannot rewrite session history.

Do not provision these services for the local demo. Verify official documentation and compatible dependency versions at implementation time.
