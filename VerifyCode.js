import { Raw } from "./i18n";
import React, { useState } from "react";
import { Modal, View, TouchableOpacity } from "react-native";
import { Text, TextInput } from "./i18n";
import { supabase } from "./supabase";
import { Alert } from "./alert";

const Button = ({ title, onPress, color = "#087a45", text = "#fff" }) => (
  <TouchableOpacity onPress={onPress} style={{ backgroundColor: color, padding: 13, borderRadius: 12, marginTop: 10 }}>
    <Text style={{ color: text, fontWeight: "700", textAlign: "center" }}>{title}</Text>
  </TouchableOpacity>
);

export default function VerifyCode({ email, onDone, onClose }) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  if (!email) return null;

  const run = async (action) => {
    if (busy) return;
    setBusy(true);
    try {
      await action();
    } catch (e) {
      Alert.alert("SokoLink", "Pas de réponse. Vérifiez votre connexion.");
    }
    setBusy(false);
  };

  const confirm = () => run(async () => {
    if (code.length < 6) return Alert.alert("SokoLink", "Saisissez le code reçu par email.");
    const { data, error } = await supabase.auth.verifyOtp({ email, token: code, type: "signup" });
    if (error) return Alert.alert("SokoLink", "Code incorrect ou expiré.");
    setCode("");
    onDone(data.user);
  });

  const resend = () => run(async () => {
    const { error } = await supabase.auth.resend({ type: "signup", email });
    Alert.alert("SokoLink", error ? "Attendez une minute avant de redemander un code." : "Nouveau code envoyé.");
  });

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: "center", padding: 24, backgroundColor: "#f5f7f6" }}>
        <Text style={{ fontSize: 22, fontWeight: "700", color: "#087a45" }}>Confirmez votre email</Text>
        <Text style={{ marginVertical: 12 }}>Tapez le code envoyé à <Raw>{email}</Raw>, ou touchez le lien dans ce message. Regardez aussi les spams.</Text>
        <TextInput
          value={code}
          onChangeText={(v) => setCode(v.replace(/\D/g, ""))}
          keyboardType="number-pad"
          maxLength={10}
          placeholder="Code"
          style={{ backgroundColor: "#fff", borderRadius: 12, padding: 14, fontSize: 24, textAlign: "center", letterSpacing: 4 }}
        />
        <Button title={busy ? "Patientez…" : "Confirmer"} onPress={confirm} />
        <Button title="Renvoyer le code" onPress={resend} color="#e8f3ec" text="#087a45" />
        <Button title="J’ai utilisé le lien : me connecter" onPress={onClose} color="#eef1ef" text="#333" />
      </View>
    </Modal>
  );
}
