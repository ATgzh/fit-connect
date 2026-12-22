import test from "node:test";
import assert from "node:assert/strict";
import {
  begin,
  complete,
  edit,
  logSet,
  navigate,
  remaining,
  setId,
  undo,
  total,
} from "../src/workout.ts";
const start = () => ({ ...begin(), started: true });
test("start, edit, preview, return, double tap and relaunch during rest", () => {
  const s = start();
  assert.equal(s.index, 0);
  const changed = edit(s, { reps: "7", weight: "132,5" });
  const back = navigate(navigate(changed, 2), 0);
  assert.deepEqual(back, changed);
  const first = logSet(back, setId(back), 500);
  assert.equal(logSet(first, setId(back), 510), first);
  assert.equal(logSet(first, setId(first), 530), first);
  const restored = JSON.parse(JSON.stringify(first));
  assert.equal(remaining(restored, 15500), 75);
  assert.equal(remaining(restored, 100000), 0);
  assert.deepEqual(restored.logs, [
    { id: "0-1", exercise: 0, number: 1, reps: 7, weight: 132.5 },
  ]);
  assert.equal(undo(restored).drafts[0].reps, "7");
  assert.equal(undo(restored).logs.length, 0);
});
test("finish out of order, skip rest, undo final result, reset", () => {
  let s = navigate(start(), 2);
  for (let i = 0; i < total(s); i++) {
    s = logSet({ ...s, restUntil: 0 }, setId(s), 100);
    assert.equal(s.logs.length, i + 1);
    assert.equal(complete(s), i === 8);
  }
  assert.equal(s.restUntil, 0);
  assert.equal(new Set(s.logs.map((l) => l.id)).size, 9);
  assert.equal(s.logs.at(-1).exercise, 1);
  assert.equal(complete(undo(s)), false);
  assert.deepEqual(begin(s.plan), begin());
});
test("invalid values never start rest or record a result", () => {
  for (const d of [
    { reps: "0" },
    { weight: "" },
    { weight: "-5" },
    { reps: "1.5" },
  ]) {
    const s = edit(start(), d);
    assert.equal(logSet(s, setId(s), 100), s);
  }
});
