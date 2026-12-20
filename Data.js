export const ALL_ZONES = "Toutes les zones";

export const markets = [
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
export const currencies = {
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
export const ZERO_DECIMAL = ["BIF", "RWF", "XOF", "XAF", "UGX", "KMF", "DJF", "GNF"];
export const MAX_PRICE = 1000000000;
export const MAX_FEE = 100000000;
export const MAX_QTY = 99;

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const isPhone = (v) => /^\+?[\d\s]{6,18}$/.test(String(v || "").trim());

// Provinces proposées pour le Burundi. Ailleurs, le vendeur saisit sa ville / région.
export const burundiProvinces = [
  "Bubanza","Bujumbura","Bururi","Cankuzo","Cibitoke","Gitega","Karuzi",
  "Kayanza","Kirundo","Makamba","Muramvya","Muyinga","Mwaro","Ngozi",
  "Rumonge","Rutana","Ruyigi"
];

export const categories = ["Tout","Mode","Électronique","Maison","Beauté","Alimentation","Autres"];
export const periods = ["Tout","Aujourd'hui","Cette semaine","Ce mois","Cette année"];
export const deliveryZones = ["Même ville", "Toute la région", "Tout le pays"];
export const docTypes = ["Carte d'identité", "Passeport", "Registre de commerce"];
export const DAYS = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];

export const homeActions = [
  { icon: "🛍️", title: "Acheter", subtitle: "Découvrir les produits", target: "Explorer" },
  { icon: "🏪", title: "Vendre", subtitle: "Présenter ma boutique", target: "Vendre" },
  { icon: "🚚", title: "Livraison", subtitle: "Suivre une commande", target: "Commandes" }
];

export const features = [
  { icon: "🌍", title: "Un marché par pays", text: "Choisis ton pays à l'inscription et vois les produits de ton marché, avec la bonne monnaie." },
  { icon: "🏪", title: "Des vendeurs vérifiés", text: "Chaque vendeur envoie ses documents avant de publier ses produits." },
  { icon: "🚚", title: "Livraison ou retrait", text: "Le vendeur fixe ses frais par produit. Tu choisis la livraison ou le retrait en boutique." },
  { icon: "💵", title: "Paiement à la livraison", text: "Tu paies à la réception de ta commande." },
  { icon: "🔔", title: "Suivi et notifications", text: "Suis chaque étape de ta commande et confirme la réception." }
];

export const howItWorks = [
  "Crée ton compte et choisis ton pays.",
  "Achète des produits ou ouvre ta boutique de vendeur.",
  "Suis ta commande jusqu'à la livraison et confirme la réception."
];

export const SELLER_TABS = ["Vendre", "Tableau de bord", "Reçues"];

// Retour (bouton Android) depuis les pages secondaires
export const BACK_TARGET = {
  "Commande": "Panier",
  "Paramètres": "Compte",
  "Tableau de bord": "Compte",
  "Vendre": "Compte",
  "Reçues": "Compte",
  "Commandes": "Compte"
};

export const newVerification = () => ({ status: "none", docType: "", photos: [] });

export const uid = () => Math.random().toString(36).slice(2, 10);

export const seed = (id, name, shop, sellerId, province, category, price, emoji, description, fee) => ({
  id: "seed-" + id, name, shop, sellerId, province, country: "Burundi", category,
  price, currency: "BIF", emoji, description, images: [], views: 0, cartAdds: 0, available: true,
  delivery: { enabled: true, fee, zone: "Même ville", days: "1 à 2 jours" },
  pickup: true
});

export const seedProducts = [
  seed(1, "Smartphone Android", "Tech Burundi", "demo-tech", "Bujumbura", "Électronique", 450000, "📱", "Téléphone mobile.", 3000),
  seed(2, "Chaussures classiques", "Urunani Fashion", "demo-fashion", "Gitega", "Mode", 65000, "👞", "Chaussures élégantes.", 2000),
  seed(3, "Fauteuil moderne", "Maison Plus", "demo-home", "Bujumbura", "Maison", 280000, "🪑", "Fauteuil pour la maison.", 8000),
  seed(4, "Panier de fruits", "Isoko Fresh", "demo-food", "Ngozi", "Alimentation", 25000, "🍍", "Produits frais.", 0),
  seed(5, "Kit de soins", "Belle Vie", "demo-beauty", "Muyinga", "Beauté", 38000, "🧴", "Kit de soins.", 2000),
  seed(6, "Casque audio", "Tech Burundi", "demo-tech", "Bujumbura", "Électronique", 85000, "🎧", "Casque audio.", 3000),
  seed(7, "Sac à main", "Urunani Fashion", "demo-fashion", "Bururi", "Mode", 52000, "👜", "Sac à main.", 2000),
  seed(8, "Lampe de bureau", "Maison Plus", "demo-home", "Gitega", "Maison", 42000, "💡", "Lampe de bureau.", 2500)
];

export const money = (n, currency) =>
  Number(n || 0).toLocaleString("fr-FR") + " " + (currency || "BIF");

// Total d'une liste d'articles { price, qty, currency }, regroupé par monnaie
export const totalsLabel = (items) => {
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
export const parseAmount = (text, currency, allowZero) => {
  const t = String(text || "").replace(/\s/g, "").replace(",", ".");
  if (!t) return allowZero ? { ok: true, value: 0 } : { ok: false };
  const v = Number(t);
  if (!Number.isFinite(v) || v < 0 || (!allowZero && v <= 0)) return { ok: false };
  if (ZERO_DECIMAL.includes(currency) && !Number.isInteger(v)) return { ok: false, decimals: true };
  return { ok: true, value: v };
};

export const formatTime = (ts) =>
  new Date(ts).toLocaleString("fr-FR", {
    day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit"
  });

// Étapes d'une commande selon qu'elle comporte une livraison ou un retrait
export const stepsFor = (order) => {
  const hasDelivery = order.items.some((i) => i.mode === "delivery");
  return [
    "Commande reçue",
    "Acceptée",
    "En préparation",
    hasDelivery ? "En livraison" : "Prête pour le retrait",
    "Livrée"
  ];
};

export const orderHasDelivery = (order) => order.items.some((i) => i.mode === "delivery");
export const isClosedStatus = (status) => status === "Refusée" || status === "Annulée";

// Total d'une commande, frais de livraison inclus
export const orderTotalLabel = (order) => totalsLabel([...order.items, ...(order.fees || [])]);

export const availableModes = (p) => ({
  delivery: !!(p.delivery && p.delivery.enabled),
  pickup: !!p.pickup
});

