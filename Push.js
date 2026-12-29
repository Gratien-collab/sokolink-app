import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import { supabase } from "./supabase";

const projectId = "707bb3ef-82c3-47d3-9b2f-b9f0d94c080a";
let token = null;

if (Platform.OS !== "web") {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false })
  });
}

async function register() {
  try {
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", { name: "SokoLink", importance: Notifications.AndroidImportance.HIGH });
    }
    let { status } = await Notifications.getPermissionsAsync();
    if (status !== "granted") ({ status } = await Notifications.requestPermissionsAsync());
    if (status !== "granted") return;
    token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
    await supabase.rpc("save_push_token", { p_token: token });
  } catch (e) {
    console.warn("Notifications :", e?.message || e);
  }
}

// Enregistre le téléphone dès qu'un compte est connecté (rien sur le web)
export function initPush() {
  if (Platform.OS === "web") return undefined;
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    if (session) setTimeout(register, 0);
  });
  return () => data.subscription.unsubscribe();
}

// À la déconnexion, ce téléphone ne reçoit plus les notifications du compte
export async function removePush() {
  if (token) await supabase.rpc("remove_push_token", { p_token: token });
}
