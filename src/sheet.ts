import type { Product } from "./catalog";
// The sample path supplies the image to the same reader used for uploaded photos.
export function sheet(p: Product) {
  return new URL("./reader/labels/" + p.id + ".png", document.baseURI).href;
}
