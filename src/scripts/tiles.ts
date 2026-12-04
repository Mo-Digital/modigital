/** Kachel-Raster: „Fokus“ (Kreis wandert von Wort zu Wort) und „Wachstum“ (Kreis springt immer höher). */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const $ = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) => c.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) => [...c.querySelectorAll<T>(s)];

export function initFocus(reduced: boolean) {
  const wrap = $('[data-focus]');
  const dot = $('[data-focus-dot]');
  if (!wrap || !dot) return;
  const items = $$('[data-focus-item]', wrap);
  let current = 0;
  let timer: number | undefined;
  let hovering = false;

  const yFor = (i: number) => items[i].offsetTop + items[i].offsetHeight / 2 - dot.offsetHeight / 2;
  const go = (i: number, animate = true) => {
    const from = current;
    current = i;
    items.forEach((it, k) => it.toggleAttribute('data-active', k === i));
    if (!animate || reduced) return void gsap.set(dot, { y: yFor(i) });
    // Der Kreis hüpft zum nächsten Wort
    gsap
      .timeline()
      .to(dot, { x: '-0.12em', scale: 0.8, duration: 0.15, ease: 'power2.out' })
      .to(dot, { y: yFor(i), duration: from === i ? 0 : 0.55, ease: 'back.out(1.8)' }, '<')
      .to(dot, { x: 0, scale: 1, duration: 0.3, ease: 'power2.out' }, '-=0.25');
  };
  go(0, false);
  window.addEventListener('resize', () => gsap.set(dot, { y: yFor(current) }));

  items.forEach((it, i) => {
    it.addEventListener('pointerenter', () => {
      hovering = true;
      go(i);
    });
    it.addEventListener('pointerleave', () => (hovering = false));
    it.addEventListener('focusin', () => go(i));
  });
  if (reduced) return;

  const tick = () => {
    if (!hovering) go((current + 1) % items.length);
  };
  ScrollTrigger.create({
    trigger: wrap,
    start: 'top bottom',
    end: 'bottom top',
    onToggle: (st) => {
      window.clearInterval(timer);
      if (st.isActive) timer = window.setInterval(tick, 1700);
    },
  });
}

export function initGrowth(reduced: boolean) {
  const box = $('[data-growth]');
  const dot = $('[data-growth-dot]');
  const ist = $('[data-bar-ist]');
  const ziel = $('[data-bar-ziel]');
  if (!box || !dot || !ist || !ziel) return;

  const measure = () => {
    const b = box.getBoundingClientRect();
    const d = dot.offsetWidth;
    const r1 = ist.getBoundingClientRect();
    const r2 = ziel.getBoundingClientRect();
    return {
      ist: { x: r1.left - b.left + r1.width / 2 - d / 2, y: r1.bottom - b.top - ist.offsetHeight - d },
      ziel: { x: r2.left - b.left + r2.width / 2 - d / 2, y: r2.bottom - b.top - ziel.offsetHeight - d },
    };
  };

  if (reduced) {
    const m = measure();
    gsap.set(dot, { x: m.ziel.x, y: m.ziel.y, opacity: 1 });
    return;
  }

  let tl: gsap.core.Timeline | null = null;
  let visible = false;

  const build = () => {
    tl?.kill();
    const m = measure();
    const H = m.ist.y - m.ziel.y; // Höhenunterschied Ist → Ziel
    const squash = { scaleY: 0.68, scaleX: 1.3, duration: 0.08, yoyo: true, repeat: 1, transformOrigin: '50% 100%' };
    tl = gsap.timeline({ repeat: -1, repeatDelay: 0.8, paused: !visible });
    tl.set(dot, { x: m.ist.x, y: m.ist.y - 60, opacity: 0, scale: 1 })
      .to(dot, { opacity: 1, duration: 0.15 })
      .to(dot, { y: m.ist.y, duration: 0.38, ease: 'power2.in' }, '<')
      .to(dot, squash);
    // Jeder Sprung höher als der letzte
    [0.16, 0.34, 0.56, 0.8].forEach((f) => {
      const t = 0.26 + f * 0.32;
      tl!
        .to(dot, { y: m.ist.y - H * f, duration: t, ease: 'power2.out' })
        .to(dot, { y: m.ist.y, duration: t, ease: 'power2.in' })
        .to(dot, squash);
    });
    // Der große Sprung aufs Ziel
    tl.to(dot, { x: m.ziel.x, duration: 0.85, ease: 'power1.inOut' })
      .to(dot, { y: m.ziel.y - H * 0.28, duration: 0.5, ease: 'power2.out' }, '<')
      .to(dot, { y: m.ziel.y, duration: 0.35, ease: 'power2.in' }, '>')
      .to(dot, { ...squash, scaleY: 0.6, scaleX: 1.4 })
      .to(dot, { scale: 1.3, duration: 0.25, yoyo: true, repeat: 1, ease: 'power2.out' }, '+=0.1')
      .to(dot, { opacity: 0, duration: 0.35 }, '+=1.1');
  };

  ScrollTrigger.create({
    trigger: box,
    start: 'top 85%',
    end: 'bottom top',
    onToggle: (st) => {
      visible = st.isActive;
      if (!tl) gsap.delayedCall(1.1, build); // nach dem Einwachsen der Balken
      else if (visible) tl.play();
      else tl.pause();
    },
  });
  let rt: number | undefined;
  window.addEventListener('resize', () => {
    window.clearTimeout(rt);
    rt = window.setTimeout(() => tl && build(), 250);
  });
}
