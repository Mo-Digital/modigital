/**
 * MO DIGITAL – Motion & Interaktion
 * Leitidee „Ascent“: Alles bewegt sich nach oben. Der Kreis ist die Idee.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { DOT, dotJourney, parts, riseIn } from './ascent';
import { initContact } from './contact';
import { initFocus, initGrowth } from './tiles';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);
// Mobil: das Ein-/Ausfahren der Adressleiste löst keine Neuberechnung (= kein Springen) aus
ScrollTrigger.config({ ignoreMobileResize: true });

const root = document.documentElement;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) => c.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) => [...c.querySelectorAll<T>(s)];
const EASE = 'power3.out'; // sanfter Anlauf statt Sprung – wirkt flüssiger

/* ───────────────────────── Smooth Scrolling */
let lenis: Lenis | null = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.95, anchors: { offset: -72 }, autoRaf: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* ───────────────────────── Scroll-Takt: ein gemeinsamer Takt für alle Scroll-Reaktionen */
function onScrollFrame(fn: () => void) {
  if (lenis) {
    lenis.on('scroll', fn);
    return;
  }
  let ticking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        fn();
        ticking = false;
      });
    },
    { passive: true },
  );
}

/* ───────────────────────── Header: Theme unter der Kopfzeile, ein-/ausblenden */
function initHeader() {
  const header = $('[data-header]');
  if (!header) return;
  const sections = $$('[data-theme]').filter((el) => el.tagName !== 'HTML');
  // Ruhig statt nervös: ein Richtungswechsel zählt erst ab einer spürbaren Strecke
  const HIDE_AFTER = 14;
  const SHOW_AFTER = 10;
  let probe = header.offsetHeight / 2;
  let lastY = Math.max(0, window.scrollY);
  let travel = 0;
  let state = { scrolled: header.hasAttribute('data-scrolled'), hidden: false, on: header.dataset.on || 'dark' };
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const y = Math.max(0, Math.min(window.scrollY, max)); // iOS-Gummiband ignorieren
    const dy = y - lastY;
    lastY = y;
    if (dy !== 0) travel = Math.sign(dy) === Math.sign(travel) ? travel + dy : dy;

    const menu = root.hasAttribute('data-menu-open');
    const scrolled = y > 24;
    let hidden = state.hidden;
    if (menu || y < window.innerHeight * 0.5) hidden = false;
    else if (travel > HIDE_AFTER) hidden = true;
    else if (travel < -SHOW_AFTER) hidden = false;

    let on = 'dark';
    if (!menu)
      for (const s of sections) {
        const r = s.getBoundingClientRect();
        if (r.top <= probe && r.bottom > probe) on = s.dataset.theme || 'dark';
      }

    // Nur ins DOM schreiben, wenn sich wirklich etwas ändert
    if (scrolled !== state.scrolled) header.toggleAttribute('data-scrolled', scrolled);
    if (hidden !== state.hidden) header.toggleAttribute('data-hidden', hidden);
    if (on !== state.on) header.dataset.on = on;
    state = { scrolled, hidden, on };
  };
  onScrollFrame(update);
  window.addEventListener('resize', () => {
    probe = header.offsetHeight / 2;
    update();
  });
  header.addEventListener('focusin', () => {
    state.hidden = false;
    header.removeAttribute('data-hidden');
  });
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
          { yPercent: 0, duration: 0.7, stagger: 0.04, ease: EASE, delay: 0.1 },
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
  const panelOf = (b: HTMLButtonElement) => document.getElementById(b.getAttribute('aria-controls')!)!;
  let refresh: number | undefined;

  const setOpen = (b: HTMLButtonElement, open: boolean) => {
    if ((b.getAttribute('aria-expanded') === 'true') === open) return;
    b.setAttribute('aria-expanded', String(open));
    const panel = panelOf(b);
    if (reduced) {
      panel.toggleAttribute('data-open', open);
      gsap.set(panel, { clearProps: 'height,visibility' });
      return;
    }
    gsap.killTweensOf(panel);
    if (open) {
      panel.setAttribute('data-open', '');
      gsap.fromTo(
        panel,
        { height: panel.offsetHeight, visibility: 'visible' },
        { height: 'auto', duration: 0.6, ease: 'power3.out', clearProps: 'height' },
      );
    } else {
      gsap.fromTo(
        panel,
        { height: panel.offsetHeight },
        {
          height: 0,
          duration: 0.5,
          ease: 'power3.inOut',
          onComplete: () => {
            panel.removeAttribute('data-open');
            gsap.set(panel, { clearProps: 'height,visibility' });
          },
        },
      );
    }
  };
  const only = (b: HTMLButtonElement, open = true) => {
    btns.forEach((o) => o !== b && setOpen(o, false));
    setOpen(b, open);
    // Positionen erst neu berechnen, wenn Ruhe eingekehrt ist (kein Ruckeln während der Bewegung)
    window.clearTimeout(refresh);
    refresh = window.setTimeout(() => ScrollTrigger.refresh(), 1200);
  };
  btns.forEach((b) => b.addEventListener('click', () => only(b, b.getAttribute('aria-expanded') !== 'true')));

  // Maus: die Disziplin unter dem Zeiger klappt sofort auf, alle anderen zu.
  // Nur echte Mausbewegung zählt – verschiebt sich das Layout unter dem stehenden Zeiger, passiert nichts.
  if (finePointer) {
    let timer: number | undefined;
    btns.forEach((b) => {
      const head = b;
      head.addEventListener('pointermove', () => {
        window.clearTimeout(timer);
        if (b.getAttribute('aria-expanded') === 'true') return;
        timer = window.setTimeout(() => only(b), 60);
      });
      head.addEventListener('pointerleave', () => window.clearTimeout(timer));
    });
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
  onScrollFrame(update);
  window.addEventListener('resize', update);
  update();
}

/* ───────────────────────── Cursor-Follower (der Kreis) */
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

/** Hero: linker Strich → Diagonalen → rechter Strich steigt → der Kreis springt und steigt auf */
function introSymbol(svg: SVGSVGElement, delay = 0) {
  const tl = riseIn(svg, delay);
  // Bei Hover erneut: der Kreis nimmt noch einmal Anlauf
  if (finePointer) {
    const dot = parts(svg).dot;
    let again: gsap.core.Timeline | null = null;
    svg.closest('[data-hero-symbol]')?.addEventListener('pointerenter', () => {
      if (tl.isActive() || again?.isActive()) return;
      again = dotJourney(dot);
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
        duration: 0.8,
        stagger: 0.06,
        ease: EASE,
        delay: opts.delay ?? 0,
        scrollTrigger: opts.scroll === false ? undefined : { trigger: el, start: 'top 92%', once: true },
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
      { opacity: 1, y: 0, duration: 0.8, ease: EASE, stagger: 0.07, delay: 0.35 },
    );
    const line = $('[data-line]', hero);
    if (line) gsap.fromTo(line, { scaleX: 0, transformOrigin: '0 50%' }, { scaleX: 1, duration: 1.1, ease: 'expo.inOut', delay: 0.2 });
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
      y: 24,
      duration: 0.7,
      ease: EASE,
      scrollTrigger: { trigger: el, start: 'top 95%', once: true },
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
      duration: 0.9,
      stagger: 0.07,
      ease: 'expo.inOut',
      scrollTrigger: { trigger: tiles[0], start: 'top 85%', once: true },
    });
  const bars = $$('[data-bar]');
  if (bars.length)
    gsap.from(bars, {
      scaleY: 0,
      duration: 1,
      stagger: 0.18,
      ease: 'expo.out',
      scrollTrigger: { trigger: bars[0], start: 'top 92%', once: true },
    });
  const bigDot = $('[data-big-dot]');
  if (bigDot)
    gsap
      .timeline({ scrollTrigger: { trigger: bigDot, start: 'top 85%', once: true }, delay: 0.2 })
      .from(bigDot, { y: '-140%', scale: 0.6, duration: 0.55, ease: 'power2.in' })
      .to(bigDot, { scaleY: 0.82, scaleX: 1.12, duration: 0.09, yoyo: true, repeat: 1 })
      .to(bigDot, { y: '-38%', duration: 0.32, ease: 'power2.out' })
      .to(bigDot, { y: 0, duration: 0.3, ease: 'bounce.out' });

  // Leistungen: Zeilen steigen gestaffelt ein
  const services = $$('[data-service]');
  if (services.length)
    gsap.from(services, {
      opacity: 0,
      y: 24,
      duration: 0.7,
      stagger: 0.05,
      ease: EASE,
      scrollTrigger: { trigger: services[0], start: 'top 88%', once: true },
    });

  // Porträt: Reveal von unten nach oben
  const portrait = $('[data-portrait]');
  if (portrait)
    gsap.from(portrait, {
      clipPath: 'inset(100% 0 0 0)',
      duration: 1.1,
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
  const dot = svg.querySelector<SVGPathElement>('[data-seg="dot"]')!;
  const fill = svg.querySelector<SVGRectElement>('[data-seg="clip"]')!;
  // Die beleuchtete Fläche endet immer genau unter dem Kreis (Mittelpunkt Ruhelage: x 20.25).
  gsap.set(dot, { x: 0, y: 0, scale: 0, transformOrigin: '50% 50%' });
  gsap.set(fill, { attr: { width: 0 } });
  // 01 Idee: Kreis erscheint · 02 Richtung: setzt auf, gleitet ins Tal, steigt das M hinauf · 03 Ziel: oben, dann zurück an seinen Platz
  gsap
    .timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: list,
        start: 'top 65%',
        end: 'bottom 70%',
        scrub: 0.5,
        onUpdate: (st) => setActive(st.progress < 0.3 ? 0 : st.progress < 0.62 ? 1 : 2),
      },
    })
    .to(dot, { scale: 1, duration: 0.12, ease: 'power2.out' })
    .to(dot, { y: DOT.onStem.y, duration: 0.14, ease: 'power2.in' }, 0.14)
    .to(fill, { attr: { width: 13.5 }, duration: 0.14 }, 0.14)
    .to(dot, { motionPath: { path: DOT.path.down, curviness: 0.6 }, duration: 0.26 }, 0.3)
    .to(fill, { attr: { width: 49.15 - 13.5 }, duration: 0.26 }, 0.3)
    .to(dot, { motionPath: { path: DOT.path.up, curviness: 0.7 }, duration: 0.28 }, 0.56)
    .to(fill, { attr: { width: 75 }, duration: 0.28 }, 0.56)
    .to(dot, { motionPath: { path: DOT.path.home, curviness: 1.3 }, duration: 0.14, ease: 'power1.inOut' }, 0.88);
  setActive(0);
}

/* ───────────────────────── Start */
initHeader();
initMenu();
initServices();
initFaq();
initProgress();
initContact({
  reduced,
  scrollTo: (el, offset = 96) => {
    if (lenis) lenis.scrollTo(el, { offset: -offset, duration: 1 });
    else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset, behavior: reduced ? 'auto' : 'smooth' });
  },
});

if (reduced) {
  // Alles statisch, nur Zustände setzen
  initProcess();
  document.fonts.ready.then(() => {
    initFocus(true);
    initGrowth(true);
  });
} else {
  initMagnetic();
  document.fonts.ready.then(() => {
    initReveals();
    initProcess();
    initFocus(false);
    initGrowth(false);
    root.classList.add('motion-ready');
    ScrollTrigger.refresh();
  });
}
