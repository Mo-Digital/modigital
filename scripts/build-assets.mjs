// Erzeugt Favicons, App-Icons und das Open-Graph-Bild aus den Original-Logodateien.
// Sobald die Original-Grafiken aus „05-Social-Media“ / „06-Favicon-und-App-Icon“ vorliegen,
// diese einfach nach /public kopieren und dieses Skript nicht mehr ausführen.
import sharp from 'sharp';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const src = (f) => new URL(`../brand-source/${f}`, import.meta.url);
const out = (f) => new URL(`../public/${f}`, import.meta.url);

const symbolOnCharcoal = await readFile(src('MO-Digital_Symbol_auf-Charcoal.svg'));
// Browser-Tab: runde Fläche statt Quadrat (Symbol selbst bleibt unverändert), außen transparent
const square = '<path d="M0 0H195V195H0Z" fill="#1b1b1a"/>';
if (!symbolOnCharcoal.toString().includes(square)) throw new Error('Hintergrund im Original nicht gefunden');
const symbolRound = Buffer.from(
  symbolOnCharcoal.toString().replace(square, '<circle cx="97.5" cy="97.5" r="97.5" fill="#1b1b1a"/>'),
);
await writeFile(out('favicon.svg'), symbolRound);

for (const [name, size] of [
  ['apple-touch-icon.png', 180],
  ['icon-192.png', 192],
  ['icon-512.png', 512],
]) {
  await sharp(symbolOnCharcoal, { density: 600 }).resize(size, size).png().toFile(fileURLToPath(out(name)));
}

await sharp(symbolRound, { density: 600 }).resize(32, 32).png().toFile(fileURLToPath(out('favicon-32.png')));
// favicon.ico (PNG-in-ICO, 32×32, rund)
const png32 = await sharp(symbolRound, { density: 600 }).resize(32, 32).png().toBuffer();
const header = Buffer.alloc(22);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(1, 4);
header.writeUInt8(32, 6);
header.writeUInt8(32, 7);
header.writeUInt8(0, 8);
header.writeUInt8(0, 9);
header.writeUInt16LE(1, 10);
header.writeUInt16LE(32, 12);
header.writeUInt32LE(png32.length, 14);
header.writeUInt32LE(22, 18);
await writeFile(out('favicon.ico'), Buffer.concat([header, png32]));

// Open-Graph 1200×630: Charcoal, horizontales Originallogo zentriert (Schutzzone ist enthalten)
const logo = await readFile(src('MO-Digital_Logo-Horizontal_Negativ-hell_transparent.svg'));
const logoPng = await sharp(logo, { density: 400 }).resize({ width: 760 }).png().toBuffer();
const meta = await sharp(logoPng).metadata();
await sharp({ create: { width: 1200, height: 630, channels: 4, background: '#1B1B1A' } })
  .composite([{ input: logoPng, left: Math.round((1200 - meta.width) / 2), top: Math.round((630 - meta.height) / 2) }])
  .png()
  .toFile(fileURLToPath(out('og-image.png')));

console.log('Assets erzeugt.');
