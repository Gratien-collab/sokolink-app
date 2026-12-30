import React, { useSyncExternalStore } from "react";
import { Text as RNText, TextInput as RNTextInput, View, TouchableOpacity } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Traductions : la clé est le texte français exact. Un texte absent reste en français.
import SW from "./sw";

const EN = {
 "Frais :": "Fee:",
 "Accueil": "Home",
 "Explorer": "Explore",
 "Favoris": "Favorites",
 "Compte": "Account",
 "Le marché africain, connecté.": "The African market, connected.",
 "Bienvenue sur SokoLink": "Welcome to SokoLink",
 "Achetez et vendez à travers l’Afrique.": "Buy and sell across Africa.",
 "Pourquoi SokoLink ?": "Why SokoLink?",
 "Comment ça marche ?": "How does it work?",
 "Créer un compte": "Create an account",
 "Se connecter": "Log in",
 "Déjà un compte ? Se connecter": "Already registered? Log in",
 "Continuer": "Continue",
 "Connexion en cours…": "Logging in…",
 "Nom complet": "Full name",
 "Téléphone": "Phone",
 "Pays (votre marché)": "Country (your market)",
 "Rechercher un pays...": "Search a country...",
 "Mot de passe": "Password",
 "Choisir mon profil": "Choose my profile",
 "Comment souhaitez-vous utiliser SokoLink ?": "How do you want to use SokoLink?",
 "Acheteur": "Buyer",
 "Vendeur": "Seller",
 "Acheter des produits et suivre mes achats.": "Buy products and track my purchases.",
 "Nom de la boutique": "Shop name",
 "Enregistrer ma boutique": "Save my shop",
 "Vérification du vendeur": "Seller verification",
 "✓ Boutique vérifiée": "✓ Verified shop",
 "⏳ En attente de vérification": "⏳ Awaiting verification",
 "Envoyer pour vérification": "Send for verification",
 "Rechercher un produit, une boutique...": "Search a product or shop...",
 "‹  Retour aux produits": "‹  Back to products",
 "✓ Vendeur vérifié": "✓ Verified seller",
 "Livraison": "Delivery",
 "Paiement à la livraison ou au retrait.": "Pay on delivery or pickup.",
 "Ajouter au panier": "Add to cart",
 "Accepter": "Accept",
 "Refuser": "Decline",
 "Catégories": "Categories",
 "Produits populaires": "Popular products",
 "Explorer les produits": "Explore products",
 "Mes favoris ❤️": "My favorites ❤️",
 "Aucun favori pour le moment.": "No favorites yet.",
 "Mon compte": "My account",
 "Commandes reçues": "Orders received",
 "Tableau de bord": "Dashboard",
 "Ajouter un produit": "Add a product",
 "Mes achats": "My purchases",
 "Mon panier": "My cart",
 "Déconnexion": "Log out",
 "Paramètres du compte": "Account settings",
 "Nom affiché": "Display name",
 "Pays": "Country",
 "Adresse de livraison": "Delivery address",
 "Ville": "City",
 "Ma boutique": "My shop",
 "Modifier ma boutique": "Edit my shop",
 "Aide et contact": "Help and contact",
 "Nous contacter": "Contact us",
 "Nom du produit": "Product name",
 "Quantité en stock": "Stock quantity",
 "Catégorie": "Category",
 "Photos du produit": "Product photos",
 "Retirer": "Remove",
 "Votre panier est vide.": "Your cart is empty.",
 "Passer la commande": "Place order",
 "Confirmer la commande": "Confirm order",
 "J'ai reçu ma commande": "I received my order",
 "Signaler un problème": "Report a problem",
 "‹  Retour": "‹  Back",
 "‹ Retour": "‹ Back",
 "Modifier": "Edit",
 "Supprimer": "Delete",
 "Aucune notification": "No notifications",
 "Contacter le vendeur": "Contact the seller",
 "Envoyer": "Send",
 "Votre message": "Your message",
 "Aucun message.": "No messages.",
 "Donner un avis": "Write a review",
 "Signaler le vendeur": "Report the seller",
 "Changer la photo": "Change photo",
 "Ajouter une photo": "Add a photo",
 "Fermer": "Close",
 "Bloquer cette personne": "Block this person",
 "Débloquer cette personne": "Unblock this person",
 "À traiter": "To process",
 "En cours": "In progress",
 "Toutes": "All",
 "Email": "Email",
 "Pays sélectionné :": "Selected country:",
 "J'accepte les": "I accept the",
 "conditions d'utilisation": "terms of use",
 "et la": "and the",
 "politique de confidentialité": "privacy policy",
 "Conditions d'utilisation": "Terms of use",
 "Confidentialité": "Privacy",
 "Province de la boutique": "Shop province",
 "Ville / région de la boutique": "Shop city / region",
 "Description de la boutique": "Shop description",
 "Type de document": "Document type",
 "Ajouter": "Add",
 "Ajouter +": "Add +",
 "Bonjour": "Hello",
 "Boutique :": "Shop:",
 "Adresse :": "Address:",
 "Statut :": "Status:",
 "Profil :": "Profile:",
 "Marché :": "Market:",
 "Marché actuel :": "Current market:",
 "🚚 Livraison non proposée": "🚚 No delivery",
 "Livraison estimée": "Estimated delivery",
 "Proposer ces frais": "Propose these fees",
 "Nom du destinataire": "Recipient name",
 "Adresse (rue, quartier)": "Address (street, area)",
 "Vérification des documents": "Document verification",
 "Langue": "Language",
 "Comment acheter ?": "How to buy?",
 "Comment vendre ?": "How to sell?",
 "Suivre un achat": "Track a purchase",
 "Produits publiés": "Published products",
 "Vues produits": "Product views",
 "Statistiques par produit": "Statistics per product",
 "Espace vendeur": "Seller area",
 "Description": "Description",
 "Livraison proposée": "Delivery offered",
 "Zone de livraison": "Delivery area",
 "Délai": "Delay",
 "Retrait en boutique": "Pickup at shop",
 "Notifications": "Notifications",
 "Tout marquer comme lu": "Mark all as read",
 "Récapitulatif de la commande": "Order summary",
 "Articles": "Items",
 "Total :": "Total:",
 "Numéro de commande": "Order number",
 "Commande": "Order",
 "Indisponible": "Unavailable",
 "✕ Commande annulée": "✕ Order cancelled",
 "Frais de livraison :": "Delivery fee:",
 "Confirmez votre email": "Confirm your email",
 "Code": "Code",
 "Renvoyer le code": "Resend code",
 "Ajouter aux favoris": "Add to favorites",
 "Retirer des favoris": "Remove from favorites",
 "🏪 Retrait en boutique possible": "🏪 Pickup at shop available",
 "🏪 Retrait en boutique non proposé": "🏪 No pickup at shop",
 "Livraison offerte": "Free delivery",
 "Même ville": "Same city",
 "Toute la région": "Whole region",
 "Tout le pays": "Whole country",
 "📍 Mettre à jour ma position": "📍 Update my location",
 "📍 Activer ma position": "📍 Turn on my location",
 "Recherche…": "Searching…",
 "Placer le repère à la main": "Place the pin manually",
 "Supprimer ma position": "Delete my location",
 "📍 Position de l’acheteur": "📍 Buyer's location",
 "📍 Position de la boutique": "📍 Shop location",
 "Choisissez un produit, ajoutez-le au panier, choisissez la livraison ou le retrait, puis confirmez la commande.": "Choose a product, add it to the cart, choose delivery or pickup, then confirm the order.",
 "Créez un compte Vendeur, renseignez votre boutique, envoyez vos documents, puis ajoutez vos produits avec leurs frais de livraison.": "Create a Seller account, fill in your shop, send your documents, then add your products with their delivery fees.",
 "Compte, puis « Mes achats » : chaque étape y est affichée. Confirmez la réception à la fin.": "Account, then “My purchases”: every step is shown there. Confirm receipt at the end.",
 "SokoLink · version de démonstration 1.0.0": "SokoLink · demo version 1.0.0"
};
let lang = "fr";
const listeners = new Set();
const subscribe = (f) => { listeners.add(f); return () => listeners.delete(f); };
const apply = (next) => { lang = next; listeners.forEach((f) => f()); };
AsyncStorage.getItem("sokolink:lang").then((v) => v && apply(v)).catch(() => {});

const useLang = () => useSyncExternalStore(subscribe, () => lang, () => lang);
const norm = (v) => v.replace(/\s+/g, " ").trim();
const esc = (v) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Phrases avec variables : « … {0} … » devient un motif ; les valeurs sont recopiées telles quelles
const patterns = (dict) => Object.keys(dict)
  .filter((k) => /\{\d\}/.test(k) && k.replace(/\{\d\}/g, "").trim().length > 2)
  .sort((a, b) => b.length - a.length)
  .map((k) => ({
    re: new RegExp("^" + k.split(/\{\d\}/).map(esc).join("([\\s\\S]*?)") + "$"),
    ids: (k.match(/\{\d\}/g) || []),
    out: dict[k]
  }));
const TABLES = { en: { dict: EN, list: patterns(EN) }, sw: { dict: SW, list: patterns(SW) } };

const translate = (v, l) => {
  const table = TABLES[l];
  if (!table || typeof v !== "string" || !v.trim()) return v;
  const key = norm(v);
  let found = table.dict[key];
  if (!found) {
    for (const p of table.list) {
      const m = key.match(p.re);
      if (m) {
        found = p.ids.reduce((text, id, i) => text.split(id).join(m[i + 1]), p.out);
        break;
      }
    }
  }
  if (!found && key.includes(" · ")) {
    return v.split(" · ").map((part) => translate(part, l)).join(" · ");
  }
  // Libellé suivi d'une valeur, ex. « Frais : 5 000 BIF »
  const pre = !found && key.match(/^([^:]{2,40} :)( .+)$/);
  if (pre && table.dict[pre[1]]) {
    // La valeur n'est traduite que si elle vient de l'application (type de compte, statut)
    const value = /^(Profil|Statut)/.test(pre[1]) && table.dict[pre[2].trim()];
    return table.dict[pre[1]] + (value ? " " + value : pre[2]);
  }
  // On garde les espaces autour du texte (ex. « Profil : » suivi d'une valeur)
  return found ? v.match(/^\s*/)[0] + found + v.match(/\s*$/)[0] : v;
};

export const t = (v) => translate(v, lang);
const tr = translate;

// Texte saisi par un utilisateur (message, nom, avis) : jamais traduit
export const Raw = ({ children }) => <RNText>{children}</RNText>;

export function Text({ children, ...props }) {
  const l = useLang();
  return <RNText {...props}>{Array.isArray(children) ? children.map((c) => tr(c, l)) : tr(children, l)}</RNText>;
}

export const TextInput = React.forwardRef(({ placeholder, ...props }, ref) => {
  const l = useLang();
  return <RNTextInput ref={ref} {...props} placeholder={tr(placeholder, l)} />;
});

export function LanguagePicker() {
  const l = useLang();
  return (
    <View style={{ flexDirection: "row", justifyContent: "center", paddingVertical: 8 }}>
      {[["fr", "Français"], ["en", "English"], ["sw", "Kiswahili"]].map(([code, name]) => (
        <TouchableOpacity key={code} onPress={() => { apply(code); AsyncStorage.setItem("sokolink:lang", code).catch(() => {}); }}
          style={{ borderWidth: 1, borderColor: "#087a45", borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8, marginHorizontal: 4, backgroundColor: l === code ? "#087a45" : "#fff" }}>
          <RNText style={{ color: l === code ? "#fff" : "#087a45", fontWeight: "700" }}>{name}</RNText>
        </TouchableOpacity>
      ))}
    </View>
  );
}
