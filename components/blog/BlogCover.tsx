import type { Cover, CoverFoto } from "@/lib/blog";

/**
 * Omslag van een blogartikel. Met een foto: de foto in de koele blauwe toon van de huisstijl (blog.css).
 * Zonder foto: de donkere achtergrond (blauwe gloed en stippenraster) met één lijntekening per onderwerp.
 * Schaalt mee met zijn kader (16:9).
 */
const ART: Record<Cover, React.ReactNode> = {
  // Een speld op de kaart met golven eromheen.
  maps: (
    <>
      <g className="bc-soft">
        <path d="M120 250 L250 205 L390 240 L520 195" />
        <path d="M150 120 L270 160 L330 300" />
        <path d="M420 90 L470 300" />
      </g>
      <circle className="bc-ring" cx="320" cy="200" r="70" />
      <circle className="bc-ring bc-ring-2" cx="320" cy="200" r="110" />
      <path className="bc-main" d="M320 205c0 0-48-52-48-88a48 48 0 0 1 96 0c0 36-48 88-48 88Z" />
      <circle className="bc-dot" cx="320" cy="117" r="16" />
    </>
  ),
  // Een trap van stappen naar een vlag.
  stappen: (
    <>
      <path className="bc-main" d="M170 270h80v-50h80v-50h80v-50h70" />
      {[
        [210, 270],
        [290, 220],
        [370, 170],
        [450, 120],
      ].map(([x, y], i) => (
        <g key={i}>
          <circle className="bc-node" cx={x} cy={y - 26} r="15" />
          <text className="bc-num" x={x} y={y - 21}>
            {i + 1}
          </text>
        </g>
      ))}
      <path className="bc-main" d="M480 120V58" />
      <path className="bc-flag" d="M480 58h44l-12 14 12 14h-44Z" />
    </>
  ),
  // Blokken die in elkaar passen.
  software: (
    <>
      <rect className="bc-soft-box" x="196" y="86" width="72" height="72" rx="14" />
      <rect className="bc-main-box" x="284" y="86" width="72" height="72" rx="14" />
      <rect className="bc-soft-box" x="372" y="86" width="72" height="72" rx="14" />
      <rect className="bc-main-box" x="196" y="174" width="160" height="72" rx="14" />
      <rect className="bc-accent-box" x="372" y="174" width="72" height="72" rx="14" />
      <path className="bc-soft" d="M268 122h16M356 122h16M232 158v16M408 158v16" />
      <path className="bc-check" d="m392 210 12 12 22-24" />
    </>
  ),
  // Een vonk met een baan van punten.
  ai: (
    <>
      <ellipse
        className="bc-ring"
        cx="320"
        cy="180"
        rx="150"
        ry="62"
        transform="rotate(-18 320 180)"
      />
      <path
        className="bc-main bc-fill"
        d="M320 92c8 46 26 72 72 86-46 10-64 36-72 86-8-50-26-76-72-86 46-14 64-40 72-86Z"
      />
      <path
        className="bc-main"
        d="M430 86c3 17 9 26 26 30-17 4-23 13-26 30-3-17-9-26-26-30 17-4 23-13 26-30Z"
      />
      <circle className="bc-dot" cx="182" cy="226" r="8" />
      <circle className="bc-dot" cx="470" cy="150" r="6" />
    </>
  ),
  // Een prijskaartje met het euroteken.
  prijs: (
    <>
      <path
        className="bc-main"
        d="M236 112h120l96 96-104 104-112-112V112Z"
        transform="rotate(-8 340 210)"
      />
      <circle className="bc-node" cx="268" cy="140" r="12" transform="rotate(-8 340 210)" />
      <path
        className="bc-accent"
        d="M372 186a40 40 0 1 0 0 52M318 204h50M318 222h50"
        transform="rotate(-8 340 210)"
      />
      <path className="bc-soft" d="M168 96c-30 10-44 34-40 62" />
    </>
  ),
  // Een schild met een vinkje en een draaiende pijl.
  onderhoud: (
    <>
      <path className="bc-ring" d="M206 112a130 130 0 0 1 228 0" />
      <path className="bc-ring" d="M434 248a130 130 0 0 1-228 0" />
      <path className="bc-soft" d="m424 98 10 14-17 3M216 262l-10-14 17-3" />
      <path className="bc-main" d="M320 92l82 30v58c0 52-36 86-82 104-46-18-82-52-82-104v-58Z" />
      <path className="bc-check" d="m286 186 24 24 46-50" />
    </>
  ),
};

export function BlogCover({
  cover,
  foto,
  sizes = "(max-width: 760px) 100vw, (max-width: 1023px) 50vw, 33vw",
  priority = false,
  className = "",
}: {
  cover: Cover;
  foto?: CoverFoto;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  if (foto)
    return (
      <div className={"blog-cover has-foto " + className} data-cover={cover} aria-hidden="true">
        <img
          src={foto.src}
          srcSet={foto.srcSet}
          sizes={sizes}
          width={foto.width}
          height={foto.height}
          alt=""
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding="async"
        />
      </div>
    );
  return (
    <div className={"blog-cover " + className} data-cover={cover} aria-hidden="true">
      <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice">
        {ART[cover]}
      </svg>
    </div>
  );
}
