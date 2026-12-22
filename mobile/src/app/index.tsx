import { Attach, Requests } from "../Requests";
import { useState } from "react";
import { Text, View, Image } from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useDemo } from "../store";
import { begin, client, coach, complete, count, undo } from "../workout";
import { Page, s, Action, Progress, Results, peach, ink } from "../ui";
import { samples } from "../assets";
export default function Today() {
  const {
    data: { session },
    change,
  } = useDemo();
  const { plan, started } = session,
    done = complete(session);
  const [confirm, setConfirm] = useState(false);
  function open() {
    change((w) => ({ ...w, started: true }));
    router.replace("/workout");
  }
  return (
    <Page>
      <View style={s.between}>
        <View>
          <Text style={s.tag}>Hi, {client.split(" ")[0]}</Text>
          <Text style={s.title}>{done ? "Workout complete" : "Today"}</Text>
        </View>
        <Action label="Demo · Coach" onPress={() => router.replace("/coach")} />
      </View>
      <View
        style={{ borderRadius: 24, overflow: "hidden", backgroundColor: ink }}
      >
        {samples[plan.exercises[0].clip] ? (
          <Image
            source={samples[plan.exercises[0].clip].poster}
            style={{ width: "100%", height: 215, opacity: 0.96 }}
          />
        ) : (
          <View style={{ height: 115, justifyContent: "center", padding: 20 }}>
            <Text style={[s.tag, { color: peach }]}>Personal workout</Text>
          </View>
        )}
        {samples[plan.exercises[0].clip] && (
          <LinearGradient
            colors={["transparent", ink]}
            style={{
              position: "absolute",
              top: 145,
              height: 72,
              width: "100%",
            }}
          />
        )}
        <View
          style={{
            paddingHorizontal: 20,
            paddingBottom: 20,
            gap: 6,
            marginTop: -18,
          }}
        >
          <Text style={[s.title, { color: "white" }]}>{plan.name}</Text>
          <Text style={[s.body, { color: peach }]}>
            {plan.minutes} min · {plan.exercises.length} exercises
          </Text>
          <Text style={{ color: "white", fontSize: 15 }}>Coach {coach}</Text>
        </View>
      </View>
      <Progress session={session} />
      {done ? (
        <>
          <Results
            session={session}
            extra={(id) => (!session.reviews[id] ? <Attach id={id} /> : null)}
          />
          <Action
            label="Undo last set"
            onPress={() => {
              change(undo);
              router.replace("/workout");
            }}
          />
        </>
      ) : (
        <>
          <Action
            label={started ? "Resume workout  →" : "Start workout  →"}
            primary
            onPress={open}
          />
          <Requests />
          <Text style={s.h}>Exercises</Text>
          {plan.exercises.map((e, i) => (
            <View style={s.row} key={i}>
              {samples[e.clip] ? (
                <Image
                  source={samples[e.clip].poster}
                  style={{ width: 64, height: 64, borderRadius: 15 }}
                />
              ) : (
                <Text style={s.tag}>Video</Text>
              )}
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={s.body}>{e.name}</Text>
                <Text style={s.small}>
                  {e.sets} × {e.reps} reps · {e.rest}s rest
                </Text>
              </View>
              <Text style={s.tag}>
                {count(session, i)}/{e.sets}
              </Text>
            </View>
          ))}
        </>
      )}
      {done && <Requests />}
      {started && !done && session.logs.length > 0 && (
        <>
          <Text style={s.h}>Logged sets</Text>
          <Results
            session={session}
            extra={(id) => (!session.reviews[id] ? <Attach id={id} /> : null)}
          />
        </>
      )}
      {started &&
        (confirm ? (
          <View style={s.box}>
            <Text style={s.body}>
              Clear this session, its results and reviews?
            </Text>
            <View style={s.between}>
              <Action label="Cancel" onPress={() => setConfirm(false)} />
              <Action
                label="Clear session"
                dark
                onPress={() => {
                  change(() => begin(plan));
                  setConfirm(false);
                }}
              />
            </View>
          </View>
        ) : (
          <Action label="Reset demo" plain onPress={() => setConfirm(true)} />
        ))}
    </Page>
  );
}
