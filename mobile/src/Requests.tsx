import { useState } from "react";
import { Text, View } from "react-native";
import { router } from "expo-router";
import { attach, detach, inbox } from "./reviews";
import { useDemo } from "./store";
import { s, Action, clock } from "./ui";
import { ClipPicker } from "./ClipPicker";
import { samples } from "./assets";
import { client } from "./workout";

export function Attach({ id }: { id: string }) {
  const {
    data: { session },
    change,
  } = useDemo();
  const [open, toggle] = useState(false);
  const item = session.reviews[id];
  const [index, num] = id.split("-").map(Number);
  const e = session.plan.exercises[index];
  function pick(key: string) {
    change((current) =>
      current.plan === session.plan ? attach(current, id, key) : current,
    );
    toggle(false);
  }
  if (item)
    return (
      <View style={s.between}>
        <Text style={s.body}>Clip attached · Set {num}</Text>
        <Action
          label="Remove clip"
          plain
          onPress={() => change((old) => detach(old, id))}
        />
      </View>
    );
  return (
    <View style={{ gap: 6 }}>
      <Action
        label={open ? "Cancel" : "Attach clip · Set " + num}
        plain
        onPress={() => toggle(!open)}
      />
      {open && (
        <View style={s.box}>
          <Text style={s.body}>
            {e.name} · Set {num}
          </Text>
          <Text style={s.small}>
            Only use sample footage. Both demo roles can see it on this device
            once the set is logged.
          </Text>
          {samples[e.clip] && (
            <Action
              dark
              label="Use animated sample"
              onPress={() => pick(e.clip)}
            />
          )}
          <ClipPicker onPick={pick} />
        </View>
      )}
    </View>
  );
}
export function Requests({ coach = false }: { coach?: boolean }) {
  const {
    data: { session },
  } = useDemo();
  const items = inbox(session);
  if (!items.length && !coach) return null;
  return (
    <View style={{ gap: 10 }}>
      <Text style={s.h}>{coach ? "Form requests" : "Form review"}</Text>
      {!items.length && <Text style={s.small}>No requests yet.</Text>}
      {[false, true].map((reviewed) =>
        items
          .filter((l) => !!l.review.reply === reviewed)
          .map((l) => (
            <View key={l.id} style={s.box}>
              <Text style={s.tag}>
                {reviewed ? "Reviewed" : "Pending"} · {client}
              </Text>
              <Text style={s.body}>
                {l.name} · Set {l.number}
              </Text>
              <Text style={s.small}>
                {l.reps} reps · {l.weight} lb
              </Text>
              <Action
                dark
                label={
                  l.review.reply
                    ? clock(l.review.reply.ms / 1000) +
                      "  ·  " +
                      l.review.reply.text
                    : "Open clip"
                }
                onPress={() =>
                  router.push({
                    pathname: "/review",
                    params: { id: l.id, role: coach ? "coach" : "trainee" },
                  })
                }
              />
            </View>
          )),
      )}
    </View>
  );
}
