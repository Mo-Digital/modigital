// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * SITE_BASE: Unterordner für die Vorschau (z. B. "/modigital"). Leer = Live-Betrieb unter mo-digital.net/.
 * PREVIEW=1: Vorschau wird nicht von Suchmaschinen indexiert.
 */
const BASE = (process.env.SITE_BASE || '').replace(/\/$/, '');

/** Schreibt alle wurzel-relativen Pfade ("/kontakt/", "/fonts/…") im fertigen HTML auf den Unterordner um. */
/** @returns {import('astro').AstroIntegration} */
function basePaths() {
  return {
    name: 'base-paths',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        if (!BASE) return;
        const root = fileURLToPath(dir);
        /** @type {string[]} */
        const files = [];
        /** @param {string} d */
        const walk = async (d) => {
          for (const e of await readdir(d, { withFileTypes: true })) {
            const p = join(d, e.name);
            if (e.isDirectory()) await walk(p);
            else if (/\.(html|webmanifest|css)$/.test(e.name)) files.push(p);
          }
        };
        await walk(root);
        const esc = BASE.replace(/[/]/g, '\\/');
        const notYet = `(?!${esc.slice(2)}\\/|\\/)`; // nicht doppelt, keine //-URLs
        const re = new RegExp(`((?:href|src|action)=["']|url\\(['"]?|"src":\\s*")\\/${notYet}`, 'g');
        for (const f of files) {
          const s = await readFile(f, 'utf8');
          const out = s.replace(re, `$1${BASE}/`);
          if (out !== s) await writeFile(f, out);
        }
      },
    },
  };
}

export default defineConfig({
  site: 'https://mo-digital.net',
  base: BASE || undefined,
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always' },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/404') && !page.includes('/faq/'),
    }),
    basePaths(),
  ],
  vite: { plugins: [tailwindcss()] },
});
