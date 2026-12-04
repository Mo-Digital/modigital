# MO DIGITAL – Website

Astro (statisch) · TypeScript · Tailwind CSS v4 · GSAP + ScrollTrigger + SplitText · Lenis · Archivo (selbst gehostet)

## Lokal starten

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # Typprüfung + statischer Export nach dist/
npm run preview    # gebaute Seite ansehen (http://localhost:4321)
```

## Wo was liegt

| Was | Datei |
| --- | --- |
| Alle Texte, Leistungen, FAQ, Zahlen, Stadt, Anschrift, Social-Links | `src/content/site.ts` |
| Design-Tokens (Farben, Schrift, Abstände, Typo-Skala) | `src/styles/global.css` |
| Original-Logos (1:1 aus den PDFs extrahiert) | `brand-source/`, `public/brand/` |
| Logo-Animation | `src/components/AscentSymbol.astro`, `src/scripts/main.ts` |
| Porträt | Datei `src/assets/portrait.jpg` ablegen – wird automatisch als AVIF/WebP mit Charcoal-Duoton eingebunden |
| Favicons & OG-Bild neu erzeugen | `npm run assets` |

**Vor dem Livegang** alle `TODO` in `src/content/site.ts` klären. Ungeprüfte Zahlen/Testimonials: `showUnverified: false` blendet den Bereich „Ergebnisse“ aus.

## Kontaktformular

- Ohne Einstellung öffnet das Formular eine vorausgefüllte E-Mail an info@mo-digital.net (kein Drittanbieter, funktioniert überall).
- Mit `PUBLIC_FORM_ENDPOINT` (siehe `.env.example`) wird per POST an diese URL gesendet (z. B. PHP-Skript beim eigenen Hoster oder EU-Formulardienst). Datenschutzerklärung dann anpassen.

## Veröffentlichen

### Variante A – GitHub Pages (wie bisher)
1. Repository auf GitHub anlegen und den Ordner pushen (Branch `main`).
2. GitHub → Settings → Pages → Source: **GitHub Actions**.
3. Der Workflow `.github/workflows/deploy.yml` baut und veröffentlicht bei jedem Push.
4. Custom Domain `mo-digital.net` ist über `public/CNAME` gesetzt; DNS bleibt wie bei der alten Seite. „Enforce HTTPS“ aktivieren.

### Variante B – klassischer Webhoster (z. B. All-Inkl, IONOS, Strato)
1. `npm run build`
2. Den **Inhalt** des Ordners `dist/` per FTP/SFTP ins Web-Verzeichnis laden.

### Variante C – Netlify / Cloudflare Pages
Build-Befehl `npm run build`, Ausgabeordner `dist`.
