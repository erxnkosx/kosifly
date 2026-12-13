import sizes from "./image-sizes.json";

/*
 * srcSet voor de grote screenshots in public/images: de kleinere versies maakt
 * scripts/make-image-sizes.cjs. Een beeld zonder kleinere versies geeft undefined terug.
 */
const SIZES: Record<string, number[]> = sizes;

export function srcSet(src: string): string | undefined {
  const widths = SIZES[src];
  if (!widths) return undefined;
  const full = widths[widths.length - 1];
  return widths
    .map((w) => (w === full ? `${src} ${w}w` : `${src.replace(/\.webp$/, `-${w}w.webp`)} ${w}w`))
    .join(", ");
}

/**
 * sizes voor een beeld in een canvas van vaste breedte dat op de gsm meeschaalt (Artwork): op de gsm
 * het deel van de schermbreedte dat het beeld inneemt, daarboven de breedte in het canvas.
 */
export function canvasSizes(width: number, canvas: number, max = width): string {
  return `(max-width: 760px) ${Math.min(100, Math.ceil((width / canvas) * 100))}vw, ${max}px`;
}
