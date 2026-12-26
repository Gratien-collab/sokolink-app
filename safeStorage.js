import { Platform } from "react-native";

// Certains navigateurs bloquent le stockage du site : on garde alors les données en mémoire.
if (Platform.OS === "web") {
  try {
    window.localStorage.setItem("sokolink-test", "1");
    window.localStorage.removeItem("sokolink-test");
  } catch (e) {
    const data = new Map();
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      value: {
        getItem: (k) => (data.has(k) ? data.get(k) : null),
        setItem: (k, v) => data.set(k, String(v)),
        removeItem: (k) => data.delete(k),
        clear: () => data.clear(),
        key: (i) => [...data.keys()][i] ?? null,
        get length() { return data.size; }
      }
    });
  }
}
