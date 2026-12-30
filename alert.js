import { Alert as NativeAlert, Platform } from "react-native";
import { t } from "./i18n";

// Sur le web : boîtes aux couleurs de SokoLink (à la place de celles du navigateur).
const el = (tag, style, text) => {
  const node = document.createElement(tag);
  node.style.cssText = style;
  if (text) node.textContent = text;
  return node;
};

const webAlert = (title, message, buttons) => {
  const list = buttons && buttons.length ? buttons : [{ text: "OK" }];
  const overlay = el("div", "position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(0,0,0,.45);font-family:Roboto,system-ui,sans-serif");
  const box = el("div", "width:100%;max-width:360px;max-height:85%;overflow:auto;background:#fff;border-radius:20px;padding:22px;box-shadow:0 10px 30px rgba(0,0,0,.25)");
  box.setAttribute("role", "alertdialog");
  box.appendChild(el("div", "font-size:19px;font-weight:700;color:#087a45;margin-bottom:10px", title || "SokoLink"));
  if (message) box.appendChild(el("div", "font-size:15px;line-height:1.45;color:#17251d;white-space:pre-line", message));

  list.forEach((b) => {
    const color = b.style === "cancel" ? "background:#eef1ef;color:#333"
      : b.style === "destructive" ? "background:#b3261e;color:#fff" : "background:#087a45;color:#fff";
    const button = el("button", "display:block;width:100%;margin-top:12px;padding:13px;border:0;border-radius:12px;font-size:15px;font-weight:700;cursor:pointer;" + color, b.text || "OK");
    button.onclick = () => {
      overlay.remove();
      if (b.onPress) b.onPress();
    };
    box.appendChild(button);
  });

  // Empêche les fenêtres de l'application de reprendre le focus
  overlay.addEventListener("focusin", (e) => e.stopPropagation());
  overlay.appendChild(box);
  document.body.appendChild(overlay);
};

const show = Platform.OS === "web" ? webAlert : NativeAlert.alert;

// Titre, message et boutons sont traduits dans la langue choisie
export const Alert = {
  alert: (title, message, buttons, options) =>
    show(t(title), t(message), buttons && buttons.map((b) => ({ ...b, text: t(b.text) })), options)
};
