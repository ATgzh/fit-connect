import test from "node:test";
import assert from "node:assert/strict";
import { begin, library, logSet, setId, undo } from "../src/workout.ts";
import { attach, inbox, reply, detach } from "../src/reviews.ts";
test("squat set 3, staged media, one 8s reply, persisted seek and removal", () => {
  let s = {
    ...begin({
      name: "Test",
      minutes: 20,
      exercises: [library[3], library[1]],
    }),
    started: true,
  };
  for (let i = 0; i < 2; i++) s = logSet({ ...s, restUntil: 0 }, setId(s), 10);
  const id = setId(s),
    pending = attach(s, id, "squat");
  assert.equal(pending.logs.length, 2);
  assert.equal(pending.restUntil, s.restUntil);
  assert.deepEqual(inbox(pending), []);
  const note = { ms: 8000, text: "Pause here" };
  assert.equal(reply(pending, id, note, 12000), pending);
  const recorded = logSet({ ...pending, restUntil: 0 }, id, 7000);
  assert.equal(recorded.restUntil, 97000);
  assert.equal(inbox(recorded)[0].number, 3);
  assert.equal(attach(recorded, id, "another"), recorded);
  assert.equal(reply(recorded, id, note, 3000), recorded);
  const saved = reply(recorded, id, note, 12000);
  assert.equal(reply(saved, id, note, 12000), saved);
  const restored = JSON.parse(JSON.stringify(saved));
  assert.deepEqual(inbox(restored)[0].review, { clip: "squat", reply: note });
  assert.deepEqual(detach(restored, id).logs, recorded.logs);
  assert.equal(detach(restored, id).restUntil, 97000);
  assert.equal(inbox(undo(restored)).length, 0);
});
test("attach to a previously logged set during rest", () => {
  const s = logSet({ ...begin(), started: true }, "0-1", 42);
  const result = attach(s, "0-1", "bench");
  assert.equal(result.restUntil, s.restUntil);
  assert.equal(result.logs, s.logs);
  assert.equal(inbox(result).length, 1);
});
