/** Logo-Symbol „Ascent“: Segmente der Maske und der Weg des Kreises. */
import { gsap } from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';

gsap.registerPlugin(MotionPathPlugin);

const $ = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) => c.querySelector<T>(s);

/* ───────────────────────── Logo-Symbol: Teile */
export function parts(svg: SVGSVGElement) {
  return {
    clip: $('[data-seg="clip"]', svg) as unknown as SVGRectElement,
    m: $('[data-seg="m"]', svg) as unknown as SVGPathElement,
    dot: $('[data-seg="dot"]', svg) as unknown as SVGPathElement,
  };
}

/**
 * Weg des Kreises über das M (Versatz zur Ruheposition, Einheiten des viewBox 0 0 102 102).
 * Der Kreis liegt dabei immer um seinen Radius über der Kante des Original-Pfads.
 */
export const DOT = {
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

/**
 * Der Kreis fällt, federt aus, gleitet ins Tal und fliegt in einem Zug das M hinauf –
 * dann kehrt er als Idee an seinen Platz zurück. Eine durchgehende Bewegung ohne Stopps.
 */
export function dotJourney(dot: SVGPathElement) {
  const climb = [...DOT.path.down, ...DOT.path.up.slice(1)];
  return gsap
    .timeline()
    .set(dot, { x: 0, y: -40, scale: 1, opacity: 0, transformOrigin: '50% 50%' })
    .to(dot, { opacity: 1, duration: 0.2, ease: 'none' })
    .to(dot, { y: DOT.onStem.y, duration: 0.75, ease: 'bounce.out' }, '<')
    .to(dot, { motionPath: { path: climb, curviness: 0.9 }, duration: 1.3, ease: 'power1.inOut' })
    .to(dot, { motionPath: { path: DOT.path.home, curviness: 1.25 }, duration: 0.95, ease: 'sine.inOut' });
}

/** Ganzes Intro: das M steigt von unten auf, dann die Reise des Kreises. */
export function riseIn(svg: SVGSVGElement, delay = 0) {
  const p = parts(svg);
  gsap.set(p.clip, { attr: { y: 88.5, height: 0 } });
  gsap.set(p.dot, { opacity: 0 });
  gsap.set(svg, { visibility: 'visible' });
  return gsap
    .timeline({ delay })
    .to(p.clip, { attr: { y: 13.5, height: 75 }, duration: 1.1, ease: 'expo.out' })
    .add(dotJourney(p.dot), 0.35);
}
