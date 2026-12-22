import { useState } from "react";
import { Text, View } from "react-native";
import { launchImageLibraryAsync } from "expo-image-picker";
import { saveClip } from "./files";
import { Action, s } from "./ui";
export function ClipPicker({ onPick }: { onPick: (key: string) => void }) {
  const [message, setMessage] = useState("");
  async function choose() {
    try {
      setMessage("");
      const result = await launchImageLibraryAsync({
        mediaTypes: ["videos"],
        allowsEditing: false,
      });
      if (result.canceled) return;
      setMessage("Copying clip…");
      const asset = result.assets[0],
        ext = asset.fileName?.match(/\.(mov|mp4|m4v|webm)$/i)?.[1] ?? "mp4";
      const key =
        "demo-" +
        Date.now() +
        "-" +
        Math.random().toString(36).slice(2) +
        "." +
        ext;
      await saveClip(asset, key);
      onPick(key);
      setMessage("");
    } catch {
      setMessage(
        "Couldn’t save this video. Check permissions and storage, then try again.",
      );
    }
  }
  return (
    <View>
      <Action
        label="Choose local video"
        disabled={message === "Copying clip…"}
        onPress={choose}
      />
      {!!message && <Text style={s.small}>{message}</Text>}
    </View>
  );
}
