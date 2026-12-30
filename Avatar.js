import React, { useEffect, useState } from "react";
import { View, Image, TouchableOpacity, Platform, Modal } from "react-native";
import { Text } from "./i18n";
import * as ImagePicker from "expo-image-picker";
import { supabase } from "./supabase";
import { Alert } from "./alert";

// Sur le web, réduit la photo à 400 px avant l'envoi
const shrink = (uri) => new Promise((resolve, reject) => {
  if (Platform.OS !== "web") return resolve(uri);
  const img = new window.Image();
  img.onload = () => {
    const side = Math.min(img.width, img.height);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = Math.min(400, side);
    canvas.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, canvas.width, canvas.height);
    resolve(canvas.toDataURL("image/jpeg", 0.8));
  };
  img.onerror = reject;
  img.src = uri;
});

// Photo en grand ; un appui la ferme
function Viewer({ url, open, onClose }) {
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity activeOpacity={1} onPress={onClose} style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.92)", alignItems: "center", justifyContent: "center", padding: 16 }}>
        <Image source={{ uri: url }} resizeMode="contain" style={{ width: "100%", maxWidth: 500, aspectRatio: 1 }} />
        <Text style={{ color: "#fff", fontWeight: "700", fontSize: 16, marginTop: 20 }}>Fermer</Text>
      </TouchableOpacity>
    </Modal>
  );
}

// Photo d'un autre utilisateur (ou la sienne si mine)
export function UserPhoto({ userId, mine, size = 56 }) {
  const [url, setUrl] = useState(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    setOpen(false);
    (async () => {
      const id = mine ? (await supabase.auth.getSession()).data.session?.user?.id : userId;
      if (!/^[0-9a-f-]{36}$/.test(id || "")) return setUrl(null);
      const { data } = await supabase.from("avatars").select("url").eq("user_id", id).maybeSingle();
      setUrl(data?.url || null);
    })().catch(() => {});
  }, [userId, mine]);
  if (!url) return null;
  return (
    <>
      <TouchableOpacity onPress={() => setOpen(true)} style={{ alignSelf: "flex-start" }} accessibilityLabel="Voir la photo de profil">
        <Image source={{ uri: url }} style={{ width: size, height: size, borderRadius: size / 2, marginVertical: 6 }} />
      </TouchableOpacity>
      <Viewer url={url} open={open} onClose={() => setOpen(false)} />
    </>
  );
}

// Photo de profil : publique, enregistrée dans le compte de l'utilisateur
export default function Avatar() {
  const [url, setUrl] = useState(null);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUrl(data.session?.user?.user_metadata?.avatar_url || null));
  }, []);

  const choose = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"], allowsEditing: true, aspect: [1, 1], quality: 0.5
      });
      if (!result.canceled) {
        const user = (await supabase.auth.getUser()).data.user;
        const body = await (await fetch(await shrink(result.assets[0].uri))).arrayBuffer();
        const path = `${user.id}/avatar-${Date.now()}.jpg`;
        const files = supabase.storage.from("product-images");
        const up = await files.upload(path, body, { contentType: "image/jpeg" });
        if (up.error) throw up.error;
        const next = files.getPublicUrl(path).data.publicUrl;
        const saved = await supabase.auth.updateUser({ data: { avatar_url: next } });
        if (saved.error) throw saved.error;
        const shared = await supabase.from("avatars").upsert({ user_id: user.id, url: next });
        if (shared.error) throw shared.error;
        setUrl(next);
        // Supprime les anciennes photos de profil ; un échec n'annule pas la nouvelle
        const { data: list } = await files.list(user.id, { limit: 100, search: "avatar-" });
        const olds = (list || []).map((f) => `${user.id}/${f.name}`).filter((p) => p !== path && p.includes("/avatar-"));
        if (olds.length) await files.remove(olds).catch(() => {});
      }
    } catch (e) {
      Alert.alert("SokoLink", "Photo non enregistrée. Vérifiez votre connexion.");
    }
    setBusy(false);
  };

  return (
    <View style={{ alignItems: "center" }}>
      <TouchableOpacity onPress={url ? () => setOpen(true) : choose} accessibilityLabel={url ? "Voir la photo de profil" : "Ajouter une photo de profil"}>
        <View style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: "#e8f3ec", overflow: "hidden", alignItems: "center", justifyContent: "center" }}>
          {url ? <Image source={{ uri: url }} style={{ width: 88, height: 88 }} /> : <Text style={{ fontSize: 38 }}>👤</Text>}
        </View>
      </TouchableOpacity>
      <TouchableOpacity onPress={choose} disabled={busy} style={{ borderWidth: 1, borderColor: "#087a45", borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8, marginVertical: 8 }}>
        <Text style={{ color: "#087a45", fontWeight: "700" }}>
          {busy ? "Envoi…" : url ? "Changer la photo" : "Ajouter une photo"}
        </Text>
      </TouchableOpacity>
      <Viewer url={url} open={open} onClose={() => setOpen(false)} />
    </View>
  );
}
