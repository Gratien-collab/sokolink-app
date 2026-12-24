import { Alert as NativeAlert, Platform } from "react-native";

// Sur le web, react-native-web ignore Alert.alert : on utilise les boîtes du navigateur.
const webAlert = (title, message, buttons) => {
  const text = [title, message].filter(Boolean).join("\n\n");
  const actions = (buttons || []).filter((b) => b.style !== "cancel");
  const cancel = (buttons || []).find((b) => b.style === "cancel");
  const run = (b) => b && b.onPress && b.onPress();

  if (!buttons || buttons.length < 2) {
    window.alert(text);
    run(buttons && buttons[0]);
    return;
  }
  // Une question de confirmation par action, jusqu'au premier « OK ».
  for (const b of actions) {
    if (window.confirm(text + "\n\nOK = " + b.text)) return run(b);
  }
  run(cancel);
};

export const Alert = Platform.OS === "web" ? { alert: webAlert } : NativeAlert;
