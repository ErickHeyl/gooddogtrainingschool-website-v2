#!/usr/bin/env node
// Regenerates share images, favicons and the schema logo from the photos in src/assets/pictures.
//   node scripts/make-images.mjs
import sharp from "sharp";
import { mkdirSync, writeFileSync } from "node:fs";

const SRC = "src/assets/pictures";
mkdirSync("public/og", { recursive: true });

const logo = `${SRC}/logo.png`;

// 1200x630 share images: photo with the logo on a white badge in the corner.
const og = [
  ["default", "trainers-with-dogs.jpg", "attention"],
  ["rattlesnake", "rattlesnake-hero.jpg", "attention"],
  ["group-classes", "group-class.jpg", "centre"],
  ["private-classes", "trainer-hugging-dog.jpg", "north"],
];
const badge = await sharp(logo).resize({ height: 150 }).png().toBuffer();
const badgeMeta = await sharp(badge).metadata();
const plate = await sharp({
  create: { width: badgeMeta.width + 36, height: 186, channels: 4, background: { r: 255, g: 255, b: 255, alpha: 0.94 } },
})
  .composite([{ input: badge, left: 18, top: 18 }])
  .png()
  .toBuffer();

for (const [name, file, position] of og) {
  await sharp(`${SRC}/${file}`)
    .resize(1200, 630, { fit: "cover", position })
    .composite([{ input: plate, left: 40, top: 630 - 186 - 40 }])
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(`public/og/${name}.jpg`);
}

// Square logo on white for icons (the logo itself is transparent).
const square = (size, pad = 0.06) =>
  sharp(logo)
    .resize(Math.round(size * (1 - pad * 2)), Math.round(size * (1 - pad * 2)), { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .extend({
      top: Math.round(size * pad),
      bottom: Math.round(size * pad),
      left: Math.round(size * pad),
      right: Math.round(size * pad),
      background: { r: 255, g: 255, b: 255, alpha: 1 },
    })
    .resize(size, size)
    .flatten({ background: "#ffffff" })
    .png({ palette: true, compressionLevel: 9 });

await square(180).toFile("public/apple-touch-icon.png");
await square(192).toFile("public/icon-192.png");
await square(512).toFile("public/icon-512.png");
await sharp(logo).resize({ width: 512 }).png({ palette: true, compressionLevel: 9 }).toFile("public/logo.png");

// favicon.ico containing 16, 32 and 48 px PNGs.
const sizes = [16, 32, 48];
const pngs = await Promise.all(sizes.map((s) => square(s, 0).toBuffer()));
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = 6 + 16 * sizes.length;
const entries = sizes.map((s, i) => {
  const e = Buffer.alloc(16);
  e.writeUInt8(s, 0);
  e.writeUInt8(s, 1);
  e.writeUInt16LE(1, 4);
  e.writeUInt16LE(32, 6);
  e.writeUInt32LE(pngs[i].length, 8);
  e.writeUInt32LE(offset, 12);
  offset += pngs[i].length;
  return e;
});
writeFileSync("public/favicon.ico", Buffer.concat([header, ...entries, ...pngs]));

writeFileSync(
  "public/site.webmanifest",
  JSON.stringify(
    {
      name: "Good Dog Training School",
      short_name: "Good Dog",
      icons: [
        { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
      theme_color: "#1e3a8a",
      background_color: "#ffffff",
      display: "browser",
    },
    null,
    2,
  ) + "\n",
);

console.log("Images written to public/og, public/favicon.ico, public/*.png");
