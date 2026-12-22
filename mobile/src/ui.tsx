import React from "react";
import {
  Text,
  View,
  Pressable,
  StyleSheet,
  ScrollView,
  TextInput,
  type TextInputProps,
} from "react-native";
import { router } from "expo-router";
import { type Session, total } from "./workout";
export const ink = "#281f40",
  violet = "#5741b9",
  sub = "#6b6377",
  peach = "#ffe1d1";
export const s = StyleSheet.create({
  pad: { padding: 20, gap: 16, paddingBottom: 32 },
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  between: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  title: { fontSize: 34, letterSpacing: -1.3, fontWeight: "800", color: ink },
  h: { fontSize: 21, letterSpacing: -0.55, fontWeight: "700", color: ink },
  body: { fontSize: 16, fontWeight: "600", color: ink },
  small: { fontSize: 14, lineHeight: 20, color: sub },
  tag: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.3,
    color: violet,
    textTransform: "uppercase",
  },
  box: { padding: 16, gap: 12, backgroundColor: "#f1edf8", borderRadius: 20 },
  field: {
    fontSize: 18,
    fontWeight: "600",
    backgroundColor: "white",
    color: ink,
    borderWidth: 1,
    borderColor: "#ded8e6",
    borderRadius: 14,
    minHeight: 48,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  pill: {
    minHeight: 44,
    borderRadius: 24,
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#eeeaf6",
  },
});
export function Action({
  label,
  onPress,
  primary = false,
  disabled = false,
  plain = false,
  dark = false,
}: {
  label: string;
  onPress: () => void;
  primary?: boolean;
  disabled?: boolean;
  plain?: boolean;
  dark?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.pill,
        plain && { backgroundColor: "transparent", paddingHorizontal: 4 },
        dark && { backgroundColor: "#2b2146e8" },
        primary && { backgroundColor: violet, minHeight: 58, borderRadius: 18 },
        { opacity: disabled ? 0.4 : pressed ? 0.7 : 1 },
      ]}
    >
      <Text
        style={{
          textAlign: "center",
          color: primary || dark ? "white" : violet,
          fontSize: primary ? 18 : 14,
          fontWeight: "700",
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
export function Page({ children }: { children: React.ReactNode }) {
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={s.pad}
    >
      {children}
    </ScrollView>
  );
}
export function Back({
  label = "Today",
  to = "/",
}: {
  label?: string;
  to?: "/" | "/workout" | "/coach";
}) {
  return (
    <View style={s.row}>
      <Action label={"‹  " + label} plain onPress={() => router.replace(to)} />
    </View>
  );
}
export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={{ gap: 5, flex: 1 }}>
      <Text style={s.small}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        {...props}
        style={[s.field, props.style]}
      />
    </View>
  );
}
export function Progress({ session }: { session: Session }) {
  return (
    <View style={{ gap: 8 }}>
      <View style={s.between}>
        <Text style={s.body}>Session progress</Text>
        <Text style={s.small}>
          {session.logs.length} of {total(session)} sets
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 4 }}>
        {Array.from({ length: total(session) }, (_, i) => (
          <View
            key={i}
            style={{
              flex: 1,
              height: 6,
              borderRadius: 4,
              backgroundColor: i < session.logs.length ? violet : "#e6e0eb",
            }}
          />
        ))}
      </View>
    </View>
  );
}
export const clock = (seconds: number) =>
  [Math.floor(seconds / 60), Math.floor(seconds % 60)]
    .map((v) => String(v).padStart(2, "0"))
    .join(":");
export function Results({
  session,
  extra,
}: {
  session: Session;
  extra?: (id: string) => React.ReactNode;
}) {
  return (
    <>
      {session.plan.exercises.map((e, i) => (
        <View style={s.box} key={i}>
          <Text style={s.body}>{e.name}</Text>
          {session.logs
            .filter((l) => l.exercise === i)
            .map((log) => (
              <View key={log.id} style={{ gap: 4 }}>
                <View style={s.between}>
                  <Text style={s.small}>Set {log.number}</Text>
                  <Text style={s.body}>
                    {log.reps} reps · {log.weight} lb
                  </Text>
                </View>
                {extra?.(log.id)}
              </View>
            ))}
          {!session.logs.some((l) => l.exercise === i) && (
            <Text style={s.small}>No sets logged</Text>
          )}
        </View>
      ))}
    </>
  );
}
