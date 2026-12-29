import { ImageManipulator, SaveFormat } from "expo-image-manipulator";

// Réduit une photo (1280 px de large au plus) ; en cas d'échec, garde l'original
export async function shrink(uri) {
  try {
    const first = await ImageManipulator.manipulate(uri).renderAsync();
    const image = first.width > 1280
      ? await ImageManipulator.manipulate(uri).resize({ width: 1280 }).renderAsync() : first;
    return (await image.saveAsync({ compress: 0.6, format: SaveFormat.JPEG })).uri;
  } catch (e) {
    return uri;
  }
}
