import { Attach } from "../Requests";
import { useEffect, useState } from "react";
import { View, Text, AppState, Keyboard } from "react-native";
import { Redirect, router } from "expo-router";
import { useDemo } from "../store";
import {
  complete,
  remaining,
  edit,
  logSet,
  undo,
  setId,
  valid,
  navigate,
  count,
  nextIndex,
} from "../workout";
import { Page, s, Action, Field, clock, peach } from "../ui";
import { Player } from "../Player";
export default function Workout() {
  const {
    data: { session: w },
    change,
  } = useDemo();
  const { index, plan, drafts, logs } = w;
  const [now, tick] = useState(Date.now);
  useEffect(() => {
    if (!w.restUntil) return;
    function sync() {
      const time = Date.now();
      tick(time);
      if (time >= w.restUntil)
        change((old) =>
          old.restUntil === w.restUntil ? { ...old, restUntil: 0 } : old,
        );
    }
    const timer = setInterval(sync, 500);
    const listener = AppState.addEventListener("change", sync);
    return () => {
      clearInterval(timer);
      listener.remove();
    };
  }, [w.restUntil, change]);
  if (!w.started || complete(w)) return <Redirect href="/" />;
  const e = plan.exercises[index],
    d = drafts[index],
    done = count(w, index) === e.sets;
  const left = remaining(w, now),
    next = nextIndex(w),
    id = setId(w),
    last = logs.at(-1);
  function move(by: number) {
    Keyboard.dismiss();
    change((old) => navigate(old, index + by));
  }
  function record() {
    Keyboard.dismiss();
    const at = Date.now();
    tick(at);
    change((old) => logSet(old, id, at));
  }
  return (
    <Page>
      <View style={s.between}>
        <Action label="‹  Today" plain onPress={() => router.replace("/")} />
        <Text style={s.tag}>
          Exercise {index + 1} / {plan.exercises.length}
        </Text>
        <Text style={s.body}>{logs.length} logged</Text>
      </View>
      <Player key={index} clip={e.clip} swipe={move} />
      <View style={s.between}>
        <Action label="↑ Prev" disabled={!index} onPress={() => move(-1)} />
        <Text style={[s.h, { textAlign: "center", flex: 1 }]}>{e.name}</Text>
        <Action
          label="Next ↓"
          disabled={index === plan.exercises.length - 1}
          onPress={() => move(1)}
        />
      </View>
      {left > 0 ? (
        <View style={[s.box, { backgroundColor: peach }]}>
          <View style={s.between}>
            <Text style={s.h}>Rest {clock(left)}</Text>
            <Action
              label="Skip rest"
              dark
              onPress={() => change((old) => ({ ...old, restUntil: 0 }))}
            />
          </View>
          <Text style={s.body}>
            Up next · {plan.exercises[next].name} · Set {count(w, next) + 1}
          </Text>
          {next !== index && (
            <Action
              label="Back to upcoming set"
              onPress={() => change((old) => navigate(old, next))}
            />
          )}
        </View>
      ) : null}
      {done ? (
        <Action
          label="Exercise complete · Go to next set"
          onPress={() => change((old) => navigate(old, next))}
        />
      ) : (
        <>
          <View style={{ gap: 4 }}>
            <Text style={s.body}>
              Set {count(w, index) + 1} of {e.sets} · Target {e.reps} reps
            </Text>
            <Text style={s.small}>
              {e.previous != null
                ? "Last time " + e.previous + " lb   ·   "
                : ""}
              {e.rest}s rest
            </Text>
          </View>
          <View style={s.row}>
            <Field
              label="Reps"
              keyboardType="number-pad"
              value={d.reps}
              selectTextOnFocus
              onChangeText={(reps) => change((old) => edit(old, { reps }))}
            />
            <Field
              label="Weight (lb)"
              keyboardType="decimal-pad"
              value={d.weight}
              selectTextOnFocus
              onChangeText={(weight) => change((old) => edit(old, { weight }))}
            />
          </View>
          {!valid(d) && (
            <Text style={s.small}>
              Enter whole reps from 1–999 and a weight from 0–9999.99 lb.
            </Text>
          )}
          {!left && (
            <Action
              label="Complete set"
              disabled={!valid(d)}
              primary
              onPress={record}
            />
          )}
          <Attach key={id} id={id} />
        </>
      )}
      {!!left && last && !w.reviews[last.id] && (
        <View style={s.box}>
          <Text style={s.body}>
            Last logged · {plan.exercises[last.exercise].name}
          </Text>
          <Attach key={last.id} id={last.id} />
        </View>
      )}
      {!!logs.length && (
        <Action label="Undo last set" plain onPress={() => change(undo)} />
      )}
    </Page>
  );
}
