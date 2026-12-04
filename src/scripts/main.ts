/**
 * MO DIGITAL – Motion & Interaktion
 * Leitidee „Ascent“: Alles bewegt sich nach oben. Der Kreis ist die Idee.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText, MotionPathPlugin);

const root = document.documentElement;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) => c.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) => [...c.querySelectorAll<T>(s)];
const EASE = 'expo.out';

/* ───────────────────────── Smooth Scrolling */
let lenis: Lenis | null = null;
if (!reduced) {
  lenis = new Lenis({ duration: 1.15, anchors: { offset: -72 }, autoRaf: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* ───────────────────────── Header: Theme unter der Kopfzeile, ein-/ausblenden */
function initHeader() {
  const header = $('[data-header]');
  if (!header) return;
  const sections = $$('[data-theme]').filter((el) => el.tagName !== 'HTML');
  let lastY = window.scrollY;
  const update = () => {
    const y = window.scrollY;
    header.toggleAttribute('data-scrolled', y > 24);
    const hide = y > lastY && y > window.innerHeight * 0.6 && !root.hasAttribute('data-menu-open');
    header.toggleAttribute('data-hidden', hide);
    lastY = y;
    const probe = header.offsetHeight / 2;
    let theme = 'dark';
    for (const s of sections) {
      const r = s.getBoundingClientRect();
      if (r.top <= probe && r.bottom > probe) theme = s.dataset.theme || 'dark';
    }
    if (root.hasAttribute('data-menu-open')) theme = 'dark';
    header.dataset.on = theme;
  };
  let ticking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        update();
        ticking = false;
      });
    },
    { passive: true },
  );
  header.addEventListener('focusin', () => header.removeAttribute('data-hidden'));
  update();
}

/* ───────────────────────── Mobile-Menü */
function initMenu() {
  const btn = $<HTMLButtonElement>('[data-menu-toggle]');
  const menu = $('[data-menu]');
  if (!btn || !menu) return;
  const label = btn.querySelector('.sr-only');
  const set = (open: boolean) => {
    btn.setAttribute('aria-expanded', String(open));
    if (label) label.textContent = open ? 'Menü schließen' : 'Menü öffnen';
    root.toggleAttribute('data-menu-open', open);
    if (open) {
      menu.hidden = false;
      requestAnimationFrame(() => menu.setAttribute('data-open', ''));
      lenis?.stop();
      if (!reduced)
        gsap.fromTo(
          $$('.menu-item', menu),
          { yPercent: 110 },
          { yPercent: 0, duration: 1, stagger: 0.05, ease: EASE, delay: 0.2 },
        );
      $<HTMLElement>('a', menu)?.focus({ preventScroll: true });
    } else {
      menu.removeAttribute('data-open');
      lenis?.start();
      setTimeout(() => {
        if (btn.getAttribute('aria-expanded') === 'false') menu.hidden = true;
      }, reduced ? 0 : 800);
    }
  };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
      set(false);
      btn.focus();
    }
  });
  $$('[data-menu-link]', menu).forEach((a) => a.addEventListener('click', () => set(false)));
  window.matchMedia('(min-width: 1024px)').addEventListener('change', (e) => e.matches && set(false));
}

/* ───────────────────────── Leistungen: Akkordeon (eins offen) */
function initServices() {
  const btns = $$<HTMLButtonElement>('[data-service-btn]');
  const setOpen = (b: HTMLButtonElement, open: boolean) => {
    b.setAttribute('aria-expanded', String(open));
    const panel = document.getElementById(b.getAttribute('aria-controls')!);
    panel?.toggleAttribute('data-open', open);
  };
  btns.forEach((b) =>
    b.addEventListener('click', () => {
      const open = b.getAttribute('aria-expanded') !== 'true';
      btns.forEach((o) => o !== b && setOpen(o, false));
      setOpen(b, open);
      setTimeout(() => ScrollTrigger.refresh(), 850);
    }),
  );
  if (finePointer) {
    // Bei Hover vorab öffnen wäre unruhig – stattdessen: Zahl & Fläche reagieren (CSS).
  }
}

/* ───────────────────────── FAQ: nach Öffnen Layout aktualisieren */
function initFaq() {
  $$('details[name="faq"]').forEach((d) => d.addEventListener('toggle', () => setTimeout(() => ScrollTrigger.refresh(), 750)));
}

/* ───────────────────────── Scroll-Fortschritt: der Kreis steigt */
function initProgress() {
  const el = $('.progress');
  if (!el) return;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    el.style.setProperty('--p', String(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0));
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}

/* ───────────────────────── Cursor-Follower (der Kreis) */
function initCursor() {
  if (!finePointer || reduced) return;
  const el = $('[data-cursor]');
  if (!el) return;
  const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3' });
  const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3' });
  const hoverSel = 'a, button, summary, label.chip, label.consent, [data-magnetic]';
  window.addEventListener(
    'pointermove',
    (e) => {
      xTo(e.clientX);
      yTo(e.clientY);
      const t = e.target as Element | null;
      const state = t?.closest(hoverSel) ? 'hover' : t?.closest('input, textarea') ? 'text' : 'on';
      if (root.dataset.cursor !== state) root.dataset.cursor = state;
    },
    { passive: true },
  );
  document.addEventListener('pointerleave', () => delete root.dataset.cursor);
}

/* ───────────────────────── Magnet-Buttons */
function initMagnetic() {
  if (!finePointer || reduced) return;
  $$('[data-magnetic]').forEach((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.45)' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.45)' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * 0.28);
      yTo((e.clientY - (r.top + r.height / 2)) * 0.38);
    });
    el.addEventListener('pointerleave', () => {
      xTo(0);
      yTo(0);
    });
  });
}

/* ───────────────────────── Logo-Symbol: Segmente */
function segs(svg: SVGSVGElement) {
  return {
    left: $('[data-seg="left"]', svg) as unknown as SVGRectElement,
    v: $('[data-seg="v"]', svg) as unknown as SVGPathElement,
    right: $('[data-seg="right"]', svg) as unknown as SVGRectElement,
    dot: $('[data-seg="dot"]', svg) as unknown as SVGPathElement,
  };
}
function hideSymbol(svg: SVGSVGElement) {
  const s = segs(svg);
  gsap.set([s.left, s.right], { scaleY: 0, transformOrigin: '50% 100%' });
  gsap.set(s.v, { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap.set(s.dot, { scale: 0, transformOrigin: '50% 50%' });
  return s;
}

/**
 * Weg des Kreises über das M (Versatz zur Ruheposition, Einheiten des viewBox 0 0 102 102).
 * Der Kreis liegt dabei immer um seinen Radius über der Kante des Original-Pfads.
 */
const DOT = {
  onStem: { x: 0, y: 12 }, // auf dem linken Strich
  path: {
    down: [
      { x: 0, y: 12 },
      { x: 9.5, y: 13 },
      { x: 11.8, y: 14.3 },
      { x: 28.9, y: 33.5 }, // im Tal
    ],
    up: [
      { x: 28.9, y: 33.5 },
      { x: 48.6, y: -9.6 },
      { x: 55.3, y: -13.4 },
      { x: 61.5, y: -13.5 }, // auf dem höheren rechten Strich – das Ziel
    ],
    home: [
      { x: 61.5, y: -13.5 },
      { x: 30, y: -24 },
      { x: 0, y: 0 },
    ],
  },
};

/** Der Kreis springt, rollt ins Tal, fliegt das M hinauf – und kehrt als Idee an seinen Platz zurück. */
function dotJourney(dot: SVGPathElement) {
  return gsap
    .timeline()
    .set(dot, { x: 0, y: -46, scale: 1, opacity: 1, transformOrigin: '50% 50%' })
    .to(dot, { y: DOT.onStem.y, duration: 0.42, ease: 'power2.in' })
    .to(dot, { scaleY: 0.78, scaleX: 1.16, duration: 0.08, yoyo: true, repeat: 1, ease: 'power1.out' })
    .to(dot, { y: -10, duration: 0.3, ease: 'power2.out' })
    .to(dot, { y: DOT.onStem.y, duration: 0.28, ease: 'power2.in' })
    .to(dot, { scaleY: 0.85, scaleX: 1.1, duration: 0.07, yoyo: true, repeat: 1 })
    .to(dot, { motionPath: { path: DOT.path.down, curviness: 0.6 }, duration: 0.5, ease: 'power2.in' })
    .to(dot, { motionPath: { path: DOT.path.up, curviness: 0.7 }, duration: 0.62, ease: 'power3.out' })
    .to(dot, { scale: 1.2, duration: 0.2, yoyo: true, repeat: 1, ease: 'power2.out' }, '+=0.05')
    .to(dot, { motionPath: { path: DOT.path.home, curviness: 1.3 }, duration: 0.8, ease: 'power2.inOut' }, '+=0.15');
}

/** Hero: linker Strich → Diagonalen → rechter Strich steigt → der Kreis springt und steigt auf */
function introSymbol(svg: SVGSVGElement, delay = 0) {
  const s = hideSymbol(svg);
  gsap.set(s.dot, { scale: 1, opacity: 0 });
  gsap.set(svg, { visibility: 'visible' });
  const tl = gsap
    .timeline({ delay })
    .to(s.left, { scaleY: 1, duration: 0.6, ease: 'power3.inOut' })
    .to(s.v, { strokeDashoffset: 0, duration: 0.7, ease: 'power2.inOut' }, '-=0.12')
    .to(s.right, { scaleY: 1, duration: 0.9, ease: 'expo.out' }, '-=0.1')
    .add(dotJourney(s.dot), '-=0.45');

  // Bei Hover erneut: der Kreis nimmt noch einmal Anlauf
  if (finePointer) {
    let again: gsap.core.Timeline | null = null;
    svg.closest('[data-hero-symbol]')?.addEventListener('pointerenter', () => {
      if (tl.isActive() || again?.isActive()) return;
      again = dotJourney(s.dot);
    });
  }
  return tl;
}

/* ───────────────────────── Text-Reveals */
function splitReveal(el: HTMLElement, opts: { delay?: number; scroll?: boolean } = {}) {
  SplitText.create(el, {
    type: 'lines',
    mask: 'lines',
    linesClass: 'split-line',
    aria: 'none', // nur Zeilen – Wörter bleiben intakt und lesbar
    autoSplit: true,
    onSplit(self) {
      gsap.set(el, { visibility: 'visible' });
      return gsap.from(self.lines, {
        yPercent: 115,
        duration: 1.25,
        stagger: 0.09,
        ease: EASE,
        delay: opts.delay ?? 0,
        scrollTrigger: opts.scroll === false ? undefined : { trigger: el, start: 'top 88%', once: true },
      });
    },
  });
}

function initReveals() {
  // Hero
  const hero = $('.hero');
  const heroSymbol = $<SVGSVGElement>('[data-ascent="intro"]');
  if (hero) {
    const title = $('#hero-title', hero);
    if (title) splitReveal(title, { delay: 0.1, scroll: false });
    gsap.fromTo(
      $$('[data-fade]', hero),
      { opacity: 0, y: 24 },
      { opacity: 1, y: 0, duration: 1.2, ease: EASE, stagger: 0.1, delay: 0.55 },
    );
    const line = $('[data-line]', hero);
    if (line) gsap.fromTo(line, { scaleX: 0, transformOrigin: '0 50%' }, { scaleX: 1, duration: 1.6, ease: 'expo.inOut', delay: 0.35 });
    if (heroSymbol) introSymbol(heroSymbol, 0.3);

    // Beim Herausscrollen steigt das Symbol weiter nach oben
    const wrap = $('[data-hero-symbol]', hero);
    if (wrap)
      gsap.to(wrap, {
        yPercent: -38,
        ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
      });
    if (title)
      gsap.to(title, {
        yPercent: -14,
        ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
      });
  }

  // Alle anderen Headlines/Leads
  $$('[data-split]').forEach((el) => {
    if (el.closest('.hero')) return;
    splitReveal(el);
  });

  // Einblenden von unten
  $$('[data-fade]').forEach((el) => {
    if (el.closest('.hero')) return;
    gsap.from(el, {
      opacity: 0,
      y: 36,
      duration: 1.2,
      ease: EASE,
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    });
  });

  // Großer angeschnittener Strich: steigt beim Scrollen
  $$('[data-rise]').forEach((el) => {
    gsap.fromTo(
      el,
      { yPercent: el.dataset.rise === 'tile' ? 14 : 18 },
      {
        yPercent: el.dataset.rise === 'tile' ? -10 : -14,
        ease: 'none',
        scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    );
  });

  // Kachel-Raster: Kacheln steigen ein, Striche wachsen, der Kreis springt
  const tiles = $$('[data-tile]');
  if (tiles.length)
    gsap.from(tiles, {
      clipPath: 'inset(100% 0 0 0)',
      duration: 1.3,
      stagger: 0.1,
      ease: 'expo.inOut',
      scrollTrigger: { trigger: tiles[0], start: 'top 85%', once: true },
    });
  const bars = $$('[data-bar]');
  if (bars.length)
    gsap.from(bars, {
      scaleY: 0,
      duration: 1.4,
      stagger: 0.25,
      ease: 'expo.out',
      scrollTrigger: { trigger: bars[0], start: 'top 92%', once: true },
    });
  const bigDot = $('[data-big-dot]');
  if (bigDot)
    gsap
      .timeline({ scrollTrigger: { trigger: bigDot, start: 'top 85%', once: true }, delay: 0.5 })
      .from(bigDot, { y: '-140%', scale: 0.6, duration: 0.55, ease: 'power2.in' })
      .to(bigDot, { scaleY: 0.82, scaleX: 1.12, duration: 0.09, yoyo: true, repeat: 1 })
      .to(bigDot, { y: '-38%', duration: 0.32, ease: 'power2.out' })
      .to(bigDot, { y: 0, duration: 0.3, ease: 'bounce.out' });

  // Leistungen: Zeilen steigen gestaffelt ein
  const services = $$('[data-service]');
  if (services.length)
    gsap.from(services, {
      opacity: 0,
      y: 40,
      duration: 1.1,
      stagger: 0.08,
      ease: EASE,
      scrollTrigger: { trigger: services[0], start: 'top 88%', once: true },
    });

  // Porträt: Reveal von unten nach oben
  const portrait = $('[data-portrait]');
  if (portrait)
    gsap.from(portrait, {
      clipPath: 'inset(100% 0 0 0)',
      duration: 1.6,
      ease: 'expo.inOut',
      scrollTrigger: { trigger: portrait, start: 'top 85%', once: true },
    });

  // Zahlen zählen hoch
  $$<HTMLElement>('[data-count]').forEach((el) => {
    const end = Number(el.dataset.count);
    const obj = { v: 0 };
    gsap.to(obj, {
      v: end,
      duration: 2,
      ease: 'power3.out',
      onUpdate: () => (el.textContent = String(Math.round(obj.v))),
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    });
  });
}

/* ───────────────────────── Ablauf: Aufstieg entlang des M */
function initProcess() {
  const section = $('[data-process]');
  if (!section) return;
  const svg = $<SVGSVGElement>('[data-ascent="scrub"]', section);
  const steps = $$('[data-step]', section);
  const legend = $$('[data-legend]', section);
  const list = $('.process-steps', section);
  if (!svg || !list) return;

  const setActive = (i: number) => {
    steps.forEach((s, k) => s.toggleAttribute('data-active', k === i));
    legend.forEach((s, k) => s.toggleAttribute('data-active', k <= i));
  };

  if (reduced) {
    setActive(2);
    return;
  }
  const s = hideSymbol(svg);
  // 01 Idee (Kreis) → 02 Richtung (linker Strich + Diagonalen) → 03 Ziel (rechter Strich steigt)
  gsap
    .timeline({
      scrollTrigger: {
        trigger: list,
        start: 'top 65%',
        end: 'bottom 70%',
        scrub: 0.6,
        onUpdate: (st) => setActive(st.progress < 0.3 ? 0 : st.progress < 0.64 ? 1 : 2),
      },
    })
    .to(s.dot, { scale: 1, duration: 0.14, ease: 'back.out(2)' })
    .to(s.left, { scaleY: 1, duration: 0.14, ease: 'none' }, 0.16)
    .to(s.dot, { motionPath: { path: DOT.path.down, curviness: 0.6 }, duration: 0.3, ease: 'power1.in' }, 0.3)
    .to(s.v, { strokeDashoffset: 0, duration: 0.28, ease: 'none' }, 0.3)
    .to(s.right, { scaleY: 1, duration: 0.3, ease: 'power1.out' }, 0.62)
    .to(s.dot, { motionPath: { path: DOT.path.up, curviness: 0.7 }, duration: 0.3, ease: 'power1.out' }, 0.64);
  setActive(0);
}

/* ───────────────────────── Kontaktformular */
function initForm() {
  const form = $<HTMLFormElement>('[data-contact-form]');
  if (!form) return;
  const status = $('[data-form-status]', form)!;
  const submit = $<HTMLButtonElement>('[data-submit]', form)!;
  const label = $('[data-submit-label]', form)!;
  const endpoint = form.dataset.endpoint || '';
  const mail = form.dataset.mailto || 'info@mo-digital.net';

  const fields: [string, (f: HTMLFormElement) => boolean][] = [
    ['name', (f) => (f.elements.namedItem('name') as HTMLInputElement).value.trim().length > 1],
    ['email', (f) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((f.elements.namedItem('email') as HTMLInputElement).value.trim())],
    ['message', (f) => (f.elements.namedItem('message') as HTMLTextAreaElement).value.trim().length > 4],
    ['consent', (f) => (f.elements.namedItem('consent') as HTMLInputElement).checked],
  ];

  const validate = () => {
    let first: HTMLElement | null = null;
    for (const [name, ok] of fields) {
      const input = form.elements.namedItem(name) as HTMLInputElement;
      const err = document.getElementById(`cf-${name}-err`);
      const valid = ok(form);
      input.setAttribute('aria-invalid', String(!valid));
      if (err) {
        err.hidden = valid;
        if (!valid) input.setAttribute('aria-describedby', err.id);
        else input.removeAttribute('aria-describedby');
      }
      if (!valid && !first) first = input;
    }
    return first;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const invalid = validate();
    if (invalid) {
      invalid.focus();
      status.textContent = 'Bitte prüfe die markierten Felder.';
      return;
    }
    const data = new FormData(form);
    if (String(data.get('website') || '')) return; // Honeypot

    if (!endpoint) {
      // Ohne Schnittstelle: vorausgefüllte E-Mail – kein Drittanbieter
      const services = data.getAll('services').join(', ') || '–';
      const body = [
        `Name: ${data.get('name')}`,
        `E-Mail: ${data.get('email')}`,
        `Unternehmen: ${data.get('company') || '–'}`,
        `Leistungen: ${services}`,
        '',
        String(data.get('message')),
      ].join('\n');
      window.location.href = `mailto:${mail}?subject=${encodeURIComponent('Anfrage Erstgespräch – ' + data.get('name'))}&body=${encodeURIComponent(body)}`;
      status.textContent = 'Dein E-Mail-Programm öffnet sich mit deiner Nachricht. Bitte dort absenden.';
      return;
    }

    submit.setAttribute('aria-busy', 'true');
    submit.disabled = true;
    label.textContent = 'Wird gesendet';
    try {
      const res = await fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      status.textContent = 'Danke! Deine Anfrage ist angekommen. Ich melde mich in Kürze persönlich bei dir.';
      label.textContent = 'Gesendet';
    } catch {
      status.innerHTML = `Das hat leider nicht geklappt. Schreib mir gern direkt an <a class="link" href="mailto:${mail}">${mail}</a>.`;
      label.textContent = 'Erneut senden';
      submit.disabled = false;
    } finally {
      submit.removeAttribute('aria-busy');
    }
  });

  form.addEventListener('input', (e) => {
    const t = e.target as HTMLInputElement;
    if (t.getAttribute('aria-invalid') === 'true') validate();
  });
}

/* ───────────────────────── Start */
initHeader();
initMenu();
initServices();
initFaq();
initProgress();
initForm();

if (reduced) {
  // Alles statisch, nur Zustände setzen
  initProcess();
} else {
  initCursor();
  initMagnetic();
  document.fonts.ready.then(() => {
    initReveals();
    initProcess();
    root.classList.add('motion-ready');
    ScrollTrigger.refresh();
  });
}
