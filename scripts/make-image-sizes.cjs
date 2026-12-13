/*
 * Maakt kleinere versies van de grote screenshots in public/images (480, 960 en 1600 px breed, WebP),
 * zodat de gsm niet de volle 2500 px moet downloaden. Schrijft lib/image-sizes.json, dat lib/responsive.ts
 * gebruikt voor srcSet. Opnieuw draaien na een nieuw of gewijzigd beeld: node scripts/make-image-sizes.cjs
 */
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const ROOT = path.join(__dirname, "..", "public", "images");
const WIDTHS = [480, 960, 1600];
const MIN_WIDTH = 800;
const VARIANT = /-\d+w\.webp$/;

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const full = path.join(dir, d.name);
    if (d.isDirectory()) return walk(full);
    return d.name.endsWith(".webp") && !VARIANT.test(d.name) ? [full] : [];
  });
}

(async () => {
  const manifest = {};
  for (const file of walk(ROOT)) {
    const { width } = await sharp(file).metadata();
    if (!width || width < MIN_WIDTH) continue;
    const src = "/images/" + path.relative(ROOT, file).split(path.sep).join("/");
    const made = [];
    for (const w of WIDTHS.filter((w) => w < width * 0.9)) {
      const out = file.replace(/\.webp$/, `-${w}w.webp`);
      await sharp(file).resize({ width: w }).webp({ quality: 80, effort: 6 }).toFile(out);
      made.push(w);
    }
    if (made.length) manifest[src] = [...made, width];
  }
  const target = path.join(__dirname, "..", "lib", "image-sizes.json");
  fs.writeFileSync(target, JSON.stringify(manifest, null, 2) + "\n");
  console.log(Object.keys(manifest).length + " beelden, varianten in public/images, lijst in lib/image-sizes.json");
})();
