import * as THREE from "three";

/**
 * WebGL-scène van de homepage-hero: glazen druppels die samenvloeien tot WEB, SOFTWARE, AI en het
 * W3BVISION-teken, en daarna weer uiteendruipen. Het glas is een afstandsveld dat per pixel wordt
 * doorgerekend; de woorden komen uit een afstandstextuur die bij het starten uit het titellettertype
 * wordt gemaakt. De achtergrond is een canvastextuur, zodat het glas hem echt breekt. Wordt pas na het
 * laden van de pagina dynamisch geïmporteerd (components/home/HeroGlass.tsx).
 */

/** Plaats van het glas: midden in px binnen de hero en de breedte van het vlak waarin het beweegt. */
export type HeroPlace = { x: number; y: number; width: number; compact: boolean };
export type HeroScene = {
  /** 0 web, 1 software, 2 AI, 3 het merkteken; -1 laat het woord weer uiteendruipen. */
  setWord: (word: number) => void;
  stop: () => void;
};
export type HeroSceneOptions = {
  place: () => HeroPlace;
  /** font-family van de titel, voor de glazen woorden. */
  font: string;
  /** Minder beweging: één stilstaand beeld van de druppels. */
  still: boolean;
  onReady: () => void;
};

const WORDS = ["WEB", "SOFTWARE", "AI"];
const ICON = "/brand/w3bvision-icoon-zwart.svg";
/** Afstandstextuur: 1024×256 px per woord, 256 px is één eenheid in de scène. */
const TW = 1024;
const TH = 256;
const SPREAD = 44;
/** Het merkteken staat groter dan de woorden. */
const WORD_SCALE = [1, 1, 1, 1.75];
/** Halve afmetingen van het vlak waarin het glas beweegt, in eenheden. */
const BOX = [2.2, 1.75, 1.0];
const FIELD_WIDTH = 4.3;
const DEPTH = 2.6;
const RADIUS = 0.09;

type Vec4 = [number, number, number, number];
/** Zes druppels in rust: x, y, straal, z. */
const IDLE: Vec4[] = [
  [-1.35, 0.85, 0.42, 0.25],
  [0.95, 1.05, 0.3, -0.3],
  [1.55, -0.65, 0.36, 0.1],
  [-0.55, -1.0, 0.27, 0.35],
  [0.15, 0.1, 0.5, -0.1],
  [-1.75, -0.35, 0.2, -0.4],
];
/** Onscherpe druppels ver weg en dichtbij: x, y, straal, z, dekking, fase. */
const BOKEH = [
  [-1.95, 1.4, 0.1, 0.6, 0.5, 0.6],
  [1.75, 1.55, 0.13, 0.6, 0.45, 0.9],
  [2.1, -0.25, 0.08, 0.6, 0.5, 0.4],
  [-1.25, -1.5, 0.11, 0.6, 0.4, 1.0],
  [0.7, -1.62, 0.07, 0.6, 0.5, 0.2],
  [-2.2, 0.25, 0.06, 0.6, 0.45, 0.8],
  [2.25, -1.55, 0.62, 6.2, 0.3, 5.0],
  [-2.3, 1.75, 0.42, 5.6, 0.24, 4.2],
];

const GLASS_VERT = /* glsl */ `varying vec3 vW;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const GLASS_FRAG = /* glsl */ `
uniform float uTime, uWord, uGrow, uMelt, uWS, uR, uMask, uSweep, uSweepK, uK, uScale, uVW, uVH, uPx;
uniform vec3 uPos; uniform mat3 uRot, uInv; uniform sampler2D uBg, uSdf;
uniform vec4 uDrops[6]; uniform vec3 uSeeds[6];
varying vec3 vW;
const vec3 BOX = vec3(${BOX.map((v) => v.toFixed(2)).join(", ")});
float smin(float a, float b, float k) { float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0); return mix(b, a, h) - k * h * (1.0 - h); }
float smax(float a, float b, float k) { return -smin(-a, -b, k); }
// Druppels: bollen met een trage rimpeling die naar elkaar toe vloeien.
float dropsF(vec3 p) {
  float d = 1e3;
  for (int i = 0; i < 6; i++) {
    vec4 s = uDrops[i]; if (s.w <= 0.004) continue;
    vec3 q = p - s.xyz; float l = length(q), r = s.w;
    if (l < r * 1.4 + 0.3) { vec3 n = q / max(l, 1e-4);
      r *= 1.0 + 0.09 * sin(n.x * 2.3 + uTime * 0.9 + float(i)) * sin(n.y * 2.0 + uTime * 0.7) + 0.05 * sin(n.z * 3.0 + uTime * 1.2 + float(i) * 2.0); }
    d = smin(d, l - r, uK);
  }
  return d;
}
// Woord: ronde glazen letters uit de afstandstextuur. Ze groeien vanuit de plekken waar de druppels
// landen (uSeeds, uGrow) en zakken door bij het smelten (uMelt).
float wordF(vec3 p) {
  if (uGrow <= 0.001) return 1e3;
  vec2 q = p.xy / uWS;
  if (uMelt > 0.0) q.y += uMelt * (0.2 + 0.13 * sin(q.x * 5.0 + 1.3) + 0.07 * sin(q.x * 11.0 + 0.4));
  vec2 b = abs(q) - vec2(2.0, 0.5); float d2;
  if (b.x > 0.0 || b.y > 0.0) d2 = length(max(b, 0.0)) + ${(SPREAD / TH).toFixed(4)};
  else d2 = texture2D(uSdf, vec2(q.x / 4.0 + 0.5, (uWord + 0.5 - q.y) / 4.0)).r;
  d2 = (d2 - 0.008) * uWS;
  float d = length(vec2(max(d2 + uR, 0.0), p.z)) - uR;
  if (uMask < 0.5) return d;
  float m = 1e3; for (int i = 0; i < 6; i++) m = min(m, length(p.xy - uSeeds[i].xy));
  return smax(d, m - uGrow, 0.12);
}
float field(vec3 p) { return smin(dropsF(p), wordF(p), 0.14) * 0.85; }
vec3 grad(vec3 p) { const vec2 k = vec2(1.0, -1.0); const float e = 0.0025;
  return normalize(k.xyy * field(p + k.xyy * e) + k.yyx * field(p + k.yyx * e) + k.yxy * field(p + k.yxy * e) + k.xxx * field(p + k.xxx * e)); }
// Studio rond het glas: donker met een rode vloer en een paar lichtbakken.
vec3 env(vec3 d) {
  vec3 c = vec3(0.16, 0.035, 0.06) + vec3(0.35, 0.06, 0.1) * smoothstep(0.1, -0.9, d.y) + vec3(0.1, 0.06, 0.07) * smoothstep(-0.2, 0.9, d.y);
  c += vec3(1.0) * smoothstep(0.80, 0.97, dot(d, normalize(vec3(-0.55, 0.65, 0.55)))) * 2.2;
  c += vec3(1.0, 0.9, 0.93) * smoothstep(0.93, 0.995, dot(d, normalize(vec3(0.75, 0.15, 0.6)))) * 1.6;
  c += vec3(1.0, 0.3, 0.42) * smoothstep(0.55, 1.0, dot(d, normalize(vec3(-0.6, 0.35, 0.72)))) * 0.7;
  c += vec3(0.9, 0.95, 1.0) * smoothstep(0.985, 1.0, dot(d, normalize(vec3(0.2, 0.9, 0.4)))) * 1.5;
  return c;
}
vec3 bgAt(vec3 pw, vec3 dw, float k) {
  vec2 h = pw.xy + dw.xy * 0.5 * k; vec2 uv = h / vec2(uVW, uVH) + 0.5; vec2 off = dw.xy * 0.012 * k;
  return vec3(texture2D(uBg, uv + off).r, texture2D(uBg, uv).g, texture2D(uBg, uv - off).b);
}
void main() {
  vec3 ro = uInv * (cameraPosition - uPos) / uScale, rd = normalize(uInv * (vW - cameraPosition));
  vec3 inv = 1.0 / rd, t0s = (-BOX - ro) * inv, t1s = (BOX - ro) * inv, tmn = min(t0s, t1s), tmx = max(t0s, t1s);
  float t = max(max(tmn.x, tmn.y), tmn.z), t1 = min(min(tmx.x, tmx.y), tmx.z);
  if (t1 < max(t, 0.0)) discard;
  t = max(t, 0.0);
  float md = 1e3, mt = t; bool hit = false;
  for (int i = 0; i < 96; i++) {
    float d = field(ro + rd * t);
    if (d < md) { md = d; mt = t; }
    if (d < 0.0005) { hit = true; break; }
    t += max(d, 0.0015); if (t > t1) break;
  }
  float alpha = 1.0;
  if (!hit) { alpha = 1.0 - smoothstep(0.0, uPx * 1.4, md); if (alpha <= 0.0) discard; t = mt; }
  vec3 p = ro + rd * t, n = grad(p), nw = normalize(uRot * n), rdw = normalize(uRot * rd);
  float cosi = clamp(dot(-rd, n), 0.0, 1.0), F = 0.05 + 0.95 * pow(1.0 - cosi, 5.0);
  vec3 refl = env(reflect(rdw, nw));
  // Door het glas heen naar de achterkant, en daar de achtergrond gebroken oppikken.
  vec3 ri = refract(rd, n, 1.0 / 1.45), q = p - n * 0.004; float thick = 0.0;
  for (int j = 0; j < 48; j++) { float d = -field(q); if (d < 0.0008) break; float s = max(d * 0.9, 0.005); q += ri * s; thick += s; }
  vec3 ne = grad(q), ro2 = refract(ri, -ne, 1.45);
  if (dot(ro2, ro2) < 0.01) ro2 = reflect(ri, -ne);
  vec3 refr = bgAt(uPos + uRot * (q * uScale), normalize(uRot * ro2), 0.7 + 0.35 * thick);
  refr *= mix(vec3(1.0), vec3(1.0, 0.55, 0.64), clamp(thick * 1.2, 0.0, 1.0));
  refr += vec3(1.0, 0.22, 0.36) * 0.08 * thick;
  vec3 L1 = normalize(vec3(-4.0, 3.0, 6.0)), L2 = normalize(vec3(5.0, -2.0, 4.0)), rr = reflect(rdw, nw);
  vec3 spec = vec3(1.0, 0.5, 0.6) * pow(max(dot(rr, L1), 0.0), 120.0) * 2.4 + vec3(1.0) * pow(max(dot(rr, L2), 0.0), 160.0) * 2.6;
  vec3 col = refr * (1.0 - F) * 0.9 + refl * (F * 1.6 + 0.03) + spec * 1.2 + vec3(1.0, 0.82, 0.88) * pow(1.0 - cosi, 2.6) * 0.55;
  // Lichtstreep die over het woord glijdt zodra het staat.
  float band = exp(-pow((p.x - p.y * 0.4 - uSweep) / 0.2, 2.0));
  col += vec3(1.0, 0.93, 0.95) * band * uSweepK * (0.25 + 0.75 * pow(max(n.z, 0.0), 2.0));
  col = col / (1.0 + max(col - 1.0, 0.0) * 0.6);
  gl_FragColor = vec4(col, alpha);
  #include <colorspace_fragment>
}`;

const SPRITE_VERT =
  "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";
const GLOW_FRAG =
  "varying vec2 vUv; uniform float uOp; uniform vec3 uC; void main() { vec2 u = vUv * 2.0 - 1.0; float a = exp(-dot(u, u) * 3.2) - 0.04; if (a <= 0.0) discard; gl_FragColor = vec4(uC, a * uOp); }";
const BOKEH_FRAG =
  "varying vec2 vUv; uniform float uOp, uBlur; void main() { vec2 u = vUv * 2.0 - 1.0; float r = length(u); float a = 1.0 - smoothstep(1.0 - uBlur, 1.0, r); if (a <= 0.0) discard; vec3 c = mix(vec3(0.5, 0.06, 0.14), vec3(1.0, 0.45, 0.56), smoothstep(0.2, 1.0, r) * 0.8); vec2 h = u - vec2(-0.32, 0.38); c += vec3(1.0, 0.75, 0.8) * exp(-dot(h, h) / (0.03 + uBlur * 0.1)) * (uBlur > 0.9 ? 0.0 : 0.8); gl_FragColor = vec4(c, a * uOp); }";

/** Eendimensionale afstandstransformatie (Felzenszwalb en Huttenlocher). */
function edt1d(f: Float64Array, n: number, d: Float64Array, v: Int32Array, z: Float64Array) {
  let k = 0;
  v[0] = 0;
  z[0] = -1e20;
  z[1] = 1e20;
  for (let q = 1; q < n; q++) {
    let s: number;
    do {
      const r = v[k];
      s = (f[q] + q * q - (f[r] + r * r)) / (2 * q - 2 * r);
    } while (s <= z[k] && --k > -1);
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = 1e20;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    const r = v[k];
    d[q] = (q - r) * (q - r) + f[r];
  }
}
function edt2d(grid: Float64Array, w: number, h: number) {
  const n = Math.max(w, h);
  const f = new Float64Array(n);
  const d = new Float64Array(n);
  const v = new Int32Array(n);
  const z = new Float64Array(n + 1);
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) f[y] = grid[y * w + x];
    edt1d(f, h, d, v, z);
    for (let y = 0; y < h; y++) grid[y * w + x] = d[y];
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) f[x] = grid[y * w + x];
    edt1d(f, w, d, v, z);
    for (let x = 0; x < w; x++) grid[y * w + x] = Math.sqrt(d[x]);
  }
}

/** Tekent de drie woorden en het merkteken en zet ze om naar één afstandstextuur. */
async function buildWordAtlas(font: string) {
  const icon = new Image();
  icon.src = ICON;
  await Promise.all([document.fonts.load(`900 236px ${font}`), icon.decode()]);
  const canvas = document.createElement("canvas");
  canvas.width = TW;
  canvas.height = TH;
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  const data = new Uint16Array(TW * TH * 4);
  const widths: number[] = [];
  [...WORDS, null].forEach((word, i) => {
    g.clearRect(0, 0, TW, TH);
    if (word === null) {
      const h = 196;
      const w = (h * icon.naturalWidth) / icon.naturalHeight;
      g.drawImage(icon, TW / 2 - w / 2, TH / 2 - h / 2, w, h);
      widths[i] = w / TH;
    } else {
      let size = 236;
      const room = TW - 2 * SPREAD - 30;
      g.font = `900 ${size}px ${font}`;
      (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "10px";
      let w = g.measureText(word).width;
      if (w > room) {
        size *= room / w;
        g.font = `900 ${size}px ${font}`;
        w = g.measureText(word).width;
      }
      widths[i] = w / TH;
      g.fillStyle = "#fff";
      g.textAlign = "center";
      g.textBaseline = "alphabetic";
      g.fillText(word, TW / 2 + 5, TH / 2 + size * 0.36);
    }
    const alpha = g.getImageData(0, 0, TW, TH).data;
    const outer = new Float64Array(TW * TH);
    const inner = new Float64Array(TW * TH);
    for (let p = 0; p < TW * TH; p++) {
      const a = alpha[p * 4 + 3] / 255;
      outer[p] = a === 1 ? 0 : a === 0 ? 1e20 : Math.max(0, 0.5 - a) ** 2;
      inner[p] = a === 1 ? 1e20 : a === 0 ? 0 : Math.max(0, a - 0.5) ** 2;
    }
    edt2d(outer, TW, TH);
    edt2d(inner, TW, TH);
    for (let p = 0; p < TW * TH; p++)
      data[i * TW * TH + p] = THREE.DataUtils.toHalfFloat(
        Math.max(-SPREAD, Math.min(SPREAD, outer[p] - inner[p])) / TH,
      );
  });
  const texture = new THREE.DataTexture(data, TW, TH * 4, THREE.RedFormat, THREE.HalfFloatType);
  texture.minFilter = texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return { texture, widths };
}

const inOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const inQuad = (x: number) => x * x;
const linear = (x: number) => x;

export async function startHeroScene(
  stage: HTMLElement,
  canvas: HTMLCanvasElement,
  { place, font, still, onReady }: HeroSceneOptions,
): Promise<HeroScene> {
  const { texture: sdf, widths } = await buildWordAtlas(font);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.z = 12;

  // Achtergrond: verloop, puntraster en een gloed achter het glas, getekend in een 2D-canvas.
  const bg = document.createElement("canvas");
  const g = bg.getContext("2d")!;
  const bgTexture = new THREE.CanvasTexture(bg);
  bgTexture.colorSpace = THREE.SRGBColorSpace;
  bgTexture.minFilter = THREE.LinearFilter;
  const unit = new THREE.PlaneGeometry(1, 1);
  const plane = new THREE.Mesh(
    unit,
    new THREE.MeshBasicMaterial({ map: bgTexture, toneMapped: false }),
  );
  scene.add(plane);

  const U = {
    uTime: { value: 0 },
    uWord: { value: 0 },
    uGrow: { value: 0 },
    uMelt: { value: 0 },
    uWS: { value: 1 },
    uR: { value: RADIUS },
    uMask: { value: 1 },
    uSweep: { value: -9 },
    uSweepK: { value: 0 },
    uK: { value: 0.16 },
    uScale: { value: 1 },
    uVW: { value: 1 },
    uVH: { value: 1 },
    uPx: { value: 0.01 },
    uPos: { value: new THREE.Vector3() },
    uRot: { value: new THREE.Matrix3() },
    uInv: { value: new THREE.Matrix3() },
    uBg: { value: bgTexture },
    uSdf: { value: sdf },
    uDrops: { value: IDLE.map(() => new THREE.Vector4()) },
    uSeeds: { value: IDLE.map(() => new THREE.Vector3()) },
  };
  const flat = { transparent: true, depthWrite: false, depthTest: false, toneMapped: false };
  const materials: THREE.Material[] = [plane.material];
  const sprite = (material: THREE.ShaderMaterial, order: number) => {
    const mesh = new THREE.Mesh(unit, material);
    mesh.renderOrder = order;
    materials.push(material);
    scene.add(mesh);
    return mesh;
  };
  const glass = sprite(
    new THREE.ShaderMaterial({
      vertexShader: GLASS_VERT,
      fragmentShader: GLASS_FRAG,
      uniforms: U,
      ...flat,
    }),
    4,
  );
  // Donker hart achter het woord en een zachte lichtvlek eronder, zodat het woord sneller leest.
  const glow = (color: string, blending: THREE.Blending, order: number) => {
    const uniforms = { uOp: { value: 0 }, uC: { value: new THREE.Color(color) } };
    const mesh = sprite(
      new THREE.ShaderMaterial({
        vertexShader: SPRITE_VERT,
        fragmentShader: GLOW_FRAG,
        uniforms,
        blending,
        ...flat,
      }),
      order,
    );
    return { mesh, uniforms };
  };
  const dark = glow("#060304", THREE.NormalBlending, 1);
  const floor = glow("#ff3558", THREE.AdditiveBlending, 2);
  const bokeh = BOKEH.map(([x, y, r, z, opacity, phase]) => {
    const near = z > 3;
    const uniforms = { uOp: { value: 0 }, uBlur: { value: near ? 0.95 : 0.5 } };
    const mesh = sprite(
      new THREE.ShaderMaterial({
        vertexShader: SPRITE_VERT,
        fragmentShader: BOKEH_FRAG,
        uniforms,
        ...flat,
      }),
      near ? 5 : 3,
    );
    return { mesh, uniforms, x, y, r, z, opacity, phase, near };
  });

  // ───────── Druppels en woord ─────────
  let W = 0;
  let H = 0;
  let vw = 0;
  let vh = 0;
  let compact = false;
  let ratio = Math.min(window.devicePixelRatio || 1, stage.clientWidth <= 900 ? 1.25 : 1.5);
  let glowAmount = still ? 1 : 0;
  let glowPx: [number, number, number] = [0, 0, 0];
  let base = { x: 0, y: 0, s: 1 };
  let unitPx = 0.01;

  const seedsOf = (k: number): [number, number][] =>
    IDLE.map((_, i) => {
      if (k === 3) {
        const a = (i / 6) * Math.PI * 2 + 0.5;
        return [Math.cos(a) * 0.45, Math.sin(a) * 0.45];
      }
      const w = widths[k] * 0.92;
      return [-w / 2 + (w * (i + 0.5)) / 6, i % 2 ? 0.08 : -0.08];
    });
  /** Doel van de druppels: zwevend in rust (-1) of op de lijn van een woord. */
  const layout = (target: number, t: number): Vec4[] =>
    target < 0
      ? IDLE.map(([x, y, r, z], i) => [
          x + Math.sin(t * 0.55 + i * 1.7) * 0.09,
          y * (compact ? 0.5 : 1) + Math.cos(t * 0.48 + i * 1.3) * 0.1,
          z + Math.sin(t * 0.4 + i) * 0.08,
          r,
        ])
      : seedsOf(target).map(([x, y], i) => [x, y, 0, target === 3 ? 0.17 : 0.2 + 0.03 * (i % 3)]);
  const current: Vec4[] = IDLE.map(([x, y, r, z]) => [x, y, z, r]);
  let from = current.map((c) => [...c] as Vec4);
  let target = -1;
  let moveStart = 0;
  let moveMs = 1;
  let moveSag = 0;
  const moveDrops = (to: number, ms: number, sag = 0) => {
    from = current.map((c) => [...c] as Vec4);
    target = to;
    moveStart = performance.now();
    moveMs = ms;
    moveSag = sag;
  };

  type Tween = { from: number; to: number; start: number; ms: number; ease: (x: number) => number };
  const tweens: Record<"grow" | "melt" | "k" | "presence" | "drops", Tween> = {
    grow: { from: 0, to: 0, start: 0, ms: 0, ease: linear },
    melt: { from: 0, to: 0, start: 0, ms: 0, ease: linear },
    k: { from: 0.16, to: 0.16, start: 0, ms: 0, ease: linear },
    presence: { from: 0, to: 0, start: 0, ms: 0, ease: linear },
    drops: { from: 1, to: 1, start: 0, ms: 0, ease: linear },
  };
  const value = (name: keyof typeof tweens) => {
    const a = tweens[name];
    if (!a.ms) return a.to;
    const x = Math.min(1, (performance.now() - a.start) / a.ms);
    return a.from + (a.to - a.from) * a.ease(x);
  };
  const tween = (name: keyof typeof tweens, to: number, ms: number, ease = inOut) => {
    tweens[name] = { from: value(name), to, start: performance.now(), ms, ease };
  };

  let shown = -1;
  let landedAt = -1e9;
  let growMax = 1.4;
  let grower = 0;
  let stopped = false;
  /** Druppels trekken naar elkaar toe; het woord groeit uit de plekken waar ze landen. */
  function showWord(k: number) {
    moveDrops(k, 850);
    tween("k", 0.25, 800);
    clearTimeout(grower);
    grower = window.setTimeout(() => {
      U.uWord.value = k;
      U.uWS.value = WORD_SCALE[k];
      growMax = k === 3 ? 1.5 : 1.4;
      seedsOf(k).forEach(([x, y], i) => U.uSeeds.value[i].set(x, y, 0));
      tweens.melt = { from: 0, to: 0, start: 0, ms: 0, ease: linear };
      tween("grow", growMax, 800);
      tween("drops", 0, 700);
      tween("presence", 1, 900);
      landedAt = performance.now() + 700;
    }, 600);
  }
  /** Het woord zakt door en druipt uiteen in druppels. */
  function hideWord() {
    clearTimeout(grower);
    landedAt = -1e9;
    tween("melt", 1, 900, inQuad);
    tween("grow", 0, 900, inQuad);
    tween("drops", 1, 1000);
    tween("k", 0.16, 1100);
    tween("presence", 0, 900);
    moveDrops(-1, 1350, 0.6);
  }

  function drawBackground() {
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
    g.fillStyle = "#0b080a";
    g.fillRect(0, 0, W, H);
    const cy = H * (compact ? 0.32 : 0.4);
    let gr = g.createRadialGradient(W * 0.5, cy, 0, W * 0.5, cy, Math.max(W, H) * 0.6);
    gr.addColorStop(0, "#6e0d22");
    gr.addColorStop(0.4, "#320710");
    gr.addColorStop(1, "#0b080a00");
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
    gr = g.createRadialGradient(W * 0.5, H * 1.08, 0, W * 0.5, H * 1.08, W * 0.55);
    gr.addColorStop(0, "#5a0a1c88");
    gr.addColorStop(1, "#0b080a00");
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
    // Onderaan naar de effen sectiekleur, zodat de klantenstrook naadloos aansluit.
    const fade = g.createLinearGradient(0, H * 0.82, 0, H);
    fade.addColorStop(0, "#0b080a00");
    fade.addColorStop(1, "#0b080a");
    g.fillStyle = fade;
    g.fillRect(0, H * 0.82, W, H * 0.18);
    const step = compact ? 22 : 28;
    const reach = Math.max(W, H) * 0.62;
    g.fillStyle = "#ffffff";
    for (let y = step / 2; y < H; y += step)
      for (let x = step / 2; x < W; x += step) {
        const a = 0.12 * Math.max(0, 1 - Math.hypot(x - W * 0.5, (y - H * 0.45) * 1.3) / reach);
        if (a > 0.005) {
          g.globalAlpha = a;
          g.fillRect(x - 0.75, y - 0.75, 1.5, 1.5);
        }
      }
    g.globalCompositeOperation = "lighter";
    g.globalAlpha = glowAmount;
    const [x, y, r] = glowPx;
    const q = g.createRadialGradient(x, y, 0, x, y, r);
    q.addColorStop(0, "#ff4d6cb0");
    q.addColorStop(0.42, "#c4183a50");
    q.addColorStop(1, "#c4183a00");
    g.fillStyle = q;
    g.fillRect(x - r, y - r, r * 2, r * 2);
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
    bgTexture.needsUpdate = true;
  }

  function measure() {
    W = stage.clientWidth;
    H = stage.clientHeight;
    if (!W || !H) return;
    const spot = place();
    compact = spot.compact;
    renderer.setPixelRatio(ratio);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    vh = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    vw = vh * camera.aspect;
    plane.scale.set(vw, vh, 1);
    U.uVW.value = vw;
    U.uVH.value = vh;
    bg.width = Math.round(W * ratio);
    bg.height = Math.round(H * ratio);
    // Het glas ligt dichter bij de camera dan de achtergrond: corrigeer voor het perspectief.
    const persp = (camera.position.z - DEPTH) / camera.position.z;
    unitPx = (vh * persp) / H;
    base = {
      x: (spot.x / W - 0.5) * vw * persp,
      y: (0.5 - spot.y / H) * vh * persp,
      s: (spot.width * unitPx) / FIELD_WIDTH,
    };
    glowPx = [spot.x, spot.y, spot.width * 0.56];
    drawBackground();
    if (still) draw(performance.now());
  }

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = stage.getBoundingClientRect();
    mouse.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    mouse.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
  };
  const onLeave = () => {
    mouse.tx = 0;
    mouse.ty = 0;
  };

  const t0 = performance.now();
  const euler = new THREE.Euler();
  const quat = new THREE.Quaternion();
  const m4 = new THREE.Matrix4();

  /** Zet alle waarden voor dit moment en tekent één beeld. */
  function draw(now: number) {
    const t = still ? 2 : (now - t0) / 1000;
    const grow = still ? 1 : 1 - (1 - Math.min(Math.max((t - 0.3) / 1.4, 0), 1)) ** 3;
    const land = (now - landedAt) / 1000;
    const sweep = Math.min(1, Math.max(0, (land - 0.05) / 0.95));
    const presence = value("presence");
    const melt = value("melt");
    U.uTime.value = t;
    U.uGrow.value = value("grow");
    U.uMelt.value = melt;
    U.uK.value = value("k");
    U.uMask.value = U.uGrow.value >= growMax - 1e-3 ? 0 : 1;
    // Het woord deint even na als het staat.
    const settle = land >= 0 && land < 2 ? 0.3 * Math.exp(-5 * land) * Math.sin(17 * land) : 0;
    U.uR.value = RADIUS * (1 + settle) * (1 - 0.5 * melt);
    U.uSweep.value = -2.9 + 5.8 * sweep;
    U.uSweepK.value = melt > 0 ? 0 : Math.sin(Math.PI * sweep) * 1.1;

    const moved = Math.min(1, (now - moveStart) / moveMs);
    const eased = inOut(moved);
    const goal = layout(target, t);
    const sag = -Math.sin(Math.PI * moved) * moveSag;
    const size = value("drops") * (0.15 + 0.85 * grow);
    U.uDrops.value.forEach((v, i) => {
      const a = from[i];
      const b = goal[i];
      const c = current[i];
      c[0] = a[0] + (b[0] - a[0]) * eased;
      c[1] = a[1] + (b[1] - a[1]) * eased + sag * (0.7 + 0.3 * Math.sin(i * 2.1));
      c[2] = a[2] + (b[2] - a[2]) * eased;
      c[3] = a[3] + (b[3] - a[3]) * eased;
      v.set(c[0], c[1], c[2], c[3] * size);
    });

    euler.set(
      Math.sin(t * 0.5) * 0.05 + mouse.y * 0.14,
      Math.sin(t * 0.37) * 0.1 + mouse.x * 0.22,
      Math.sin(t * 0.3) * 0.02,
    );
    m4.makeRotationFromQuaternion(quat.setFromEuler(euler));
    U.uRot.value.setFromMatrix4(m4);
    U.uInv.value.copy(U.uRot.value).transpose();
    const s = base.s;
    U.uScale.value = s;
    U.uPx.value = unitPx / s;
    U.uPos.value.set(
      base.x + mouse.x * vw * 0.008,
      base.y - mouse.y * vh * 0.008 + Math.sin(t * 0.7) * vh * 0.004,
      DEPTH,
    );
    const pos = U.uPos.value;
    glass.position.copy(pos);
    glass.scale.set(BOX[0] * 2 * s * 1.3, BOX[1] * 2 * s * 1.3, 1);

    const wordWidth = (widths[U.uWord.value] || 2) * s;
    dark.mesh.position.set(pos.x, pos.y, DEPTH - 0.1);
    dark.mesh.scale.set(wordWidth * 2.3 + 2.2 * s, 2.7 * s, 1);
    dark.uniforms.uOp.value = presence * 0.5;
    floor.mesh.position.set(pos.x, pos.y - (U.uWord.value === 3 ? 1.05 : 0.8) * s, DEPTH - 0.1);
    floor.mesh.scale.set(wordWidth * 1.7 + 1.2 * s, 0.95 * s, 1);
    floor.uniforms.uOp.value = presence * 0.26;

    const here = (camera.position.z - DEPTH) / camera.position.z;
    for (const b of bokeh) {
      const there = (camera.position.z - b.z) / camera.position.z;
      const drift = b.near ? -0.02 : 0.004;
      b.mesh.position.set(
        ((base.x + (b.x + Math.sin(t * 0.3 + b.phase) * 0.08) * s) / here) * there +
          mouse.x * vw * drift,
        ((base.y + (b.y * (compact ? 0.55 : 1) + Math.cos(t * 0.26 + b.phase) * 0.1) * s) / here) *
          there -
          mouse.y * vh * drift,
        b.z,
      );
      b.mesh.scale.setScalar(((b.r * 2 * s) / here) * there * (b.near && compact ? 0.6 : 1));
      b.uniforms.uOp.value = b.opacity * grow;
    }
    renderer.render(scene, camera);
  }

  let pending = 0;
  const resize = new ResizeObserver(() => {
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(measure);
  });

  // Alleen tekenen als de hero in beeld is en het tabblad zichtbaar.
  let inView = true;
  let raf = 0;
  let running = false;
  let last = 0;
  let slow = 0;
  let counted = 0;
  function frame(now: number) {
    if (stopped || !inView || document.hidden) {
      running = false;
      return;
    }
    const t = (now - t0) / 1000;
    const step = Math.round(Math.min(Math.max((t - 0.3) / 1.4, 0), 1) * 12) / 12;
    const next = 1 - (1 - step) ** 2;
    if (next !== glowAmount) {
      glowAmount = next;
      drawBackground();
    }
    mouse.x += (mouse.tx - mouse.x) * 0.05;
    mouse.y += (mouse.ty - mouse.y) * 0.05;
    draw(now);
    // Trage toestellen: teken op een lagere resolutie tot het weer vlot loopt.
    const dt = now - last;
    last = now;
    if (dt > 0 && dt < 1500 && t > 1.5) {
      counted++;
      if (dt > 30) slow++;
      if (counted >= 30) {
        if (slow > 18 && ratio > 0.75) {
          ratio = Math.max(0.75, ratio - 0.25);
          measure();
        }
        counted = 0;
        slow = 0;
      }
    }
    raf = requestAnimationFrame(frame);
  }
  function loop() {
    if (still || running || stopped || !inView || document.hidden) return;
    running = true;
    last = 0;
    raf = requestAnimationFrame(frame);
  }
  const view = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    loop();
  });
  const onVisibility = () => loop();

  await document.fonts.ready;
  measure();
  renderer.compile(scene, camera);
  draw(performance.now());
  resize.observe(stage);
  let settle = 0;
  if (!still) {
    stage.addEventListener("pointermove", onPointer);
    stage.addEventListener("pointerleave", onLeave);
    view.observe(stage);
    document.addEventListener("visibilitychange", onVisibility);
    // De tekst schuift nog binnen terwijl de scène start: meet daarna opnieuw.
    settle = window.setTimeout(measure, 1600);
    loop();
  }
  onReady();

  return {
    setWord(word) {
      if (still || stopped || word === shown) return;
      shown = word;
      if (word >= 0) showWord(word);
      else hideWord();
    },
    stop() {
      stopped = true;
      cancelAnimationFrame(raf);
      cancelAnimationFrame(pending);
      clearTimeout(settle);
      clearTimeout(grower);
      resize.disconnect();
      view.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      stage.removeEventListener("pointermove", onPointer);
      stage.removeEventListener("pointerleave", onLeave);
      unit.dispose();
      materials.forEach((m) => m.dispose());
      bgTexture.dispose();
      sdf.dispose();
      renderer.dispose();
    },
  };
}
