// Erzeugt Favicons, App-Icons und das Open-Graph-Bild aus den Original-Logodateien.
// Sobald die Original-Grafiken aus „05-Social-Media“ / „06-Favicon-und-App-Icon“ vorliegen,
// diese einfach nach /public kopieren und dieses Skript nicht mehr ausführen.
import sharp from 'sharp';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const src = (f) => new URL(`../brand-source/${f}`, import.meta.url);
const out = (f) => new URL(`../public/${f}`, import.meta.url);


/* Browser-Tab: nur das Symbol, ohne Fläche – eng zugeschnitten (Pfade unverändert, nur der Bildausschnitt).
   Hell auf dunkler Tab-Leiste, dunkel auf heller. */
const crop = (svg) =>
  Buffer.from(
    svg
      .toString()
      .replace('width="102" height="102" viewBox="0 0 102 102"', 'width="78" height="78" viewBox="12 12 78 78"'),
  );
const symDark = await readFile(src('MO-Digital_Symbol_Primaer-dunkel_transparent.svg')); // für helle Leisten
const symLight = await readFile(src('MO-Digital_Symbol_Negativ-hell_transparent.svg')); // für dunkle Leisten
const symSilver = await readFile(src('MO-Digital_Symbol_Silber_transparent.svg')); // neutral (ICO)
for (const f of [symDark, symLight, symSilver])
  if (!f.toString().includes('viewBox="0 0 102 102"')) throw new Error('Symbol-Datei hat unerwartetes Format');

// SVG mit Farbschema-Umschaltung (Pfade aus der Originaldatei, Farben aus der Markenpalette)
const paths = [...symDark.toString().matchAll(/<path d="([^"]+)"/g)].map((m) => m[1]);
const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="78" height="78" viewBox="12 12 78 78">
<style>path{fill:#1b1b1a}@media (prefers-color-scheme:dark){path{fill:#eeebe5}}</style>
${paths.map((d) => `<path d="${d}"/>`).join('\n')}
</svg>
`;
await writeFile(out('favicon.svg'), faviconSvg);

const png = (svg, size) => sharp(crop(svg), { density: 600 }).resize(size, size).png();
await png(symDark, 32).toFile(fileURLToPath(out('favicon-32-light.png')));
await png(symLight, 32).toFile(fileURLToPath(out('favicon-32-dark.png')));
await png(symDark, 96).toFile(fileURLToPath(out('icon-96-light.png'))); // Google-Ergebnisse und helle Leisten
await png(symLight, 96).toFile(fileURLToPath(out('icon-96-dark.png'))); // dunkle Leisten
await png(symSilver, 32).toFile(fileURLToPath(out('favicon-32.png')));

// Apple-Icon (Safari nutzt es auch für Tabs): nur das Symbol in Silber, transparent, mit etwas Luft
{
  const inner = await png(symSilver, 144).toBuffer();
  await sharp({ create: { width: 180, height: 180, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: inner, left: 18, top: 18 }])
    .png()
    .toFile(fileURLToPath(out('apple-touch-icon.png')));
}
// Manifest: ebenfalls nur das Symbol, transparent – keine Fläche, kein Rand (Safari greift teils darauf zurück)
for (const [name, size] of [
  ['icon-symbol-192.png', 192],
  ['icon-symbol-512.png', 512],
]) {
  const pad = Math.round(size * 0.1);
  const inner = await png(symSilver, size - pad * 2).toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: inner, left: pad, top: pad }])
    .png()
    .toFile(fileURLToPath(out(name)));
}

// favicon.ico (PNG-in-ICO, 32×32, Silber – auf hellen und dunklen Leisten sichtbar)
const png32 = await png(symSilver, 32).toBuffer();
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
