import React from "react";
import { Modal, View, ScrollView, TouchableOpacity } from "react-native";
import { Text } from "./i18n";

const Button = ({ title, onPress, color = "#087a45" }) => (
  <TouchableOpacity onPress={onPress} style={{ backgroundColor: color, padding: 12, borderRadius: 12, marginTop: 10 }}>
    <Text style={{ color: "#fff", fontWeight: "700", textAlign: "center" }}>{title}</Text>
  </TouchableOpacity>
);

export default function OrderDetail({ order, userId, onClose, onManage }) {
  if (!order) return null;
  const selling = order.items.some((i) => i.sellerId === userId);
  const currency = order.items[0]?.currency || "BIF";
  const money = (v) => `${Number(v).toLocaleString("fr-FR")} ${currency}`;
  const fees = (order.fees || []).reduce((n, f) => n + f.price, 0);
  const total = order.items.reduce((n, i) => n + i.price * (i.qty || 1), 0) + fees;
  const address = order.address
    ? [order.address.street, order.address.city].filter(Boolean).join(", ")
    : "Retrait sur place";

  const lines = [
    `Date : ${order.date}`,
    ...order.items.map((i) => `${i.qty || 1} × ${i.name} : ${money(i.price * (i.qty || 1))}`),
    fees ? `Livraison : ${money(fees)}` : null,
    `Total : ${money(total)}`,
    order.feeProposal ? `Nouveaux frais proposés : ${money(order.feeProposal.amount)}` : null,
    selling ? `Acheteur : ${order.buyerName} ${order.buyerPhone || ""}` : `Boutique : ${order.items[0]?.shop || ""}`,
    `Remise : ${address}`,
    order.eta ? `Délai estimé : ${order.eta}` : null,
    order.carrier ? `Transporteur : ${order.carrier}` : null
  ].filter(Boolean);

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.4)" }}>
        <ScrollView style={{ maxHeight: "85%", flexGrow: 0, backgroundColor: "#fff", borderTopLeftRadius: 20, borderTopRightRadius: 20 }}
          contentContainerStyle={{ padding: 20, paddingBottom: 32 }}>
          <Text style={{ fontSize: 18, fontWeight: "700" }}>Commande {order.id}</Text>
          <Text style={{ fontSize: 16, color: "#087a45", fontWeight: "700", marginVertical: 8 }}>{order.status}</Text>
          {lines.map((line, i) => <Text key={i} style={{ marginBottom: 4 }}>{line}</Text>)}
          <Button title={selling ? "Gérer la commande" : "Voir mes achats"} onPress={() => onManage(selling)} />
          <Button title="Fermer" color="#555" onPress={onClose} />
        </ScrollView>
      </View>
    </Modal>
  );
}
