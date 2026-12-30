import React, { useState } from "react";
import { View, TouchableOpacity } from "react-native";
import { Text } from "./i18n";
import AdminReview from "./AdminReview";
import { AdminReports } from "./Trust";
import AdminUsers from "./AdminUsers";

export default function AdminPanel() {
  const [open, setOpen] = useState(false);
  return (
    <View style={{ marginVertical: 8 }}>
      <TouchableOpacity onPress={() => setOpen(!open)} style={{ borderWidth: 1, borderColor: "#087a45", borderRadius: 12, padding: 14, backgroundColor: "#fff" }}>
        <Text style={{ color: "#087a45", fontWeight: "700" }}>{open ? "🛡️ Administration  ▲" : "🛡️ Administration  ▼"}</Text>
      </TouchableOpacity>
      {open && (
        <>
          <AdminReview />
          <AdminReports />
          <AdminUsers />
        </>
      )}
    </View>
  );
}
