# Private form review with Mux

**Decision** — Use Mux for the first connected video pilot. Keep workout history, feedback and permissions in our database. Add another provider only if tests show a reason to switch.

**First successful walkthrough** — A trainee attaches a squat clip to set 3, logs the set and starts resting immediately. Their coach opens the pending request, pauses at 00:08 and leaves a note. Tapping the note takes the trainee back to that moment.

## Work in order

The repository currently contains planning documents only. Finish the local workout and coach demos in [the roadmap](ROADMAP.md) first. The estimates below are for one developer and exclude those demos, connected accounts and assignment history, provider approval, and pilot observation time. Re-estimate after the device test.

| Step | Work and deliverable | Pass before moving on | Estimate |
| --- | --- | --- | --- |
| 1. Local walkthrough | In the local role switcher, attach one permitted clip to a logged set. Show exercise, reps, load and set number in a pending list. Add pause, seek, 0.5× playback and one timestamped text reply. | Reopening restores the link and reply. Attaching a clip never logs a set or restarts rest. | 6–10 h |
| 2. Test Mux with sample footage | Use a development environment and a small local FastAPI script. Upload three permitted clips directly, request signed playback, play on a phone and export one master. Use no real client material. | Record results in the test sheet below. Stop and compare alternatives if important details are lost. | 6–10 h |
| 3. Connect private uploads | After authentication, relationships and durable set logs work, implement the database records and server operations below. Add a durable mobile upload queue. | An interrupted upload recovers without recording another set or creating duplicate review requests. | 16–24 h |
| 4. Connect coach review | Replace sample data with authorized requests. Show waiting, ready and reviewed states. Save timestamped comments and open the clip at the referenced time. | One coach and one trainee complete the walkthrough. An unrelated account cannot list, play, comment on or delete the clip. | 10–16 h |
| 5. Prepare the pilot | Test privacy, deletion, recovery, costs and export. Explain who can watch and when files expire before upload. | Pass the release checks below using test accounts before inviting anyone. | 8–12 h |

**Planning range** — 46–72 engineering hours for the video work, roughly 3–5 weeks at 15–20 hours a week. Continuous uploads while the phone is locked may need additional native development. The first release must recover on reopen.

## Build only the Mux integration

- **Mobile** uses an app-generated media ID. Copy the selected clip to app-private persistent storage before queuing. Keep the local path, set ID, media ID and retry state until processing succeeds or the user cancels. Clear app copies on success or deletion. Isolate queued work by signed-in account.
- **PostgreSQL** stores media ID, owner, purpose, set log ID for submissions, status, duration and expiry. Keep provider, upload ID, asset ID, playback ID and active-copy flag in a separate media copies table. Attach feedback to the media ID with author, timestamp in milliseconds and text. Never save expiring links as permanent references.
- **FastAPI** verifies identity, set ownership and active coaching relationship. Limit the provider-specific code to creating uploads, checking status, authorizing playback, exporting and deleting. Keep keys server-side. Deny direct database access to provider records from the app.
- **Mux** receives the bytes directly from the phone. Use signed-only playback for both pilot demos and submissions, with separate authorization rules. The server never relays a whole video during normal upload or playback.

### Server operations and failure handling

1. POST /sets/{id}/videos accepts the media ID as a retry key. Check access and quota. Reuse an active attempt or create a [resumable direct upload](https://www.mux.com/docs/guides/upload-files-directly). Sync any offline set log first.
2. Show queued, uploading, processing, ready or needs retry. Preserve the upload session securely. Resume at the confirmed offset when possible. If the URL expires, start a replacement attempt under the same media ID and clean up abandoned copies.
3. POST /webhooks/mux verifies the [webhook signature](https://www.mux.com/docs/core/listen-for-webhooks), deduplicates events and maps the upload to its asset. Only a ready asset becomes playable. Ignore stale attempts and prevent late events from reviving deleted clips. Reconcile stuck uploads against provider status.
4. GET /reviews returns assigned requests only. POST /videos/{id}/playback rechecks access before issuing a [short-lived playback token](https://www.mux.com/docs/guides/secure-video-playback). Never log tokens or upload URLs. POST /videos/{id}/comments validates author and timestamp.
5. DELETE /videos/{id} blocks new access immediately, cancels pending work and deletes every provider copy with retries. Previously issued links can work until expiry. Verify deletion and show an unavailable-video state without losing the workout log.

## Test sheet

Use the same phone footage for each provider. Compare the original, streamed version after buffering and [exported master](https://www.mux.com/docs/guides/download-for-offline-editing). A master may differ from the phone file. Record device, source and playback resolution, frame rate, file size, upload time, time to first playable frame and whether the coach can see the same movement detail. Leave untested cells blank.

| Sample | Original | Mux playback | Export | Decision |
| --- | --- | --- | --- | --- |
| 1080p/30, normal lighting, squat depth | | | | |
| 1080p/60, fast movement at half speed | | | | |
| Dim gym, foot placement during a rep | | | | |

### Release checks

- [ ] On iOS and Android, disconnect mid-upload, lock the phone, reopen and switch networks. Verify one playable clip, correct set and no lost workout progress. Record whether transfer continued or resumed.
- [ ] Replay duplicate and out-of-order events. Test processing failure, cancellation and deletion during upload.
- [ ] Test unauthorized access by changing IDs and removing the coach relationship. Confirm expired links fail and only authorized users can refresh them.
- [ ] Verify consent, manual deletion and expiry with test data. Proposed pilot default is 90 days for submissions, subject to approval before enrollment. Exclude coach demonstrations from automatic submission expiry.
- [ ] Confirm account limits and [Mux pricing](https://www.mux.com/pricing) before provisioning. Start with sample clips on Free. Five trainees × 20 clips × 30 seconds gives 100 clips and 50 new minutes per month. The 10-video free plan cannot hold this pilot. Obtain approval before enabling usage billing. Track stored minutes, delivered minutes, failed uploads and spend weekly. Apply server-side upload quotas and pause new uploads at the agreed budget threshold.
- [ ] Run the walkthrough with test accounts. Then pilot with one coach and five consenting trainees. Record requests for reshoots, failed uploads, time to find a request (target under 30 seconds) and whether anyone needed another messaging app.

## If we need to switch

Compare Bunny Stream with the same three clips if quality fails, coaches need exact originals or measured costs justify a change. If exact source files matter, preserve them from capture before enrolling clients. A later migration cannot reconstruct lost detail.

1. Export a sample Mux master, import it into the candidate service and compare quality, audio sync, duration, timestamp alignment and private access. Estimate transfer, overlapping storage and engineering costs before committing.
2. Add the second integration. Route new test uploads to it behind a configuration switch. Existing videos continue playing from their recorded provider.
3. Move one retained video first. Add a second copy under the same media ID, verify playback and comments, then change the active copy. Switch back if the test fails. Honor user deletions across both services.
4. Let temporary videos expire under the agreed policy. Move retained clips in small batches. Remove old copies only after verification and the rollback window. Retire Mux when no active references remain and billing has been checked.

Defer independent archives, automatic pose analysis, drawing, side-by-side comparison and bulk transfer tooling until the pilot establishes a need.
