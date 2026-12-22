import { useState, useEffect, useRef } from "react";
import { Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useDemo } from "../store";
import { library, type Exercise } from "../workout";
import { Page, s, Action, Field, Back } from "../ui";
import { ClipPicker } from "../ClipPicker";
import { removeClip } from "../files";
import { samples } from "../assets";
function draft(e: Exercise) {
  return {
    ...e,
    sets: String(e.sets),
    reps: String(e.reps),
    rest: String(e.rest),
  };
}
type Entry = ReturnType<typeof draft>;
const positive = (n: string) => /^[1-9]\d{0,2}$/.test(n);
export default function Builder() {
  const { data, update } = useDemo(),
    id = Number(useLocalSearchParams().id);
  const original = data.templates[id];
  const imports = useRef(new Set<string>());
  useEffect(() => {
    const pending = imports.current;
    return () => {
      for (const key of pending) void removeClip(key).catch(() => {});
    };
  }, []);
  const [name, setName] = useState(original?.name ?? "");
  const [minutes, setMinutes] = useState(String(original?.minutes ?? 30));
  const [list, setList] = useState<Entry[]>(
    original?.exercises.map(draft) ?? [],
  );
  function patch(index: number, fields: Partial<Entry>) {
    setList((old) =>
      old.map((e, i) => (i === index ? { ...e, ...fields } : e)),
    );
  }
  function move(i: number, by: number) {
    const next = list.slice();
    next.splice(i + by, 0, ...next.splice(i, 1));
    setList(next);
  }
  const ready =
    name.trim() &&
    positive(minutes) &&
    list.length &&
    list.every(
      (e) =>
        e.name.trim() &&
        positive(e.sets) &&
        Number(e.sets) <= 20 &&
        positive(e.reps) &&
        positive(e.rest),
    );
  function save() {
    if (!ready) return;
    const plan = {
      name: name.trim(),
      minutes: Number(minutes),
      exercises: list.map((e) => ({
        ...e,
        name: e.name.trim(),
        sets: Number(e.sets),
        reps: Number(e.reps),
        rest: Number(e.rest),
      })),
    };
    for (const entry of plan.exercises) imports.current.delete(entry.clip);
    update((d) => ({
      ...d,
      templates: original
        ? d.templates.map((p, i) => (i === id ? plan : p))
        : [plan, ...d.templates],
    }));
    router.replace("/coach");
  }
  return (
    <Page>
      <Back label="Coach" to="/coach" />
      <Text style={s.title}>{original ? "Edit workout" : "New workout"}</Text>
      <Field label="Workout name" value={name} onChangeText={setName} />
      <Field
        label="Minutes"
        keyboardType="number-pad"
        value={minutes}
        onChangeText={setMinutes}
      />
      {list.map((e, i) => (
        <View key={i} style={s.box}>
          <View style={s.between}>
            <Text style={s.tag}>Exercise {i + 1}</Text>
            <Action label="Up" disabled={!i} onPress={() => move(i, -1)} />
            <Action
              label="Down"
              disabled={i === list.length - 1}
              onPress={() => move(i, 1)}
            />
            <Action
              label="Remove"
              plain
              onPress={() => setList(list.filter((_, j) => j !== i))}
            />
          </View>
          <Field
            label="Exercise name"
            value={e.name}
            onChangeText={(name) => patch(i, { name })}
          />
          <View style={s.row}>
            {(["sets", "reps", "rest"] as const).map((k) => (
              <Field
                key={k}
                label={{ sets: "Sets", reps: "Reps", rest: "Rest (s)" }[k]}
                keyboardType="number-pad"
                value={e[k]}
                onChangeText={(n) => patch(i, { [k]: n })}
              />
            ))}
          </View>
          <Text style={s.small}>
            {samples[e.clip]
              ? "Animated sample · " +
                library.find((item) => item.clip === e.clip)?.name
              : "Local video selected"}
          </Text>
          <ClipPicker
            onPick={(clip) => {
              imports.current.add(clip);
              patch(i, { clip, previous: undefined });
            }}
          />
        </View>
      ))}
      <Text style={s.h}>Add an exercise</Text>
      <View style={[s.row, { flexWrap: "wrap" }]}>
        {library.map((e) => (
          <Action
            key={e.clip}
            label={"+ " + e.name}
            onPress={() => setList([...list, draft(e)])}
          />
        ))}
      </View>
      <Text style={s.small}>
        Use only permitted sample footage on this device. Choose 1–20 sets and
        1–999 for reps, rest seconds and minutes.
      </Text>
      <ClipPicker
        onPick={(clip) => {
          imports.current.add(clip);
          setList((old) => [
            ...old,
            draft({ name: "", sets: 3, reps: 10, rest: 60, clip }),
          ]);
        }}
      />
      <Action primary label="Save template" disabled={!ready} onPress={save} />
    </Page>
  );
}
