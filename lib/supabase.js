import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import Constants from "expo-constants";
import "react-native-url-polyfill/auto";

// Prefer app config `extra` (EAS / app.json) then fall back to process.env for local dev
const env = Constants?.expoConfig?.extra || {};
const supabaseUrl =
  process.env.EXPO_PUBLIC_SUPABASE_URL ?? env.EXPO_PUBLIC_SUPABASE_URL;
console.log("Supabase URL: ", supabaseUrl);
const supabaseKey =
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISH_KEY ??
  env.EXPO_PUBLIC_SUPABASE_PUBLISH_KEY;
console.log("Supabase Key: ", !!supabaseKey);

if (!supabaseUrl) {
  throw new Error(
    "supabaseUrl is required. Set EXPO_PUBLIC_SUPABASE_URL in app.json -> expo.extra or provide it as an environment variable.",
  );
}
if (!supabaseKey) {
  throw new Error(
    "supabaseKey is required. Set EXPO_PUBLIC_SUPABASE_PUBLISH_KEY in app.json -> expo.extra or provide it as an environment variable.",
  );
}

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
