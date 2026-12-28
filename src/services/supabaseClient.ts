import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { Platform } from "react-native";

const HTTP_URL_RE = /^https?:\/\/[^/\s?#]+/i;

const supabaseUrl = (process.env.EXPO_PUBLIC_SUPABASE_URL ?? "").trim();
const supabaseAnonKey = (process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();

const hasValidEnv =
  HTTP_URL_RE.test(supabaseUrl) && supabaseAnonKey.length > 0;

if (!hasValidEnv && (supabaseUrl || supabaseAnonKey)) {
  if (typeof __DEV__ !== "undefined" && __DEV__) {
    console.warn(
      "[Supabase] EXPO_PUBLIC_SUPABASE_URL o EXPO_PUBLIC_SUPABASE_ANON_KEY inválidos.",
    );
  }
}

const isSsr = Platform.OS === "web" && typeof window === "undefined";

const ssrSafeStorage = {
  getItem: async (key: string): Promise<string | null> => {
    if (isSsr) return null;
    try {
      return await AsyncStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem: async (key: string, value: string): Promise<void> => {
    if (isSsr) return;
    try {
      await AsyncStorage.setItem(key, value);
    } catch {
      // Ignorar errores de almacenamiento (ej. modo privado en web)
    }
  },
  removeItem: async (key: string): Promise<void> => {
    if (isSsr) return;
    try {
      await AsyncStorage.removeItem(key);
    } catch {
      // Ignorar errores de almacenamiento
    }
  },
};

function buildSupabaseClient(): SupabaseClient | null {
  if (!hasValidEnv) return null;
  try {
    return createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: ssrSafeStorage,
        autoRefreshToken: !isSsr,
        persistSession: !isSsr,
        detectSessionInUrl: false,
      },
    });
  } catch (err) {
    if (typeof __DEV__ !== "undefined" && __DEV__) {
      console.warn("[Supabase] Error al inicializar cliente:", err);
    }
    return null;
  }
}

export const supabase = buildSupabaseClient();
export const isSupabaseConfigured = supabase !== null;