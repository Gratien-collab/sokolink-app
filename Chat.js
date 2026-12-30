import { Raw } from "./i18n";
import React, { useState, useEffect, useCallback } from "react";
import { View, TouchableOpacity, Modal, ScrollView, KeyboardAvoidingView, Platform } from "react-native";
import { Text, TextInput } from "./i18n";
import { supabase } from "./supabase";

const green = { backgroundColor: "#087a45", borderRadius: 10, padding: 12, alignItems: "center", marginVertical: 6 };
const white = { color: "#fff", fontWeight: "700" };

// Identifiant Supabase (uuid) : dans App.js, userId est l'email, que la base refuse
function useAuthId() {
  const [id, setId] = useState(null);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setId(data.session?.user.id || null));
  }, []);
  return id;
}

// Recharge toutes les 8 secondes tant que l'écran est affiché
function useMessages(userId) {
  const [list, setList] = useState([]);
  const [error, setError] = useState(false);
  const load = useCallback(async () => {
    if (!userId) return setList([]);
    const r = await supabase.from("messages").select("*").order("created_at", { ascending: false }).limit(300);
    setError(!!r.error);
    if (!r.error) setList(r.data.filter((m) => m.sender_id === userId || m.recipient_id === userId));
  }, [userId]);
  useEffect(() => {
    load();
    const t = setInterval(load, 8000);
    return () => clearInterval(t);
  }, [load]);
  return { list, error, load };
}

function Thread({ other, title, draft, onClose }) {
  const userId = useAuthId();
  const { list, error, load } = useMessages(userId);
  const [text, setText] = useState(draft || "");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState("");
  // Marque comme lus les messages reçus dans cette conversation
  const pending = list.some((m) => m.sender_id === other && m.recipient_id === userId && m.read_at === null);
  useEffect(() => {
    if (pending) supabase.rpc("mark_read", { p_from: other }).then(load);
  }, [pending, other, load]);
  const [blocked, setBlocked] = useState(false);
  useEffect(() => {
    if (!userId) return;
    supabase.from("blocks").select("blocked_id").eq("blocker_id", userId).eq("blocked_id", other)
      .then((r) => setBlocked(!!r.data?.length));
  }, [userId, other]);
  const toggleBlock = async () => {
    const r = blocked
      ? await supabase.from("blocks").delete().eq("blocker_id", userId).eq("blocked_id", other)
      : await supabase.from("blocks").insert({ blocker_id: userId, blocked_id: other });
    if (!r.error) { setBlocked(!blocked); setFailed(""); }
  };
  const send = async () => {
    if (!text.trim() || busy) return;
    if (blocked) return setFailed("Message non envoyé : vous avez bloqué cette personne. Débloquez-la pour lui écrire.");
    if (!userId) return setFailed("Message non envoyé : connectez-vous à votre compte.");
    setBusy(true);
    const r = await supabase.from("messages").insert({ sender_id: userId, recipient_id: other, body: text.trim() });
    setBusy(false);
    let why = "";
    if (r.error) {
      const b = await supabase.rpc("is_blocked", { p_other: other });
      if (b.data) why = "Message non envoyé : cette personne ne reçoit pas vos messages (vous êtes bloqué).";
      else if (/fetch|network/i.test(r.error.message)) why = "Message non envoyé : pas de connexion Internet. Réessayez.";
      else if (r.error.code === "42501") why = "Message non envoyé : la boutique de ce vendeur n'est pas active.";
      else why = "Message non envoyé : erreur du serveur. Réessayez plus tard.";
    }
    setFailed(why);
    if (!r.error) { setText(""); load(); }
  };
  const thread = list.filter((m) => m.sender_id === other || m.recipient_id === other).reverse();
  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: "#fff", padding: 14, paddingTop: 44 }}>
        <TouchableOpacity onPress={onClose}><Text style={{ color: "#087a45", fontWeight: "700", paddingVertical: 8 }}>‹ Retour</Text></TouchableOpacity>
        <Text style={{ fontSize: 18, fontWeight: "700" }}><Raw>{title}</Raw></Text>
        <TouchableOpacity onPress={toggleBlock}><Text style={{ color: "#b00020", paddingVertical: 8 }}>{blocked ? "Débloquer cette personne" : "Bloquer cette personne"}</Text></TouchableOpacity>
        {blocked && <Text>Vous avez bloqué cette personne : aucun message ne peut être envoyé.</Text>}
        <ScrollView style={{ flex: 1 }} ref={(r) => r && r.scrollToEnd({ animated: false })}>
          {thread.map((m) => (
            <View key={m.id} style={{ alignSelf: m.sender_id === userId ? "flex-end" : "flex-start", maxWidth: "80%", backgroundColor: m.sender_id === userId ? "#dcf2e4" : "#f0f0f0", borderRadius: 12, padding: 10, marginVertical: 4 }}>
              <Text><Raw>{m.body}</Raw></Text>
            </View>
          ))}
        </ScrollView>
        {!!(failed || error) && <Text style={{ color: "#b00020" }}>{failed || "Impossible de charger les messages. Vérifiez votre connexion."}</Text>}
        <TextInput value={text} onChangeText={setText} multiline maxLength={1000} placeholder="Votre message" style={{ borderWidth: 1, borderColor: "#ccc", borderRadius: 10, padding: 10, maxHeight: 100 }} />
        <TouchableOpacity onPress={send} style={green}><Text style={white}>{busy ? "Envoi…" : "Envoyer"}</Text></TouchableOpacity>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function ContactSeller({ sellerId, shop, product }) {
  const userId = useAuthId();
  const [open, setOpen] = useState(false);
  if (!userId) return null;
  return (
    <>
      <TouchableOpacity onPress={() => setOpen(true)} style={green}><Text style={white}>Contacter le vendeur</Text></TouchableOpacity>
      {open && <Thread userId={userId} other={sellerId} title={shop} draft={"Bonjour, je suis intéressé par « " + product + " »."} onClose={() => setOpen(false)} />}
    </>
  );
}

export function Inbox() {
  const userId = useAuthId();
  const { list, error } = useMessages(userId);
  const [open, setOpen] = useState(null);
  if (!userId) return <Text>Connectez-vous pour voir vos messages.</Text>;
  const chats = new Map();
  list.forEach((m) => {
    const mine = m.sender_id === userId;
    const other = mine ? m.recipient_id : m.sender_id;
    if (!chats.has(other)) chats.set(other, { other, name: mine ? m.recipient_name : m.sender_name, last: m.body, unread: 0 });
    if (!mine && m.read_at === null) chats.get(other).unread += 1;
  });
  return (
    <View style={{ marginVertical: 12 }}>
      <Text style={{ fontSize: 18, fontWeight: "700" }}>Messages</Text>
      {error && <Text style={{ color: "#b00020" }}>Messages indisponibles pour le moment.</Text>}
      {!error && !chats.size && <Text>Aucun message.</Text>}
      {[...chats.values()].map((c) => (
        <TouchableOpacity key={c.other} onPress={() => setOpen(c)} style={{ paddingVertical: 10, borderBottomWidth: 1, borderColor: "#eee" }}>
          <Text style={{ fontWeight: c.unread ? "700" : "400" }}><Raw>{c.name}</Raw>{c.unread ? `  🟢 ${c.unread} non lu${c.unread > 1 ? "s" : ""}` : ""}</Text>
          <Text numberOfLines={1} style={{ fontWeight: c.unread ? "700" : "400", color: c.unread ? "#111" : "#777" }}><Raw>{c.last}</Raw></Text>
        </TouchableOpacity>
      ))}
      {open && <Thread userId={userId} other={open.other} title={open.name} onClose={() => setOpen(null)} />}
    </View>
  );
}

// Pastille rouge sur l'onglet Messages
export function UnreadBadge() {
  const userId = useAuthId();
  const { list } = useMessages(userId);
  const n = list.filter((m) => m.recipient_id === userId && m.read_at === null).length;
  if (!n) return null;
  return (
    <View style={{ position: "absolute", top: -2, right: "18%", minWidth: 18, paddingHorizontal: 4, borderRadius: 9, backgroundColor: "#d32f2f", alignItems: "center" }}>
      <Text style={{ color: "#fff", fontSize: 11, fontWeight: "700" }}>{n > 99 ? "99+" : n}</Text>
    </View>
  );
}
