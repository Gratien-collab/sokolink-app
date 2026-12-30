import { Raw } from "./i18n";
import React, { useState, useEffect, useCallback } from "react";
import { View, TouchableOpacity } from "react-native";
import { Text, TextInput } from "./i18n";
import { supabase } from "./supabase";

export default function AdminUsers() {
  const [users, setUsers] = useState(null);
  const [search, setSearch] = useState("");
  const [confirm, setConfirm] = useState(null);
  const [info, setInfo] = useState("");
  const load = useCallback(async () => {
    const r = await supabase.rpc("admin_users", { p_search: search.trim() });
    setUsers(r.error ? null : r.data);
  }, [search]);
  useEffect(() => { load(); }, [load]);

  const toggle = async (u) => {
    if (confirm !== u.id) return setConfirm(u.id);
    const r = await supabase.rpc("admin_set_ban", { p_user: u.id, p_banned: !u.banned });
    setConfirm(null);
    setInfo(r.error ? "Action impossible. Réessayez." : u.banned ? "Compte réactivé." : "Compte banni.");
    load();
  };

  return (
    <View style={{ marginVertical: 12 }}>
      <Text style={{ fontSize: 18, fontWeight: "700" }}>Comptes</Text>
      <TextInput value={search} onChangeText={setSearch} autoCapitalize="none" placeholder="Nom ou email" style={{ borderWidth: 1, borderColor: "#ccc", borderRadius: 10, padding: 10, marginVertical: 6, backgroundColor: "#fff" }} />
      {!!info && <Text>{info}</Text>}
      {!users ? <Text>Liste indisponible.</Text> : users.map((u) => (
        <View key={u.id} style={{ paddingVertical: 8, borderBottomWidth: 1, borderColor: "#ddd" }}>
          <Text style={{ fontWeight: "700" }}><Raw>{u.full_name || "Sans nom"}</Raw>{u.banned ? " (banni)" : ""}</Text>
          <Text><Raw>{u.email}</Raw></Text>
          <TouchableOpacity onPress={() => toggle(u)}>
            <Text style={{ color: u.banned ? "#087a45" : "#b00020", fontWeight: "700", paddingVertical: 6 }}>
              {confirm === u.id ? "Toucher encore pour confirmer" : u.banned ? "Débannir" : "Bannir"}
            </Text>
          </TouchableOpacity>
        </View>
      ))}
    </View>
  );
}
