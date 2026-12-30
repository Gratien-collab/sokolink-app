import { Raw } from "./i18n";
import "./safeStorage";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { SafeAreaView, View, ScrollView, Pressable, StyleSheet, StatusBar, BackHandler, Keyboard, Platform, Image } from "react-native";
import { Text, TextInput } from "./i18n";

import {
  ALL_ZONES,
  markets,
  currencies,
  ZERO_DECIMAL,
  MAX_PRICE,
  MAX_FEE,
  MAX_QTY,
  EMAIL_RE,
  isPhone,
  burundiProvinces,
  categories,
  periods,
  deliveryZones,
  docTypes,
  DAYS,
  features,
  howItWorks,
  SELLER_TABS,
  BACK_TARGET,
  newVerification,
  uid,
  seed,
  seedProducts,
  money,
  totalsLabel,
  parseAmount,
  formatTime,
  stepsFor,
  orderHasDelivery,
  isClosedStatus,
  orderTotalLabel,
  availableModes
} from "./data";
import { supabase, authMessage } from "./supabase";
import { Alert } from "./alert";
import { syncShop, sendDocs, accountStatus, loadProducts, saveProduct, setAvailability, removeProduct } from "./backend";
import { loadOrders, placeOrder, sellerUpdate, proposeFee, acceptFee, cancelOrder, receiveOrder } from "./backend";
import { loadNotifications, readNotifications } from "./backend";
import AdminPanel from "./AdminPanel";
import { SellerTrust } from "./Trust";
import { initPush, removePush } from "./Push";
import { LanguagePicker } from "./i18n";
import { ContactSeller, Inbox } from "./Chat";
import AsyncStorage from "@react-native-async-storage/async-storage";
import OrderDetail from "./OrderDetail";
import Avatar, { UserPhoto } from "./Avatar";
import { MyLocation, MapButton } from "./Maps";
import VerifyCode from "./VerifyCode";
import {
  Btn,
  Input,
  PageHeader,
  Chips,
  ProductCard,
  ManageCard,
  OrderTimeline,
  DeliveryInfo,
  Metric,
  BarChart,
  BottomNav
} from "./components";
import { s, GREEN, DARK, BG, WHITE } from "./styles";

// expo-image-picker est optionnel : sans lui, l'app fonctionne, seul le choix de photos est désactivé.
let ImagePicker = null;
try {
  ImagePicker = require("expo-image-picker");
} catch (e) {
  ImagePicker = null;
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
  const [netError, setNetError] = useState(false);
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
  const [productStock, setProductStock] = useState("1");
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
  const [isAdmin, setIsAdmin] = useState(false);

  // Lit en ligne la décision de l'équipe
  const refreshStatus = async () => {
    const r = await accountStatus().catch(() => ({}));
    setIsAdmin(!!r.isAdmin);
    const status = r.status === "approved" ? "verified"
      : r.status === "rejected" || (r.status === "pending" && !r.hasDocs) ? "none"
      : r.status === "pending" && r.hasDocs ? "pending" : null;
    if (status) setVerification((old) => ({ ...old, status }));
  };
  const refreshProducts = async () => {
    const online = await loadProducts(userId).catch(() => null);
    setNetError(!online);
    // Hors ligne : on montre les derniers produits enregistrés sur le téléphone
    const list = online || JSON.parse((await AsyncStorage.getItem("sokolink:products").catch(() => null)) || "null");
    if (list) setProducts((old) => [...list, ...old.filter((p) => !p.online)]);
    if (online) AsyncStorage.setItem("sokolink:products", JSON.stringify(online.slice(0, 100))).catch(() => {});
  };
  const refreshOrders = async () => {
    const online = await loadOrders(userId).catch(() => null);
    if (online) setOrders((old) => [...online, ...old.filter((o) => !o.online)]);
    const news = await loadNotifications(userId).catch(() => null);
    if (news) setNotifications((old) => [...news, ...old.filter((n) => !n.online)]);
  };
  // Envoie une action sur une commande en ligne puis relit les commandes
  const sync = async (action) => {
    if (!(await action)) Alert.alert("SokoLink", "Action non enregistrée. Vérifiez votre connexion.");
    await refreshOrders();
  };
  // Vérifie les nouvelles commandes et alertes toutes les 30 secondes
  useEffect(() => {
    if (!email || screen !== "marketplace") return;
    const timer = setInterval(refreshOrders, 30000);
    return () => clearInterval(timer);
  }, [email, screen]);
  const saving = useRef(false);
  const [openedOrder, setOpenedOrder] = useState(null);
  const openNotification = (n) => {
    markRead(n.id);
    const found = orders.find((o) => (n.orderId ? o.dbId === n.orderId : n.body.includes(o.id)));
    if (found) setOpenedOrder(found.id);
    else refreshOrders();
  };
  const saveOnline = async (product, id) => {
    if (saving.current) return false;
    saving.current = true;
    const msg = await saveProduct(product, id);
    saving.current = false;
    if (msg) Alert.alert("SokoLink", msg);
    await refreshProducts();
    return !msg;
  };
  useEffect(() => {
    if (screen === "marketplace") refreshProducts();
    if (email && screen === "marketplace") {
      refreshStatus();
      refreshOrders();
    }
  }, [email, screen, tab]);

  const userId = email.trim().toLowerCase() || "local-user";
  useEffect(() => initPush(), []);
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

  /* Rouvre la session Supabase au démarrage */
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) openSession(data.session.user);
    });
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
    () => [...products].sort((a, b) => (b.country === selectedMarket) - (a.country === selectedMarket)),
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
  const openSession = (user) => {
    const meta = user.user_metadata || {};
    const local = profiles[user.email] || {};
    const p = {
      ...local,
      name: meta.name, phone: meta.phone, role: meta.role,
      shop: meta.shop || local.shop, market: meta.market
    };
    setEmail(user.email);
    hydrate(p);
    if (p.shop) syncShop(p.shop, p.phone);
    setPassword("");
    if (!p.role) setScreen("role");
    else enterApp("Accueil", p.role);
  };

  // Enregistre des informations sur le compte en ligne
  const saveAccount = async (data) => {
    const { error } = await supabase.auth.updateUser({ data });
    if (error) Alert.alert("SokoLink", authMessage(error));
  };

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
      Alert.alert("Boutique", "Saisissez le nom de votre boutique.");
      return;
    }
    if (!province) {
      Alert.alert("Boutique", "Saisissez la ville ou la région de votre boutique.");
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
    saveAccount({ shop: newShop });
    syncShop(newShop, phone).then((msg) => msg && Alert.alert("SokoLink", msg));
    setProducts((old) =>
      old.map((p) => (p.sellerId === userId ? { ...p, shop: newShop.name } : p))
    );
    Alert.alert("Boutique", "Votre boutique est enregistrée.");
    if (wasNew && verification.status === "none") openVerify();
    else enterApp(pendingAction, "Vendeur");
  };

  // Indique que la connexion est en cours et affiche toute erreur
  const [codeEmail, setCodeEmail] = useState(null);
  const authBusy = useRef(false);
  const [authWait, setAuthWait] = useState(false);
  const continueAuth = async () => {
    if (authBusy.current) return;
    authBusy.current = true;
    setAuthWait(true);
    const slow = setTimeout(() => {
      authBusy.current = false;
      setAuthWait(false);
      Alert.alert("SokoLink", "La connexion ne répond pas. Fermez les autres onglets SokoLink, rechargez la page et réessayez.");
    }, 20000);
    try {
      await runAuth();
    } catch (e) {
      Alert.alert("SokoLink", "Erreur de connexion : " + (e?.message || e));
    }
    clearTimeout(slow);
    authBusy.current = false;
    setAuthWait(false);
  };

  const runAuth = async () => {
    const mail = email.trim().toLowerCase();
    if (!EMAIL_RE.test(mail)) {
      Alert.alert("SokoLink", "Saisissez une adresse email valide.");
      return;
    }

    if (authMode === "signup") {
      if (!name.trim()) {
        Alert.alert("SokoLink", "Saisissez votre nom complet.");
        return;
      }
      if (!isPhone(phone)) {
        Alert.alert("SokoLink", "Saisissez un numéro de téléphone valide (chiffres, espaces et + seulement).");
        return;
      }
      if (password.length < 8) {
        Alert.alert("SokoLink", "Le mot de passe doit contenir au moins 8 caractères.");
        return;
      }
      if (!termsAccepted) {
        Alert.alert("SokoLink", "Acceptez les conditions d'utilisation pour continuer.");
        return;
      }
      const { data, error } = await supabase.auth.signUp({
        email: mail,
        password,
        options: { data: { name: name.trim(), phone: phone.trim(), market: selectedMarket } }
      });
      if (error) {
        Alert.alert("SokoLink", authMessage(error));
        return;
      }
      // Supabase ne renvoie aucune identité quand l'email a déjà un compte : aucun code n'est envoyé
      if (data.user && data.user.identities && data.user.identities.length === 0) {
        Alert.alert("SokoLink", "Un compte existe déjà avec cet email : aucun code n'est envoyé. Connectez-vous. Si votre compte est suspendu, écrivez à sokolink.contact@gmail.com.");
        setAuthMode("login");
        return;
      }
      setPassword("");
      if (!data.session) {
        setCodeEmail(mail);
        setAuthMode("login");
        return;
      }
      setScreen("role");
      return;
    }

    if (!password) {
      Alert.alert("SokoLink", "Saisissez votre mot de passe.");
      return;
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email: mail, password });
    if (error?.code === "email_not_confirmed") {
      supabase.auth.resend({ type: "signup", email: mail });
      setCodeEmail(mail);
      return;
    }
    if (error) {
      Alert.alert("SokoLink", authMessage(error));
      return;
    }
    openSession(data.user);
  };

  const selectRole = (selected) => {
    setRole(selected);
    saveAccount({ role: selected });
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
    removePush().catch(() => {}).finally(() => supabase.auth.signOut());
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
      Alert.alert("Panier", "Vous ne pouvez pas commander votre propre produit.");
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
    setProductStock("1");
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
    setProductStock(String(p.stock ?? 1));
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

  const toggleAvailable = async (p) => {
    if (p.online && !(await setAvailability(p.id, p.available === false))) {
      Alert.alert("SokoLink", "Modification non enregistrée.");
      return;
    }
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
        onPress: async () => {
          if (p.online && !(await removeProduct(p.id))) {
            Alert.alert("SokoLink", "Suppression impossible.");
            return;
          }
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
        "Ajoutez la bibliothèque expo-image-picker au projet (npx expo install expo-image-picker) pour choisir des photos."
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

  const publish = async () => {
    const pr = parseAmount(productPrice, shopCurrency, false);
    if (!/^\d{1,6}$/.test(productStock)) {
      Alert.alert("SokoLink", "Indiquez la quantité en stock (un nombre entier).");
      return;
    }
    if (!productName.trim()) {
      Alert.alert("Produit", "Saisissez le nom du produit.");
      return;
    }
    if (!pr.ok) {
      Alert.alert(
        "Produit",
        pr.decimals
          ? "La monnaie " + shopCurrency + " n'a pas de centimes : saisissez un nombre entier."
          : "Saisissez un prix valide (chiffres uniquement)."
      );
      return;
    }
    if (pr.value > MAX_PRICE) {
      Alert.alert("Produit", "Ce prix est trop élevé.");
      return;
    }
    if (!shop) {
      Alert.alert("Boutique", "Renseignez d'abord votre boutique.");
      return;
    }
    if (verification.status !== "verified") {
      Alert.alert("Vérification", "Votre boutique doit être vérifiée avant de publier un produit.");
      return;
    }
    if (!delivEnabled && !pickupEnabled) {
      Alert.alert("Livraison", "Proposez au moins la livraison ou le retrait en boutique.");
      return;
    }
    let fee = 0;
    if (delivEnabled) {
      const fr = parseAmount(delivFee, shopCurrency, true);
      if (!fr.ok || fr.value > MAX_FEE) {
        Alert.alert(
          "Livraison",
          fr.decimals
            ? "La monnaie " + shopCurrency + " n'a pas de centimes : saisissez des frais entiers."
            : "Saisissez des frais de livraison valides (chiffres uniquement)."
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
      const edited = {
        name: productName.trim(), stock: Number(productStock), price: pr.value, category: productCategory,
        description: productDescription.trim(), images: photos, delivery: deliveryData, pickup: pickupEnabled
      };
      if (!(await saveOnline(edited, editingId))) return;
      resetProductForm();
      Alert.alert("SokoLink", "Produit modifié.");
      return;
    }

    const product = {
      id: "p-" + uid(),
      name: productName.trim(),
      stock: Number(productStock),
      shop: shop.name,
      sellerId: userId,
      sellerVerified: true,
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
    if (!(await saveOnline(product, null))) return;
    resetProductForm();
    Alert.alert("SokoLink", "Produit publié en ligne.");
  };

  /* Vérification vendeur (simulée) */
  const submitVerification = async () => {
    if (!vfDocType) {
      Alert.alert("Vérification", "Choisissez le type de document.");
      return;
    }
    if (!vfPhotos.length) {
      Alert.alert("Vérification", "Ajoutez au moins une photo de votre document.");
      return;
    }
    if (!(await sendDocs(vfDocType, vfPhotos))) {
      Alert.alert("Vérification", "Envoi impossible. Vérifiez votre connexion et réessayez.");
      return;
    }
    setVerification({ status: "pending", docType: vfDocType, photos: vfPhotos });
    Alert.alert("Vérification", "Documents envoyés. Votre boutique est en attente de vérification.");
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
    if (notifications.some((n) => n.id === id && n.online)) readNotifications([id]);
    setNotifications((old) => old.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllRead = () => {
    readNotifications(myNotifications.filter((n) => n.online && !n.read).map((n) => n.id));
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
      Alert.alert("Panier", "Votre panier est vide.");
      return;
    }
    if (!addrName) setAddrName(displayName);
    if (!addrPhone) setAddrPhone(phone);
    goTab("Commande");
  };

  const confirmOrder = async () => {
    if (submitLock.current) return;
    if (!cart.length) {
      Alert.alert("Panier", "Votre panier est vide.");
      return;
    }
    const unavailable = cart.filter((c) => {
      const p = products.find((x) => x.id === c.id);
      return !p || p.available === false;
    });
    if (unavailable.length) {
      Alert.alert(
        "Panier",
        "Ces produits ne sont plus disponibles : " + unavailable.map((u) => u.name).join(", ") + ". Retirez-les du panier."
      );
      return;
    }
    if (cartNeedsAddress) {
      if (!isPhone(addrPhone)) {
        Alert.alert("Adresse de livraison", "Saisissez un numéro de téléphone valide.");
        return;
      }
      if (!addrStreet.trim() || !addrCity.trim()) {
        Alert.alert("Adresse de livraison", "Renseignez votre adresse et votre ville.");
        return;
      }
    }

    submitLock.current = true;
    setTimeout(() => { submitLock.current = false; }, 2000);

    let items = cart.map((p) => ({ ...p, mode: modeOf(p) }));
    const online = items.filter((i) => i.online);
    if (online.length) {
      const locality = cartNeedsAddress ? addrStreet.trim() + ", " + addrCity.trim() : "Retrait";
      const failed = [];
      for (const i of online) {
        if (!(await placeOrder(i, locality, addrName.trim() || displayName, addrPhone.trim() || phone))) failed.push(i);
      }
      await refreshOrders();
      items = items.filter((i) => !i.online);
      if (failed.length || !items.length) {
        setCart((old) => old.filter((c) => !c.online || failed.some((f) => f.id === c.id)));
        Alert.alert("Commande", failed.length
          ? "Non commandé : " + failed.map((f) => f.name).join(", ") + ". Réessayez."
          : "Commande envoyée au vendeur.");
        if (!failed.length) { setModes({}); goTab("Commandes"); }
        return;
      }
    }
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
      "Vous avez reçu la commande " + order.id + " de " + order.buyerName + "."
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
    if (order.online) return sync(status === "Annulée" || status === "Refusée" ? cancelOrder(order.dbId)
      : status === "Livrée" ? Promise.resolve(false) : sellerUpdate(order.dbId, status));
    setOrders((old) => old.map((o) => (o.id === order.id ? { ...o, status } : o)));
    notify([order.buyerId], "Commande " + order.id, "Statut de votre commande : " + status + ".");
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
        Alert.alert("Livraison", "Saisissez les frais que vous proposez.");
        return;
      }
      const fr = parseAmount(d.fee, currency, true);
      if (!fr.ok || fr.value > MAX_FEE) {
        Alert.alert("Livraison", "Saisissez des frais de livraison valides (nombre entier si la monnaie n'a pas de centimes).");
        return;
      }
      if (order.online) return sync(proposeFee(order.dbId, fr.value));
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
          " de frais. Ouvrez « Mes achats » pour accepter ou refuser."
      );
      return;
    }

    if (order.online) return sync(sellerUpdate(order.dbId, "Acceptée", eta, carrier));
    setOrders((old) =>
      old.map((o) => (o.id === order.id ? { ...o, status: "Acceptée", eta, carrier } : o))
    );
    notify(
      [order.buyerId],
      "Commande acceptée",
      "Votre commande " + order.id + " est acceptée." + (eta ? " Livraison estimée : " + eta + "." : "")
    );
  };

  const answerProposal = (order, accept) => {
    const proposal = order.feeProposal;
    if (!proposal) return;
    if (order.online) return sync(accept ? acceptFee(order.dbId) : cancelOrder(order.dbId));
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
    if (order.online) return sync(receiveOrder(order.dbId));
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
        <LanguagePicker />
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
          "Produits interdits : armes et munitions, drogues, médicaments, contrefaçons, objets volés, animaux ou produits d'espèces protégées, contenus sexuels, faux documents et tout produit interdit par la loi de votre pays.",
          "Comportement : pas d'arnaque, d'insulte, de menace ni de harcèlement. Vous pouvez bloquer une personne ou signaler un vendeur. SokoLink peut suspendre un compte qui ne respecte pas ces règles.",
          "Les règles de responsabilité et de litige seront précisées dans la version officielle."
        ]
      : [
          "Données collectées : nom, email, téléphone, pays, adresse de livraison.",
          "Vendeurs : un document d'identité ou d'entreprise est demandé pour la vérification de la boutique.",
          "Utilisation : fonctionnement du compte, commandes, livraison et vérification des vendeurs.",
          "Les documents des vendeurs ne doivent être visibles que par l'équipe chargée de la vérification.",
          "Droits : consulter, corriger ou supprimer ses données.",
          "Messages : visibles par les personnes de la conversation et conservés sur nos serveurs. Les notifications passent par les services d'Expo et de Google.",
          "Contact : sokolink.contact@gmail.com"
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
          subtitle={signup ? "Quelques informations pour commencer" : "Content de vous revoir"}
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
              <Text style={s.inputLabel}>Pays (votre marché)</Text>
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

          <Btn title={authWait ? "Connexion en cours…" : "Continuer"} onPress={continueAuth} />
          <LanguagePicker />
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
        subtitle="Comment souhaitez-vous utiliser SokoLink ?"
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
              <Text style={s.noticeText}>Vous pouvez maintenant publier vos produits.</Text>
            </View>
          )}

          {status === "pending" && (
            <>
              <View style={s.notice}>
                <Text style={s.noticeTitle}>⏳ En attente de vérification</Text>
                <Text style={s.noticeText}>
                  Vos documents ont été envoyés. L'équipe SokoLink les examinera. Vous serez prévenu du résultat.
                </Text>
              </View>
              <View style={[s.notice, s.noticeDemo]}>
                <Text style={s.noticeTitle}>Mode démonstration</Text>
                <Text style={s.noticeText}>
                  L’équipe SokoLink examine vos documents.
                </Text>
              </View>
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
                Dans cette version de démonstration, les photos restent sur votre téléphone. La version connectée les stockera de façon privée.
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
      {netError && showSearch && (
        <TouchableOpacity onPress={refreshProducts} style={{ padding: 10, alignItems: "center" }}>
          <Text style={s.refused}>Connexion faible ou absente. Toucher ici pour réessayer.</Text>
        </TouchableOpacity>
      )}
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

        <Text style={[s.title, { marginTop: 14 }]}><Raw>{p.name}</Raw></Text>
        <Text style={s.price}>{money(p.price, p.currency)}</Text>
        {!available && <Text style={s.refused}>Ce produit est indisponible pour le moment.</Text>}
        <Text style={s.detailText}><Raw>{p.description || "Aucune description."}</Raw></Text>
        <UserPhoto userId={p.sellerId} mine={p.sellerId === userId} />
        {p.online && p.sellerId !== userId && <ContactSeller userId={userId} sellerId={p.sellerId} shop={p.shop} product={p.name} />}
        {p.online && p.sellerId !== userId && <SellerTrust sellerId={p.sellerId} />}
        <Text style={s.muted}>Boutique : <Raw>{p.shop}</Raw> · {p.province}, {p.country}</Text>
        {p.sellerVerified && <Text style={s.sellerBadge}>✓ Vendeur vérifié</Text>}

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
        <MapButton order={o} userId={userId} />
        {mine.map((i) => (
          <Text key={i.id} style={s.orderLine}>
            • <Raw>{i.name}</Raw> × {i.qty} — {i.mode === "delivery" ? "livraison" : "retrait en boutique"}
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
      return <Inbox userId={userId} />;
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
            <Avatar />
            <Text style={s.actionTitle}>{displayName || "Utilisateur"}</Text>
            <Text style={s.muted}><Raw>{email}</Raw></Text>
            <Text style={s.selected}>Profil : {role}</Text>
            <Text style={s.selected}>Marché : {selectedMarket}</Text>
            {role === "Vendeur" && shop && (
              <Text style={s.selected}>Boutique : <Raw>{shop.name}</Raw></Text>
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
          {isAdmin && <AdminPanel />}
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
          <MyLocation />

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
                <Text style={s.actionTitle}><Raw>{shop.name}</Raw></Text>
                <Text style={s.muted}>{shop.province} · {shop.country}</Text>
                {shop.description ? <Text style={s.orderLine}><Raw>{shop.description}</Raw></Text> : null}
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

          <Text style={s.blockTitle}>Langue</Text>
          <LanguagePicker />

          <Text style={s.blockTitle}>Aide et contact</Text>
          <View style={s.orderCard}>
            <Text style={s.faqTitle}>Comment acheter ?</Text>
            <Text style={s.orderLine}>
              Choisissez un produit, ajoutez-le au panier, choisissez la livraison ou le retrait, puis confirmez la commande.
            </Text>
            <Text style={s.faqTitle}>Comment vendre ?</Text>
            <Text style={s.orderLine}>
              Créez un compte Vendeur, renseignez votre boutique, envoyez vos documents, puis ajoutez vos produits avec leurs frais de livraison.
            </Text>
            <Text style={s.faqTitle}>Suivre un achat</Text>
            <Text style={s.orderLine}>Compte, puis « Mes achats » : chaque étape y est affichée. Confirmez la réception à la fin.</Text>
            <Text style={s.faqTitle}>Nous contacter</Text>
            <Text style={s.orderLine}>
              sokolink.contact@gmail.com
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
      const byFilter = {
        "À traiter": allReceived.filter((o) => o.status === "Commande reçue"),
        "En cours": allReceived.filter((o) => !["Commande reçue", "Livrée"].includes(o.status) && !isClosedStatus(o.status)),
        "Toutes": allReceived
      };
      const list = byFilter[receivedFilter];
      return (
        <>
          <Text style={s.blockTitle}>Commandes reçues</Text>
          <Chips options={["À traiter", "En cours", "Toutes"]} value={receivedFilter} onChange={setReceivedFilter} />
          <View style={{ height: 12 }} />
          {list.map(renderSellerOrder)}
          {!list.length && (
            <Text style={s.muted}>
              {receivedFilter === "À traiter" ? "Aucune commande à traiter pour le moment."
                : receivedFilter === "En cours" ? "Aucune commande en cours pour le moment."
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
              <Text style={s.actionTitle}><Raw>{shop.name}</Raw></Text>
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
              <Text style={s.actionTitle}><Raw>{p.name}</Raw></Text>
              <Text style={s.muted}>{p.views || 0} vue(s) · {p.cartAdds || 0} ajout(s) au panier</Text>
              <Text style={s.price}>{money(p.price, p.currency)}</Text>
            </View>
          ))}
          {!myProducts.length && <Text style={s.muted}>Vous n'avez pas encore publié de produit.</Text>}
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
          <Text style={s.muted}>Boutique : <Raw>{shop.name}</Raw> · {shop.province}</Text>
          <View style={{ height: 10 }} />
          <Input label="Nom du produit" value={productName} onChange={setProductName} maxLength={80} />
          <Input label="Quantité en stock" value={productStock} onChange={setProductStock} keyboard="number-pad" maxLength={6} />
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
            Si vous changez les frais après une commande, l'acheteur doit donner son accord.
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
              onPress={() => openNotification(n)}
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
                Vous serez prévenu ici des nouvelles commandes et des changements de statut.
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
              <Text style={s.actionTitle}>{p.emoji} <Raw>{p.name}</Raw></Text>
              <Text style={s.muted}><Raw>{p.shop}</Raw></Text>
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
          {!cart.length && <Text style={s.muted}>Votre panier est vide.</Text>}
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
                <Text style={s.actionTitle}><Raw>{p.name}</Raw> × {p.qty}</Text>
                <Text style={s.muted}><Raw>{p.shop}</Raw> · {p.province}</Text>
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
          {!cart.length && <Text style={s.muted}>Votre panier est vide.</Text>}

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
                Si le vendeur propose d'autres frais de livraison, vous devrez les accepter avant que la commande continue.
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
                <MapButton order={o} userId={userId} />
                {o.items.map((i) => (
                  <Text key={i.id} style={s.orderLine}>
                    • <Raw>{i.name}</Raw> × {i.qty} — {i.mode === "delivery" ? "livraison" : "retrait : " + i.shop + ", " + i.province}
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

      <VerifyCode
        email={codeEmail}
        onDone={(user) => { setCodeEmail(null); openSession(user); }}
        onClose={() => setCodeEmail(null)}
      />

      <OrderDetail
        order={orders.find((o) => o.id === openedOrder)}
        userId={userId}
        onClose={() => setOpenedOrder(null)}
        onManage={(selling) => { setOpenedOrder(null); goTab(selling ? "Reçues" : "Commandes"); }}
      />

      {navVisible && <BottomNav tab={navTab} onSelect={goTab} />}
    </SafeAreaView>
  );
}
