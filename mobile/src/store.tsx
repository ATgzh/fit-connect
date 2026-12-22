import { removeClip } from "./files";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useState, useEffect, useContext } from "react";
import { Text, View, Button } from "react-native";
import { begin, push, type Plan, type Session } from "./workout";

export type Data = { session: Session; templates: Plan[] };
const key = "local-workout-v1";
type Store = {
  data: Data;
  update: React.Dispatch<React.SetStateAction<Data>>;
  change: (f: (s: Session) => Session) => void;
};
const Context = createContext<Store | null>(null);
export function useDemo() {
  return useContext(Context)!;
}
let saves = Promise.resolve();
let savedFiles = new Set<string>();
function usedFiles(d: Data) {
  const clips = [...d.templates, d.session.plan].flatMap((p) =>
    p.exercises.map((e) => e.clip),
  );
  return new Set(
    [...clips, ...Object.values(d.session.reviews).map((r) => r.clip)].filter(
      (k) => /^demo-[a-z0-9-]+\.[a-z0-9]+$/i.test(k),
    ),
  );
}
async function persist(d: Data) {
  await AsyncStorage.setItem(key, JSON.stringify(d));
  const retained = usedFiles(d);
  for (const file of savedFiles) {
    if (!retained.has(file)) await removeClip(file);
  }
  savedFiles = retained;
}
export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, set] = useState<Data | null>(null);
  const [error, fail] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    let live = true;
    AsyncStorage.getItem(key)
      .then((raw) => {
        const loaded = raw ? JSON.parse(raw) : { session: begin() };
        if (!loaded?.session?.plan?.exercises?.length) throw Error();
        if (live) {
          const next = {
            templates: [push],
            ...loaded,
            session: { reviews: {}, ...loaded.session },
          };
          savedFiles = usedFiles(next);
          set(next);
        }
      })
      .catch(() => {
        if (live) fail(true);
      });
    return () => {
      live = false;
    };
  }, [attempt]);
  useEffect(() => {
    if (!data) return;
    // Serialize writes so a slow previous edit cannot overwrite a later set.
    saves = saves
      .then(() => persist(data))
      .then(() => fail(false))
      .catch(() => fail(true));
  }, [data]);
  if (!data)
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>
          {error ? "Couldn’t open the saved demo." : "Opening workout…"}
        </Text>
        {error && (
          <Button
            title="Try again"
            onPress={() => {
              fail(false);
              retry((n) => n + 1);
            }}
          />
        )}
      </View>
    );
  const update: Store["update"] = (action) =>
    set((prev) => (typeof action === "function" ? action(prev!) : action));
  return (
    <Context.Provider
      value={{
        data,
        update,
        change: (f) => update((d) => ({ ...d, session: f(d.session) })),
      }}
    >
      {error && (
        <Button
          title="Changes unsaved · Retry"
          onPress={() => set({ ...data })}
        />
      )}
      {children}
    </Context.Provider>
  );
}
