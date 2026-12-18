import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  StyleSheet,
  StatusBar,
  Alert,
  BackHandler,
  Keyboard,
  Platform,
  Image
} from "react-native";

// expo-image-picker est optionnel : sans lui, l'app fonctionne, seul le choix de photos est désactivé.
let ImagePicker = null;
try {
  ImagePicker = require("expo-image-picker");
} catch (e) {
  ImagePicker = null;
}

const GREEN = "#087A45";
const DARK = "#14532D";
const BG = "#F4F7F5";
const WHITE = "#FFFFFF";

// Hauteur de la barre d'état Android (0 sur iOS, géré par SafeAreaView)
const STATUS_BAR_HEIGHT =
  Platform.OS === "android" ? StatusBar.currentHeight || 0 : 0;

const ALL_ZONES = "Toutes les zones";

const markets = [
  "Burundi","Rwanda","République démocratique du Congo","Kenya","Tanzanie",
  "Ouganda","Éthiopie","Somalie","Soudan du Sud","Djibouti","Érythrée",
  "Afrique du Sud","Namibie","Botswana","Zimbabwe","Zambie","Malawi",
  "Mozambique","Angola","Lesotho","Eswatini","Madagascar","Maurice",
  "Seychelles","Comores","Nigeria","Ghana","Côte d’Ivoire","Sénégal",
  "Mali","Burkina Faso","Niger","Bénin","Togo","Guinée","Guinée-Bissau",
  "Sierra Leone","Liberia","Gambie","Cameroun","Gabon","Congo","Tchad",
  "République centrafricaine","Guinée équatoriale","Maroc","Algérie",
  "Tunisie","Libye","Égypte","Mauritanie","Cap-Vert"
];

// Monnaie utilisée selon le pays de la boutique
const currencies = {
  "Burundi": "BIF", "Rwanda": "RWF", "République démocratique du Congo": "CDF",
  "Kenya": "KES", "Tanzanie": "TZS", "Ouganda": "UGX", "Éthiopie": "ETB",
  "Somalie": "SOS", "Soudan du Sud": "SSP", "Djibouti": "DJF", "Érythrée": "ERN",
  "Afrique du Sud": "ZAR", "Namibie": "NAD", "Botswana": "BWP", "Zimbabwe": "USD",
  "Zambie": "ZMW", "Malawi": "MWK", "Mozambique": "MZN", "Angola": "AOA",
  "Lesotho": "LSL", "Eswatini": "SZL", "Madagascar": "MGA", "Maurice": "MUR",
  "Seychelles": "SCR", "Comores": "KMF", "Nigeria": "NGN", "Ghana": "GHS",
  "Côte d’Ivoire": "XOF", "Sénégal": "XOF", "Mali": "XOF", "Burkina Faso": "XOF",
  "Niger": "XOF", "Bénin": "XOF", "Togo": "XOF", "Guinée": "GNF",
  "Guinée-Bissau": "XOF", "Sierra Leone": "SLE", "Liberia": "LRD", "Gambie": "GMD",
  "Cameroun": "XAF", "Gabon": "XAF", "Congo": "XAF", "Tchad": "XAF",
  "République centrafricaine": "XAF", "Guinée équatoriale": "XAF",
  "Maroc": "MAD", "Algérie": "DZD", "Tunisie": "TND", "Libye": "LYD",
  "Égypte": "EGP", "Mauritanie": "MRU", "Cap-Vert": "CVE"
};

// Monnaies sans centimes : on refuse les décimales
const ZERO_DECIMAL = ["BIF", "RWF", "XOF", "XAF", "UGX", "KMF", "DJF", "GNF"];
const MAX_PRICE = 1000000000;
const MAX_FEE = 100000000;
const MAX_QTY = 99;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const isPhone = (v) => /^\+?[\d\s]{6,18}$/.test(String(v || "").trim());

// Provinces proposées pour le Burundi. Ailleurs, le vendeur saisit sa ville / région.
const burundiProvinces = [
  "Bubanza","Bujumbura","Bururi","Cankuzo","Cibitoke","Gitega","Karuzi",
  "Kayanza","Kirundo","Makamba","Muramvya","Muyinga","Mwaro","Ngozi",
  "Rumonge","Rutana","Ruyigi"
];

const categories = ["Tout","Mode","Électronique","Maison","Beauté","Alimentation","Autres"];
const periods = ["Tout","Aujourd'hui","Cette semaine","Ce mois","Cette année"];
const deliveryZones = ["Même ville", "Toute la région", "Tout le pays"];
const docTypes = ["Carte d'identité", "Passeport", "Registre de commerce"];
const DAYS = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];

const homeActions = [
  { icon: "🛍️", title: "Acheter", subtitle: "Découvrir les produits", target: "Explorer" },
  { icon: "🏪", title: "Vendre", subtitle: "Présenter ma boutique", target: "Vendre" },
  { icon: "🚚", title: "Livraison", subtitle: "Suivre une commande", target: "Commandes" }
];

const features = [
  { icon: "🌍", title: "Un marché par pays", text: "Choisis ton pays à l'inscription et vois les produits de ton marché, avec la bonne monnaie." },
  { icon: "🏪", title: "Des vendeurs vérifiés", text: "Chaque vendeur envoie ses documents avant de publier ses produits." },
  { icon: "🚚", title: "Livraison ou retrait", text: "Le vendeur fixe ses frais par produit. Tu choisis la livraison ou le retrait en boutique." },
  { icon: "💵", title: "Paiement à la livraison", text: "Tu paies à la réception de ta commande." },
  { icon: "🔔", title: "Suivi et notifications", text: "Suis chaque étape de ta commande et confirme la réception." }
];

const howItWorks = [
  "Crée ton compte et choisis ton pays.",
  "Achète des produits ou ouvre ta boutique de vendeur.",
  "Suis ta commande jusqu'à la livraison et confirme la réception."
];

const SELLER_TABS = ["Vendre", "Tableau de bord", "Reçues"];

// Retour (bouton Android) depuis les pages secondaires
const BACK_TARGET = {
  "Commande": "Panier",
  "Paramètres": "Compte",
  "Tableau de bord": "Compte",
  "Vendre": "Compte",
  "Reçues": "Compte",
  "Commandes": "Compte"
};

const newVerification = () => ({ status: "none", docType: "", photos: [] });

const uid = () => Math.random().toString(36).slice(2, 10);

const seed = (id, name, shop, sellerId, province, category, price, emoji, description, fee) => ({
  id: "seed-" + id, name, shop, sellerId, province, country: "Burundi", category,
  price, currency: "BIF", emoji, description, images: [], views: 0, cartAdds: 0, available: true,
  delivery: { enabled: true, fee, zone: "Même ville", days: "1 à 2 jours" },
  pickup: true
});

const seedProducts = [
  seed(1, "Smartphone Android", "Tech Burundi", "demo-tech", "Bujumbura", "Électronique", 450000, "📱", "Téléphone mobile.", 3000),
  seed(2, "Chaussures classiques", "Urunani Fashion", "demo-fashion", "Gitega", "Mode", 65000, "👞", "Chaussures élégantes.", 2000),
  seed(3, "Fauteuil moderne", "Maison Plus", "demo-home", "Bujumbura", "Maison", 280000, "🪑", "Fauteuil pour la maison.", 8000),
  seed(4, "Panier de fruits", "Isoko Fresh", "demo-food", "Ngozi", "Alimentation", 25000, "🍍", "Produits frais.", 0),
  seed(5, "Kit de soins", "Belle Vie", "demo-beauty", "Muyinga", "Beauté", 38000, "🧴", "Kit de soins.", 2000),
  seed(6, "Casque audio", "Tech Burundi", "demo-tech", "Bujumbura", "Électronique", 85000, "🎧", "Casque audio.", 3000),
  seed(7, "Sac à main", "Urunani Fashion", "demo-fashion", "Bururi", "Mode", 52000, "👜", "Sac à main.", 2000),
  seed(8, "Lampe de bureau", "Maison Plus", "demo-home", "Gitega", "Maison", 42000, "💡", "Lampe de bureau.", 2500)
];

const money = (n, currency) =>
  Number(n || 0).toLocaleString("fr-FR") + " " + (currency || "BIF");

// Total d'une liste d'articles { price, qty, currency }, regroupé par monnaie
const totalsLabel = (items) => {
  const byCurrency = {};
  items.forEach((i) => {
    const c = i.currency || "BIF";
    byCurrency[c] = (byCurrency[c] || 0) + i.price * (i.qty || 1);
  });
  const keys = Object.keys(byCurrency);
  if (!keys.length) return money(0, "BIF");
  return keys.map((c) => money(byCurrency[c], c)).join(" + ");
};

// Lit un montant saisi. allowZero : une saisie vide vaut 0.
const parseAmount = (text, currency, allowZero) => {
  const t = String(text || "").replace(/\s/g, "").replace(",", ".");
  if (!t) return allowZero ? { ok: true, value: 0 } : { ok: false };
  const v = Number(t);
  if (!Number.isFinite(v) || v < 0 || (!allowZero && v <= 0)) return { ok: false };
  if (ZERO_DECIMAL.includes(currency) && !Number.isInteger(v)) return { ok: false, decimals: true };
  return { ok: true, value: v };
};

const formatTime = (ts) =>
  new Date(ts).toLocaleString("fr-FR", {
    day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit"
  });

// Étapes d'une commande selon qu'elle comporte une livraison ou un retrait
const stepsFor = (order) => {
  const hasDelivery = order.items.some((i) => i.mode === "delivery");
  return [
    "Commande reçue",
    "Acceptée",
    "En préparation",
    hasDelivery ? "En livraison" : "Prête pour le retrait",
    "Livrée"
  ];
};

const orderHasDelivery = (order) => order.items.some((i) => i.mode === "delivery");
const isClosedStatus = (status) => status === "Refusée" || status === "Annulée";

// Total d'une commande, frais de livraison inclus
const orderTotalLabel = (order) => totalsLabel([...order.items, ...(order.fees || [])]);

const availableModes = (p) => ({
  delivery: !!(p.delivery && p.delivery.enabled),
  pickup: !!p.pickup
});

/* ---------- Composants définis HORS de App (sinon le clavier se ferme à chaque lettre) ---------- */

function Btn({ title, icon, onPress, color = GREEN, disabled = false, badge = 0 }) {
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

function Input({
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

function PageHeader({ title, subtitle, onBack }) {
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

function Chips({ options, value, onChange }) {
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

function ProductCard({ product, favorite, onOpen, onFavorite, onAdd }) {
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
      <Text style={s.productName} numberOfLines={2}>{product.name}</Text>
      <Text style={s.shopName} numberOfLines={1}>
        {product.shop} · {product.province}
      </Text>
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

function ManageCard({ product, onEdit, onToggle, onDelete }) {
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
          <Text style={s.actionTitle} numberOfLines={2}>{product.name}</Text>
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

function OrderTimeline({ order }) {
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

function DeliveryInfo({ order }) {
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
      {order.carrier ? <Text style={s.orderLine}>Livreur : {order.carrier}</Text> : null}
    </View>
  );
}

function Metric({ label, value, half }) {
  return (
    <View style={[s.metric, half && s.metricHalf]}>
      <Text style={s.metricValue}>{String(value)}</Text>
      <Text style={s.metricLabel}>{label}</Text>
    </View>
  );
}

function BarChart({ data }) {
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

function BottomNav({ tab, onSelect }) {
  const items = [
    ["Accueil", "▦"], ["Explorer", "◎"], ["Favoris", "♡"],
    ["Messages", "✉"], ["Compte", "◉"]
  ];
  return (
    <View style={s.bottomNav}>
      {items.map(([t, icon]) => (
        <Pressable
          key={t}
          accessibilityLabel={t}
          style={[s.navItem, tab === t && s.navItemActive]}
          onPress={() => onSelect(t)}
        >
          <Text style={[s.navIcon, tab === t && s.navIconActive]}>{icon}</Text>
        </Pressable>
      ))}
    </View>
  );
}

/* ---------- Application ---------- */

export default function App() {
  const scrollRef = useRef(null);
  const submitLock = useRef(false);

  const [selectedMarket, setSelectedMarket] = useState("Burundi");
  const [marketSearch, setMarketSearch] = useState("");
  const [screen, setScreen] = useState("welcome");
  const [authMode, setAuthMode] = useState("signup");
  const [pendingAction, setPendingAction] = useState("Accueil");
  const [legalDoc, setLegalDoc] = useState("terms");
  const [legalFrom, setLegalFrom] = useState("welcome");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [role, setRole] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [profiles, setProfiles] = useState({});
  const [search, setSearch] = useState("");
  const [zoneFilter, setZoneFilter] = useState(ALL_ZONES);
  const [category, setCategory] = useState("Tout");
  const [tab, setTab] = useState("Accueil");
  const [products, setProducts] = useState(seedProducts);
  const [favorites, setFavorites] = useState([]);
  const [cart, setCart] = useState([]);
  const [modes, setModes] = useState({});
  const [orders, setOrders] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [photoIndex, setPhotoIndex] = useState(0);

  // Boutique du vendeur : renseignée une seule fois
  const [shop, setShop] = useState(null);
  const [sfName, setSfName] = useState("");
  const [sfProvince, setSfProvince] = useState("Bujumbura");
  const [sfCity, setSfCity] = useState("");
  const [sfDesc, setSfDesc] = useState("");

  // Vérification des documents du vendeur (simulée)
  const [verification, setVerification] = useState(newVerification());
  const [vfDocType, setVfDocType] = useState("");
  const [vfPhotos, setVfPhotos] = useState([]);

  // Formulaire produit
  const [editingId, setEditingId] = useState(null);
  const [productName, setProductName] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [productDescription, setProductDescription] = useState("");
  const [productCategory, setProductCategory] = useState("Autres");
  const [productPhotos, setProductPhotos] = useState([]);
  const [delivEnabled, setDelivEnabled] = useState(true);
  const [delivFee, setDelivFee] = useState("");
  const [delivZone, setDelivZone] = useState("Même ville");
  const [delivDays, setDelivDays] = useState("");
  const [pickupEnabled, setPickupEnabled] = useState(true);

  // Adresse de livraison
  const [addrName, setAddrName] = useState("");
  const [addrPhone, setAddrPhone] = useState("");
  const [addrStreet, setAddrStreet] = useState("");
  const [addrCity, setAddrCity] = useState("");

  const [tracking, setTracking] = useState("");
  const [receivedFilter, setReceivedFilter] = useState("À traiter");
  const [dashboardPeriod, setDashboardPeriod] = useState("Tout");
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [drafts, setDrafts] = useState({});
  const [notifications, setNotifications] = useState([]);

  const userId = email.trim().toLowerCase() || "local-user";
  const displayName =
    name.trim() || (email.includes("@") ? email.split("@")[0] : email.trim());
  const selectedProduct = products.find((p) => p.id === selectedId) || null;
  const shopCurrency = shop ? currencies[shop.country] || "USD" : "USD";
  const myNotifications = notifications.filter((n) => n.userId === userId);
  const unreadCount = myNotifications.filter((n) => !n.read).length;

  /* Cache la barre flottante quand le clavier est ouvert */
  useEffect(() => {
    const showEvt = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvt = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";
    const a = Keyboard.addListener(showEvt, () => setKeyboardOpen(true));
    const b = Keyboard.addListener(hideEvt, () => setKeyboardOpen(false));
    return () => { a.remove(); b.remove(); };
  }, []);

  /* Bouton Retour d'Android */
  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (screen === "welcome") return false;
      if (screen === "auth") { setScreen("welcome"); return true; }
      if (screen === "legal") { setScreen(legalFrom); return true; }
      if (screen === "role") { setScreen("auth"); return true; }
      if (screen === "shop") { setScreen(shop ? "marketplace" : "role"); return true; }
      if (screen === "verify") { setScreen("marketplace"); return true; }
      if (selectedId) { setSelectedId(null); return true; }
      if (tab !== "Accueil") { setTab(BACK_TARGET[tab] || "Accueil"); return true; }
      return false;
    });
    return () => subscription.remove();
  }, [screen, tab, selectedId, shop, legalFrom]);

  const filteredMarkets = useMemo(
    () => markets.filter((m) => m.toLowerCase().includes(marketSearch.toLowerCase())),
    [marketSearch]
  );

  const marketProducts = useMemo(
    () => products.filter((p) => p.country === selectedMarket),
    [products, selectedMarket]
  );

  const zoneOptions = useMemo(
    () => [ALL_ZONES, ...Array.from(new Set(marketProducts.map((p) => p.province))).sort()],
    [marketProducts]
  );

  const searchedProducts = useMemo(
    () =>
      marketProducts.filter(
        (p) =>
          (zoneFilter === ALL_ZONES || p.province === zoneFilter) &&
          (!search.trim() ||
            [p.name, p.shop, p.category, p.province].join(" ").toLowerCase()
              .includes(search.trim().toLowerCase()))
      ),
    [marketProducts, zoneFilter, search]
  );

  const filteredProducts = useMemo(
    () => searchedProducts.filter((p) => category === "Tout" || p.category === category),
    [searchedProducts, category]
  );

  const cartCount = cart.reduce((n, p) => n + p.qty, 0);

  /* Mode choisi (livraison ou retrait) pour chaque article du panier */
  const modeOf = (item) => {
    const a = availableModes(item);
    const m = modes[item.id];
    if (m === "delivery" && a.delivery) return "delivery";
    if (m === "pickup" && a.pickup) return "pickup";
    return a.delivery ? "delivery" : "pickup";
  };
  const cartFees = cart
    .filter((p) => modeOf(p) === "delivery" && p.delivery && p.delivery.fee > 0)
    .map((p) => ({ price: p.delivery.fee, qty: 1, currency: p.currency, sellerId: p.sellerId }));
  const cartNeedsAddress = cart.some((p) => modeOf(p) === "delivery");

  /* Données vendeur */
  const myProducts = products.filter((p) => p.sellerId === userId);
  const totalViews = myProducts.reduce((n, p) => n + (p.views || 0), 0);
  const totalCartAdds = myProducts.reduce((n, p) => n + (p.cartAdds || 0), 0);

  const inPeriod = (order) => {
    if (dashboardPeriod === "Tout") return true;
    const d = new Date(order.createdAt);
    const now = new Date();
    if (dashboardPeriod === "Aujourd'hui") return d.toDateString() === now.toDateString();
    if (dashboardPeriod === "Cette semaine") {
      const start = new Date(now);
      start.setDate(now.getDate() - 6);
      start.setHours(0, 0, 0, 0);
      return d >= start;
    }
    if (dashboardPeriod === "Ce mois") {
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }
    return d.getFullYear() === now.getFullYear();
  };

  const myItemsOf = (order) => order.items.filter((i) => i.sellerId === userId);
  const allReceived = orders.filter((o) => myItemsOf(o).length > 0);
  const pendingReceived = allReceived.filter((o) => o.status === "Commande reçue").length;
  const statOrders = allReceived.filter(inPeriod);
  const periodRevenue = totalsLabel(
    statOrders.filter((o) => !isClosedStatus(o.status)).flatMap(myItemsOf)
  );

  // Graphique : commandes reçues sur les 7 derniers jours
  const chartData = [];
  for (let i = 6; i >= 0; i -= 1) {
    const day = new Date();
    day.setDate(day.getDate() - i);
    const key = day.toDateString();
    chartData.push({
      key,
      label: DAYS[day.getDay()],
      value: allReceived.filter(
        (o) => !isClosedStatus(o.status) && new Date(o.createdAt).toDateString() === key
      ).length
    });
  }

  // Mes achats (en tant qu'acheteur)
  const myOrders = orders.filter((o) => o.buyerId === userId);

  /* ---------- Compte : sauvegarde / chargement par adresse email ---------- */
  const snapshot = () => ({
    name, phone, role, shop, verification, favorites, cart, modes,
    addrName, addrPhone, addrStreet, addrCity, market: selectedMarket
  });

  const hydrate = (p) => {
    setName(p.name || "");
    setPhone(p.phone || "");
    setRole(p.role || "");
    setShop(p.shop || null);
    setVerification(p.verification || newVerification());
    setFavorites(p.favorites || []);
    setCart(p.cart || []);
    setModes(p.modes || {});
    setAddrName(p.addrName || "");
    setAddrPhone(p.addrPhone || "");
    setAddrStreet(p.addrStreet || "");
    setAddrCity(p.addrCity || "");
    if (p.market) setSelectedMarket(p.market);
    setZoneFilter(ALL_ZONES);
  };

  /* ---------- Actions ---------- */
  const openAuth = (mode) => {
    setAuthMode(mode);
    setPendingAction("Accueil");
    setScreen("auth");
  };

  const openLegal = (doc, from) => {
    setLegalDoc(doc);
    setLegalFrom(from);
    setScreen("legal");
  };

  const enterApp = (action, chosenRole) => {
    setSelectedId(null);
    setScreen("marketplace");
    if (SELLER_TABS.includes(action) && chosenRole === "Vendeur") setTab(action);
    else if (action === "Commandes" || action === "Paramètres") setTab(action);
    else setTab("Accueil");
  };

  const openShopForm = () => {
    setSfName(shop ? shop.name : "");
    setSfDesc(shop ? shop.description : "");
    if (shop && shop.country === "Burundi") setSfProvince(shop.province);
    if (shop && shop.country !== "Burundi") setSfCity(shop.province);
    setScreen("shop");
  };

  const openVerify = () => {
    setVfDocType(verification.docType || "");
    setVfPhotos(verification.photos || []);
    setScreen("verify");
  };

  const saveShop = () => {
    const country = shop ? shop.country : selectedMarket;
    const province = country === "Burundi" ? sfProvince : sfCity.trim();
    if (!sfName.trim()) {
      Alert.alert("Boutique", "Saisis le nom de ta boutique.");
      return;
    }
    if (!province) {
      Alert.alert("Boutique", "Saisis la ville ou la région de ta boutique.");
      return;
    }
    const wasNew = !shop;
    const newShop = {
      name: sfName.trim(),
      province,
      country,
      description: sfDesc.trim()
    };
    setShop(newShop);
    setProducts((old) =>
      old.map((p) => (p.sellerId === userId ? { ...p, shop: newShop.name } : p))
    );
    Alert.alert("Boutique", "Ta boutique est enregistrée.");
    if (wasNew && verification.status === "none") openVerify();
    else enterApp(pendingAction, "Vendeur");
  };

  const continueAuth = () => {
    const mail = email.trim().toLowerCase();
    if (!EMAIL_RE.test(mail)) {
      Alert.alert("SokoLink", "Saisis une adresse email valide.");
      return;
    }

    if (authMode === "signup") {
      if (!name.trim()) {
        Alert.alert("SokoLink", "Saisis ton nom complet.");
        return;
      }
      if (!isPhone(phone)) {
        Alert.alert("SokoLink", "Saisis un numéro de téléphone valide (chiffres, espaces et + seulement).");
        return;
      }
      if (password.length < 8) {
        Alert.alert("SokoLink", "Le mot de passe doit contenir au moins 8 caractères.");
        return;
      }
      if (!termsAccepted) {
        Alert.alert("SokoLink", "Accepte les conditions d'utilisation pour continuer.");
        return;
      }
      if (profiles[mail]) {
        Alert.alert("SokoLink", "Un compte existe déjà avec cet email. Connecte-toi.");
        return;
      }
      setPassword("");
      setScreen("role");
      return;
    }

    if (!password) {
      Alert.alert("SokoLink", "Saisis ton mot de passe.");
      return;
    }
    const p = profiles[mail];
    if (!p) {
      Alert.alert("SokoLink", "Aucun compte avec cet email sur cet appareil. Crée un compte.");
      return;
    }
    hydrate(p);
    setPassword("");
    if (p.role === "Vendeur" && !p.shop) openShopForm();
    else enterApp("Accueil", p.role);
  };

  const selectRole = (selected) => {
    setRole(selected);
    if (selected === "Vendeur" && !shop) openShopForm();
    else enterApp("Accueil", selected);
  };

  const goTab = (next) => {
    if (SELLER_TABS.includes(next)) {
      if (role !== "Vendeur") {
        Alert.alert("Accès réservé", "Seuls les profils Vendeur peuvent utiliser cette section.");
        return;
      }
      if (!shop) {
        setPendingAction(next);
        openShopForm();
        return;
      }
      if (next === "Vendre" && verification.status !== "verified") {
        setPendingAction(next);
        openVerify();
        return;
      }
    }
    setSelectedId(null);
    setTab(next);
    setScreen("marketplace");
  };

  const editShopFromSettings = () => {
    setPendingAction("Paramètres");
    openShopForm();
  };

  const logout = () => {
    // On garde le compte (boutique, panier, favoris, adresse) pour le retrouver à la reconnexion.
    // Produits, commandes et notifications restent partagés : ils jouent le rôle du serveur.
    const mail = email.trim().toLowerCase();
    if (mail) setProfiles((old) => ({ ...old, [mail]: snapshot() }));
    setRole("");
    setName("");
    setPhone("");
    setEmail("");
    setPassword("");
    setShop(null);
    setVerification(newVerification());
    setFavorites([]);
    setCart([]);
    setModes({});
    setAddrName("");
    setAddrPhone("");
    setAddrStreet("");
    setAddrCity("");
    setSfName("");
    setSfDesc("");
    setSfCity("");
    setVfDocType("");
    setVfPhotos([]);
    resetProductForm();
    setSearch("");
    setCategory("Tout");
    setZoneFilter(ALL_ZONES);
    setTracking("");
    setSelectedId(null);
    setTermsAccepted(false);
    setAuthMode("login");
    setTab("Accueil");
    setScreen("welcome");
  };

  const toggleFavorite = (id) => {
    setFavorites((old) => (old.includes(id) ? old.filter((x) => x !== id) : [...old, id]));
  };

  const openProduct = (product) => {
    setProducts((old) =>
      old.map((p) => (p.id === product.id ? { ...p, views: (p.views || 0) + 1 } : p))
    );
    setPhotoIndex(0);
    setSelectedId(product.id);
  };

  const addCart = (product) => {
    if (product.available === false) {
      Alert.alert("Panier", "Ce produit n'est plus disponible.");
      return;
    }
    if (product.sellerId === userId) {
      Alert.alert("Panier", "Tu ne peux pas commander ton propre produit.");
      return;
    }
    const found = cart.find((p) => p.id === product.id);
    if (found && found.qty >= MAX_QTY) {
      Alert.alert("Panier", "Quantité maximale atteinte (" + MAX_QTY + ").");
      return;
    }
    setProducts((old) =>
      old.map((p) => (p.id === product.id ? { ...p, cartAdds: (p.cartAdds || 0) + 1 } : p))
    );
    setCart((old) => {
      const f = old.find((p) => p.id === product.id);
      if (f) return old.map((p) => (p.id === product.id ? { ...p, qty: Math.min(MAX_QTY, p.qty + 1) } : p));
      return [...old, { ...product, qty: 1 }];
    });
    Alert.alert("Panier", "Produit ajouté au panier.");
  };

  const changeQty = (id, delta) => {
    setCart((old) =>
      old.map((p) => (p.id === id ? { ...p, qty: Math.min(MAX_QTY, Math.max(1, p.qty + delta)) } : p))
    );
  };

  const removeCart = (id) => setCart((old) => old.filter((p) => p.id !== id));

  /* Gestion des produits (vendeur) */
  const resetProductForm = () => {
    setEditingId(null);
    setProductName("");
    setProductPrice("");
    setProductDescription("");
    setProductCategory("Autres");
    setProductPhotos([]);
    setDelivEnabled(true);
    setDelivFee("");
    setDelivZone("Même ville");
    setDelivDays("");
    setPickupEnabled(true);
  };

  const startEdit = (p) => {
    setEditingId(p.id);
    setProductName(p.name);
    setProductPrice(String(p.price));
    setProductDescription(p.description || "");
    setProductCategory(p.category);
    setProductPhotos(p.images || []);
    setDelivEnabled(!!(p.delivery && p.delivery.enabled));
    setDelivFee(p.delivery && p.delivery.fee > 0 ? String(p.delivery.fee) : "");
    setDelivZone((p.delivery && p.delivery.zone) || "Même ville");
    setDelivDays((p.delivery && p.delivery.days) || "");
    setPickupEnabled(!!p.pickup);
    if (scrollRef.current) scrollRef.current.scrollTo({ y: 0, animated: true });
  };

  const toggleAvailable = (p) => {
    setProducts((old) =>
      old.map((x) => (x.id === p.id ? { ...x, available: x.available === false } : x))
    );
  };

  const deleteProduct = (p) => {
    Alert.alert("Supprimer le produit", "Supprimer « " + p.name + " » ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Supprimer",
        style: "destructive",
        onPress: () => {
          setProducts((old) => old.filter((x) => x.id !== p.id));
          setFavorites((old) => old.filter((x) => x !== p.id));
          setCart((old) => old.filter((x) => x.id !== p.id));
          if (editingId === p.id) resetProductForm();
        }
      }
    ]);
  };

  const pickImages = async (limit, current, setter) => {
    if (!ImagePicker) {
      Alert.alert(
        "Photos indisponibles",
        "Ajoute la bibliothèque expo-image-picker au projet (npx expo install expo-image-picker) pour choisir des photos."
      );
      return;
    }
    if (current.length >= limit) {
      Alert.alert("Photos", "Maximum " + limit + " photo(s).");
      return;
    }
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: true,
        selectionLimit: limit - current.length,
        quality: 0.75
      });
      if (!result.canceled) {
        setter((old) =>
          [...old, ...result.assets.map((a) => a.uri).filter(Boolean)].slice(0, limit)
        );
      }
    } catch (e) {
      Alert.alert("Photos", "Impossible d'ouvrir la galerie.");
    }
  };

  const choosePhotos = () => pickImages(3, productPhotos, setProductPhotos);
  const chooseDocs = () => pickImages(2, vfPhotos, setVfPhotos);

  const publish = () => {
    const pr = parseAmount(productPrice, shopCurrency, false);
    if (!productName.trim()) {
      Alert.alert("Produit", "Saisis le nom du produit.");
      return;
    }
    if (!pr.ok) {
      Alert.alert(
        "Produit",
        pr.decimals
          ? "La monnaie " + shopCurrency + " n'a pas de centimes : saisis un nombre entier."
          : "Saisis un prix valide (chiffres uniquement)."
      );
      return;
    }
    if (pr.value > MAX_PRICE) {
      Alert.alert("Produit", "Ce prix est trop élevé.");
      return;
    }
    if (!shop) {
      Alert.alert("Boutique", "Renseigne d'abord ta boutique.");
      return;
    }
    if (verification.status !== "verified") {
      Alert.alert("Vérification", "Ta boutique doit être vérifiée avant de publier un produit.");
      return;
    }
    if (!delivEnabled && !pickupEnabled) {
      Alert.alert("Livraison", "Propose au moins la livraison ou le retrait en boutique.");
      return;
    }
    let fee = 0;
    if (delivEnabled) {
      const fr = parseAmount(delivFee, shopCurrency, true);
      if (!fr.ok || fr.value > MAX_FEE) {
        Alert.alert(
          "Livraison",
          fr.decimals
            ? "La monnaie " + shopCurrency + " n'a pas de centimes : saisis des frais entiers."
            : "Saisis des frais de livraison valides (chiffres uniquement)."
        );
        return;
      }
      fee = fr.value;
    }
    const deliveryData = {
      enabled: delivEnabled,
      fee,
      zone: delivZone,
      days: delivDays.trim()
    };
    const photos = productPhotos.filter(Boolean).slice(0, 3);

    if (editingId) {
      setProducts((old) =>
        old.map((p) =>
          p.id === editingId
            ? {
                ...p,
                name: productName.trim(),
                price: pr.value,
                category: productCategory,
                description: productDescription.trim(),
                images: photos,
                delivery: deliveryData,
                pickup: pickupEnabled
              }
            : p
        )
      );
      resetProductForm();
      Alert.alert("SokoLink", "Produit modifié.");
      return;
    }

    const product = {
      id: "p-" + uid(),
      name: productName.trim(),
      shop: shop.name,
      sellerId: userId,
      province: shop.province,
      country: shop.country,
      category: productCategory,
      price: pr.value,
      currency: shopCurrency,
      emoji: "📦",
      description: productDescription.trim(),
      images: photos,
      views: 0,
      cartAdds: 0,
      available: true,
      delivery: deliveryData,
      pickup: pickupEnabled
    };
    setProducts((old) => [product, ...old]);
    resetProductForm();
    Alert.alert("SokoLink", "Produit ajouté au catalogue sur cet appareil.");
  };

  /* Vérification vendeur (simulée) */
  const submitVerification = () => {
    if (!vfDocType) {
      Alert.alert("Vérification", "Choisis le type de document.");
      return;
    }
    if (!vfPhotos.length) {
      Alert.alert("Vérification", "Ajoute au moins une photo de ton document.");
      return;
    }
    setVerification({ status: "pending", docType: vfDocType, photos: vfPhotos });
    Alert.alert("Vérification", "Documents envoyés. Ta boutique est en attente de vérification.");
  };

  const demoApprove = () => {
    setVerification((old) => ({ ...old, status: "verified" }));
    Alert.alert("Mode démonstration", "Boutique marquée comme vérifiée.");
  };

  /* Notifications (dans l'app, sur cet appareil) */
  const notify = (userIds, title, body) => {
    const now = Date.now();
    setNotifications((old) => [
      ...userIds.map((u, i) => ({
        id: "n-" + uid() + "-" + i, userId: u, title, body, createdAt: now, read: false
      })),
      ...old
    ]);
  };

  const markRead = (id) => {
    setNotifications((old) => old.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllRead = () => {
    setNotifications((old) => old.map((n) => (n.userId === userId ? { ...n, read: true } : n)));
  };

  /* Commande */
  const newOrderId = () => {
    let id = "";
    do {
      id = "SL-" + Math.random().toString(36).slice(2, 8).toUpperCase();
    } while (orders.some((o) => o.id === id));
    return id;
  };

  const goToRecap = () => {
    if (!cart.length) {
      Alert.alert("Panier", "Ton panier est vide.");
      return;
    }
    if (!addrName) setAddrName(displayName);
    if (!addrPhone) setAddrPhone(phone);
    goTab("Commande");
  };

  const confirmOrder = () => {
    if (submitLock.current) return;
    if (!cart.length) {
      Alert.alert("Panier", "Ton panier est vide.");
      return;
    }
    const unavailable = cart.filter((c) => {
      const p = products.find((x) => x.id === c.id);
      return !p || p.available === false;
    });
    if (unavailable.length) {
      Alert.alert(
        "Panier",
        "Ces produits ne sont plus disponibles : " + unavailable.map((u) => u.name).join(", ") + ". Retire-les du panier."
      );
      return;
    }
    if (cartNeedsAddress) {
      if (!isPhone(addrPhone)) {
        Alert.alert("Adresse de livraison", "Saisis un numéro de téléphone valide.");
        return;
      }
      if (!addrStreet.trim() || !addrCity.trim()) {
        Alert.alert("Adresse de livraison", "Renseigne ton adresse et ta ville.");
        return;
      }
    }

    submitLock.current = true;
    setTimeout(() => { submitLock.current = false; }, 2000);

    const items = cart.map((p) => ({ ...p, mode: modeOf(p) }));
    const order = {
      id: newOrderId(),
      items,
      fees: items
        .filter((i) => i.mode === "delivery" && i.delivery && i.delivery.fee > 0)
        .map((i) => ({ price: i.delivery.fee, qty: 1, currency: i.currency, sellerId: i.sellerId })),
      status: "Commande reçue",
      feeProposal: null,
      eta: "",
      carrier: "",
      issue: false,
      createdAt: Date.now(),
      date: new Date().toLocaleDateString("fr-FR"),
      buyerId: userId,
      buyerName: addrName.trim() || displayName || "Acheteur",
      buyerPhone: addrPhone.trim() || phone,
      address: cartNeedsAddress
        ? { street: addrStreet.trim(), city: addrCity.trim() }
        : null
    };
    setOrders((old) => [order, ...old]);
    notify(
      Array.from(new Set(items.map((i) => i.sellerId))),
      "Nouvelle commande",
      "Tu as reçu la commande " + order.id + " de " + order.buyerName + "."
    );
    setCart([]);
    setModes({});
    Alert.alert("Commande", "Commande de démonstration enregistrée sur cet appareil.");
    goTab("Commandes");
  };

  /* Suivi des commandes */
  const setDraft = (id, key, value) => {
    setDrafts((old) => ({ ...old, [id]: { ...(old[id] || {}), [key]: value } }));
  };

  const setOrderStatus = (order, status) => {
    setOrders((old) => old.map((o) => (o.id === order.id ? { ...o, status } : o)));
    notify([order.buyerId], "Commande " + order.id, "Statut de ta commande : " + status + ".");
  };

  // Le vendeur accepte, ou propose d'autres frais de livraison (l'acheteur doit alors donner son accord)
  const answerOrder = (order, proposeFees) => {
    const d = drafts[order.id] || {};
    const mine = order.items.filter((i) => i.sellerId === userId);
    const currency = mine.length ? mine[0].currency : "BIF";
    const eta = (d.eta || "").trim();
    const carrier = (d.carrier || "").trim();

    if (proposeFees) {
      if (!(d.fee || "").trim()) {
        Alert.alert("Livraison", "Saisis les frais que tu proposes.");
        return;
      }
      const fr = parseAmount(d.fee, currency, true);
      if (!fr.ok || fr.value > MAX_FEE) {
        Alert.alert("Livraison", "Saisis des frais de livraison valides (nombre entier si la monnaie n'a pas de centimes).");
        return;
      }
      setOrders((old) =>
        old.map((o) =>
          o.id === order.id
            ? {
                ...o,
                status: "Frais à confirmer",
                feeProposal: { amount: fr.value, currency, sellerId: userId },
                eta,
                carrier
              }
            : o
        )
      );
      notify(
        [order.buyerId],
        "Frais de livraison à confirmer",
        "Pour la commande " + order.id + ", le vendeur propose " + money(fr.value, currency) +
          " de frais. Ouvre « Mes achats » pour accepter ou refuser."
      );
      return;
    }

    setOrders((old) =>
      old.map((o) => (o.id === order.id ? { ...o, status: "Acceptée", eta, carrier } : o))
    );
    notify(
      [order.buyerId],
      "Commande acceptée",
      "Ta commande " + order.id + " est acceptée." + (eta ? " Livraison estimée : " + eta + "." : "")
    );
  };

  const answerProposal = (order, accept) => {
    const proposal = order.feeProposal;
    if (!proposal) return;
    if (accept) {
      setOrders((old) =>
        old.map((o) =>
          o.id === order.id
            ? {
                ...o,
                status: "Acceptée",
                feeProposal: null,
                fees: [
                  ...(o.fees || []).filter((f) => f.sellerId !== proposal.sellerId),
                  ...(proposal.amount > 0
                    ? [{ price: proposal.amount, qty: 1, currency: proposal.currency, sellerId: proposal.sellerId }]
                    : [])
                ]
              }
            : o
        )
      );
      notify([proposal.sellerId], "Frais acceptés", "L'acheteur a accepté les frais de la commande " + order.id + ".");
    } else {
      setOrders((old) =>
        old.map((o) => (o.id === order.id ? { ...o, status: "Annulée", feeProposal: null } : o))
      );
      notify([proposal.sellerId], "Commande annulée", "L'acheteur a refusé les frais de la commande " + order.id + ".");
    }
  };

  const confirmReceived = (order) => {
    setOrders((old) => old.map((o) => (o.id === order.id ? { ...o, status: "Livrée" } : o)));
    notify(
      Array.from(new Set(order.items.map((i) => i.sellerId))),
      "Commande livrée",
      "L'acheteur a confirmé la réception de la commande " + order.id + "."
    );
  };

  const reportIssue = (order) => {
    setOrders((old) => old.map((o) => (o.id === order.id ? { ...o, issue: true } : o)));
    notify(
      Array.from(new Set(order.items.map((i) => i.sellerId))),
      "Problème signalé",
      "L'acheteur a signalé un problème sur la commande " + order.id + "."
    );
    Alert.alert("Problème signalé", "Le vendeur a été prévenu.");
  };

  const renderGrid = (list) => (
    <View style={s.grid}>
      {list.map((p) => (
        <ProductCard
          key={p.id}
          product={p}
          favorite={favorites.includes(p.id)}
          onOpen={() => openProduct(p)}
          onFavorite={() => toggleFavorite(p.id)}
          onAdd={() => addCart(p)}
        />
      ))}
    </View>
  );

  /* ---------- PAGE D'ACCUEIL : présentation ---------- */
  const renderWelcome = () => (
    <>
      <View style={s.header}>
        <View style={s.brandRow}>
          <View style={s.logo}><Text style={s.logoText}>S</Text></View>
          <View>
            <Text style={s.brand}>SokoLink</Text>
            <Text style={s.tagline}>Le marché africain, connecté.</Text>
          </View>
        </View>
        <Text style={s.headerNote}>Bienvenue sur SokoLink</Text>
        <Text style={s.headerTitle}>Achetez et vendez à travers l’Afrique.</Text>
      </View>

      <View style={s.section}>
        <Text style={s.sectionTitle}>Pourquoi SokoLink ?</Text>
        {features.map((f) => (
          <View key={f.title} style={s.featureCard}>
            <Text style={s.actionIcon}>{f.icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={s.actionTitle}>{f.title}</Text>
              <Text style={s.muted}>{f.text}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={s.section}>
        <Text style={s.sectionTitle}>Comment ça marche ?</Text>
        {howItWorks.map((text, i) => (
          <View key={text} style={s.stepCard}>
            <View style={s.stepNum}><Text style={s.stepNumText}>{i + 1}</Text></View>
            <Text style={s.stepCardText}>{text}</Text>
          </View>
        ))}
      </View>

      <View style={s.section}>
        <Btn title="Créer un compte" onPress={() => openAuth("signup")} />
        <Btn title="Se connecter" color={DARK} onPress={() => openAuth("login")} />
      </View>

      <View style={s.footer}>
        <Text style={s.footerBrand}>SokoLink</Text>
        <Text style={s.footerText}>Une plateforme. Plusieurs marchés. Toute l’Afrique.</Text>
        <View style={s.footerLinks}>
          <Pressable onPress={() => openLegal("terms", "welcome")}>
            <Text style={s.footerLink}>Conditions d'utilisation</Text>
          </Pressable>
          <Text style={s.footerText}>  ·  </Text>
          <Pressable onPress={() => openLegal("privacy", "welcome")}>
            <Text style={s.footerLink}>Confidentialité</Text>
          </Pressable>
        </View>
        <Text style={s.footerText}>Version de démonstration</Text>
      </View>
    </>
  );

  /* ---------- CONDITIONS / CONFIDENTIALITÉ ---------- */
  const renderLegal = () => {
    const isTerms = legalDoc === "terms";
    const points = isTerms
      ? [
          "Objet : SokoLink met en relation des acheteurs et des vendeurs.",
          "Compte : les informations données à l'inscription doivent être exactes. Chacun est responsable de son compte.",
          "Vendeurs : les annonces doivent être exactes et les produits autorisés. Les documents du vendeur sont vérifiés avant la publication.",
          "Commandes : le vendeur fixe ses frais de livraison par produit. Toute modification de ces frais demande l'accord de l'acheteur.",
          "Paiement : à la livraison, ou au retrait en boutique.",
          "Réception : l'acheteur confirme la réception de sa commande et peut signaler un problème.",
          "Les règles de responsabilité et de litige seront précisées dans la version officielle."
        ]
      : [
          "Données collectées : nom, email, téléphone, pays, adresse de livraison.",
          "Vendeurs : un document d'identité ou d'entreprise est demandé pour la vérification de la boutique.",
          "Utilisation : fonctionnement du compte, commandes, livraison et vérification des vendeurs.",
          "Les documents des vendeurs ne doivent être visibles que par l'équipe chargée de la vérification.",
          "Droits : consulter, corriger ou supprimer ses données.",
          "Contact : à renseigner dans la version officielle."
        ];
    return (
      <>
        <PageHeader
          title={isTerms ? "Conditions d'utilisation" : "Confidentialité"}
          subtitle="Texte provisoire"
          onBack={() => setScreen(legalFrom)}
        />
        <View style={s.body}>
          <View style={s.notice}>
            <Text style={s.noticeText}>
              Version de démonstration : ce texte est un projet. Il doit être relu et complété par un juriste avant la publication de l'application.
            </Text>
          </View>
          {points.map((p) => (
            <View key={p} style={s.legalRow}>
              <Text style={s.legalBullet}>•</Text>
              <Text style={s.legalText}>{p}</Text>
            </View>
          ))}
          <View style={{ height: 10 }} />
          <Btn
            title={isTerms ? "Voir la confidentialité" : "Voir les conditions d'utilisation"}
            color={DARK}
            onPress={() => setLegalDoc(isTerms ? "privacy" : "terms")}
          />
        </View>
      </>
    );
  };

  /* ---------- CONNEXION / INSCRIPTION ---------- */
  const renderAuth = () => {
    const signup = authMode === "signup";
    return (
      <>
        <PageHeader
          title={signup ? "Créer un compte" : "Se connecter"}
          subtitle={signup ? "Quelques informations pour commencer" : "Content de te revoir"}
          onBack={() => setScreen("welcome")}
        />
        <View style={s.body}>
          {signup && (
            <Input
              label="Nom complet"
              value={name}
              onChange={setName}
              maxLength={60}
              autoComplete="name"
              textContentType="name"
            />
          )}
          <Input
            label="Email"
            value={email}
            onChange={setEmail}
            keyboard="email-address"
            autoCapitalize="none"
            maxLength={80}
            autoComplete="email"
            textContentType="emailAddress"
          />
          {signup && (
            <Input
              label="Téléphone"
              value={phone}
              onChange={setPhone}
              keyboard="phone-pad"
              maxLength={20}
              autoComplete="tel"
              textContentType="telephoneNumber"
            />
          )}

          {signup && (
            <>
              <Text style={s.inputLabel}>Pays (ton marché)</Text>
              <TextInput
                value={marketSearch}
                onChangeText={setMarketSearch}
                placeholder="Rechercher un pays..."
                placeholderTextColor="#87938C"
                style={[s.search, { marginTop: 0 }]}
                maxLength={40}
              />
              <View style={s.marketList}>
                {filteredMarkets.slice(0, 12).map((m) => (
                  <Pressable
                    key={m}
                    onPress={() => { setSelectedMarket(m); setZoneFilter(ALL_ZONES); }}
                    style={[s.marketChip, selectedMarket === m && s.marketChipActive]}
                  >
                    <Text style={[s.marketText, selectedMarket === m && s.marketTextActive]}>{m}</Text>
                  </Pressable>
                ))}
              </View>
              <Text style={[s.selected, { marginBottom: 14 }]}>Pays sélectionné : {selectedMarket}</Text>
            </>
          )}

          <Input
            label="Mot de passe"
            value={password}
            onChange={setPassword}
            secure
            autoCapitalize="none"
            maxLength={64}
            autoComplete={signup ? "new-password" : "current-password"}
            textContentType={signup ? "newPassword" : "password"}
            placeholder={signup ? "8 caractères minimum" : "Mot de passe"}
          />

          {signup && (
            <Pressable style={s.termsRow} onPress={() => setTermsAccepted(!termsAccepted)}>
              <View style={[s.checkbox, termsAccepted && s.checkboxOn]}>
                <Text style={s.checkboxMark}>{termsAccepted ? "✓" : ""}</Text>
              </View>
              <Text style={s.termsText}>
                J'accepte les{" "}
                <Text style={s.termsLink} onPress={() => openLegal("terms", "auth")}>
                  conditions d'utilisation
                </Text>{" "}
                et la{" "}
                <Text style={s.termsLink} onPress={() => openLegal("privacy", "auth")}>
                  politique de confidentialité
                </Text>
                .
              </Text>
            </Pressable>
          )}

          <Btn title="Continuer" onPress={continueAuth} />
          <Pressable
            onPress={() => {
              setAuthMode(signup ? "login" : "signup");
              setRole("");
            }}
          >
            <Text style={s.link}>
              {signup ? "Déjà un compte ? Se connecter" : "Créer un compte"}
            </Text>
          </Pressable>
        </View>
      </>
    );
  };

  /* ---------- CHOIX DU PROFIL ---------- */
  const renderRole = () => (
    <>
      <PageHeader
        title="Choisir mon profil"
        subtitle="Comment souhaites-tu utiliser SokoLink ?"
        onBack={() => setScreen("auth")}
      />
      <View style={s.body}>
        <Pressable style={s.roleCard} onPress={() => selectRole("Acheteur")}>
          <Text style={{ fontSize: 32 }}>🛒</Text>
          <Text style={s.actionTitle}>Acheteur</Text>
          <Text style={s.muted}>Acheter des produits et suivre mes achats.</Text>
        </Pressable>
        <Pressable style={s.roleCard} onPress={() => selectRole("Vendeur")}>
          <Text style={{ fontSize: 32 }}>🏪</Text>
          <Text style={s.actionTitle}>Vendeur</Text>
          <Text style={s.muted}>Vendre mes produits et aussi acheter. Une vérification de documents est demandée.</Text>
        </Pressable>
      </View>
    </>
  );

  /* ---------- BOUTIQUE (une seule fois, à l'inscription du vendeur) ---------- */
  const renderShopForm = () => {
    const country = shop ? shop.country : selectedMarket;
    return (
      <>
        <PageHeader
          title={shop ? "Modifier ma boutique" : "Ma boutique"}
          subtitle={shop ? "Marché : " + country : "À renseigner une seule fois"}
          onBack={() => setScreen(shop ? "marketplace" : "role")}
        />
        <View style={s.body}>
          <Input label="Nom de la boutique" value={sfName} onChange={setSfName} maxLength={60} />
          {country === "Burundi" ? (
            <>
              <Text style={s.inputLabel}>Province de la boutique</Text>
              <Chips options={burundiProvinces} value={sfProvince} onChange={setSfProvince} />
              <View style={{ height: 12 }} />
            </>
          ) : (
            <Input label="Ville / région de la boutique" value={sfCity} onChange={setSfCity} maxLength={60} />
          )}
          <Input
            label="Description de la boutique"
            value={sfDesc}
            onChange={setSfDesc}
            multiline
            maxLength={500}
          />
          <Btn title="Enregistrer ma boutique" onPress={saveShop} />
        </View>
      </>
    );
  };

  /* ---------- VÉRIFICATION DES DOCUMENTS (simulée) ---------- */
  const renderVerify = () => {
    const status = verification.status;
    return (
      <>
        <PageHeader
          title="Vérification du vendeur"
          subtitle="Nécessaire pour publier des produits"
          onBack={() => setScreen("marketplace")}
        />
        <View style={s.body}>
          {status === "verified" && (
            <View style={s.notice}>
              <Text style={s.noticeTitle}>✓ Boutique vérifiée</Text>
              <Text style={s.noticeText}>Tu peux maintenant publier tes produits.</Text>
            </View>
          )}

          {status === "pending" && (
            <>
              <View style={s.notice}>
                <Text style={s.noticeTitle}>⏳ En attente de vérification</Text>
                <Text style={s.noticeText}>
                  Tes documents ont été envoyés. L'équipe SokoLink les examinera. Tu seras prévenu du résultat.
                </Text>
              </View>
              <View style={[s.notice, s.noticeDemo]}>
                <Text style={s.noticeTitle}>Mode démonstration</Text>
                <Text style={s.noticeText}>
                  Il n'y a pas encore d'équipe de vérification dans cette version. Ce bouton valide ta boutique pour que tu puisses tester la suite.
                </Text>
              </View>
              <Btn title="Valider ma boutique (démonstration)" onPress={demoApprove} />
            </>
          )}

          {status === "none" && (
            <>
              <Text style={s.muted}>
                Pour protéger les acheteurs, chaque vendeur envoie une pièce justificative avant de publier. Ces photos ne sont utilisées que pour la vérification.
              </Text>
              <Text style={s.blockTitle}>Type de document</Text>
              <Chips options={docTypes} value={vfDocType} onChange={setVfDocType} />
              <Text style={s.blockTitle}>Photos du document (1 à 2)</Text>
              <View style={s.photoRow}>
                {vfPhotos.map((uri, index) => (
                  <View key={uri + index} style={s.photoThumbWrap}>
                    <Image source={{ uri }} style={s.photoThumb} />
                    <Pressable
                      style={s.removePhoto}
                      onPress={() => setVfPhotos((old) => old.filter((_, i) => i !== index))}
                    >
                      <Text style={s.removePhotoText}>×</Text>
                    </Pressable>
                  </View>
                ))}
                {vfPhotos.length < 2 && (
                  <Pressable style={s.addPhoto} onPress={chooseDocs}>
                    <Text style={s.addPhotoIcon}>＋</Text>
                    <Text style={s.addPhotoText}>Ajouter</Text>
                  </Pressable>
                )}
              </View>
              <Text style={s.muted}>
                Dans cette version de démonstration, les photos restent sur ton téléphone. La version connectée les stockera de façon privée.
              </Text>
              <Btn title="Envoyer pour vérification" onPress={submitVerification} />
            </>
          )}

          <Btn
            title={status === "verified" ? "Continuer" : "Plus tard"}
            color="#777"
            onPress={() => enterApp(status === "verified" && pendingAction === "Vendre" ? "Vendre" : "Accueil", "Vendeur")}
          />
        </View>
      </>
    );
  };

  /* ---------- MARKETPLACE ---------- */
  const showSearch = !selectedProduct && (tab === "Accueil" || tab === "Explorer");

  const renderMarketHeader = () => (
    <View style={s.marketHeader}>
      <View style={s.headerTop}>
        <View style={{ flex: 1, paddingRight: 10 }}>
          <Text style={s.marketLogo}>SokoLink</Text>
          <Text style={s.marketWelcome} numberOfLines={1}>
            Bonjour {displayName || "👋"}
          </Text>
        </View>
        <View style={s.bubbles}>
          <Pressable style={s.cartBubble} onPress={() => goTab("Notifications")}>
            <Text style={{ color: "#17251D" }}>🔔{unreadCount > 0 ? " " + unreadCount : ""}</Text>
          </Pressable>
          <Pressable style={s.cartBubble} onPress={() => goTab("Panier")}>
            <Text style={{ color: "#17251D" }}>🛒 {cartCount}</Text>
          </Pressable>
        </View>
      </View>
      <Text style={s.marketSubtitle}>📍 {selectedMarket}</Text>
      {showSearch && (
        <TextInput
          value={search}
          onChangeText={setSearch}
          style={s.search}
          placeholder="Rechercher un produit, une boutique..."
          placeholderTextColor="#87938C"
          maxLength={60}
        />
      )}
    </View>
  );

  const renderZones = () =>
    zoneOptions.length > 2 ? (
      <View style={{ marginTop: 14 }}>
        <Chips options={zoneOptions} value={zoneFilter} onChange={setZoneFilter} />
      </View>
    ) : null;

  const renderDetail = (p) => {
    const photos = p.images || [];
    const available = p.available !== false;
    const modesAvail = availableModes(p);
    return (
      <View style={s.detailCard}>
        <Pressable onPress={() => setSelectedId(null)} style={s.detailBack}>
          <Text style={s.detailBackText}>‹  Retour aux produits</Text>
        </Pressable>

        {photos.length > 0 ? (
          <Image source={{ uri: photos[Math.min(photoIndex, photos.length - 1)] }} style={s.detailImage} />
        ) : (
          <Text style={s.detailEmoji}>{p.emoji || "📦"}</Text>
        )}

        {photos.length > 1 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
            {photos.map((uri, i) => (
              <Pressable key={uri + i} onPress={() => setPhotoIndex(i)}>
                <Image
                  source={{ uri }}
                  style={[s.detailThumb, i === photoIndex && s.detailThumbActive]}
                />
              </Pressable>
            ))}
          </ScrollView>
        )}

        <Text style={[s.title, { marginTop: 14 }]}>{p.name}</Text>
        <Text style={s.price}>{money(p.price, p.currency)}</Text>
        {!available && <Text style={s.refused}>Ce produit est indisponible pour le moment.</Text>}
        <Text style={s.detailText}>{p.description || "Aucune description."}</Text>
        <Text style={s.muted}>Boutique : {p.shop} · {p.province}</Text>

        <View style={s.deliveryBox}>
          <Text style={s.deliveryBoxTitle}>Livraison</Text>
          {modesAvail.delivery ? (
            <Text style={s.orderLine}>
              🚚 {p.delivery.fee > 0 ? "Frais : " + money(p.delivery.fee, p.currency) : "Livraison offerte"}
              {" · " + p.delivery.zone}
              {p.delivery.days ? " · " + p.delivery.days : ""}
            </Text>
          ) : (
            <Text style={s.orderLine}>🚚 Livraison non proposée</Text>
          )}
          <Text style={s.orderLine}>
            {modesAvail.pickup ? "🏪 Retrait en boutique possible" : "🏪 Retrait en boutique non proposé"}
          </Text>
          <Text style={s.muted}>Paiement à la livraison ou au retrait.</Text>
        </View>

        <Btn title="Ajouter au panier" onPress={() => addCart(p)} disabled={!available} />
        <Btn
          title={favorites.includes(p.id) ? "Retirer des favoris" : "Ajouter aux favoris"}
          color={DARK}
          onPress={() => toggleFavorite(p.id)}
        />
      </View>
    );
  };

  const renderSellerOrder = (o) => {
    const mine = myItemsOf(o);
    const steps = stepsFor(o);
    const idx = steps.indexOf(o.status);
    const next = idx >= 0 && idx < steps.length - 1 ? steps[idx + 1] : null;
    const myDelivery = mine.some((i) => i.mode === "delivery");
    const feeCurrency = mine.length ? mine[0].currency : "BIF";
    const draft = drafts[o.id] || {};
    const myFees = (o.fees || []).filter((f) => f.sellerId === userId);
    const isNew = o.status === "Commande reçue";
    const closed = isClosedStatus(o.status);
    return (
      <View key={o.id} style={s.orderCard}>
        <Text style={s.actionTitle}>{o.id}</Text>
        <Text style={s.orderLine}>{o.date} · {o.buyerName} · {o.buyerPhone}</Text>
        {mine.map((i) => (
          <Text key={i.id} style={s.orderLine}>
            • {i.name} × {i.qty} — {i.mode === "delivery" ? "livraison" : "retrait en boutique"}
          </Text>
        ))}
        <Text style={s.price}>{totalsLabel(mine)}</Text>
        {myDelivery && (
          <Text style={s.orderLine}>
            Frais de livraison convenus : {myFees.length ? totalsLabel(myFees) : "offerts"}
          </Text>
        )}
        {myDelivery && o.address && (
          <Text style={s.orderLine}>Adresse : {o.address.street}, {o.address.city}</Text>
        )}
        <Text style={s.statusLine}>Statut : {o.status}</Text>
        {o.issue && <Text style={s.refused}>⚠ L'acheteur a signalé un problème.</Text>}

        {isNew && (
          <>
            {myDelivery && (
              <>
                <Text style={s.deliveryTitle}>Livraison</Text>
                <Input
                  label="Livraison estimée"
                  placeholder="Ex. 2 à 3 jours, ou 15/12"
                  value={draft.eta || ""}
                  onChange={(v) => setDraft(o.id, "eta", v)}
                  maxLength={40}
                />
                <Input
                  label="Livreur (vous-même ou un livreur indépendant)"
                  value={draft.carrier || ""}
                  onChange={(v) => setDraft(o.id, "carrier", v)}
                  maxLength={60}
                />
                <Input
                  label={"Autres frais à proposer (" + feeCurrency + ") — facultatif"}
                  value={draft.fee || ""}
                  onChange={(v) => setDraft(o.id, "fee", v)}
                  keyboard="numeric"
                  maxLength={12}
                />
              </>
            )}
            <View style={s.manageActions}>
              <Pressable style={s.smallBtnFilled} onPress={() => answerOrder(o, false)}>
                <Text style={s.smallBtnFilledText}>Accepter</Text>
              </Pressable>
              {myDelivery && (
                <Pressable style={s.smallBtn} onPress={() => answerOrder(o, true)}>
                  <Text style={s.smallBtnText}>Proposer ces frais</Text>
                </Pressable>
              )}
              <Pressable style={[s.smallBtn, s.smallBtnDanger]} onPress={() => setOrderStatus(o, "Refusée")}>
                <Text style={s.smallBtnDangerText}>Refuser</Text>
              </Pressable>
            </View>
          </>
        )}

        {o.status === "Frais à confirmer" && (
          <Text style={s.waiting}>
            ⏳ En attente de l'accord de l'acheteur
            {o.feeProposal ? " (proposition : " + money(o.feeProposal.amount, o.feeProposal.currency) + ")" : ""}
          </Text>
        )}

        {!isNew && !closed && o.status !== "Frais à confirmer" && (
          <>
            <DeliveryInfo order={o} />
            {next && next !== "Livrée" && (
              <View style={s.manageActions}>
                <Pressable style={s.smallBtnFilled} onPress={() => setOrderStatus(o, next)}>
                  <Text style={s.smallBtnFilledText}>Passer à : {next}</Text>
                </Pressable>
              </View>
            )}
            {next === "Livrée" && (
              <Text style={s.waiting}>En attente de la confirmation de réception par l'acheteur.</Text>
            )}
          </>
        )}
      </View>
    );
  };

  const renderTab = () => {
    if (selectedProduct) return renderDetail(selectedProduct);

    if (tab === "Accueil") {
      return (
        <>
          <Text style={s.blockTitle}>Que souhaitez-vous faire ?</Text>
          {homeActions.map((item) => (
            <Pressable
              key={item.title}
              style={s.actionCard}
              onPress={() => {
                if (item.title === "Vendre" && role !== "Vendeur") {
                  Alert.alert("Vendre", "Pour vendre, crée un compte avec le profil Vendeur.");
                  return;
                }
                goTab(item.target);
              }}
            >
              <Text style={s.actionIcon}>{item.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={s.actionTitle}>{item.title}</Text>
                <Text style={s.muted}>{item.subtitle}</Text>
              </View>
              <Text style={s.chevron}>›</Text>
            </Pressable>
          ))}
          {renderZones()}
          <Text style={s.blockTitle}>Catégories</Text>
          <Chips
            options={categories}
            value=""
            onChange={(c) => { setCategory(c); goTab("Explorer"); }}
          />
          <Text style={s.blockTitle}>Produits populaires</Text>
          {renderGrid(searchedProducts)}
          {!searchedProducts.length && (
            <Text style={s.muted}>
              Aucun produit sur le marché {selectedMarket} pour le moment. Les vendeurs de ce pays peuvent en publier.
            </Text>
          )}
        </>
      );
    }

    if (tab === "Explorer") {
      return (
        <>
          {renderZones()}
          <Text style={s.blockTitle}>Explorer les produits</Text>
          <Chips options={categories} value={category} onChange={setCategory} />
          <View style={{ height: 12 }} />
          {renderGrid(filteredProducts)}
          {!filteredProducts.length && (
            <Text style={s.muted}>Aucun produit ne correspond à cette recherche.</Text>
          )}
        </>
      );
    }

    if (tab === "Favoris") {
      const favs = products.filter((p) => favorites.includes(p.id));
      return (
        <>
          <Text style={s.blockTitle}>Mes favoris ❤️</Text>
          {renderGrid(favs)}
          {!favs.length && <Text style={s.muted}>Aucun favori pour le moment.</Text>}
        </>
      );
    }

    if (tab === "Messages") {
      return (
        <>
          <Text style={s.blockTitle}>Messages</Text>
          <View style={s.emptyCard}>
            <Text style={{ fontSize: 36 }}>💬</Text>
            <Text style={s.actionTitle}>Messagerie de démonstration</Text>
            <Text style={[s.muted, { textAlign: "center" }]}>
              La messagerie vendeur-acheteur sera connectée avec le serveur.
            </Text>
          </View>
        </>
      );
    }

    /* Compte : menu réduit */
    if (tab === "Compte") {
      return (
        <>
          <Text style={s.blockTitle}>Mon compte</Text>
          <View style={s.emptyCard}>
            <Pressable
              accessibilityLabel="Paramètres"
              style={s.gear}
              onPress={() => goTab("Paramètres")}
            >
              <Text style={s.gearText}>⚙</Text>
            </Pressable>
            <Text style={{ fontSize: 38 }}>👤</Text>
            <Text style={s.actionTitle}>{displayName || "Utilisateur"}</Text>
            <Text style={s.muted}>{email}</Text>
            <Text style={s.selected}>Profil : {role}</Text>
            <Text style={s.selected}>Marché : {selectedMarket}</Text>
            {role === "Vendeur" && shop && (
              <Text style={s.selected}>Boutique : {shop.name}</Text>
            )}
            {role === "Vendeur" && (
              <Text
                style={[
                  s.verifyBadge,
                  verification.status === "verified" && s.verifyBadgeOk
                ]}
              >
                {verification.status === "verified"
                  ? "✓ Vendeur vérifié"
                  : verification.status === "pending"
                    ? "⏳ Vérification en attente"
                    : "Vérification à compléter"}
              </Text>
            )}
          </View>

          {role === "Vendeur" ? (
            <>
              <Btn icon="📥" title="Commandes reçues" badge={pendingReceived} onPress={() => goTab("Reçues")} />
              <Btn icon="📊" title="Tableau de bord" onPress={() => goTab("Tableau de bord")} />
              <Btn icon="➕" title="Ajouter un produit" onPress={() => goTab("Vendre")} />
              <Btn icon="📦" title="Mes achats" onPress={() => goTab("Commandes")} />
            </>
          ) : (
            <>
              <Btn icon="🛒" title="Mon panier" onPress={() => goTab("Panier")} />
              <Btn icon="📦" title="Mes achats" onPress={() => goTab("Commandes")} />
            </>
          )}
          <Btn title="Déconnexion" color="#777" onPress={logout} />
        </>
      );
    }

    /* Paramètres + aide */
    if (tab === "Paramètres") {
      return (
        <>
          <Text style={s.blockTitle}>Paramètres du compte</Text>
          <Input label="Nom affiché" value={name} onChange={setName} maxLength={60} />
          <Input label="Téléphone" value={phone} onChange={setPhone} keyboard="phone-pad" maxLength={20} />
          <Text style={s.inputLabel}>Email</Text>
          <Text style={s.infoValue}>{email || "—"}</Text>

          <Text style={s.blockTitle}>Pays</Text>
          <TextInput
            value={marketSearch}
            onChangeText={setMarketSearch}
            placeholder="Rechercher un pays..."
            placeholderTextColor="#87938C"
            style={[s.search, { marginTop: 0 }]}
            maxLength={40}
          />
          <View style={s.marketList}>
            {filteredMarkets.slice(0, 8).map((m) => (
              <Pressable
                key={m}
                onPress={() => { setSelectedMarket(m); setZoneFilter(ALL_ZONES); }}
                style={[s.marketChip, selectedMarket === m && s.marketChipActive]}
              >
                <Text style={[s.marketText, selectedMarket === m && s.marketTextActive]}>{m}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={s.selected}>Marché actuel : {selectedMarket}</Text>

          <Text style={s.blockTitle}>Adresse de livraison</Text>
          <Input label="Nom du destinataire" value={addrName} onChange={setAddrName} maxLength={60} />
          <Input label="Téléphone" value={addrPhone} onChange={setAddrPhone} keyboard="phone-pad" maxLength={20} />
          <Input label="Adresse (rue, quartier)" value={addrStreet} onChange={setAddrStreet} maxLength={120} />
          <Input label="Ville" value={addrCity} onChange={setAddrCity} maxLength={60} />

          {role === "Vendeur" && shop && (
            <>
              <Text style={s.blockTitle}>Ma boutique</Text>
              <View style={s.orderCard}>
                <Text style={s.actionTitle}>{shop.name}</Text>
                <Text style={s.muted}>{shop.province} · {shop.country}</Text>
                {shop.description ? <Text style={s.orderLine}>{shop.description}</Text> : null}
                <Text style={s.statusLine}>
                  {verification.status === "verified"
                    ? "✓ Boutique vérifiée"
                    : verification.status === "pending"
                      ? "⏳ Vérification en attente"
                      : "Vérification à compléter"}
                </Text>
              </View>
              <Btn title="Modifier ma boutique" onPress={editShopFromSettings} />
              {verification.status !== "verified" && (
                <Btn title="Vérification des documents" color={DARK} onPress={() => { setPendingAction("Accueil"); openVerify(); }} />
              )}
            </>
          )}

          <Text style={s.blockTitle}>Aide et contact</Text>
          <View style={s.orderCard}>
            <Text style={s.faqTitle}>Comment acheter ?</Text>
            <Text style={s.orderLine}>
              Choisis un produit, ajoute-le au panier, choisis la livraison ou le retrait, puis confirme la commande.
            </Text>
            <Text style={s.faqTitle}>Comment vendre ?</Text>
            <Text style={s.orderLine}>
              Crée un compte Vendeur, renseigne ta boutique, envoie tes documents, puis ajoute tes produits avec leurs frais de livraison.
            </Text>
            <Text style={s.faqTitle}>Suivre un achat</Text>
            <Text style={s.orderLine}>Compte, puis « Mes achats » : chaque étape y est affichée. Confirme la réception à la fin.</Text>
            <Text style={s.faqTitle}>Nous contacter</Text>
            <Text style={s.orderLine}>
              Le service client sera disponible avec la version connectée de SokoLink.
            </Text>
          </View>
          <View style={s.legalLinks}>
            <Pressable onPress={() => openLegal("terms", "marketplace")}>
              <Text style={s.link2}>Conditions d'utilisation</Text>
            </Pressable>
            <Pressable onPress={() => openLegal("privacy", "marketplace")}>
              <Text style={s.link2}>Confidentialité</Text>
            </Pressable>
          </View>
          <Text style={[s.muted, { textAlign: "center", marginTop: 14 }]}>
            SokoLink · version de démonstration 1.0.0
          </Text>
        </>
      );
    }

    /* Commandes reçues (vendeur) */
    if (tab === "Reçues") {
      const list = receivedFilter === "À traiter"
        ? allReceived.filter((o) => o.status === "Commande reçue")
        : allReceived;
      return (
        <>
          <Text style={s.blockTitle}>Commandes reçues</Text>
          <Chips options={["À traiter", "Toutes"]} value={receivedFilter} onChange={setReceivedFilter} />
          <View style={{ height: 12 }} />
          {list.map(renderSellerOrder)}
          {!list.length && (
            <Text style={s.muted}>
              {receivedFilter === "À traiter"
                ? "Aucune commande à traiter pour le moment."
                : "Aucune commande reçue pour le moment."}
            </Text>
          )}
        </>
      );
    }

    /* Tableau de bord */
    if (tab === "Tableau de bord") {
      return (
        <>
          <Text style={s.blockTitle}>Progression de ma boutique</Text>
          {shop && (
            <View style={s.orderCard}>
              <Text style={s.actionTitle}>{shop.name}</Text>
              <Text style={s.muted}>{shop.province} · {shop.country}</Text>
              <Pressable onPress={editShopFromSettings}>
                <Text style={s.link2}>Modifier ma boutique</Text>
              </Pressable>
            </View>
          )}
          <Text style={s.muted}>
            Chiffres enregistrés sur cet appareil. Les vues et ajouts au panier couvrent toute la session ; la période filtre les commandes.
          </Text>
          <View style={{ height: 10 }} />
          <Chips options={periods} value={dashboardPeriod} onChange={setDashboardPeriod} />

          <View style={s.metricsGrid}>
            <Metric half label="Produits publiés" value={myProducts.length} />
            <Metric half label="Vues produits" value={totalViews} />
            <Metric half label="Ajouts au panier" value={totalCartAdds} />
            <Metric half label="Commandes (période)" value={statOrders.length} />
          </View>
          <Metric label="Chiffre des commandes (période, hors refusées)" value={periodRevenue} />

          <Text style={s.blockTitle}>Évolution : 7 derniers jours</Text>
          <View style={s.orderCard}>
            <Text style={s.muted}>Nombre de commandes reçues par jour</Text>
            <BarChart data={chartData} />
          </View>

          <Text style={s.blockTitle}>Statistiques par produit</Text>
          {myProducts.map((p) => (
            <View key={p.id} style={s.orderCard}>
              <Text style={s.actionTitle}>{p.name}</Text>
              <Text style={s.muted}>{p.views || 0} vue(s) · {p.cartAdds || 0} ajout(s) au panier</Text>
              <Text style={s.price}>{money(p.price, p.currency)}</Text>
            </View>
          ))}
          {!myProducts.length && <Text style={s.muted}>Tu n'as pas encore publié de produit.</Text>}
        </>
      );
    }

    /* Ajouter / gérer les produits */
    if (tab === "Vendre") {
      if (role !== "Vendeur" || !shop) {
        return (
          <View style={s.emptyCard}>
            <Text style={{ fontSize: 36 }}>🏪</Text>
            <Text style={s.actionTitle}>Espace vendeur</Text>
            <Text style={[s.muted, { textAlign: "center" }]}>
              Cette section est réservée aux comptes Vendeur avec une boutique.
            </Text>
          </View>
        );
      }
      return (
        <>
          <Text style={s.blockTitle}>{editingId ? "Modifier le produit" : "Ajouter un produit"}</Text>
          <Text style={s.muted}>Boutique : {shop.name} · {shop.province}</Text>
          <View style={{ height: 10 }} />
          <Input label="Nom du produit" value={productName} onChange={setProductName} maxLength={80} />
          <Input
            label={"Prix (" + shopCurrency + ")"}
            value={productPrice}
            onChange={setProductPrice}
            keyboard="numeric"
            maxLength={12}
          />

          <Text style={s.inputLabel}>Catégorie</Text>
          <Chips
            options={categories.filter((c) => c !== "Tout")}
            value={productCategory}
            onChange={setProductCategory}
          />
          <View style={{ height: 10 }} />

          <Input
            label="Description"
            value={productDescription}
            onChange={setProductDescription}
            multiline
            maxLength={500}
          />

          <Text style={s.blockTitle}>Livraison de ce produit</Text>
          <Text style={s.inputLabel}>Livraison proposée</Text>
          <Chips
            options={["Oui", "Non"]}
            value={delivEnabled ? "Oui" : "Non"}
            onChange={(v) => setDelivEnabled(v === "Oui")}
          />
          {delivEnabled && (
            <>
              <View style={{ height: 10 }} />
              <Input
                label={"Frais de livraison (" + shopCurrency + ") — vide = offerts"}
                value={delivFee}
                onChange={setDelivFee}
                keyboard="numeric"
                maxLength={10}
              />
              <Text style={s.inputLabel}>Zone de livraison</Text>
              <Chips options={deliveryZones} value={delivZone} onChange={setDelivZone} />
              <View style={{ height: 10 }} />
              <Input
                label="Délai"
                placeholder="Ex. 1 à 2 jours"
                value={delivDays}
                onChange={setDelivDays}
                maxLength={40}
              />
            </>
          )}
          <Text style={s.inputLabel}>Retrait en boutique</Text>
          <Chips
            options={["Oui", "Non"]}
            value={pickupEnabled ? "Oui" : "Non"}
            onChange={(v) => setPickupEnabled(v === "Oui")}
          />
          <View style={{ height: 6 }} />
          <Text style={s.muted}>
            Si tu changes les frais après une commande, l'acheteur doit donner son accord.
          </Text>

          <Text style={s.blockTitle}>Photos du produit</Text>
          <Text style={s.inputLabel}>Maximum 3 photos</Text>
          <View style={s.photoRow}>
            {productPhotos.map((uri, index) => (
              <View key={uri + index} style={s.photoThumbWrap}>
                <Image source={{ uri }} style={s.photoThumb} />
                <Pressable
                  style={s.removePhoto}
                  onPress={() => setProductPhotos((old) => old.filter((_, i) => i !== index))}
                >
                  <Text style={s.removePhotoText}>×</Text>
                </Pressable>
              </View>
            ))}
            {productPhotos.length < 3 && (
              <Pressable style={s.addPhoto} onPress={choosePhotos}>
                <Text style={s.addPhotoIcon}>＋</Text>
                <Text style={s.addPhotoText}>Ajouter</Text>
              </Pressable>
            )}
          </View>

          <Btn
            title={editingId ? "Enregistrer les modifications" : "Publier le produit"}
            onPress={publish}
          />
          {editingId && <Btn title="Annuler la modification" color="#777" onPress={resetProductForm} />}

          <Text style={s.blockTitle}>Mes produits ({myProducts.length})</Text>
          {myProducts.map((p) => (
            <ManageCard
              key={p.id}
              product={p}
              onEdit={() => startEdit(p)}
              onToggle={() => toggleAvailable(p)}
              onDelete={() => deleteProduct(p)}
            />
          ))}
          {!myProducts.length && <Text style={s.muted}>Aucun produit publié pour le moment.</Text>}
        </>
      );
    }

    /* Notifications */
    if (tab === "Notifications") {
      return (
        <>
          <Text style={s.blockTitle}>Notifications</Text>
          {myNotifications.map((n) => (
            <Pressable
              key={n.id}
              style={[s.orderCard, !n.read && s.notifUnread]}
              onPress={() => markRead(n.id)}
            >
              <View style={s.notifRow}>
                <Text style={[s.actionTitle, { flex: 1 }]}>{n.title}</Text>
                {!n.read && <View style={s.unreadDot} />}
              </View>
              <Text style={s.orderLine}>{n.body}</Text>
              <Text style={s.muted}>{formatTime(n.createdAt)}</Text>
            </Pressable>
          ))}
          {!myNotifications.length && (
            <View style={s.emptyCard}>
              <Text style={{ fontSize: 36 }}>🔔</Text>
              <Text style={s.actionTitle}>Aucune notification</Text>
              <Text style={[s.muted, { textAlign: "center" }]}>
                Tu seras prévenu ici des nouvelles commandes et des changements de statut.
              </Text>
            </View>
          )}
          {unreadCount > 0 && <Btn title="Tout marquer comme lu" onPress={markAllRead} />}
        </>
      );
    }

    /* Panier */
    if (tab === "Panier") {
      return (
        <>
          <Text style={s.blockTitle}>Mon panier</Text>
          {cart.map((p) => (
            <View key={p.id} style={s.orderCard}>
              <Text style={s.actionTitle}>{p.emoji} {p.name}</Text>
              <Text style={s.muted}>{p.shop}</Text>
              <Text style={s.price}>{money(p.price * p.qty, p.currency)}</Text>
              <View style={s.qtyRow}>
                <Pressable style={s.qtyButton} onPress={() => changeQty(p.id, -1)}>
                  <Text style={s.qtyText}>−</Text>
                </Pressable>
                <Text style={s.qtyValue}>{p.qty}</Text>
                <Pressable style={s.qtyButton} onPress={() => changeQty(p.id, 1)}>
                  <Text style={s.qtyText}>+</Text>
                </Pressable>
                <View style={{ flex: 1 }} />
                <Pressable onPress={() => removeCart(p.id)}>
                  <Text style={s.remove}>Retirer</Text>
                </Pressable>
              </View>
            </View>
          ))}
          {!cart.length && <Text style={s.muted}>Ton panier est vide.</Text>}
          {cart.length > 0 && <Text style={s.total}>Articles : {totalsLabel(cart)}</Text>}
          <Text style={s.muted}>Les frais de livraison s'ajoutent à l'étape suivante.</Text>
          <Btn title="Passer la commande" onPress={goToRecap} disabled={!cart.length} />
        </>
      );
    }

    /* Récapitulatif + livraison + adresse */
    if (tab === "Commande") {
      return (
        <>
          <Text style={s.blockTitle}>Récapitulatif de la commande</Text>
          {cart.map((p) => {
            const a = availableModes(p);
            const mode = modeOf(p);
            return (
              <View key={p.id} style={s.orderCard}>
                <Text style={s.actionTitle}>{p.name} × {p.qty}</Text>
                <Text style={s.muted}>{p.shop} · {p.province}</Text>
                <Text style={s.price}>{money(p.price * p.qty, p.currency)}</Text>
                <View style={{ flexDirection: "row", marginTop: 6 }}>
                  {a.delivery && (
                    <Pressable
                      onPress={() => setModes((old) => ({ ...old, [p.id]: "delivery" }))}
                      style={[s.chip, mode === "delivery" && s.chipActive]}
                    >
                      <Text style={s.chipText}>
                        Livraison · {p.delivery.fee > 0 ? money(p.delivery.fee, p.currency) : "offerte"}
                      </Text>
                    </Pressable>
                  )}
                  {a.pickup && (
                    <Pressable
                      onPress={() => setModes((old) => ({ ...old, [p.id]: "pickup" }))}
                      style={[s.chip, mode === "pickup" && s.chipActive]}
                    >
                      <Text style={s.chipText}>Retrait en boutique</Text>
                    </Pressable>
                  )}
                </View>
                {mode === "delivery" && p.delivery && (
                  <Text style={s.muted}>
                    {p.delivery.zone}{p.delivery.days ? " · " + p.delivery.days : ""}
                  </Text>
                )}
              </View>
            );
          })}
          {!cart.length && <Text style={s.muted}>Ton panier est vide.</Text>}

          {cart.length > 0 && (
            <View style={s.orderCard}>
              <View style={s.recapRow}>
                <Text style={s.recapName}>Articles</Text>
                <Text style={s.recapPrice}>{totalsLabel(cart)}</Text>
              </View>
              <View style={s.recapRow}>
                <Text style={s.recapName}>Livraison</Text>
                <Text style={s.recapPrice}>
                  {cartFees.length ? totalsLabel(cartFees) : cartNeedsAddress ? "offerte" : "—"}
                </Text>
              </View>
              <Text style={s.total}>Total : {totalsLabel([...cart, ...cartFees])}</Text>
              <Text style={s.muted}>Paiement à la livraison ou au retrait.</Text>
            </View>
          )}

          {cartNeedsAddress && (
            <>
              <Text style={s.blockTitle}>Adresse de livraison</Text>
              <Input label="Nom du destinataire" value={addrName} onChange={setAddrName} maxLength={60} />
              <Input label="Téléphone" value={addrPhone} onChange={setAddrPhone} keyboard="phone-pad" maxLength={20} autoComplete="tel" textContentType="telephoneNumber" />
              <Input label="Adresse (rue, quartier)" value={addrStreet} onChange={setAddrStreet} maxLength={120} />
              <Input label="Ville" value={addrCity} onChange={setAddrCity} maxLength={60} />
              <Text style={s.muted}>
                Si le vendeur propose d'autres frais de livraison, tu devras les accepter avant que la commande continue.
              </Text>
            </>
          )}

          <Btn title="Confirmer la commande" onPress={confirmOrder} disabled={!cart.length} />
          <Btn title="Modifier le panier" color="#777" onPress={() => goTab("Panier")} />
        </>
      );
    }

    /* Mes achats + suivi */
    if (tab === "Commandes") {
      const q = tracking.trim().toLowerCase();
      const list = myOrders.filter((o) => !q || o.id.toLowerCase().includes(q));
      return (
        <>
          <Text style={s.blockTitle}>Mes achats</Text>
          <Input
            label="Numéro de commande"
            value={tracking}
            onChange={setTracking}
            placeholder="SL-..."
            autoCapitalize="characters"
            maxLength={12}
          />
          {list.map((o) => {
            const steps = stepsFor(o);
            const canReceive = o.status === steps[3];
            return (
              <View key={o.id} style={s.orderCard}>
                <Text style={s.actionTitle}>Commande {o.id}</Text>
                <Text style={s.orderLine}>{o.date}</Text>
                {o.items.map((i) => (
                  <Text key={i.id} style={s.orderLine}>
                    • {i.name} × {i.qty} — {i.mode === "delivery" ? "livraison" : "retrait : " + i.shop + ", " + i.province}
                  </Text>
                ))}
                <Text style={s.price}>Total : {orderTotalLabel(o)}</Text>
                {o.address && (
                  <Text style={s.orderLine}>Adresse : {o.address.street}, {o.address.city}</Text>
                )}
                {!isClosedStatus(o.status) && <DeliveryInfo order={o} />}

                {o.status === "Frais à confirmer" && o.feeProposal && (
                  <View style={s.proposalBox}>
                    <Text style={s.proposalTitle}>Le vendeur propose d'autres frais</Text>
                    <Text style={s.orderLine}>
                      Nouveaux frais de livraison : {money(o.feeProposal.amount, o.feeProposal.currency)}
                    </Text>
                    <View style={s.manageActions}>
                      <Pressable style={s.smallBtnFilled} onPress={() => answerProposal(o, true)}>
                        <Text style={s.smallBtnFilledText}>Accepter</Text>
                      </Pressable>
                      <Pressable style={[s.smallBtn, s.smallBtnDanger]} onPress={() => answerProposal(o, false)}>
                        <Text style={s.smallBtnDangerText}>Refuser</Text>
                      </Pressable>
                    </View>
                  </View>
                )}

                <OrderTimeline order={o} />
                {o.issue && <Text style={s.refused}>⚠ Problème signalé au vendeur</Text>}

                {canReceive && (
                  <>
                    <Btn title="J'ai reçu ma commande" onPress={() => confirmReceived(o)} />
                    {!o.issue && (
                      <Btn title="Signaler un problème" color="#777" onPress={() => reportIssue(o)} />
                    )}
                  </>
                )}
              </View>
            );
          })}
          {!list.length && (
            <Text style={s.muted}>
              {myOrders.length ? "Aucun achat ne correspond à ce numéro." : "Aucun achat pour le moment."}
            </Text>
          )}
        </>
      );
    }

    return null;
  };

  const renderMarketplace = () => (
    <>
      {renderMarketHeader()}
      <View style={s.body}>{renderTab()}</View>
    </>
  );

  const navTab = ["Vendre", "Tableau de bord", "Reçues", "Commandes", "Paramètres"].includes(tab)
    ? "Compte"
    : ["Panier", "Commande", "Notifications"].includes(tab) ? "" : tab;
  const navVisible = screen === "marketplace" && !keyboardOpen;

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" translucent />

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[s.container, screen === "marketplace" && { paddingBottom: 130 }]}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets={Platform.OS === "ios"}
      >
        {screen === "welcome" && renderWelcome()}
        {screen === "legal" && renderLegal()}
        {screen === "auth" && renderAuth()}
        {screen === "role" && renderRole()}
        {screen === "shop" && renderShopForm()}
        {screen === "verify" && renderVerify()}
        {screen === "marketplace" && renderMarketplace()}
      </ScrollView>

      {navVisible && <BottomNav tab={navTab} onSelect={goTab} />}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },
  container: { paddingBottom: 48 },

  header: {
    backgroundColor: GREEN,
    paddingHorizontal: 22,
    paddingTop: 22 + STATUS_BAR_HEIGHT,
    paddingBottom: 30,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24
  },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  logo: {
    width: 48, height: 48, borderRadius: 15,
    backgroundColor: WHITE, alignItems: "center", justifyContent: "center"
  },
  logoText: { color: GREEN, fontSize: 32, fontWeight: "900" },
  brand: { color: WHITE, fontSize: 25, fontWeight: "800" },
  tagline: { color: "#D7F0E2", fontSize: 12, marginTop: 2 },
  headerNote: { color: "#D7F0E2", marginTop: 28, fontSize: 13, fontWeight: "600" },
  headerTitle: {
    color: WHITE, fontSize: 25, fontWeight: "800",
    lineHeight: 32, marginTop: 7, maxWidth: 320
  },
  section: { paddingHorizontal: 18, paddingTop: 24 },
  sectionTitle: { fontSize: 19, color: "#17251D", fontWeight: "800" },
  muted: { color: "#6F7D74", fontSize: 13, marginTop: 5 },
  search: {
    backgroundColor: WHITE, borderWidth: 1, borderColor: "#DFE8E2",
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12,
    marginTop: 14, color: "#17251D"
  },
  marketList: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
  marketChip: {
    backgroundColor: WHITE, borderColor: "#DFE8E2",
    borderWidth: 1, borderRadius: 18, paddingHorizontal: 12, paddingVertical: 8
  },
  marketChipActive: { backgroundColor: "#E0F3E8", borderColor: GREEN },
  marketText: { color: "#526158", fontSize: 12, fontWeight: "600" },
  marketTextActive: { color: GREEN },
  selected: { color: GREEN, fontSize: 12, fontWeight: "700", marginTop: 12 },
  actionCard: {
    backgroundColor: WHITE, borderRadius: 16, padding: 16,
    marginTop: 11, flexDirection: "row", alignItems: "center",
    borderWidth: 1, borderColor: "#E7EEE9"
  },
  featureCard: {
    backgroundColor: WHITE, borderRadius: 16, padding: 16,
    marginTop: 11, flexDirection: "row", alignItems: "center",
    borderWidth: 1, borderColor: "#E7EEE9"
  },
  actionIcon: { fontSize: 26, width: 42 },
  actionTitle: { color: "#17251D", fontWeight: "800", fontSize: 16 },
  chevron: { color: GREEN, fontSize: 28, paddingLeft: 8 },
  stepCard: {
    flexDirection: "row", alignItems: "center", backgroundColor: WHITE,
    borderRadius: 14, padding: 14, marginTop: 10, borderWidth: 1, borderColor: "#E7EEE9"
  },
  stepNum: {
    width: 30, height: 30, borderRadius: 15, backgroundColor: GREEN,
    alignItems: "center", justifyContent: "center", marginRight: 12
  },
  stepNumText: { color: WHITE, fontWeight: "900" },
  stepCardText: { flex: 1, color: "#17251D", fontSize: 14 },
  footer: { alignItems: "center", paddingHorizontal: 24, paddingTop: 30 },
  footerBrand: { color: GREEN, fontWeight: "900", fontSize: 18 },
  footerText: { color: "#7B8980", fontSize: 11, marginTop: 5, textAlign: "center" },
  footerLinks: { flexDirection: "row", alignItems: "center", marginTop: 8 },
  footerLink: { color: GREEN, fontSize: 12, fontWeight: "700" },

  body: { paddingHorizontal: 18, paddingTop: 6 },
  pageHeader: {
    backgroundColor: GREEN,
    paddingHorizontal: 22,
    paddingTop: 20 + STATUS_BAR_HEIGHT,
    paddingBottom: 28,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    marginBottom: 18
  },
  backButton: { alignSelf: "flex-start", paddingVertical: 8, paddingRight: 18 },
  backText: { color: "#D7F0E
