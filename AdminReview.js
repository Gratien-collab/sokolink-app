import { Raw } from "./i18n";
import React, { useState } from "react";
import { Modal, View, ScrollView, Image, TouchableOpacity, SafeAreaView } from "react-native";
import { Text } from "./i18n";
import { supabase } from "./supabase";
import { Alert } from "./alert";

const Button = ({ title, onPress, color = "#087a45" }) => (
  <TouchableOpacity onPress={onPress} style={{ backgroundColor: color, padding: 12, borderRadius: 12, marginTop: 8 }}>
    <Text style={{ color: "#fff", fontWeight: "700", textAlign: "center" }}>{title}</Text>
  </TouchableOpacity>
);

export default function AdminReview() {
  const [open, setOpen] = useState(false);
  const [list, setList] = useState(null);

  const load = async () => {
    setOpen(true);
    setList(null);
    const { data, error } = await supabase.from("seller_applications")
      .select("id,user_id,shop_name,province,contact_phone").eq("status", "pending");
    if (error) Alert.alert("SokoLink", "Impossible de charger les demandes.");
    const rows = await Promise.all((data || []).map(async (a) => {
      const files = (await supabase.storage.from("seller-docs").list(a.user_id)).data || [];
      const urls = await Promise.all(files.map(async (f) =>
        (await supabase.storage.from("seller-docs").createSignedUrl(`${a.user_id}/${f.name}`, 600)).data?.signedUrl));
      return { ...a, docs: urls.filter(Boolean) };
    }));
    setList(rows);
  };

  const decide = (a, approve) =>
    Alert.alert(approve ? "Approuver" : "Refuser", a.shop_name + " ?", [
      { text: "Annuler", style: "cancel" },
      { text: "Confirmer", onPress: async () => {
        const { error } = await supabase.rpc("review_seller", { p_application: a.id, p_approve: approve });
        if (error) Alert.alert("SokoLink", "La décision n’a pas été enregistrée.");
        load();
      } }
    ]);

  return (
    <>
      <View style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
        <Button title="Équipe : demandes des vendeurs" onPress={load} />
      </View>
      <Modal visible={open} animationType="slide" onRequestClose={() => setOpen(false)}>
        <SafeAreaView style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 40 }}>
            <Button title="Fermer" color="#555" onPress={() => setOpen(false)} />
            {!list && <Text style={{ marginTop: 16 }}>Chargement…</Text>}
            {list && !list.length && <Text style={{ marginTop: 16 }}>Aucune demande en attente.</Text>}
            {(list || []).map((a) => (
              <View key={a.id} style={{ marginTop: 20 }}>
                <Text style={{ fontSize: 18, fontWeight: "700" }}><Raw>{a.shop_name}</Raw></Text>
                <Text>{a.province} · {a.contact_phone}</Text>
                {!a.docs.length && <Text>Aucun document envoyé.</Text>}
                {a.docs.map((u) => (
                  <Image key={u} source={{ uri: u }} resizeMode="contain" style={{ height: 260, marginTop: 8 }} />
                ))}
                {!!a.docs.length && <Button title="Approuver" onPress={() => decide(a, true)} />}
                <Button title="Refuser" color="#b3261e" onPress={() => decide(a, false)} />
              </View>
            ))}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </>
  );
}
