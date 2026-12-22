import { Requests } from "../Requests";
import { useState } from "react";
import { View, Text } from "react-native";
import { router } from "expo-router";
import { useDemo } from "../store";
import { begin, client, coach, complete, type Plan } from "../workout";
import { Page, s, Action, Results, Progress } from "../ui";

export default function Coach() {
  const {
    data: { session, templates },
    update,
  } = useDemo();
  const [pending, confirm] = useState<Plan>();
  function assign(plan: Plan) {
    if (session.started) {
      confirm(plan);
      return;
    }
    update((d) => ({ ...d, session: begin(plan) }));
    router.replace("/");
  }
  return (
    <Page>
      <View style={s.between}>
        <Text style={s.tag}>Coach demo</Text>
        <Action label="Demo · Trainee" onPress={() => router.replace("/")} />
      </View>
      <Text style={s.title}>{coach}</Text>
      <Text style={s.small}>
        Local role switcher for development only. Both roles share this device.
      </Text>
      <Requests coach />
      <Text style={s.h}>Workout templates</Text>
      {templates.map((p, i) => (
        <View key={i} style={s.box}>
          <Text style={s.h}>{p.name}</Text>
          <Text style={s.small}>
            {p.exercises.map((e) => e.name).join("  ·  ")}
          </Text>
          <View style={s.between}>
            <Action
              label="Edit"
              plain
              onPress={() =>
                router.push({ pathname: "/builder", params: { id: String(i) } })
              }
            />
            <Action
              dark
              label={"Assign to " + client}
              onPress={() => assign(p)}
            />
          </View>
          {pending === p && (
            <>
              <Text style={s.body}>
                Replace the current session, including its sets and reviews?
              </Text>
              <View style={s.between}>
                <Action label="Cancel" onPress={() => confirm(undefined)} />
                <Action
                  label="Replace session"
                  dark
                  onPress={() => {
                    update((d) => ({ ...d, session: begin(p) }));
                    router.replace("/");
                  }}
                />
              </View>
            </>
          )}
        </View>
      ))}
      <Action
        primary
        label="New workout"
        onPress={() => router.push("/builder")}
      />
      <Text style={s.h}>
        {client} · {session.plan.name}
      </Text>
      <Text style={s.tag}>
        {complete(session)
          ? "Completed"
          : session.started
            ? "In progress"
            : "Assigned"}
      </Text>
      <Progress session={session} />
      <Results session={session} />
    </Page>
  );
}
