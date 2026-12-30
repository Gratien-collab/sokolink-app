import React, { useEffect, useState } from "react";
import { View, TouchableOpacity, Linking, Platform } from "react-native";
import { Text } from "./i18n";
import * as Location from "expo-location";
import { supabase } from "./supabase";
import { Alert } from "./alert";
import { UserPhoto } from "./Avatar";
import PinPicker from "./PinPicker";

const Button = ({ title, onPress, color = "#087a45", text = "#fff" }) => (
  <TouchableOpacity onPress={onPress} style={{ backgroundColor: color, padding: 12, borderRadius: 12, marginTop: 8 }}>
    <Text style={{ color: text, fontWeight: "700", textAlign: "center" }}>{title}</Text>
  </TouchableOpacity>
);

const myId = async () => (await supabase.auth.getSession()).data.session?.user?.id;

// Petite carte OpenStreetMap (version web) ; sur mobile, seuls les boutons sont affichés
function MiniMap({ lat, lng }) {
  if (Platform.OS !== "web") return null;
  const box = [lng - 0.006, lat - 0.004, lng + 0.006, lat + 0.004].join(",");
  return React.createElement("iframe", {
    title: "Carte",
    src: `https://www.openstreetmap.org/export/embed.html?bbox=${box}&layer=mapnik&marker=${lat},${lng}`,
    style: { width: "100%", height: 180, border: 0, borderRadius: 12, marginTop: 8 }
  });
}

// Page Compte : activer, mettre à jour ou supprimer sa position
export function MyLocation() {
  const [saved, setSaved] = useState(null);
  const [busy, setBusy] = useState(false);
  const [picking, setPicking] = useState(false);

  const savePoint = async ({ lat, lng }) => {
    const { error } = await supabase.from("locations").upsert({ user_id: await myId(), lat, lng, updated_at: new Date().toISOString() });
    if (error) return Alert.alert("SokoLink", "Point non enregistré.");
    setSaved({ lat, lng });
    setPicking(false);
  };

  useEffect(() => {
    (async () => {
      const id = await myId();
      if (!id) return;
      const { data } = await supabase.from("locations").select("lat,lng").eq("user_id", id).maybeSingle();
      setSaved(data || null);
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
        const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Highest });
        const { error } = await supabase.from("locations").upsert({
          user_id: await myId(), lat: coords.latitude, lng: coords.longitude, updated_at: new Date().toISOString()
        });
        if (error) throw error;
        setSaved({ lat: coords.latitude, lng: coords.longitude });
        const meters = Math.round(coords.accuracy || 0);
        Alert.alert("SokoLink", meters > 100
          ? `Position enregistrée, mais peu précise (environ ${meters} m). Activez le GPS, allez dehors, puis touchez « Mettre à jour ».`
          : `Position enregistrée (précision : environ ${meters} m). Seule la personne liée à une commande en cours peut la voir.`);
      }
    } catch (e) {
      Alert.alert("SokoLink", "Position non enregistrée. Vérifiez la localisation et la connexion.");
    }
    setBusy(false);
  };

  const remove = async () => {
    const { error } = await supabase.from("locations").delete().eq("user_id", await myId());
    if (error) Alert.alert("SokoLink", "Suppression impossible.");
    else setSaved(null);
  };

  return (
    <View style={{ alignSelf: "stretch", marginVertical: 8 }}>
      <Button title={busy ? "Recherche…" : saved ? "📍 Mettre à jour ma position" : "📍 Activer ma position"} onPress={save} />
      {saved && <MiniMap lat={saved.lat} lng={saved.lng} />}
      {saved && Platform.OS !== "web" && <Button title="🗺 Voir ma position" color="#e8f3ec" text="#087a45"
        onPress={() => Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${saved.lat},${saved.lng}`)} />}
      <Button title="Placer le repère à la main" onPress={() => setPicking(true)} color="#e8f3ec" text="#087a45" />
      {picking && <PinPicker start={saved || { lat: -3.3822, lng: 29.3644 }} onSave={savePoint} onClose={() => setPicking(false)} />}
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
    <View style={{ alignSelf: "stretch" }}>
      <Text style={{ fontWeight: "700", marginTop: 8 }}>{selling ? "📍 Position de l’acheteur" : "📍 Position de la boutique"}</Text>
      <UserPhoto userId={other} />
      <MiniMap lat={place.lat} lng={place.lng} />
      <Button
        title="🧭 Lancer l’itinéraire"
        onPress={() => Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`)}
      />
    </View>
  );
}
