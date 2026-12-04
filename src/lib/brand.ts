/**
 * Original-Logodateien aus dem Markenpaket (1:1 aus den PDFs extrahierte Vektorpfade).
 * Geometrie und Farben werden NICHT verändert – es werden nur Attribute
 * für Größe und Barrierefreiheit am <svg>-Element ergänzt.
 */
import horizontalLight from '../../brand-source/MO-Digital_Logo-Horizontal_Negativ-hell_transparent.svg?raw';
import horizontalDark from '../../brand-source/MO-Digital_Logo-Horizontal_Primaer-dunkel_transparent.svg?raw';
import stackedLight from '../../brand-source/MO-Digital_Logo-Gestapelt_Negativ-hell_transparent.svg?raw';
import symbolSilver from '../../brand-source/MO-Digital_Symbol_Silber_transparent.svg?raw';
import symbolLight from '../../brand-source/MO-Digital_Symbol_Negativ-hell_transparent.svg?raw';
import symbolDark from '../../brand-source/MO-Digital_Symbol_Primaer-dunkel_transparent.svg?raw';

const files = {
  'horizontal-light': horizontalLight,
  'horizontal-dark': horizontalDark,
  'stacked-light': stackedLight,
  'symbol-silver': symbolSilver,
  'symbol-light': symbolLight,
  'symbol-dark': symbolDark,
} as const;

export type LogoVariant = keyof typeof files;

export function logoSvg(variant: LogoVariant, opts: { label?: string; className?: string } = {}) {
  const raw = files[variant].trim();
  const a11y = opts.label
    ? `role="img" aria-label="${opts.label}"`
    : 'aria-hidden="true" focusable="false"';
  return raw
    .replace(/<svg([^>]*?)\swidth="[^"]*"\sheight="[^"]*"/, '<svg$1')
    .replace('<svg', `<svg ${a11y} class="${opts.className ?? ''}" preserveAspectRatio="xMinYMid meet"`);
}

/** Pfade des Symbols (viewBox 0 0 102 102), unverändert aus der Originaldatei. */
const ds = [...symbolSilver.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]);
export const symbol = {
  viewBox: '0 0 102 102',
  circle: ds[0], // Kreis – „die Idee“
  m: ds[1], // M – linker Strich niedrig, rechter Strich ein Drittel höher
};
