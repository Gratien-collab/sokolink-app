import React, { useEffect, useState } from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { supabase } from "./supabase";
import { Alert } from "./alert";

// Photo de profil : publique, enregistrée dans le compte de l'utilisateur
export default function Avatar() {
  const [url, setUrl] = useState(null);
  const [busy, setBusy] = useState(false);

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
        const body = await (await fetch(result.assets[0].uri)).arrayBuffer();
        const path = `${user.id}/avatar-${Date.now()}.jpg`;
        const files = supabase.storage.from("product-images");
        const up = await files.upload(path, body, { contentType: "image/jpeg" });
        if (up.error) throw up.error;
        const next = files.getPublicUrl(path).data.publicUrl;
        const saved = await supabase.auth.updateUser({ data: { avatar_url: next } });
        if (saved.error) throw saved.error;
        setUrl(next);
      }
    } catch (e) {
      Alert.alert("SokoLink", "Photo non enregistrée. Vérifiez votre connexion.");
    }
    setBusy(false);
  };

  return (
    <TouchableOpacity onPress={choose} style={{ alignItems: "center" }} accessibilityLabel="Changer la photo de profil">
      <View style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: "#e8f3ec", overflow: "hidden", alignItems: "center", justifyContent: "center" }}>
        {url ? <Image source={{ uri: url }} style={{ width: 88, height: 88 }} /> : <Text style={{ fontSize: 38 }}>👤</Text>}
      </View>
      <Text style={{ color: "#087a45", fontWeight: "700", marginVertical: 6 }}>
        {busy ? "Envoi…" : url ? "Changer la photo" : "Ajouter une photo"}
      </Text>
    </TouchableOpacity>
  );
}
