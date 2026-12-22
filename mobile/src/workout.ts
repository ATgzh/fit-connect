export const coach = "Maya Brooks",
  client = "Alex Morgan";
export type Exercise = {
  name: string;
  clip: string;
  sets: number;
  reps: number;
  rest: number;
  previous?: number;
};
export type Plan = { name: string; minutes: number; exercises: Exercise[] };
export const library: Exercise[] = [
  {
    name: "Bench press",
    clip: "bench",
    sets: 3,
    reps: 10,
    rest: 90,
    previous: 135,
  },
  {
    name: "Shoulder press",
    clip: "press",
    sets: 3,
    reps: 8,
    rest: 75,
    previous: 30,
  },
  {
    name: "Triceps pushdown",
    clip: "cable",
    sets: 3,
    reps: 12,
    rest: 60,
    previous: 45,
  },
  {
    name: "Back squat",
    clip: "squat",
    sets: 3,
    reps: 8,
    rest: 90,
    previous: 155,
  },
];
export const push: Plan = {
  name: "Push Day",
  minutes: 35,
  exercises: library.slice(0, 3),
};
type Draft = { reps: string; weight: string };
export type Log = {
  id: string;
  exercise: number;
  number: number;
  reps: number;
  weight: number;
};
export type Reply = { ms: number; text: string };
export type Review = { clip: string; reply?: Reply };
export type Session = {
  reviews: Record<string, Review>;
  plan: Plan;
  started: boolean;
  index: number;
  drafts: Draft[];
  logs: Log[];
  restUntil: number;
};
export function begin(plan: Plan = push): Session {
  return {
    reviews: {},
    plan,
    started: false,
    index: 0,
    logs: [],
    restUntil: 0,
    drafts: plan.exercises.map((e) => ({
      reps: String(e.reps),
      weight: String(e.previous ?? 0),
    })),
  };
}
export const total = (s: Session) =>
  s.plan.exercises.reduce((n, e) => n + e.sets, 0);
export const complete = (s: Session) => s.logs.length === total(s);
export const count = (s: Session, i: number) =>
  s.logs.filter((log) => log.exercise === i).length;
export const remaining = (s: Session, now: number) =>
  Math.max(0, Math.ceil((s.restUntil - now) / 1000));
export function nextIndex(s: Session) {
  const size = s.plan.exercises.length;
  const last = s.logs.at(-1)?.exercise ?? s.index;
  for (let offset = 0; offset < size; offset++) {
    const i = (last + offset) % size;
    if (count(s, i) < s.plan.exercises[i].sets) return i;
  }
  return last;
}
export function navigate(s: Session, index: number): Session {
  return index >= 0 && index < s.plan.exercises.length ? { ...s, index } : s;
}
export function edit(s: Session, change: Partial<Draft>): Session {
  return {
    ...s,
    drafts: s.drafts.map((d, i) => (i === s.index ? { ...d, ...change } : d)),
  };
}
export function valid(d: Draft) {
  return (
    /^\d{1,3}$/.test(d.reps) &&
    Number(d.reps) > 0 &&
    /^\d{1,4}([.,]\d{1,2})?$/.test(d.weight)
  );
}
export function setId(s: Session) {
  return s.index + "-" + (count(s, s.index) + 1);
}
export function logSet(s: Session, id: string, now: number): Session {
  const e = s.plan.exercises[s.index],
    d = s.drafts[s.index],
    number = count(s, s.index) + 1;
  if (
    !s.started ||
    id !== setId(s) ||
    remaining(s, now) ||
    number > e.sets ||
    !valid(d)
  )
    return s;
  const result = {
    id,
    exercise: s.index,
    number,
    reps: Number(d.reps),
    weight: Number(d.weight.replace(",", ".")),
  };
  const updated = { ...s, logs: [...s.logs, result] };
  return {
    ...updated,
    index: nextIndex(updated),
    restUntil: complete(updated) ? 0 : now + e.rest * 1000,
  };
}
export function undo(s: Session): Session {
  const last = s.logs.at(-1);
  if (!last) return s;
  const reviews = { ...s.reviews };
  delete reviews[last.id];
  return edit(
    {
      ...s,
      reviews,
      index: last.exercise,
      restUntil: 0,
      logs: s.logs.slice(0, -1),
    },
    { reps: String(last.reps), weight: String(last.weight) },
  );
}
