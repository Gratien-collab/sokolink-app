import React, { useEffect, useRef } from "react";
import { Modal, View, TouchableOpacity, Platform } from "react-native";
import { Text } from "./i18n";

// Carte Leaflet : on touche la carte ou on déplace le repère
const html = (lat, lng) => `<!DOCTYPE html><html><head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css">
<script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"></script>
<style>html,body,#m{height:100%;margin:0}</style></head><body><div id="m"></div><script>
var send=function(p){var d=JSON.stringify({pin:[p.lat,p.lng]});
if(window.ReactNativeWebView)window.ReactNativeWebView.postMessage(d);else parent.postMessage(d,"*")};
var map=L.map("m").setView([${lat},${lng}],17);
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap"}).addTo(map);
var pin=L.marker([${lat},${lng}],{draggable:true}).addTo(map);
pin.on("dragend",function(){send(pin.getLatLng())});
map.on("click",function(e){pin.setLatLng(e.latlng);send(e.latlng)});
</script></body></html>`;

export default function PinPicker({ start, onSave, onClose }) {
  const pin = useRef(start);
  const frame = useRef(null);
  const read = (data) => {
    try {
      const p = JSON.parse(data).pin;
      if (p) pin.current = { lat: p[0], lng: p[1] };
    } catch (e) {}
  };

  useEffect(() => {
    if (Platform.OS !== "web") return;
    const listen = (e) => e.source === frame.current?.contentWindow && read(e.data);
    window.addEventListener("message", listen);
    return () => window.removeEventListener("message", listen);
  }, []);

  const page = html(start.lat, start.lng);
  let map;
  if (Platform.OS === "web") {
    map = React.createElement("iframe", { ref: frame, title: "Choisir un point", srcDoc: page, style: { flex: 1, width: "100%", border: 0 } });
  } else {
    const { WebView } = require("react-native-webview");
    map = <WebView originWhitelist={["*"]} source={{ html: page, baseUrl: "https://gratien-collab.github.io/" }} onMessage={(e) => read(e.nativeEvent.data)} />;
  }

  const button = (title, color, text, action) => (
    <TouchableOpacity onPress={action} style={{ backgroundColor: color, padding: 14, borderRadius: 12, marginTop: 8 }}>
      <Text style={{ color: text, fontWeight: "700", textAlign: "center" }}>{title}</Text>
    </TouchableOpacity>
  );

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: "#fff" }}>
        <Text style={{ padding: 16, paddingTop: 40, fontWeight: "700" }}>Touchez la carte à l’endroit exact, ou déplacez le repère.</Text>
        <View style={{ flex: 1 }}>{map}</View>
        <View style={{ padding: 12 }}>
          {button("Enregistrer ce point", "#087a45", "#fff", () => onSave(pin.current))}
          {button("Annuler", "#eef1ef", "#333", onClose)}
        </View>
      </View>
    </Modal>
  );
}
