// Loader personalizado de next/image: en vez de pasar las imágenes por la
// optimización de Vercel (que gasta "Image Transformations" y "Image Cache
// Reads" del plan), le pide directamente a la CDN de Sanity el ancho exacto
// que necesita cada pantalla, en el mejor formato que soporte el navegador
// (WebP/AVIF vía auto=format).
type LoaderArgs = { src: string; width: number; quality?: number };

export default function sanityImageLoader({ src, width, quality }: LoaderArgs) {
  // Imágenes locales (p. ej. /logo/*.svg): se sirven tal cual.
  if (!src.startsWith("https://cdn.sanity.io/")) {
    return `${src}${src.includes("?") ? "&" : "?"}w=${width}`;
  }

  const url = new URL(src);
  url.searchParams.set("w", String(width));
  url.searchParams.set("q", String(quality ?? 80));
  url.searchParams.set("auto", "format");
  // Nunca agrandar por encima del tamaño original.
  url.searchParams.set("fit", "max");
  return url.toString();
}
