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

// Provinces proposées pour le Burundi. Ailleurs, le vendeur saisit sa ville / région.
const burundiProvinces = [
  "Bubanza","Bujumbura","Bururi","Cankuzo","Cibitoke","Gitega","Karuzi",
  "Kayanza","Kirundo","Makamba","Muramvya","Muyinga","Mwaro","Ngozi",
  "Rumonge","Rutana","Ruyigi"
];

const originalActions = [
  { icon: "🛍️", title: "Acheter", subtitle: "Découvrir les produits" },
  { icon: "🏪", title: "Vendre", subtitle: "Présenter ma boutique" },
  { icon: "🚚", title: "Livraison", subtitle: "Suivre une commande" }
];

const categories = ["Tout","Mode","Électronique","Maison","Beauté","Alimentation","Autres"];
const periods = ["Tout","Aujourd'hui","Cette semaine","Ce mois","Cette année"];

// Étapes d'une commande, dans l'ordre
const ORDER_STEPS = ["Commande reçue","Acceptée","En préparation","En livraison","Livrée"];

// Retour (bouton Android) depuis les pages secondaires
const BACK_TARGET = {
  "Commande": "Panier",
  "Paramètres": "Compte",
  "Tableau de bord": "Compte",
  "Vendre": "Compte",
  "Commandes": "Compte"
};

const seed = (id, name, shop, sellerId, province, category, price, emoji, description) => ({
  id: "seed-" + id, name, shop, sellerId, province, country: "Burundi", category,
  price, currency: "BIF", emoji, description, images: [], views: 0, cartAdds: 0, available: true
});

const seedProducts = [
  seed(1, "Smartphone Android", "Tech Burundi", "demo-tech", "Bujumbura", "Électronique", 450000, "📱", "Téléphone mobile."),
  seed(2, "Chaussures classiques", "Urunani Fashion", "demo-fashion", "Gitega", "Mode", 65000, "👞", "Chaussures élégantes."),
  seed(3, "Fauteuil moderne", "Maison Plus", "demo-home", "Bujumbura", "Maison", 280000, "🪑", "Fauteuil pour la maison."),
  seed(4, "Panier de fruits", "Isoko Fresh", "demo-food", "Ngozi", "Alimentation", 25000, "🍍", "Produits frais."),
  seed(5, "Kit de soins", "Belle Vie", "demo-beauty", "Muyinga", "Beauté", 38000, "🧴", "Kit de soins."),
  seed(6, "Casque audio", "Tech Burundi", "demo-tech", "Bujumbura", "Électronique", 85000, "🎧", "Casque audio."),
  seed(7, "Sac à main", "Urunani Fashion", "demo-fashion", "Bururi", "Mode", 52000, "👜", "Sac à main."),
  seed(8, "Lampe de bureau", "Maison Plus", "demo-home", "Gitega", "Maison", 42000, "💡", "Lampe de bureau.")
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

// Total d'une commande, frais de livraison inclus
const orderTotalLabel = (order) => {
  const extra =
    order.delivery && order.delivery.fee > 0
      ? [{ price: order.delivery.fee, qty: 1, currency: order.delivery.currency }]
      : [];
  return totalsLabel([...order.items, ...extra]);
};

const formatTime = (ts) =>
  new Date(ts).toLocaleString("fr-FR", {
    day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit"
  });

/* ---------- Composants définis HORS de App (sinon le clavier se ferme à chaque lettre) ---------- */

function Btn({ title, icon, onPress, color = GREEN, disabled = false }) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={[s.btn, { backgroundColor: disabled ? "#9AA79F" : color }]}
    >
      <View style={s.btnRow}>
        {icon ? <Text style={s.btnIcon}>{icon}</Text> : null}
        <Text style={s.btnText}>{title}</Text>
      </View>
    </Pressable>
  );
}

function Input({
  label, value, onChange, placeholder, keyboard, secure, multiline, autoCapitalize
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

function OrderTimeline({ status }) {
  if (status === "Refusée") {
    return <Text style={s.refused}>✕ Commande refusée par le vendeur</Text>;
  }
  const idx = ORDER_STEPS.indexOf(status);
  return (
    <View style={{ marginTop: 8 }}>
      {ORDER_STEPS.map((step, i) => (
        <View key={step} style={s.stepRow}>
          <View style={[s.stepDot, i <= idx && s.stepDotDone]}>
            <Text style={s.stepDotText}>{i <= idx ? "✓" : ""}</Text>
          </View>
          <Text style={[s.stepText, i === idx && s.stepTextCurrent, i > idx && s.stepTextPending]}>
            {step}
          </Text>
        </View>
      ))}
    </View>
  );
}

function DeliveryInfo({ order }) {
  const d = order.delivery;
  if (!d) {
    return (
      <Text style={s.muted}>
        Frais, date et transporteur : communiqués par le vendeur à l'acceptation.
      </Text>
    );
  }
  return (
    <View style={{ marginTop: 6 }}>
      <Text style={s.orderLine}>
        Frais de livraison : {d.fee > 0 ? money(d.fee, d.currency) : "offerts"}
      </Text>
      <Text style={s.orderLine}>Livraison estimée : {d.eta || "non précisée"}</Text>
      <Text style={s.orderLine}>Transporteur : {d.carrier || "non précisé"}</Text>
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

  const [selectedMarket, setSelectedMarket] = useState("Burundi");
  const [marketSearch, setMarketSearch] = useState("");
  const [screen, setScreen] = useState("welcome");
  const [authMode, setAuthMode] = useState("signup");
  const [pendingAction, setPendingAction] = useState("Acheter");
  const [role, setRole] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [search, setSearch] = useState("");
  const [zoneFilter, setZoneFilter] = useState(ALL_ZONES);
  const [category, setCategory] = useState("Tout");
  const [tab, setTab] = useState("Accueil");
  const [products, setProducts] = useState(seedProducts);
  const [favorites, setFavorites] = useState([]);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [photoIndex, setPhotoIndex] = useState(0);

  // Boutique du vendeur : renseignée une seule fois
  const [shop, setShop] = useState(null);
  const [sfName, setSfName] = useState("");
  const [sfProvince, setSfProvince] = useState("Bujumbura");
  const [sfCity, setSfCity] = useState("");
  const [sfDesc, setSfDesc] = useState("");

  // Formulaire produit
  const [editingId, setEditingId] = useState(null);
  const [productName, setProductName] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [productDescription, setProductDescription] = useState("");
  const [productCategory, setProductCategory] = useState("Autres");
  const [productPhotos, setProductPhotos] = useState([]);

  // Adresse de livraison
  const [addrName, setAddrName] = useState("");
  const [addrPhone, setAddrPhone] = useState("");
  const [addrStreet, setAddrStreet] = useState("");
  const [addrCity, setAddrCity] = useState("");

  const [tracking, setTracking] = useState("");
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
      if (screen === "role") { setScreen("auth"); return true; }
      if (screen === "shop") { setScreen(shop ? "marketplace" : "role"); return true; }
      if (selectedId) { setSelectedId(null); return true; }
      if (tab !== "Accueil") { setTab(BACK_TARGET[tab] || "Accueil"); return true; }
      return false;
    });
    return () => subscription.remove();
  }, [screen, tab, selectedId, shop]);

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
  const receivedOrders = orders.filter((o) => myItemsOf(o).length > 0 && inPeriod(o));
  const periodRevenue = totalsLabel(
    receivedOrders.filter((o) => o.status !== "Refusée").flatMap(myItemsOf)
  );

  // Mes achats (en tant qu'acheteur)
  const myOrders = orders.filter((o) => o.buyerId === userId);

  /* ---------- Actions ---------- */
  const openAuth = (mode, action) => {
    setAuthMode(mode);
    setPendingAction(action);
    setScreen("auth");
  };

  const enterApp = (action, chosenRole) => {
    setSelectedId(null);
    setScreen("marketplace");
    if ((action === "Vendre" || action === "Tableau de bord") && chosenRole === "Vendeur") setTab(action);
    else if (action === "Livraison" || action === "Commandes") setTab("Commandes");
    else if (action === "Paramètres") setTab("Paramètres");
    else setTab("Accueil");
  };

  const openShopForm = () => {
    setSfName(shop ? shop.name : "");
    setSfDesc(shop ? shop.description : "");
    if (shop && shop.country === "Burundi") setSfProvince(shop.province);
    if (shop && shop.country !== "Burundi") setSfCity(shop.province);
    setScreen("shop");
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
    enterApp(pendingAction, "Vendeur");
  };

  const continueAuth = () => {
    if (!email.trim() || !password.trim() || (authMode === "signup" && !name.trim())) {
      Alert.alert("SokoLink", "Remplis les champs obligatoires.");
      return;
    }
    if (authMode === "signup" || !role) setScreen("role");
    else if (role === "Vendeur" && !shop) openShopForm();
    else enterApp(pendingAction, role);
  };

  const selectRole = (selected) => {
    setRole(selected);
    if (selected === "Vendeur" && !shop) openShopForm();
    else enterApp(pendingAction, selected);
  };

  const goTab = (next) => {
    if (next === "Vendre" || next === "Tableau de bord") {
      if (role !== "Vendeur") {
        Alert.alert("Accès réservé", "Seuls les profils Vendeur peuvent utiliser cette section.");
        return;
      }
      if (!shop) {
        setPendingAction(next);
        openShopForm();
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
    setRole("");
    setName("");
    setEmail("");
    setPassword("");
    setSelectedId(null);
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
    setProducts((old) =>
      old.map((p) => (p.id === product.id ? { ...p, cartAdds: (p.cartAdds || 0) + 1 } : p))
    );
    setCart((old) => {
      const found = old.find((p) => p.id === product.id);
      if (found) return old.map((p) => (p.id === product.id ? { ...p, qty: p.qty + 1 } : p));
      return [...old, { ...product, qty: 1 }];
    });
    Alert.alert("Panier", "Produit ajouté au panier.");
  };

  const changeQty = (id, delta) => {
    setCart((old) => old.map((p) => (p.id === id ? { ...p, qty: Math.max(1, p.qty + delta) } : p)));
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
  };

  const startEdit = (p) => {
    setEditingId(p.id);
    setProductName(p.name);
    setProductPrice(String(p.price));
    setProductDescription(p.description || "");
    setProductCategory(p.category);
    setProductPhotos(p.images || []);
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

  const choosePhotos = async () => {
    if (!ImagePicker) {
      Alert.alert(
        "Photos indisponibles",
        "Ajoute la bibliothèque expo-image-picker au projet (npx expo install expo-image-picker) pour choisir des photos."
      );
      return;
    }
    if (productPhotos.length >= 3) {
      Alert.alert("Photos", "Maximum 3 photos par produit.");
      return;
    }
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: true,
        selectionLimit: 3 - productPhotos.length,
        quality: 0.75
      });
      if (!result.canceled) {
        setProductPhotos((old) =>
          [...old, ...result.assets.map((a) => a.uri)].slice(0, 3)
        );
      }
    } catch (e) {
      Alert.alert("Photos", "Impossible d'ouvrir la galerie.");
    }
  };

  const publish = () => {
    const price = Number(productPrice.replace(/\s/g, "").replace(",", "."));
    if (!productName.trim() || !Number.isFinite(price) || price <= 0) {
      Alert.alert("Produit", "Saisis le nom du produit et un prix valide (chiffres uniquement).");
      return;
    }
    if (!shop) {
      Alert.alert("Boutique", "Renseigne d'abord ta boutique.");
      return;
    }

    if (editingId) {
      setProducts((old) =>
        old.map((p) =>
          p.id === editingId
            ? {
                ...p,
                name: productName.trim(),
                price,
                category: productCategory,
                description: productDescription.trim(),
                images: productPhotos.slice(0, 3)
              }
            : p
        )
      );
      resetProductForm();
      Alert.alert("SokoLink", "Produit modifié.");
      return;
    }

    const product = {
      id: "p-" + Date.now(),
      name: productName.trim(),
      shop: shop.name,
      sellerId: userId,
      province: shop.province,
      country: shop.country,
      category: productCategory,
      price,
      currency: shopCurrency,
      emoji: "📦",
      description: productDescription.trim(),
      images: productPhotos.slice(0, 3),
      views: 0,
      cartAdds: 0,
      available: true
    };
    setProducts((old) => [product, ...old]);
    resetProductForm();
    Alert.alert("SokoLink", "Produit ajouté au catalogue sur cet appareil.");
  };

  /* Commande */
  const goToRecap = () => {
    if (!cart.length) {
      Alert.alert("Panier", "Ton panier est vide.");
      return;
    }
    if (!addrName) setAddrName(displayName);
    goTab("Commande");
  };

  const confirmOrder = () => {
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
    if (!addrPhone.trim() || !addrStreet.trim() || !addrCity.trim()) {
      Alert.alert("Adresse de livraison", "Renseigne ton téléphone, ton adresse et ta ville.");
      return;
    }
    const order = {
      id: "SL-" + Date.now().toString().slice(-7),
      items: cart.map((p) => ({ ...p })),
      totalLabel: totalsLabel(cart),
      status: ORDER_STEPS[0],
      delivery: null,
      createdAt: Date.now(),
      date: new Date().toLocaleDateString("fr-FR"),
      buyerId: userId,
      buyerName: addrName.trim() || displayName || "Acheteur",
      address: { phone: addrPhone.trim(), street: addrStreet.trim(), city: addrCity.trim() }
    };
    setOrders((old) => [order, ...old]);
    notify(
      Array.from(new Set(order.items.map((i) => i.sellerId))),
      "Nouvelle commande",
      "Tu as reçu la commande " + order.id + " de " + order.buyerName + "."
    );
    setCart([]);
    Alert.alert("Commande", "Commande de démonstration enregistrée sur cet appareil.");
    goTab("Commandes");
  };

  /* Notifications (dans l'app, sur cet appareil) */
  const notify = (userIds, title, body) => {
    const now = Date.now();
    setNotifications((old) => [
      ...userIds.map((uid, i) => ({
        id: "n-" + now + "-" + i, userId: uid, title, body, createdAt: now, read: false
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

  const setDraft = (id, key, value) => {
    setDrafts((old) => ({ ...old, [id]: { ...(old[id] || {}), [key]: value } }));
  };

  const setOrderStatus = (order, status) => {
    setOrders((old) => old.map((o) => (o.id === order.id ? { ...o, status } : o)));
    notify([order.buyerId], "Commande " + order.id, "Statut de ta commande : " + status + ".");
  };

  const acceptOrder = (order) => {
    const d = drafts[order.id] || {};
    const feeText = (d.fee || "").replace(/\s/g, "").replace(",", ".");
    const fee = feeText ? Number(feeText) : 0;
    if (!Number.isFinite(fee) || fee < 0) {
      Alert.alert("Livraison", "Saisis des frais de livraison valides (chiffres uniquement).");
      return;
    }
    const mine = order.items.filter((i) => i.sellerId === userId);
    const delivery = {
      fee,
      currency: mine.length ? mine[0].currency : "BIF",
      eta: (d.eta || "").trim(),
      carrier: (d.carrier || "").trim()
    };
    setOrders((old) =>
      old.map((o) => (o.id === order.id ? { ...o, status: "Acceptée", delivery } : o))
    );
    notify(
      [order.buyerId],
      "Commande acceptée",
      "Ta commande " + order.id + " est acceptée." +
        (delivery.eta ? " Livraison estimée : " + delivery.eta + "." : "")
    );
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

  /* ---------- ACCUEIL DE BIENVENUE (identique à la photo) ---------- */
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
        <Text style={s.sectionTitle}>Votre marché</Text>
        <Text style={s.muted}>Choisissez le pays dans lequel vous souhaitez naviguer.</Text>
        <TextInput
          value={marketSearch}
          onChangeText={setMarketSearch}
          placeholder="Rechercher un pays..."
          placeholderTextColor="#87938C"
          style={s.search}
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
        <Text style={s.selected}>Marché sélectionné : {selectedMarket}</Text>
      </View>

      <View style={s.section}>
        <Text style={s.sectionTitle}>Que souhaitez-vous faire ?</Text>
        {originalActions.map((item) => (
          <Pressable
            key={item.title}
            style={s.actionCard}
            onPress={() => openAuth("login", item.title)}
          >
            <Text style={s.actionIcon}>{item.icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={s.actionTitle}>{item.title}</Text>
              <Text style={s.muted}>{item.subtitle}</Text>
            </View>
            <Text style={s.chevron}>›</Text>
          </Pressable>
        ))}
      </View>

      <View style={s.footer}>
        <Text style={s.footerBrand}>SokoLink</Text>
        <Text style={s.footerText}>Une plateforme. Plusieurs marchés. Toute l’Afrique.</Text>
        <Text style={s.footerText}>Version de démonstration</Text>
      </View>
    </>
  );

  /* ---------- CONNEXION / INSCRIPTION ---------- */
  const renderAuth = () => (
    <>
      <PageHeader
        title={authMode === "signup" ? "Créer un compte" : "Se connecter"}
        subtitle={"Marché : " + selectedMarket}
        onBack={() => setScreen("welcome")}
      />
      <View style={s.body}>
        {authMode === "signup" && (
          <Input label="Nom complet" value={name} onChange={setName} />
        )}
        <Input
          label="Email"
          value={email}
          onChange={setEmail}
          keyboard="email-address"
          autoCapitalize="none"
        />
        <Input
          label="Mot de passe"
          value={password}
          onChange={setPassword}
          secure
          autoCapitalize="none"
        />
        <Btn title="Continuer" onPress={continueAuth} />
        <Pressable
          onPress={() => {
            setAuthMode(authMode === "signup" ? "login" : "signup");
            setRole("");
          }}
        >
          <Text style={s.link}>
            {authMode === "signup" ? "Déjà un compte ? Se connecter" : "Créer un compte"}
          </Text>
        </Pressable>
      </View>
    </>
  );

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
          <Text style={s.muted}>Acheter des produits et suivre mes commandes.</Text>
        </Pressable>
        <Pressable style={s.roleCard} onPress={() => selectRole("Vendeur")}>
          <Text style={{ fontSize: 32 }}>🏪</Text>
          <Text style={s.actionTitle}>Vendeur</Text>
          <Text style={s.muted}>Vendre mes produits et aussi acheter.</Text>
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
          <Input label="Nom de la boutique" value={sfName} onChange={setSfName} />
          {country === "Burundi" ? (
            <>
              <Text style={s.inputLabel}>Province de la boutique</Text>
              <Chips options={burundiProvinces} value={sfProvince} onChange={setSfProvince} />
              <View style={{ height: 12 }} />
            </>
          ) : (
            <Input label="Ville / région de la boutique" value={sfCity} onChange={setSfCity} />
          )}
          <Input
            label="Description de la boutique"
            value={sfDesc}
            onChange={setSfDesc}
            multiline
          />
          <Btn title="Enregistrer ma boutique" onPress={saveShop} />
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
    const idx = ORDER_STEPS.indexOf(o.status);
    const next = idx >= 0 && idx < ORDER_STEPS.length - 1 ? ORDER_STEPS[idx + 1] : null;
    const feeCurrency = mine.length ? mine[0].currency : "BIF";
    const draft = drafts[o.id] || {};
    return (
      <View key={o.id} style={s.orderCard}>
        <Text style={s.actionTitle}>{o.id}</Text>
        <Text style={s.orderLine}>{o.date} · {o.buyerName}</Text>
        <Text style={s.orderLine}>
          Livraison : {o.address.street}, {o.address.city} · {o.address.phone}
        </Text>
        {mine.map((i) => (
          <Text key={i.id} style={s.orderLine}>• {i.name} × {i.qty}</Text>
        ))}
        <Text style={s.price}>{totalsLabel(mine)}</Text>
        <Text style={s.statusLine}>Statut : {o.status}</Text>

        {o.status === ORDER_STEPS[0] && (
          <>
            <Text style={s.deliveryTitle}>Livraison (à renseigner pour accepter)</Text>
            <Input
              label={"Frais de livraison (" + feeCurrency + ", vide = offerts)"}
              value={draft.fee || ""}
              onChange={(v) => setDraft(o.id, "fee", v)}
              keyboard="numeric"
            />
            <Input
              label="Livraison estimée"
              placeholder="Ex. 2 à 3 jours, ou 15/12"
              value={draft.eta || ""}
              onChange={(v) => setDraft(o.id, "eta", v)}
            />
            <Input
              label="Transporteur"
              value={draft.carrier || ""}
              onChange={(v) => setDraft(o.id, "carrier", v)}
            />
            <View style={s.manageActions}>
              <Pressable style={s.smallBtnFilled} onPress={() => acceptOrder(o)}>
                <Text style={s.smallBtnFilledText}>Accepter</Text>
              </Pressable>
              <Pressable style={[s.smallBtn, s.smallBtnDanger]} onPress={() => setOrderStatus(o, "Refusée")}>
                <Text style={s.smallBtnDangerText}>Refuser</Text>
              </Pressable>
            </View>
          </>
        )}
        {o.status !== ORDER_STEPS[0] && o.status !== "Refusée" && <DeliveryInfo order={o} />}
        {o.status !== ORDER_STEPS[0] && next && (
          <View style={s.manageActions}>
            <Pressable style={s.smallBtnFilled} onPress={() => setOrderStatus(o, next)}>
              <Text style={s.smallBtnFilledText}>Passer à : {next}</Text>
            </Pressable>
          </View>
        )}
      </View>
    );
  };

  const renderTab = () => {
    if (selectedProduct) return renderDetail(selectedProduct);

    if (tab === "Accueil") {
      return (
        <>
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
          </View>

          {role === "Vendeur" ? (
            <>
              <Btn icon="📊" title="Tableau de bord" onPress={() => goTab("Tableau de bord")} />
              <Btn icon="🚚" title="Mes commandes" onPress={() => goTab("Commandes")} />
              <Btn icon="➕" title="Ajouter un produit" onPress={() => goTab("Vendre")} />
            </>
          ) : (
            <>
              <Btn icon="🛒" title="Mon panier" onPress={() => goTab("Panier")} />
              <Btn icon="🚚" title="Mes commandes" onPress={() => goTab("Commandes")} />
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
          <Input label="Nom affiché" value={name} onChange={setName} />
          <Text style={s.inputLabel}>Email</Text>
          <Text style={s.infoValue}>{email || "—"}</Text>

          <Text style={s.blockTitle}>Adresse de livraison</Text>
          <Input label="Nom du destinataire" value={addrName} onChange={setAddrName} />
          <Input label="Téléphone" value={addrPhone} onChange={setAddrPhone} keyboard="phone-pad" />
          <Input label="Adresse (rue, quartier)" value={addrStreet} onChange={setAddrStreet} />
          <Input label="Ville" value={addrCity} onChange={setAddrCity} />

          {role === "Vendeur" && shop && (
            <>
              <Text style={s.blockTitle}>Ma boutique</Text>
              <View style={s.orderCard}>
                <Text style={s.actionTitle}>{shop.name}</Text>
                <Text style={s.muted}>{shop.province} · {shop.country}</Text>
                {shop.description ? <Text style={s.orderLine}>{shop.description}</Text> : null}
              </View>
              <Btn title="Modifier ma boutique" onPress={editShopFromSettings} />
            </>
          )}

          <Text style={s.blockTitle}>Aide et contact</Text>
          <View style={s.orderCard}>
            <Text style={s.faqTitle}>Comment acheter ?</Text>
            <Text style={s.orderLine}>
              Choisis un produit, ajoute-le au panier, renseigne ton adresse puis confirme la commande.
            </Text>
            <Text style={s.faqTitle}>Comment vendre ?</Text>
            <Text style={s.orderLine}>
              Crée un compte Vendeur, renseigne ta boutique une seule fois, puis ajoute tes produits.
            </Text>
            <Text style={s.faqTitle}>Suivre une commande</Text>
            <Text style={s.orderLine}>Compte, puis « Mes commandes » : chaque étape y est affichée.</Text>
            <Text style={s.faqTitle}>Nous contacter</Text>
            <Text style={s.orderLine}>
              Le service client sera disponible avec la version connectée de SokoLink.
            </Text>
          </View>
          <Text style={[s.muted, { textAlign: "center", marginTop: 14 }]}>
            SokoLink · version de démonstration 1.0.0
          </Text>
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
            <Metric half label="Commandes (période)" value={receivedOrders.length} />
          </View>
          <Metric label="Chiffre des commandes (période, hors refusées)" value={periodRevenue} />

          <Text style={s.blockTitle}>Commandes reçues</Text>
          {receivedOrders.map(renderSellerOrder)}
          {!receivedOrders.length && <Text style={s.muted}>Aucune commande sur cette période.</Text>}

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
          <Input label="Nom du produit" value={productName} onChange={setProductName} />
          <Input
            label={"Prix (" + shopCurrency + ")"}
            value={productPrice}
            onChange={setProductPrice}
            keyboard="numeric"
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
          />

          <Text style={s.inputLabel}>Photos du produit (maximum 3)</Text>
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
          {cart.length > 0 && <Text style={s.total}>Total : {totalsLabel(cart)}</Text>}
          <Btn title="Passer la commande" onPress={goToRecap} disabled={!cart.length} />
        </>
      );
    }

    /* Récapitulatif + adresse */
    if (tab === "Commande") {
      return (
        <>
          <Text style={s.blockTitle}>Récapitulatif de la commande</Text>
          {cart.map((p) => (
            <View key={p.id} style={s.recapRow}>
              <Text style={s.recapName}>{p.name} × {p.qty}</Text>
              <Text style={s.recapPrice}>{money(p.price * p.qty, p.currency)}</Text>
            </View>
          ))}
          {!cart.length && <Text style={s.muted}>Ton panier est vide.</Text>}
          {cart.length > 0 && <Text style={s.total}>Total : {totalsLabel(cart)}</Text>}

          <Text style={s.blockTitle}>Adresse de livraison</Text>
          <Input label="Nom du destinataire" value={addrName} onChange={setAddrName} />
          <Input label="Téléphone" value={addrPhone} onChange={setAddrPhone} keyboard="phone-pad" />
          <Input label="Adresse (rue, quartier)" value={addrStreet} onChange={setAddrStreet} />
          <Input label="Ville" value={addrCity} onChange={setAddrCity} />
          <Text style={s.muted}>
            Les frais et la date de livraison seront communiqués par le vendeur quand il accepte la commande. Le paiement en ligne n'est pas encore connecté.
          </Text>

          <Btn title="Confirmer la commande" onPress={confirmOrder} disabled={!cart.length} />
          <Btn title="Modifier le panier" color="#777" onPress={() => goTab("Panier")} />
        </>
      );
    }

    /* Mes commandes + suivi */
    if (tab === "Commandes") {
      const q = tracking.trim().toLowerCase();
      const list = myOrders.filter((o) => !q || o.id.toLowerCase().includes(q));
      return (
        <>
          <Text style={s.blockTitle}>Mes commandes</Text>
          <Input
            label="Numéro de commande"
            value={tracking}
            onChange={setTracking}
            placeholder="SL-..."
            autoCapitalize="characters"
          />
          {list.map((o) => (
            <View key={o.id} style={s.orderCard}>
              <Text style={s.actionTitle}>Commande {o.id}</Text>
              <Text style={s.orderLine}>{o.date}</Text>
              {o.items.map((i) => (
                <Text key={i.id} style={s.orderLine}>• {i.name} × {i.qty}</Text>
              ))}
              <Text style={s.price}>Total : {orderTotalLabel(o)}</Text>
              <Text style={s.orderLine}>
                Adresse : {o.address.street}, {o.address.city}
              </Text>
              {o.status !== "Refusée" && <DeliveryInfo order={o} />}
              <OrderTimeline status={o.status} />
            </View>
          ))}
          {!list.length && (
            <Text style={s.muted}>
              {myOrders.length ? "Aucune commande ne correspond à ce numéro." : "Aucune commande pour le moment."}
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

  const navTab = ["Vendre", "Tableau de bord", "Commandes", "Paramètres"].includes(tab)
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
        {screen === "auth" && renderAuth()}
        {screen === "role" && renderRole()}
        {screen === "shop" && renderShopForm()}
        {screen === "marketplace" && renderMarketplace()}
      </ScrollView>

      {navVisible && <BottomNav tab={navTab} onSelect={goTab} />}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },
  container: { paddingBottom: 48 },

  /* Accueil de bienvenue (photo) : styles inchangés, seul le décalage de la barre d'état est ajouté */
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
  actionIcon: { fontSize: 26, width: 42 },
  actionTitle: { color: "#17251D", fontWeight: "800", fontSize: 16 },
  chevron: { color: GREEN, fontSize: 28, paddingLeft: 8 },
  footer: { alignItems: "center", paddingHorizontal: 24, paddingTop: 30 },
  footerBrand: { color: GREEN, fontWeight: "900", fontSize: 18 },
  footerText: { color: "#7B8980", fontSize: 11, marginTop: 5, textAlign: "center" },

  /* Autres écrans */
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
  backText: { color: "#D7F0E2", fontSize: 16, fontWeight: "700" },
  pageTitle: { color: WHITE, fontSize: 26, fontWeight: "900", marginTop: 10 },
  pageSubtitle: { color: "#D7F0E2", fontSize: 14, marginTop: 6 },

  title: { fontSize: 24, fontWeight: "800", color: GREEN, marginBottom: 12 },
  blockTitle: { fontSize: 19, color: "#17251D", fontWeight: "800", marginTop: 18, marginBottom: 10 },
  input: {
    backgroundColor: WHITE, borderWidth: 1, borderColor: "#DFE8E2",
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12,
    color: "#17251D", minHeight: 46
  },
  multiline: { minHeight: 90 },
  inputLabel: { color: "#526158", fontWeight: "700", marginBottom: 6, marginTop: 4, fontSize: 13 },
  infoValue: { color: "#17251D", fontSize: 15, marginBottom: 10 },
  btn: { paddingVertical: 15, paddingHorizontal: 14, borderRadius: 12, alignItems: "center", marginVertical: 6 },
  btnRow: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
  btnIcon: { fontSize: 16, marginRight: 8, color: WHITE },
  btnText: { color: WHITE, fontWeight: "800", fontSize: 15, flexShrink: 1, textAlign: "center" },
  link: { color: GREEN, textAlign: "center", marginVertical: 18, fontWeight: "700" },
  link2: { color: GREEN, fontWeight: "700", marginTop: 8 },
  roleCard: {
    padding: 18, backgroundColor: WHITE, borderWidth: 1,
    borderColor: "#E7EEE9", borderRadius: 16, marginBottom: 12
  },

  marketHeader: {
    backgroundColor: GREEN,
    paddingHorizontal: 18,
    paddingTop: 16 + STATUS_BAR_HEIGHT,
    paddingBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24
  },
  headerTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  marketLogo: { fontSize: 22, fontWeight: "900", color: WHITE },
  marketWelcome: { fontSize: 20, fontWeight: "800", color: WHITE, marginTop: 6 },
  marketSubtitle: { color: "#D7F0E2", marginTop: 6, fontWeight: "600" },
  cartBubble: { backgroundColor: WHITE, borderRadius: 22, paddingVertical: 10, paddingHorizontal: 14 },

  chip: {
    backgroundColor: "#EAF4EE", paddingHorizontal: 14, paddingVertical: 10,
    borderRadius: 20, marginRight: 8, borderWidth: 1, borderColor: "#EAF4EE"
  },
  chipActive: { backgroundColor: "#D0EBDD", borderColor: GREEN },
  chipText: { color: DARK, fontSize: 12, fontWeight: "600" },

  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  product: {
    width: "48%", backgroundColor: WHITE, borderRadius: 14, padding: 9,
    marginBottom: 12, borderWidth: 1, borderColor: "#E7EEE9"
  },
  productPhoto: {
    height: 120, backgroundColor: "#EAF4EE", borderRadius: 10,
    alignItems: "center", justifyContent: "center", overflow: "hidden"
  },
  productImage: { width: "100%", height: "100%", resizeMode: "cover" },
  heart: {
    position: "absolute", right: 8, top: 8, backgroundColor: WHITE,
    width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center"
  },
  soldOut: {
    position: "absolute", left: 0, right: 0, bottom: 0,
    backgroundColor: "rgba(17,28,22,0.75)", paddingVertical: 4, alignItems: "center"
  },
  soldOutText: { color: WHITE, fontSize: 11, fontWeight: "800" },
  productName: { fontWeight: "800", fontSize: 14, color: "#183C29", marginTop: 8 },
  shopName: { fontSize: 10, color: "#6F7D74", marginTop: 3 },
  price: { fontWeight: "800", fontSize: 15, color: GREEN, marginVertical: 4 },
  addButton: { backgroundColor: GREEN, padding: 9, borderRadius: 10, alignItems: "center", marginTop: 7 },
  addButtonOff: { backgroundColor: "#9AA79F" },
  addText: { color: WHITE, fontWeight: "800", fontSize: 12 },

  bottomNav: {
    position: "absolute",
    left: 18, right: 18,
    bottom: Platform.OS === "android" ? 32 : 16,
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.96)",
    borderRadius: 40, borderWidth: 1, borderColor: "#E7EEE9",
    paddingVertical: 8, paddingHorizontal: 10,
    elevation: 8,
    shadowColor: "#102818", shadowOpacity: 0.16, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }
  },
  navItem: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: "#F1F4F2", borderWidth: 1, borderColor: "#E3EAE6",
    alignItems: "center", justifyContent: "center"
  },
  navItemActive: { backgroundColor: "#111C16", borderColor: "#111C16" },
  navIcon: { fontSize: 20, color: "#17251D" },
  navIconActive: { color: WHITE },

  detailCard: {
    backgroundColor: WHITE, borderRadius: 16, padding: 18,
    marginTop: 18, borderWidth: 1, borderColor: "#E7EEE9"
  },
  detailBack: { alignSelf: "flex-start", paddingVertical: 4, paddingRight: 16, marginBottom: 8 },
  detailBackText: { color: GREEN, fontWeight: "700", fontSize: 15 },
  detailEmoji: { fontSize: 90, textAlign: "center", marginVertical: 16 },
  detailImage: { width: "100%", height: 240, borderRadius: 12, resizeMode: "cover" },
  detailThumb: { width: 64, height: 64, borderRadius: 8, marginRight: 8, borderWidth: 2, borderColor: "transparent" },
  detailThumbActive: { borderColor: GREEN },
  detailText: { color: "#526158", fontSize: 15, marginBottom: 6 },

  orderCard: {
    backgroundColor: WHITE, padding: 15, borderRadius: 14,
    marginBottom: 10, borderWidth: 1, borderColor: "#E7EEE9"
  },
  orderLine: { color: "#3E4F45", fontSize: 14, marginTop: 3 },
  statusLine: { color: GREEN, fontWeight: "800", marginTop: 4 },
  faqTitle: { color: "#17251D", fontWeight: "800", marginTop: 10 },
  qtyRow: { flexDirection: "row", alignItems: "center", marginTop: 6 },
  qtyButton: {
    width: 34, height: 34, borderRadius: 17, backgroundColor: "#E0F3E8",
    alignItems: "center", justifyContent: "center"
  },
  qtyText: { color: GREEN, fontSize: 20, fontWeight: "800" },
  qtyValue: { marginHorizontal: 14, fontSize: 16, fontWeight: "800", color: "#17251D" },
  remove: { color: "#B3261E", fontWeight: "800", padding: 8 },
  total: { fontSize: 20, fontWeight: "800", color: DARK, marginVertical: 12 },
  recapRow: {
    flexDirection: "row", justifyContent: "space-between",
    paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#E7EEE9"
  },
  recapName: { color: "#17251D", flex: 1, paddingRight: 10 },
  recapPrice: { color: GREEN, fontWeight: "800" },
  emptyCard: {
    backgroundColor: WHITE, padding: 18, borderRadius: 16, marginVertical: 10,
    alignItems: "center", borderWidth: 1, borderColor: "#E7EEE9"
  },
  gear: {
    position: "absolute", top: 10, right: 10, width: 40, height: 40,
    borderRadius: 20, backgroundColor: "#F1F4F2", alignItems: "center", justifyContent: "center"
  },
  gearText: { fontSize: 20, color: "#17251D" },

  manageTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  manageThumb: {
    width: 64, height: 64, borderRadius: 10, backgroundColor: "#EAF4EE",
    alignItems: "center", justifyContent: "center", overflow: "hidden"
  },
  manageThumbImage: { width: "100%", height: "100%" },
  stockBadge: { color: GREEN, fontSize: 12, fontWeight: "700" },
  stockBadgeOff: { color: "#B3261E" },
  manageActions: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
  smallBtn: {
    borderWidth: 1, borderColor: GREEN, borderRadius: 10,
    paddingVertical: 8, paddingHorizontal: 12
  },
  smallBtnText: { color: GREEN, fontWeight: "700", fontSize: 12 },
  smallBtnFilled: { backgroundColor: GREEN, borderRadius: 10, paddingVertical: 9, paddingHorizontal: 14 },
  smallBtnFilledText: { color: WHITE, fontWeight: "800", fontSize: 12 },
  smallBtnDanger: { borderColor: "#B3261E" },
  smallBtnDangerText: { color: "#B3261E", fontWeight: "700", fontSize: 12 },
  refused: { color: "#B3261E", fontWeight: "700", marginTop: 6 },
  bubbles: { flexDirection: "row", gap: 8 },
  deliveryTitle: { color: "#17251D", fontWeight: "800", marginTop: 12, marginBottom: 6 },
  notifUnread: { borderColor: GREEN, backgroundColor: "#F2FAF5" },
  notifRow: { flexDirection: "row", alignItems: "center" },
  unreadDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: GREEN, marginLeft: 8 },

  stepRow: { flexDirection: "row", alignItems: "center", marginTop: 6 },
  stepDot: {
    width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: "#C9D6CE",
    alignItems: "center", justifyContent: "center", marginRight: 10
  },
  stepDotDone: { backgroundColor: GREEN, borderColor: GREEN },
  stepDotText: { color: WHITE, fontSize: 12, fontWeight: "900" },
  stepText: { color: "#17251D", fontSize: 14 },
  stepTextCurrent: { fontWeight: "800", color: GREEN },
  stepTextPending: { color: "#8A988F" },

  metricsGrid: {
    flexDirection: "row", flexWrap: "wrap",
    justifyContent: "space-between", marginTop: 14
  },
  metric: {
    width: "100%", backgroundColor: WHITE, borderRadius: 14,
    padding: 14, marginBottom: 10, borderWidth: 1, borderColor: "#E7EEE9"
  },
  metricHalf: { width: "48%" },
  metricValue: { color: GREEN, fontSize: 19, fontWeight: "900" },
  metricLabel: { color: "#66746B", fontSize: 12, marginTop: 5 },

  photoRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginVertical: 10 },
  photoThumbWrap: { position: "relative" },
  photoThumb: { width: 88, height: 88, borderRadius: 10 },
  removePhoto: {
    position: "absolute", top: -7, right: -7, width: 24, height: 24,
    borderRadius: 12, backgroundColor: "#B3261E",
    alignItems: "center", justifyContent: "center"
  },
  removePhotoText: { color: WHITE, fontWeight: "bold", fontSize: 18, lineHeight: 21 },
  addPhoto: {
    width: 88, height: 88, borderRadius: 10, borderWidth: 1,
    borderStyle: "dashed", borderColor: GREEN,
    alignItems: "center", justifyContent: "center", backgroundColor: "#EAF4EE"
  },
  addPhotoIcon: { color: GREEN, fontSize: 28 },
  addPhotoText: { color: GREEN, fontSize: 11 }
});
