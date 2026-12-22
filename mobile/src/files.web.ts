import type { ImagePickerAsset } from "expo-image-picker";
// Object URLs stop working after a refresh. Persist the Blob and create a fresh URL per player.
async function access(
  key: string,
  mode: "read" | "save" | "remove",
  blob?: Blob,
) {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("fitness-demo-clips", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("clips");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  try {
    return await new Promise<Blob | undefined>((resolve, reject) => {
      const tx = db.transaction(
        "clips",
        mode === "read" ? "readonly" : "readwrite",
      );
      const store = tx.objectStore("clips");
      const op =
        mode === "read"
          ? store.get(key)
          : mode === "save"
            ? store.put(blob, key)
            : store.delete(key);
      tx.oncomplete = () => resolve(mode === "read" ? op.result : undefined);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}
export async function saveClip(asset: ImagePickerAsset, key: string) {
  await access(
    key,
    "save",
    asset.file ?? (await (await fetch(asset.uri)).blob()),
  );
}
export async function openClip(key: string) {
  const blob = await access(key, "read");
  if (!blob) throw Error("Missing file");
  const uri = URL.createObjectURL(blob);
  return { uri, release: () => URL.revokeObjectURL(uri) };
}
export async function removeClip(key: string) {
  await access(key, "remove");
}
