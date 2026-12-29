import React, { useState } from "react";
import { TouchableOpacity, Modal, ScrollView } from "react-native";
import { Text } from "./i18n";

const sections = [
  ["SokoLink, c'est quoi ?", "SokoLink met en relation des acheteurs et des vendeurs. Le vendeur est responsable de ses produits, de ses prix et de la livraison."],
  ["Votre compte", "Donnez des informations exactes et gardez votre mot de passe secret."],
  ["Commandes et paiement", "Le paiement se fait à la livraison. Vérifiez le produit avant de confirmer « J'ai reçu ma commande »."],
  ["Produits interdits", "Armes et munitions, drogues, médicaments, contrefaçons, objets volés, animaux ou produits d'espèces protégées, contenus sexuels, faux documents, et tout produit interdit par la loi de votre pays."],
  ["Comportement", "Pas d'arnaque, d'insulte, de menace ni de harcèlement. Vous pouvez bloquer une personne ou signaler un vendeur. SokoLink peut suspendre un compte qui ne respecte pas ces règles."],
  ["Vos données", "Les vendeurs voient les informations nécessaires à la commande. Les documents de vérification sont réservés à l'administration. Vos messages sont visibles par les personnes de la conversation et conservés sur nos serveurs."],
  ["Contact", "sokolink.contact@gmail.com"]
];

export default function Terms() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <TouchableOpacity onPress={() => setOpen(true)} style={{ paddingVertical: 12, alignItems: "center" }}>
        <Text style={{ color: "#087a45", textDecorationLine: "underline" }}>Conditions d'utilisation et produits interdits</Text>
      </TouchableOpacity>
      {open && (
        <Modal visible animationType="slide" onRequestClose={() => setOpen(false)}>
          <ScrollView style={{ flex: 1, backgroundColor: "#fff" }} contentContainerStyle={{ padding: 18, paddingTop: 48 }}>
            <Text style={{ fontSize: 20, fontWeight: "700" }}>Conditions d'utilisation</Text>
            {sections.map(([title, body]) => (
              <Text key={title} style={{ marginTop: 14, lineHeight: 21 }}><Text style={{ fontWeight: "700" }}>{title}{"\n"}</Text>{body}</Text>
            ))}
            <TouchableOpacity onPress={() => setOpen(false)} style={{ paddingVertical: 20, alignItems: "center" }}>
              <Text style={{ color: "#087a45", fontWeight: "700" }}>Fermer</Text>
            </TouchableOpacity>
          </ScrollView>
        </Modal>
      )}
    </>
  );
}
