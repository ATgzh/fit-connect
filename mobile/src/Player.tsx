import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  PanResponder,
  StyleSheet,
  useWindowDimensions,
  Keyboard,
} from "react-native";
import { useVideoPlayer, VideoView, type VideoPlayer } from "expo-video";
import { useEvent } from "expo";
import { openClip } from "./files";
import { samples } from "./assets";
import { Action, ink, s } from "./ui";

function setAudio(player: VideoPlayer, muted: boolean) {
  player.muted = muted;
}
type Props = {
  clip: string;
  swipe?: (by: number) => void;
  controls?: (player: VideoPlayer) => React.ReactNode;
};
export function Player(props: Props) {
  const { clip } = props;
  const [local, resolve] = useState<string | null>(null);
  useEffect(() => {
    if (samples[clip]) return;
    let live = true,
      release: (() => void) | undefined;
    openClip(clip)
      .then((file) => {
        if (live) {
          release = file.release;
          resolve(file.uri);
        } else file.release();
      })
      .catch(() => {
        if (live) resolve("");
      });
    return () => {
      live = false;
      release?.();
    };
  }, [clip]);
  if (samples[clip]) return <Playback {...props} />;
  if (!local)
    return (
      <Text style={s.body}>
        {local === ""
          ? "Local clip unavailable. Your set results are safe."
          : "Opening clip…"}
      </Text>
    );
  return <Playback {...props} clip={local} />;
}
function Playback({ clip, swipe, controls }: Props) {
  const source = samples[clip]?.video ?? clip;
  const player = useVideoPlayer(source, (p) => {
    p.muted = true;
    p.loop = !controls;
  });
  const [muted, mute] = useState(true);
  const { isPlaying } = useEvent(player, "playingChange", {
    isPlaying: player.playing,
  });
  const { status } = useEvent(player, "statusChange", {
    status: player.status,
  });
  const { height } = useWindowDimensions();
  useEffect(() => {
    if (!controls) player.play();
  }, [player, controls]);
  const pan = PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) =>
      !!swipe &&
      !Keyboard.isVisible() &&
      Math.abs(g.dy) > 14 &&
      Math.abs(g.dy) > Math.abs(g.dx) * 2,
    onPanResponderRelease: (_, g) => {
      if (Math.abs(g.dy) > 54 && Math.abs(g.dy) > Math.abs(g.dx) * 2)
        swipe?.(g.dy < 0 ? 1 : -1);
    },
  });
  return (
    <View style={{ gap: 10 }}>
      <View
        style={{
          backgroundColor: ink,
          borderRadius: 22,
          overflow: "hidden",
          height: Math.max(205, Math.min(height * 0.43, 450)),
        }}
      >
        <VideoView
          style={{ width: "100%", height: "100%" }}
          player={player}
          nativeControls={false}
          playsInline
          contentFit={controls || !samples[clip] ? "contain" : "cover"}
          surfaceType="textureView"
        />
        {swipe && (
          <View
            style={{ ...StyleSheet.absoluteFill, ...{ touchAction: "none" } }}
            {...pan.panHandlers}
          />
        )}
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: 12,
            top: 12,
            backgroundColor: "#281f40e5",
            borderRadius: 12,
            padding: 8,
          }}
        >
          <Text style={[s.tag, { color: "white" }]}>
            {samples[clip] ? "Animated sample" : "Local clip"}
          </Text>
        </View>
        <View
          style={{
            position: "absolute",
            bottom: 10,
            left: 12,
            right: 12,
            flexDirection: "row",
            justifyContent: "space-between",
          }}
        >
          <Action
            dark
            label={isPlaying ? "Pause" : "Play"}
            onPress={() => (isPlaying ? player.pause() : player.play())}
          />
          <Action
            dark
            label="Replay"
            onPress={() => {
              player.replay();
              player.play();
            }}
          />
          <Action
            dark
            label={muted ? "Unmute" : "Mute"}
            onPress={() => {
              setAudio(player, !muted);
              mute(!muted);
            }}
          />
        </View>
      </View>
      {status === "error" ? (
        <Text style={s.body}>Clip unavailable. Your set results are safe.</Text>
      ) : (
        controls?.(player)
      )}
    </View>
  );
}
