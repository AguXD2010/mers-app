import Constants from "expo-constants";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { isSupabaseConfigured, supabase } from "./supabaseClient";

export async function syncBroadcastPushToken(params: {
  userId?: string | null;
  role?: string;
  difusionEnabled: boolean;
}): Promise<string | null> {
  if (!isSupabaseConfigured || !supabase) return null;

  try {
    const perm = await Notifications.getPermissionsAsync();
    let finalStatus = perm.status;

    if (finalStatus !== "granted") {
      const req = await Notifications.requestPermissionsAsync();
      finalStatus = req.status;
    }
    if (finalStatus !== "granted") return null;

    const projectId =
      Constants.expoConfig?.extra?.eas?.projectId ??
      Constants.easConfig?.projectId;

    const tokenRes = projectId
      ? await Notifications.getExpoPushTokenAsync({ projectId })
      : await Notifications.getExpoPushTokenAsync();

    const token = tokenRes.data;
    if (!token) return null;

    await supabase.from("push_tokens").upsert(
      {
        token,
        user_id: params.userId ?? null,
        role: params.role ?? "user",
        difusion_enabled: params.difusionEnabled,
        platform: Platform.OS,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "token" }
    );

    return token;
  } catch {
    return null;
  }
}