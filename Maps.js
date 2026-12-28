import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, Linking } from "react-native";
import * as Location from "expo-location";
import { supabase } from "./supabase";
import { Alert } from "./alert";

const Button = ({ title, onPress, color = "#087a45", text = "#fff" }) => (
  <TouchableOpacity onPress={onPress} style={{ backgroundColor: color, padding: 12, borderRadius: 12, marginTop: 8 }}>
    <Text style={{ color: text, fontWeight: "700", textAlign: "center" }}>{title}</Text>
  </TouchableOpacity>
);

const myId = async () => (await supabase.auth.getSession()).data.session?.user?.id;

// Page Compte : activer, mettre à jour ou supprimer sa position
export function MyLocation() {
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      const id = await myId();
      if (!id) return;
      const { data } = await supabase.from("locations").select("user_id").eq("user_id", id).maybeSingle();
      setSaved(!!data);
    })().catch(() => {});
  }, []);

  const save = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("SokoLink", "Autorisez la localisation dans les réglages pour l’activer.");
      } else {
        const { coords } = await Location.getCurrentPositionAsync({});
        const { error } = await supabase.from("locations").upsert({
          user_id: await myId(), lat: coords.latitude, lng: coords.longitude, updated_at: new Date().toISOString()
        });
        if (error) throw error;
        setSaved(true);
        Alert.alert("SokoLink", "Position enregistrée. Seule la personne liée à une commande en cours peut la voir.");
      }
    } catch (e) {
      Alert.alert("SokoLink", "Position non enregistrée. Vérifiez la localisation et la connexion.");
    }
    setBusy(false);
  };

  const remove = async () => {
    const { error } = await supabase.from("locations").delete().eq("user_id", await myId());
    if (error) Alert.alert("SokoLink", "Suppression impossible.");
    else setSaved(false);
  };

  return (
    <View style={{ alignSelf: "stretch", marginVertical: 8 }}>
      <Button title={busy ? "Recherche…" : saved ? "📍 Mettre à jour ma position" : "📍 Activer ma position"} onPress={save} />
      {saved && <Button title="Supprimer ma position" onPress={remove} color="#eef1ef" text="#333" />}
    </View>
  );
}

// Dans une commande : ouvrir la position de l'autre personne
export function MapButton({ order, userId }) {
  const selling = order?.items.some((i) => i.sellerId === userId);
  const other = order?.online ? (selling ? order.buyerId : order.items[0]?.sellerId) : null;
  const [place, setPlace] = useState(undefined);

  useEffect(() => {
    if (!other) return;
    supabase.from("locations").select("lat,lng").eq("user_id", other).maybeSingle()
      .then(({ data }) => setPlace(data || null));
  }, [other]);

  if (!other || ["Livrée", "Annulée"].includes(order.status) || place === undefined) return null;
  if (!place) {
    return <Text style={{ color: "#666", marginTop: 8 }}>{selling ? "L’acheteur" : "Le vendeur"} n’a pas activé sa position.</Text>;
  }
  return (
    <Button
      title={selling ? "🗺 Voir l’acheteur sur la carte" : "🗺 Voir la boutique sur la carte"}
      onPress={() => Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`)}
    />
  );
}
