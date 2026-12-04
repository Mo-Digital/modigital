/** Logo-Symbol „Ascent“: Segmente der Maske und der Weg des Kreises. */
import { gsap } from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';

gsap.registerPlugin(MotionPathPlugin);

const $ = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) => c.querySelector<T>(s);

/* ───────────────────────── Logo-Symbol: Segmente */
export function segs(svg: SVGSVGElement) {
  return {
    left: $('[data-seg="left"]', svg) as unknown as SVGRectElement,
    v: $('[data-seg="v"]', svg) as unknown as SVGPathElement,
    right: $('[data-seg="right"]', svg) as unknown as SVGRectElement,
    dot: $('[data-seg="dot"]', svg) as unknown as SVGPathElement,
  };
}
export function hideSymbol(svg: SVGSVGElement) {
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

/** Der Kreis springt, rollt ins Tal, fliegt das M hinauf – und kehrt als Idee an seinen Platz zurück. */
export function dotJourney(dot: SVGPathElement) {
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
