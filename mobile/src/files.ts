import { File, Paths } from "expo-file-system";
import type { ImagePickerAsset } from "expo-image-picker";
export async function saveClip(asset: ImagePickerAsset, key: string) {
  const target = new File(Paths.document, key);
  await new File(asset.uri).copy(target);
}
export async function openClip(key: string) {
  const f = new File(Paths.document, key);
  if (!f.exists) throw Error("Missing file");
  return { uri: f.uri, release: () => {} };
}
export async function removeClip(key: string) {
  const file = new File(Paths.document, key);
  if (file.exists) file.delete();
}
