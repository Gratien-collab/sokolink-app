import { Raw } from "./i18n";
import { UnreadBadge } from "./Chat";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { View, ScrollView, Pressable, Image } from "react-native";
import { Text, TextInput } from "./i18n";
import {
  money,
  totalsLabel,
  stepsFor,
  orderHasDelivery,
  availableModes
} from "./data";
import { s, GREEN, DARK } from "./styles";

/* ---------- Composants définis HORS de App (sinon le clavier se ferme à chaque lettre) ---------- */

export function Btn({ title, icon, onPress, color = GREEN, disabled = false, badge = 0 }) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={[s.btn, { backgroundColor: disabled ? "#9AA79F" : color }]}
    >
      <View style={s.btnRow}>
        {icon ? <Text style={s.btnIcon}>{icon}</Text> : null}
        <Text style={s.btnText}>{title}</Text>
        {badge > 0 ? (
          <View style={s.badge}>
            <Text style={s.badgeText}>{badge}</Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

export function Input({
  label, value, onChange, placeholder, keyboard, secure, multiline,
  autoCapitalize, maxLength, autoComplete, textContentType
}) {
  return (
    <View style={{ marginBottom: 10 }}>
      {label ? <Text style={s.inputLabel}>{label}</Text> : null}
      <TextInput
        style={[s.input, multiline && s.multiline]}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder || label}
        placeholderTextColor="#87938C"
        keyboardType={keyboard || "default"}
        secureTextEntry={!!secure}
        multiline={!!multiline}
        textAlignVertical={multiline ? "top" : "center"}
        autoCapitalize={autoCapitalize || "sentences"}
        autoCorrect={false}
        maxLength={maxLength || 100}
        autoComplete={autoComplete || "off"}
        textContentType={textContentType || "none"}
      />
    </View>
  );
}

export function PageHeader({ title, subtitle, onBack }) {
  return (
    <View style={s.pageHeader}>
      <Pressable onPress={onBack} style={s.backButton}>
        <Text style={s.backText}>‹  Retour</Text>
      </Pressable>
      <Text style={s.pageTitle}>{title}</Text>
      {subtitle ? <Text style={s.pageSubtitle}>{subtitle}</Text> : null}
    </View>
  );
}

export function Chips({ options, value, onChange }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {options.map((o) => (
        <Pressable
          key={o}
          onPress={() => onChange(o)}
          style={[s.chip, value === o && s.chipActive]}
        >
          <Text style={s.chipText}>{o}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

export function ProductCard({ product, favorite, onOpen, onFavorite, onAdd }) {
  const photo = product.images && product.images[0];
  const available = product.available !== false;
  return (
    <Pressable onPress={onOpen} style={s.product}>
      <View style={s.productPhoto}>
        {photo ? (
          <Image source={{ uri: photo }} style={s.productImage} />
        ) : (
          <Text style={{ fontSize: 48 }}>{product.emoji || "📦"}</Text>
        )}
        <Pressable style={s.heart} onPress={onFavorite}>
          <Text style={{ fontSize: 20, color: "#17251D" }}>{favorite ? "❤️" : "♡"}</Text>
        </Pressable>
        {!available && (
          <View style={s.soldOut}>
            <Text style={s.soldOutText}>Indisponible</Text>
          </View>
        )}
      </View>
      <Text style={s.productName} numberOfLines={2}><Raw>{product.name}</Raw></Text>
      <Text style={s.shopName} numberOfLines={1}>
        <Raw>{product.shop}</Raw> · {product.province}, {product.country}
      </Text>
      {product.sellerVerified && <Text style={s.sellerBadge}>✓ Vendeur vérifié</Text>}
      <Text style={s.price}>{money(product.price, product.currency)}</Text>
      <Pressable
        style={[s.addButton, !available && s.addButtonOff]}
        onPress={onAdd}
        disabled={!available}
      >
        <Text style={s.addText}>{available ? "Ajouter +" : "Indisponible"}</Text>
      </Pressable>
    </Pressable>
  );
}

export function ManageCard({ product, onEdit, onToggle, onDelete }) {
  const photo = product.images && product.images[0];
  const available = product.available !== false;
  const modes = availableModes(product);
  const modesText = [
    modes.delivery
      ? product.delivery.fee > 0
        ? "Livraison " + money(product.delivery.fee, product.currency)
        : "Livraison offerte"
      : null,
    modes.pickup ? "Retrait en boutique" : null
  ].filter(Boolean).join(" · ");
  return (
    <View style={s.orderCard}>
      <View style={s.manageTop}>
        <View style={s.manageThumb}>
          {photo ? (
            <Image source={{ uri: photo }} style={s.manageThumbImage} />
          ) : (
            <Text style={{ fontSize: 30 }}>{product.emoji || "📦"}</Text>
          )}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.actionTitle} numberOfLines={2}><Raw>{product.name}</Raw></Text>
          <Text style={s.price}>{money(product.price, product.currency)}</Text>
          <Text style={[s.stockBadge, !available && s.stockBadgeOff]}>
            {available ? "Disponible" : "Indisponible"}
          </Text>
        </View>
      </View>
      {modesText ? <Text style={s.muted}>{modesText}</Text> : null}
      <View style={s.manageActions}>
        <Pressable style={s.smallBtn} onPress={onEdit}>
          <Text style={s.smallBtnText}>Modifier</Text>
        </Pressable>
        <Pressable style={s.smallBtn} onPress={onToggle}>
          <Text style={s.smallBtnText}>{available ? "Mettre en rupture" : "Remettre en vente"}</Text>
        </Pressable>
        <Pressable style={[s.smallBtn, s.smallBtnDanger]} onPress={onDelete}>
          <Text style={s.smallBtnDangerText}>Supprimer</Text>
        </Pressable>
      </View>
    </View>
  );
}

export function OrderTimeline({ order }) {
  if (order.status === "Refusée") {
    return <Text style={s.refused}>✕ Commande refusée par le vendeur</Text>;
  }
  if (order.status === "Annulée") {
    return <Text style={s.refused}>✕ Commande annulée</Text>;
  }
  const steps = stepsFor(order);
  const waiting = order.status === "Frais à confirmer";
  const idx = waiting ? 0 : steps.indexOf(order.status);
  return (
    <View style={{ marginTop: 8 }}>
      {steps.map((step, i) => (
        <View key={step} style={s.stepRow}>
          <View style={[s.stepDot, i <= idx && s.stepDotDone]}>
            <Text style={s.stepDotText}>{i <= idx ? "✓" : ""}</Text>
          </View>
          <Text style={[s.stepText, i === idx && s.stepTextCurrent, i > idx && s.stepTextPending]}>
            {step}
          </Text>
        </View>
      ))}
      {waiting && <Text style={s.waiting}>⏳ Frais de livraison à confirmer</Text>}
    </View>
  );
}

export function DeliveryInfo({ order }) {
  const delivery = orderHasDelivery(order);
  if (!delivery) {
    return <Text style={s.orderLine}>Retrait en boutique</Text>;
  }
  const feeSum = (order.fees || []).reduce((n, f) => n + f.price, 0);
  return (
    <View style={{ marginTop: 6 }}>
      <Text style={s.orderLine}>
        Frais de livraison : {feeSum > 0 ? totalsLabel(order.fees) : "offerts"}
      </Text>
      {order.eta ? (
        <Text style={s.orderLine}>Livraison estimée : {order.eta}</Text>
      ) : (
        <Text style={s.muted}>Date et livreur : communiqués par le vendeur à l'acceptation.</Text>
      )}
      {order.carrier ? <Text style={s.orderLine}>Livreur : <Raw>{order.carrier}</Raw></Text> : null}
    </View>
  );
}

export function Metric({ label, value, half }) {
  return (
    <View style={[s.metric, half && s.metricHalf]}>
      <Text style={s.metricValue}>{String(value)}</Text>
      <Text style={s.metricLabel}>{label}</Text>
    </View>
  );
}

export function BarChart({ data }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <View style={s.chart}>
      {data.map((d) => (
        <View key={d.key} style={s.barCol}>
          <Text style={s.barValue}>{d.value}</Text>
          <View style={s.barTrack}>
            <View
              style={[
                s.barFill,
                { height: Math.max(3, Math.round((d.value / max) * 100)) + "%" },
                d.value === 0 && s.barEmpty
              ]}
            />
          </View>
          <Text style={s.barLabel}>{d.label}</Text>
        </View>
      ))}
    </View>
  );
}

export function BottomNav({ tab, onSelect }) {
  const items = [
    ["Accueil", "home"], ["Explorer", "compass"], ["Favoris", "heart"],
    ["Messages", "chatbubbles"], ["Compte", "person"]
  ];
  return (
    <View style={s.bottomNav}>
      {items.map(([t, icon]) => (
        <Pressable
          key={t}
          accessibilityLabel={t}
          style={{ flex: 1, alignItems: "center" }}
          onPress={() => onSelect(t)}
        >
          <View style={{ paddingHorizontal: 12, paddingVertical: 2, borderRadius: 14, backgroundColor: tab === t ? "#d5ecdd" : "transparent" }}>
            <Ionicons name={tab === t ? icon : icon + "-outline"} size={22} color={tab === t ? "#087a45" : "#555"} />
          </View>
          <Text numberOfLines={1} style={{ fontSize: 11, marginTop: 2, color: tab === t ? "#087a45" : "#555", fontWeight: tab === t ? "700" : "400" }}>{t}</Text>
          {t === "Messages" && <UnreadBadge />}
        </Pressable>
      ))}
    </View>
  );
}
