import { Raw } from "./i18n";
import React, { useState, useEffect, useCallback } from "react";
import { View, TouchableOpacity } from "react-native";
import { Text, TextInput } from "./i18n";
import { supabase } from "./supabase";

const input = { borderWidth: 1, borderColor: "#ccc", borderRadius: 10, padding: 10, marginVertical: 6 };
const link = { color: "#087a45", fontWeight: "700", paddingVertical: 8 };

export function SellerTrust({ sellerId, own }) {
  const [reviews, setReviews] = useState([]);
  const [mode, setMode] = useState(null);
  const [stars, setStars] = useState(0);
  const [text, setText] = useState("");
  const [info, setInfo] = useState("");
  const load = useCallback(async () => {
    const r = await supabase.from("reviews").select("id,stars,comment").eq("seller_id", sellerId).order("created_at", { ascending: false }).limit(200);
    if (!r.error) setReviews(r.data);
  }, [sellerId]);
  useEffect(() => { setMode(null); setInfo(""); load(); }, [load]);

  const open = (m) => { setMode(mode === m ? null : m); setText(""); setInfo(""); };
  const send = async () => {
    const { data } = await supabase.auth.getSession();
    const me = data.session?.user.id;
    if (!me) return setInfo("Connectez-vous d'abord.");
    if (mode === "rate" && !stars) return setInfo("Choisissez une note.");
    if (mode === "report" && text.trim().length < 5) return setInfo("Expliquez le problème.");
    const r = mode === "rate"
      ? await supabase.from("reviews").upsert({ seller_id: sellerId, buyer_id: me, stars, comment: text.trim() }, { onConflict: "seller_id,buyer_id" })
      : await supabase.from("reports").insert({ seller_id: sellerId, reporter_id: me, reason: text.trim() });
    if (r.error) return setInfo(mode === "rate" ? "Avis refusé : il faut avoir reçu une commande de ce vendeur." : "Envoi impossible. Réessayez.");
    setInfo(mode === "rate" ? "Merci pour votre avis." : "Signalement envoyé à l'équipe SokoLink.");
    setMode(null);
    load();
  };

  const average = reviews.length ? (reviews.reduce((n, r) => n + r.stars, 0) / reviews.length).toFixed(1) : null;
  return (
    <View style={{ marginVertical: 8 }}>
      <Text style={{ fontWeight: "700" }}>{average ? `⭐ ${average} / 5 (${reviews.length} avis)` : "Aucun avis pour ce vendeur."}</Text>
      {reviews.filter((r) => r.comment).slice(0, 3).map((r) => <Text key={r.id}>{"★".repeat(r.stars)} <Raw>{r.comment}</Raw></Text>)}
      {!own && (
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <TouchableOpacity onPress={() => open("rate")}><Text style={link}>Donner un avis</Text></TouchableOpacity>
          <TouchableOpacity onPress={() => open("report")}><Text style={[link, { color: "#b00020" }]}>Signaler le vendeur</Text></TouchableOpacity>
        </View>
      )}
      {mode === "rate" && (
        <View style={{ flexDirection: "row" }}>
          {[1, 2, 3, 4, 5].map((n) => (
            <TouchableOpacity key={n} onPress={() => setStars(n)} accessibilityLabel={n + " sur 5"}><Text style={{ fontSize: 30, color: "#e6a100", paddingHorizontal: 4 }}>{n <= stars ? "★" : "☆"}</Text></TouchableOpacity>
          ))}
        </View>
      )}
      {mode && (
        <>
          <TextInput value={text} onChangeText={setText} multiline maxLength={500} style={input} placeholder={mode === "rate" ? "Votre commentaire (facultatif)" : "Quel est le problème ?"} />
          <TouchableOpacity onPress={send}><Text style={link}>Envoyer</Text></TouchableOpacity>
        </>
      )}
      {!!info && <Text>{info}</Text>}
    </View>
  );
}

// Visible seulement par l'administrateur (la base filtre aussi)
export function AdminReports() {
  const [list, setList] = useState(null);
  useEffect(() => {
    supabase.from("reports").select("*").order("created_at", { ascending: false }).limit(50).then((r) => setList(r.error ? null : r.data));
  }, []);
  return (
    <View style={{ marginVertical: 12 }}>
      <Text style={{ fontSize: 18, fontWeight: "700" }}>Signalements</Text>
      {!list ? <Text>Indisponibles.</Text> : !list.length ? <Text>Aucun signalement.</Text> : list.map((r) => (
        <Text key={r.id} style={{ paddingVertical: 8 }}><Raw>{r.shop_name}</Raw> : <Raw>{r.reason}</Raw> (par <Raw>{r.reporter_name}</Raw>)</Text>
      ))}
    </View>
  );
}
