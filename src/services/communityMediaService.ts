import * as FileSystem from "expo-file-system/legacy";
import * as ImagePicker from "expo-image-picker";
import { isSupabaseConfigured, supabase } from "./supabaseClient";

const CACHE_DIR = `${FileSystem.documentDirectory ?? ""}mers-broadcast-images/`;

/** Abre la galería y devuelve la URI local de la imagen elegida */
export async function pickBroadcastImage(): Promise<string | null> {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) return null;

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    quality: 0.85,
    allowsEditing: false,
  });

  if (result.canceled || !result.assets?.[0]?.uri) return null;
  return result.assets[0].uri;
}

/** Sube la imagen al bucket público broadcast-images de Supabase y devuelve su URL */
export async function uploadBroadcastImage(localUri: string): Promise<string | null> {
  if (!isSupabaseConfigured || !supabase) return null;
  try {
    const ext = localUri.split(".").pop()?.toLowerCase() || "jpg";
    const fileName = `broadcast-${Date.now()}.${ext}`;
    const response = await fetch(localUri);
    const blob = await response.blob();

    const { error } = await supabase.storage
      .from("broadcast-images")
      .upload(fileName, blob, {
        contentType: ext === "png" ? "image/png" : "image/jpeg",
        upsert: false,
      });

    if (error) return null;

    const { data } = supabase.storage
      .from("broadcast-images")
      .getPublicUrl(fileName);

    return data.publicUrl ?? null;
  } catch {
    return null;
  }
}

/** Descarga y guarda la imagen en el teléfono del usuario para verla offline */
export async function getCachedBroadcastImage(remoteUrl: string): Promise<string> {
  if (!remoteUrl || !FileSystem.documentDirectory) return remoteUrl;
  try {
    const info = await FileSystem.getInfoAsync(CACHE_DIR);
    if (!info.exists) {
      await FileSystem.makeDirectoryAsync(CACHE_DIR, { intermediates: true });
    }
    const safeName = remoteUrl.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-80);
    const localPath = `${CACHE_DIR}${safeName}`;
    const localInfo = await FileSystem.getInfoAsync(localPath);
    if (localInfo.exists) return localPath;

    const downloaded = await FileSystem.downloadAsync(remoteUrl, localPath);
    return downloaded.uri;
  } catch {
    return remoteUrl;
  }
}

/** Corazones globales en toda la red (comunidad) */
export async function toggleCommunityLikeRemote(
  postId: string,
  liked: boolean
): Promise<number | null> {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data, error } = await supabase.rpc("toggle_community_like", {
    post_id: postId,
    delta: liked ? 1 : -1,
  });
  if (error) return null;
  return typeof data === "number" ? data : null;
}

/** Corazones globales en toda la red (difusiones) */
export async function toggleBroadcastLikeRemote(
  broadcastId: string,
  liked: boolean
): Promise<number | null> {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data, error } = await supabase.rpc("toggle_broadcast_like", {
    post_id: broadcastId,
    delta: liked ? 1 : -1,
  });
  if (error) return null;
  return typeof data === "number" ? data : null;
}