import type { Session, Reply } from "./workout.ts";

// Only logged sets appear in the inbox, even when a clip was chosen before logging.
export function inbox(s: Session) {
  return s.logs
    .filter((log) => s.reviews[log.id])
    .map((log) => ({
      ...log,
      review: s.reviews[log.id],
      name: s.plan.exercises[log.exercise].name,
    }));
}
export function attach(s: Session, id: string, clip: string): Session {
  const [i, n] = id.split("-").map(Number);
  if (
    !clip ||
    s.reviews[id] ||
    !s.started ||
    !s.plan.exercises[i] ||
    n < 1 ||
    n > s.plan.exercises[i].sets ||
    id !== i + "-" + n ||
    n > s.logs.filter((l) => l.exercise === i).length + 1
  )
    return s;
  return { ...s, reviews: { ...s.reviews, [id]: { clip } } };
}
export function detach(s: Session, id: string): Session {
  const reviews = { ...s.reviews };
  delete reviews[id];
  return { ...s, reviews };
}
export function reply(
  s: Session,
  id: string,
  note: Reply,
  duration: number,
): Session {
  const item = s.reviews[id];
  if (
    !item ||
    item.reply ||
    !s.logs.some((l) => l.id === id) ||
    !note.text.trim() ||
    !Number.isSafeInteger(note.ms) ||
    note.ms < 0 ||
    !Number.isFinite(duration) ||
    duration <= 0 ||
    note.ms > duration
  )
    return s;
  return {
    ...s,
    reviews: {
      ...s.reviews,
      [id]: { ...item, reply: { ...note, text: note.text.trim() } },
    },
  };
}
