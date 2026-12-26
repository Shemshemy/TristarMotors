import { readFileSync } from "node:fs";

const variants = JSON.parse(readFileSync(new URL("./image-variants.json", import.meta.url), "utf8"));

export function imagePresentation(url, storage, sizes = "(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw") {
  const source = String(url || "");
  const local = source.startsWith("/") ? source : `/${source}`;
  let images = variants[local];
  const transformOrigin = process.env.TRISTAR_IMAGE_TRANSFORM_ORIGIN?.replace(/\/+$/, "");
  const useTransforms = process.env.TRISTAR_IMAGE_TRANSFORMS_ENABLED === "true";
  if (!images && useTransforms && transformOrigin && storage?.publicBaseUrl && source.startsWith(`${storage.publicBaseUrl}/`)) {
    images = [640, 1200].map((width) => ({ width, url: `${transformOrigin}/cdn-cgi/image/width=${width},format=webp/${source}` }));
    return { src: source, fallback: source, srcset: images.map((image) => `${image.url} ${image.width}w`).join(", "), sizes, width: 1200, height: 750 };
  }
  if (!images?.length) return { src: source, width: 1200, height: 750 };
  const largest = images.at(-1);
  return { src: largest.url, fallback: source, srcset: images.map((image) => `${image.url} ${image.width}w`).join(", "), sizes, width: largest.width, height: largest.height || 750 };
}
