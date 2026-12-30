import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppState } from "react-native";
import { createClient } from "@supabase/supabase-js";

// Clé "publishable" : prévue pour l'application. Ne jamais mettre la clé secrète ici.
export const supabase = createClient(
  "https://olqjfsovceuufqivcfsz.supabase.co",
  "sb_publishable_4GHfzVcenm9eCAfFfmE9cw_2ClpSse_",
  { auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false } }
);

AppState.addEventListener("change", (state) => {
  if (state === "active") supabase.auth.startAutoRefresh();
  else supabase.auth.stopAutoRefresh();
});

export const authMessage = (error) => {
  const m = String((error && error.message) || "").toLowerCase();
  if (m.includes("already registered")) return "Un compte existe déjà avec cet email. Connectez-vous.";
  if (m.includes("banned")) return "Ce compte est suspendu. Écrivez à sokolink.contact@gmail.com.";
  if (m.includes("invalid login")) return "Email ou mot de passe incorrect.";
  if (m.includes("not confirmed")) return "Confirmez d'abord votre adresse email.";
  if (m.includes("network") || m.includes("fetch")) return "Pas de connexion. Vérifiez votre internet et réessayez.";
  if (m.includes("rate limit")) return "Trop d'essais. Réessayez plus tard.";
  return "Une erreur est survenue : " + ((error && error.message) || "inconnue");
};
