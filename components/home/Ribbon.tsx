/**
 * Dun, gedraaid lint uit fijne lijnen, zoals op de W3BVISION-Instagramposts. Elke lijn volgt dezelfde golf;
 * waar de breedte van het lint door nul gaat, lopen de lijnen samen en lijkt het lint te draaien.
 * Kleur, dikte en dekking komen uit home-ig.css (--ig-ribbon).
 */
const W = 1440;
const H = 900;
const LINES = 28;
const STEP = 90;

function line(t: number) {
  const pts: [number, number][] = [];
  for (let x = -STEP; x <= W + STEP; x += STEP) {
    const u = x / W;
    const center = H * 0.58 + 150 * Math.sin(u * Math.PI * 1.6 + 0.4) - 60 * u;
    const width = 170 * Math.cos(u * Math.PI * 1.9 + 0.5) + 14;
    pts.push([x, center + t * width]);
  }
  // Catmull-Rom naar kubische Bézier: een vloeiende lijn met weinig punten.
  let d = `M${pts[0][0]} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(0)} ${c1[1].toFixed(1)} ${c2[0].toFixed(0)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1].toFixed(1)}`;
  }
  return d;
}

const PATHS = Array.from({ length: LINES }, (_, i) => line(i / (LINES - 1) - 0.5));

export function Ribbon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}
