import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const outDir = path.join(process.cwd(), "public", "icons");
await mkdir(outDir, { recursive: true });

const svg = `
<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <rect width="512" height="512" rx="112" fill="#0f766e"/>
  <circle cx="420" cy="92" r="64" fill="#14b8a6" opacity="0.55"/>
  <circle cx="92" cy="430" r="88" fill="#134e4a" opacity="0.55"/>
  <path d="M156 196h200l-18 204H174L156 196Z" fill="#ffffff"/>
  <path d="M208 196v-26a48 48 0 0 1 96 0v26" fill="none" stroke="#ffffff" stroke-width="26" stroke-linecap="round"/>
  <path d="M206 302l38 38 68-78" fill="none" stroke="#0f766e" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`;

const buffer = Buffer.from(svg);

const targets = [
  { file: "icon-192.png", size: 192 },
  { file: "icon-512.png", size: 512 },
  { file: "icon-maskable-512.png", size: 512 },
  { file: "apple-touch-icon.png", size: 180 },
];

for (const target of targets) {
  await sharp(buffer)
    .resize(target.size, target.size)
    .png()
    .toFile(path.join(outDir, target.file));
  console.log(`Generado public/icons/${target.file}`);
}
