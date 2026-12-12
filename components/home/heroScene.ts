import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * WebGL-scène van de homepage-hero: twee vloeibare glazen druppels voor een granaatrode achtergrond met
 * puntraster. De achtergrond is een canvastextuur, zodat het glas hem echt breekt. Wordt pas na het laden
 * van de pagina dynamisch geïmporteerd (components/home/HeroGlass.tsx), dus three.js zit niet in de
 * eerste bundel.
 */

/** Plaats van een druppel: x en y in px binnen de hero, straal als fractie van de herohoogte. */
export type Drop = [x: number, y: number, radius: number];
export type HeroAnchors = (width: number, height: number, phone: boolean) => [Drop, Drop];

/** Vervorming van de bol, op de grafische kaart. De normaal volgt uit twee buurpunten op het oppervlak. */
const DISPLACE = /* glsl */ `uniform float uTime;
vec3 dispf(vec3 p) {
  float t = uTime;
  float n = 1.0 + 0.11 * sin(p.x * 2.2 + t * 0.8) * sin(p.y * 1.9 + t * 0.7)
    + 0.06 * sin(p.z * 3.1 + t * 1.1) + 0.04 * sin((p.x + p.y) * 4.0 + t * 1.6);
  return p * n;
}
`;
const NORMAL = /* glsl */ `vec3 p0 = normalize(position);
vec3 tA = normalize(cross(abs(p0.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0), p0));
vec3 tB = normalize(cross(p0, tA));
vec3 d0 = dispf(p0);
vec3 d1 = dispf(normalize(p0 + tA * 0.01));
vec3 d2 = dispf(normalize(p0 + tB * 0.01));
vec3 objectNormal = normalize(cross(d1 - d0, d2 - d0));`;

const DEPTH = 2.6;

export function startHeroScene(
  stage: HTMLElement,
  canvas: HTMLCanvasElement,
  anchors: HeroAnchors,
  onReady: () => void,
): () => void {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.z = 12;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.04).texture;
  scene.environment = env;
  pmrem.dispose();
  room.dispose();

  const key = new THREE.DirectionalLight(0xff4d6a, 2.2);
  key.position.set(-4, 3, 6);
  const rim = new THREE.DirectionalLight(0xffffff, 1.4);
  rim.position.set(5, -2, 4);
  scene.add(key, rim);

  // Achtergrond: verloop, puntraster en een gloed achter elke druppel, getekend in een 2D-canvas.
  const bg = document.createElement("canvas");
  const g = bg.getContext("2d")!;
  const texture = new THREE.CanvasTexture(bg);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }),
  );
  scene.add(plane);

  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0,
    roughness: 0.05,
    transmission: 1,
    thickness: 1,
    ior: 1.35,
    dispersion: 3,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    attenuationColor: new THREE.Color("#ffb3c0"),
    attenuationDistance: 8,
    envMapIntensity: 1.35,
    specularIntensity: 1,
  });
  const drops = [128, 72].map((segments, i) => {
    const time = { value: 0 };
    const material = glass.clone();
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = time;
      shader.vertexShader =
        DISPLACE +
        shader.vertexShader
          .replace("#include <beginnormal_vertex>", NORMAL)
          .replace("#include <begin_vertex>", "vec3 transformed = dispf(position);");
    };
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, segments, segments), material);
    mesh.position.z = DEPTH;
    mesh.scale.setScalar(1e-4);
    scene.add(mesh);
    return { mesh, material, time, phase: i * 2.1, x: 0, y: 0, size: 0 };
  });

  let W = 0;
  let H = 0;
  let vw = 0;
  let vh = 0;
  let phone = false;
  let dpr = 1;
  let glow = 0;
  let glowPx: Drop[] = [];

  function drawBackground() {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
    g.fillStyle = "#0b080a";
    g.fillRect(0, 0, W, H);
    let gr = g.createRadialGradient(
      W * 0.5,
      H * (phone ? 0.32 : 0.4),
      0,
      W * 0.5,
      H * 0.4,
      Math.max(W, H) * 0.6,
    );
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
    const step = phone ? 22 : 28;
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
    g.globalAlpha = glow;
    for (const [x, y, r] of glowPx) {
      const q = g.createRadialGradient(x, y, 0, x, y, r * 1.5);
      q.addColorStop(0, "#ff4d6ccc");
      q.addColorStop(0.35, "#c4183a66");
      q.addColorStop(1, "#c4183a00");
      g.fillStyle = q;
      g.fillRect(x - r * 1.6, y - r * 1.6, r * 3.2, r * 3.2);
    }
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
    texture.needsUpdate = true;
  }

  function measure() {
    W = stage.clientWidth;
    H = stage.clientHeight;
    if (!W || !H) return;
    phone = W <= 760;
    dpr = Math.min(window.devicePixelRatio || 1, phone ? 1.5 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    vh = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    vw = vh * camera.aspect;
    plane.scale.set(vw, vh, 1);
    bg.width = Math.round(W * dpr);
    bg.height = Math.round(H * dpr);
    // Een druppel ligt dichter bij de camera dan de achtergrond: corrigeer voor het perspectief.
    const persp = (camera.position.z - DEPTH) / camera.position.z;
    const placed = anchors(W, H, phone);
    placed.forEach(([x, y, r], i) => {
      drops[i].x = (x / W - 0.5) * vw * persp;
      drops[i].y = (0.5 - y / H) * vh * persp;
      drops[i].size = vh * r * persp;
    });
    glowPx = placed.map(([x, y, r]) => [x, y, r * H]);
    drawBackground();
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
  stage.addEventListener("pointermove", onPointer);
  stage.addEventListener("pointerleave", onLeave);

  let pending = 0;
  const resize = new ResizeObserver(() => {
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(measure);
  });
  resize.observe(stage);

  // Alleen tekenen als de hero in beeld is en het tabblad zichtbaar.
  let inView = true;
  const view = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    loop();
  });
  view.observe(stage);
  const onVisibility = () => loop();
  document.addEventListener("visibilitychange", onVisibility);

  measure();
  renderer.compile(scene, camera);
  renderer.render(scene, camera);

  let t0 = performance.now();
  let raf = 0;
  let running = false;
  let lastGlow = -1;
  let rotation = 0;
  // De tekst schuift nog binnen terwijl de scène start: meet daarna opnieuw.
  const settle = window.setTimeout(measure, 1600);

  function frame(now: number) {
    if (!inView || document.hidden) {
      running = false;
      return;
    }
    const t = (now - t0) / 1000;
    const step = Math.round(Math.min(Math.max((t - 0.3) / 1.4, 0), 1) * 12) / 12;
    if (step !== lastGlow) {
      lastGlow = step;
      glow = 1 - (1 - step) ** 2;
      drawBackground();
    }
    mouse.x += (mouse.tx - mouse.x) * 0.05;
    mouse.y += (mouse.ty - mouse.y) * 0.05;
    const grow = 1 - (1 - Math.min(Math.max((t - 0.3) / 1.6, 0), 1)) ** 3;
    rotation += 0.0035 + Math.abs(mouse.x) * 0.004;
    drops.forEach((d, i) => {
      const dir = i ? -1 : 1;
      const tt = t + d.phase;
      d.mesh.scale.setScalar(
        Math.max(1e-4, d.size * (0.2 + 0.8 * grow) * (1 + Math.sin(tt * 0.9) * 0.015)),
      );
      d.mesh.rotation.set(
        0.35 + Math.sin(tt * 0.4) * 0.25 + mouse.y * 0.55 * dir,
        rotation * (i ? -1.3 : 1) + mouse.x * 0.7 * dir,
        Math.sin(tt * 0.3) * 0.12,
      );
      d.mesh.position.x = d.x + mouse.x * vw * (i ? 0.025 : 0.045) * dir;
      d.mesh.position.y =
        d.y - mouse.y * vh * (i ? 0.02 : 0.04) * dir + Math.sin(tt * 0.7) * vh * 0.01;
      d.time.value = tt;
    });
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }
  function loop() {
    if (running || !inView || document.hidden) return;
    running = true;
    raf = requestAnimationFrame(frame);
  }

  requestAnimationFrame(() => {
    t0 = performance.now();
    onReady();
    loop();
  });

  return () => {
    cancelAnimationFrame(raf);
    cancelAnimationFrame(pending);
    clearTimeout(settle);
    running = false;
    inView = false;
    resize.disconnect();
    view.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    stage.removeEventListener("pointermove", onPointer);
    stage.removeEventListener("pointerleave", onLeave);
    drops.forEach((d) => {
      d.mesh.geometry.dispose();
      d.material.dispose();
    });
    glass.dispose();
    plane.geometry.dispose();
    (plane.material as THREE.Material).dispose();
    texture.dispose();
    env.dispose();
    renderer.dispose();
  };
}
