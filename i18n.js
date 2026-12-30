import React, { useSyncExternalStore } from "react";
import { Text as RNText, TextInput as RNTextInput, View, TouchableOpacity } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Traductions : la clé est le texte français exact. Un texte absent reste en français.
const EN = {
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
 "Toutes": "All"
};

let lang = "fr";
const listeners = new Set();
const subscribe = (f) => { listeners.add(f); return () => listeners.delete(f); };
const apply = (next) => { lang = next; listeners.forEach((f) => f()); };
AsyncStorage.getItem("sokolink:lang").then((v) => v && apply(v)).catch(() => {});

const useLang = () => useSyncExternalStore(subscribe, () => lang, () => lang);
const tr = (v, l) => (l === "en" && typeof v === "string" && EN[v.trim()]) || v;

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
      {[["fr", "Français"], ["en", "English"]].map(([code, name]) => (
        <TouchableOpacity key={code} onPress={() => { apply(code); AsyncStorage.setItem("sokolink:lang", code).catch(() => {}); }}
          style={{ borderWidth: 1, borderColor: "#087a45", borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8, marginHorizontal: 4, backgroundColor: l === code ? "#087a45" : "#fff" }}>
          <RNText style={{ color: l === code ? "#fff" : "#087a45", fontWeight: "700" }}>{name}</RNText>
        </TouchableOpacity>
      ))}
    </View>
  );
}
