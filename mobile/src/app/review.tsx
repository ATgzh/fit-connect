import { useState, useEffect } from "react";
import { Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import type { VideoPlayer } from "expo-video";
import Slider from "@react-native-community/slider";
import { Player } from "../Player";
import { Page, Back, s, Action, Field, clock, violet } from "../ui";
import { useDemo } from "../store";
import { detach, inbox, reply } from "../reviews";
import { type Reply } from "../workout";
export default function Review() {
  const { role, id } = useLocalSearchParams<{ role: string; id: string }>();
  const coach = role === "coach";
  const {
    data: { session },
    change,
  } = useDemo();
  const [confirm, ask] = useState(false);
  const item = inbox(session).find((l) => l.id === id);
  return (
    <Page>
      <Back label={coach ? "Coach" : "Today"} to={coach ? "/coach" : "/"} />
      {!item ? (
        <Text style={s.h}>Video unavailable</Text>
      ) : (
        <>
          <Text style={s.tag}>
            {coach ? "Coach" : "Trainee"} demo ·{" "}
            {item.review.reply ? "Reviewed" : "Pending"}
          </Text>
          <Text style={s.h}>
            {item.name} · Set {item.number} · {item.reps} reps · {item.weight}{" "}
            lb
          </Text>
          <Player
            key={item.review.clip}
            clip={item.review.clip}
            controls={(player) => (
              <Controls
                player={player}
                note={item.review.reply}
                coach={coach}
                send={(note, duration) =>
                  change((s) => reply(s, id, note, duration))
                }
              />
            )}
          />
          {!coach &&
            (confirm ? (
              <View style={s.box}>
                <Text style={s.body}>
                  Remove the clip and reply? Your set stays logged.
                </Text>
                <Action
                  label="Remove review"
                  dark
                  onPress={() => {
                    change((old) => detach(old, id));
                    router.replace("/");
                  }}
                />
                <Action label="Cancel" onPress={() => ask(false)} />
              </View>
            ) : (
              <Action label="Delete review" plain onPress={() => ask(true)} />
            ))}
        </>
      )}
    </Page>
  );
}
function seek(p: VideoPlayer, seconds: number) {
  p.pause();
  p.currentTime = Math.min(p.duration, Math.max(0, seconds));
}
function speed(p: VideoPlayer, rate: number) {
  p.playbackRate = rate;
}
function Controls({
  player,
  note,
  coach,
  send,
}: {
  player: VideoPlayer;
  note?: Reply;
  coach: boolean;
  send: (note: Reply, duration: number) => void;
}) {
  const [time, setTime] = useState(0),
    [duration, setDuration] = useState(0),
    [slow, setSlow] = useState(false);
  const [text, write] = useState("");
  useEffect(() => {
    let jumped = false;
    const timer = setInterval(() => {
      if (!Number.isFinite(player.duration) || player.duration <= 0) return;
      if (!jumped && note) {
        seek(player, note.ms / 1000);
        jumped = true;
      }
      setDuration(player.duration);
      setTime(player.currentTime);
    }, 120);
    return () => clearInterval(timer);
  }, [player, note]);
  return (
    <View style={{ gap: 10 }}>
      <View style={s.between}>
        <Text style={s.body}>
          {clock(time)} / {clock(duration)}
        </Text>
        <Action
          label="−1s"
          onPress={() => seek(player, player.currentTime - 1)}
          disabled={!duration}
        />
        <Action
          label="+1s"
          onPress={() => seek(player, player.currentTime + 1)}
          disabled={!duration}
        />
        <Action
          dark={slow}
          label={slow ? "1×" : "0.5×"}
          onPress={() => {
            speed(player, slow ? 1 : 0.5);
            setSlow(!slow);
          }}
        />
      </View>
      <Slider
        accessibilityLabel="Seek video"
        style={{ height: 36 }}
        minimumValue={0}
        maximumValue={duration || 1}
        value={time}
        disabled={!duration}
        minimumTrackTintColor={violet}
        thumbTintColor={violet}
        onSlidingStart={() => player.pause()}
        onValueChange={(v) => seek(player, v)}
      />
      {note ? (
        <Action
          label={clock(note.ms / 1000) + "  ·  " + note.text}
          onPress={() => seek(player, note.ms / 1000)}
          disabled={!duration}
        />
      ) : coach ? (
        <>
          <Field
            label="Coach feedback"
            onFocus={() => player.pause()}
            placeholder="Leave a note at this moment"
            maxLength={400}
            value={text}
            onChangeText={write}
            multiline
          />
          <Action
            primary
            disabled={!duration || !text.trim()}
            label={"Save note at " + clock(time)}
            onPress={() => {
              player.pause();
              send(
                { ms: Math.round(player.currentTime * 1000), text },
                Math.round(duration * 1000),
              );
            }}
          />
        </>
      ) : (
        <Text style={s.small}>Waiting for your coach’s note.</Text>
      )}
    </View>
  );
}
