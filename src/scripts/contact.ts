/**
 * Kontakt-Dialog: Name → E-Mail → Unternehmen → Anliegen → Leistungen.
 * Jede Antwort wird zu einer Zeile, die nächste Frage steigt ein; der Kreis springt im Fortschritt weiter.
 * Nach dem Absenden: der Kreis fliegt das M hinauf.
 */
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { dotJourney, hideSymbol } from './ascent';

gsap.registerPlugin(SplitText, ScrollTrigger);

const $ = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) => c.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) => [...c.querySelectorAll<T>(s)];

type Step = {
  el: HTMLElement;
  key: string;
  field?: HTMLInputElement | HTMLTextAreaElement;
  validate: () => boolean;
  summary: () => string;
};

const firstName = (v: string) => {
  const f = v.trim().split(/\s+/)[0] ?? '';
  return f ? f.charAt(0).toLocaleUpperCase('de-DE') + f.slice(1) : '';
};

/* ── Termin direkt buchen (Cal.com, lädt erst nach Klick) */
type CalFn = ((...args: unknown[]) => void) & { q?: unknown[]; ns?: Record<string, unknown>; loaded?: boolean };
function loadCal(origin: string) {
  const w = window as unknown as { Cal?: CalFn };
  if (w.Cal) return w.Cal;
  const script = origin.replace('https://', 'https://app.') + '/embed/embed.js';
  const cal: CalFn = function (...args: unknown[]) {
    if (!cal.loaded) {
      const s = document.createElement('script');
      s.src = script;
      s.async = true;
      document.head.appendChild(s);
      cal.loaded = true;
    }
    cal.q!.push(args);
  } as CalFn;
  cal.q = [];
  cal.ns = {};
  w.Cal = cal;
  cal('init', { origin });
  return cal;
}

type ScrollFn = (el: HTMLElement, offset?: number) => void;

function initBooking(wrap: HTMLElement, getName: () => string, getEmail: () => string, scrollTo: ScrollFn) {
  const book = $<HTMLElement>('[data-book]', wrap);
  const btn = $<HTMLButtonElement>('[data-book-open]', wrap);
  const frame = $<HTMLElement>('[data-book-frame]', wrap);
  if (!book || !btn || !frame) return;
  btn.addEventListener('click', () => {
    const cal = loadCal(book.dataset.calOrigin || 'https://cal.com');
    frame.hidden = false;
    btn.disabled = true;
    btn.setAttribute('aria-expanded', 'true');
    cal('ui', {
      theme: 'dark',
      cssVarsPerTheme: { dark: { 'cal-brand': '#C9C4BA' } },
      hideEventTypeDetails: false,
      layout: 'month_view',
    });
    cal('inline', {
      elementOrSelector: '#cbook-frame',
      calLink: book.dataset.calLink,
      layout: 'month_view',
      config: { name: getName(), email: getEmail(), theme: 'dark' },
    });
    // Kalender sauber unter die Kopfzeile holen, sobald er Höhe hat
    window.setTimeout(() => scrollTo(frame, 32), 350);
  });
}

export function initContact({ reduced, scrollTo }: { reduced: boolean; scrollTo: ScrollFn }) {
  const form = $<HTMLFormElement>('[data-contact-form]');
  if (!form) return;
  const wrap = form.closest<HTMLElement>('[data-cform-wrap]')!;
  const success = $<HTMLElement>('[data-success]', wrap)!;
  const status = $('[data-form-status]', form)!;
  const stepStatus = $('[data-step-status]', form)!;
  const counter = $('[data-step-count]', form)!;
  const pDot = $('[data-progress-dot]', form)!;
  const submit = $<HTMLButtonElement>('[data-submit]', form)!;
  const submitLabel = $('[data-submit-label]', form)!;
  const endpoint = form.dataset.endpoint || '';
  const mail = form.dataset.mailto || 'info@mo-digital.net';
  const val = (n: string) => ((form.elements.namedItem(n) as HTMLInputElement | null)?.value ?? '').trim();

  const stepEl = (k: string) => $<HTMLElement>(`[data-step="${k}"]`, form)!;
  const steps: Step[] = [
    {
      el: stepEl('name'),
      key: 'name',
      field: $('#cf-name', form) as HTMLInputElement,
      validate: () => val('name').length > 1,
      summary: () => val('name'),
    },
    {
      el: stepEl('email'),
      key: 'email',
      field: $('#cf-email', form) as HTMLInputElement,
      validate: () => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val('email')),
      summary: () => val('email'),
    },
    {
      el: stepEl('company'),
      key: 'company',
      field: $('#cf-company', form) as HTMLInputElement,
      validate: () => true,
      summary: () => val('company') || '–',
    },
    {
      el: stepEl('message'),
      key: 'message',
      field: $('#cf-message', form) as HTMLTextAreaElement,
      validate: () => val('message').length > 4,
      summary: () => val('message'),
    },
    {
      el: stepEl('services'),
      key: 'consent',
      validate: () => ($('#cf-consent', form) as HTMLInputElement).checked,
      summary: () => '',
    },
  ];

  /* Fehleranzeige */
  const showError = (s: Step, invalid: boolean) => {
    const input = s.field ?? ($('#cf-consent', form) as HTMLInputElement);
    const err = document.getElementById(`cf-${s.key}-err`);
    input.setAttribute('aria-invalid', String(invalid));
    if (err) {
      err.hidden = !invalid;
      if (invalid) input.setAttribute('aria-describedby', err.id);
      else input.removeAttribute('aria-describedby');
    }
    if (invalid && !reduced) {
      const row = input.closest('.cstep-row') ?? input.closest('.consent');
      if (row) gsap.fromTo(row, { x: 0 }, { keyframes: { x: [-10, 9, -6, 4, 0] }, duration: 0.45, ease: 'power1.out' });
    }
  };

  /* ── Ohne JS-Stepper (oder reduzierte Bewegung) funktioniert das Formular ganz normal. Mit JS: Dialog. */
  form.setAttribute('data-stepper', '');
  let current = 0;

  const moveProgress = (i: number) => {
    counter.textContent = String(i + 1).padStart(2, '0');
    const track = pDot.parentElement!;
    const x = (track.clientWidth - pDot.offsetWidth) * (i / (steps.length - 1));
    if (reduced) return void gsap.set(pDot, { x });
    // Der Kreis springt zum nächsten Schritt
    gsap
      .timeline()
      .to(pDot, { x, duration: 0.6, ease: 'power1.inOut' })
      .to(pDot, { y: -16, duration: 0.3, ease: 'power2.out' }, 0)
      .to(pDot, { y: 0, duration: 0.3, ease: 'power2.in' }, 0.3)
      .to(pDot, { scaleY: 0.7, scaleX: 1.3, duration: 0.07, yoyo: true, repeat: 1, transformOrigin: '50% 100%' });
  };
  window.addEventListener('resize', () => moveProgress(current));

  const revealQuestion = (s: Step) => {
    const q = $<HTMLElement>('[data-q]', s.el);
    const rest = $$('.cstep-row, .chips, .consent, [data-submit]', s.el);
    if (reduced || !q) return;
    const split = SplitText.create(q, { type: 'words', mask: 'words', aria: 'none' });
    gsap.from(split.words, {
      yPercent: 110,
      duration: 0.9,
      stagger: 0.035,
      ease: 'expo.out',
      onComplete: () => split.revert(),
    });
    gsap.from(rest, { y: 24, opacity: 0, duration: 0.8, stagger: 0.06, ease: 'expo.out', delay: 0.15 });
  };

  const activate = (i: number, focus = true, initial = false) => {
    current = i;
    steps.forEach((s, k) => {
      const sum = $<HTMLElement>('[data-sum]', s.el)!;
      if (k < i) {
        s.el.dataset.state = 'done';
        sum.hidden = false;
        $('[data-val]', sum)!.textContent = s.summary();
      } else if (k === i) {
        s.el.dataset.state = 'active';
        if (sum) sum.hidden = true;
      } else {
        delete s.el.dataset.state;
      }
    });
    // Persönliche Ansprache nach dem Namen
    const fn = firstName(val('name'));
    const greet = $<HTMLElement>('[data-greet]', form);
    if (greet) {
      greet.hidden = !fn;
      $('[data-first-name]', greet)!.textContent = fn;
    }
    if (initial) counter.textContent = '01';
    else moveProgress(i);
    const s = steps[i];
    const q = $('[data-q]', s.el)?.textContent?.replace(/\s+/g, ' ').trim();
    stepStatus.textContent = `Schritt ${i + 1} von ${steps.length}: ${q}`;
    if (!initial) {
      revealQuestion(s);
      ScrollTrigger.refresh();
    }
    if (focus) {
      const target = s.field ?? $<HTMLInputElement>('input[type="checkbox"]', s.el);
      target?.focus({ preventScroll: true });
    }
  };

  const next = () => {
    const s = steps[current];
    const ok = s.validate();
    showError(s, !ok);
    if (!ok) return s.field?.focus();
    if (current < steps.length - 1) {
      // Antwort „setzt sich“ als Zeile ab
      const active = $('.cstep-active', s.el);
      if (active && !reduced) {
        gsap.to(active, {
          y: -20,
          opacity: 0,
          duration: 0.3,
          ease: 'power2.in',
          onComplete: () => {
            gsap.set(active, { clearProps: 'all' });
            activate(current + 1);
            const sum = $('[data-sum]', s.el);
            if (sum) gsap.from(sum, { opacity: 0, y: 12, duration: 0.5, ease: 'expo.out' });
          },
        });
      } else activate(current + 1);
    }
  };

  $$('[data-next]', form).forEach((b) => b.addEventListener('click', next));
  steps.forEach((s, i) => {
    s.field?.addEventListener('keydown', (e) => {
      const ke = e as KeyboardEvent;
      if (ke.key !== 'Enter') return;
      if (s.field instanceof HTMLTextAreaElement && !(ke.metaKey || ke.ctrlKey)) return;
      e.preventDefault();
      if (i === current) next();
    });
    s.field?.addEventListener('input', () => {
      if (s.field?.getAttribute('aria-invalid') === 'true' && s.validate()) showError(s, false);
    });
    $('[data-edit]', s.el)?.addEventListener('click', () => activate(i));
  });
  $('#cf-consent', form)?.addEventListener('change', () => {
    if (steps[4].validate()) showError(steps[4], false);
  });

  activate(0, false, true);
  initBooking(wrap, () => val('name'), () => val('email'), scrollTo);

  /* ── Absenden */
  const showSuccess = (viaMail: boolean) => {
    const fn = firstName(val('name'));
    $('[data-success-name]', success)!.textContent = fn ? `, ${fn}` : '';
    if (viaMail) {
      $('[data-success-kicker]', success)!.textContent = 'Fast geschafft';
      $('[data-success-text]', success)!.textContent =
        'Dein E-Mail-Programm hat sich geöffnet – nur noch auf Senden klicken. Ich melde mich innerhalb von 24 Stunden.';
    }
    const show = () => {
      form.hidden = true;
      success.hidden = false;
      success.focus({ preventScroll: true });
      scrollTo(success, 120);
      if (reduced) return;
      const svg = $<SVGSVGElement>('svg', success)!;
      const s = hideSymbol(svg);
      gsap.set(s.dot, { scale: 1, opacity: 0 });
      const title = $('[data-success-title]', success)!;
      const split = SplitText.create(title, { type: 'chars', mask: 'chars', aria: 'none' });
      gsap
        .timeline()
        .from($$('[data-success-kicker], [data-success-line], [data-success-note]', success), {
          opacity: 0,
          y: 24,
          duration: 0.9,
          stagger: 0.12,
          ease: 'expo.out',
        })
        .from(split.chars, { yPercent: 110, duration: 0.9, stagger: 0.03, ease: 'expo.out' }, 0.05)
        .to(s.left, { scaleY: 1, duration: 0.45, ease: 'power3.inOut' }, 0.1)
        .to(s.v, { strokeDashoffset: 0, duration: 0.5, ease: 'power2.inOut' }, '-=0.1')
        .to(s.right, { scaleY: 1, duration: 0.7, ease: 'expo.out' }, '-=0.1')
        .add(dotJourney(s.dot), '-=0.35');
    };
    if (reduced) return show();
    gsap.to(form, { opacity: 0, y: -24, duration: 0.45, ease: 'power2.in', onComplete: show });
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    // Alle Schritte prüfen (falls jemand über „Ändern“ zurückgesprungen ist)
    for (let i = 0; i < steps.length; i++) {
      if (!steps[i].validate()) {
        if (i !== current) activate(i);
        showError(steps[i], true);
        return;
      }
    }
    const data = new FormData(form);
    if (String(data.get('website') || '')) return; // Honeypot

    if (!endpoint) {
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
      showSuccess(true);
      return;
    }

    // Web3Forms: Betreff mit Namen, „Antworten“ geht direkt an die anfragende Person
    if (data.has('access_key')) {
      data.set('subject', `Neue Anfrage von ${data.get('name')}${data.get('company') ? ' (' + data.get('company') + ')' : ''}`);
      data.set('from_name', `${data.get('name')} über mo-digital.net`);
      data.set('replyto', String(data.get('email')));
      data.delete('website');
    }

    submit.setAttribute('aria-busy', 'true');
    submit.disabled = true;
    submitLabel.textContent = 'Wird gesendet';
    try {
      const res = await fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(String(res.status));
      showSuccess(false);
    } catch {
      status.innerHTML = `Das hat leider nicht geklappt. Schreib mir gern direkt an <a class="link" href="mailto:${mail}">${mail}</a>.`;
      submitLabel.textContent = 'Erneut senden';
      submit.disabled = false;
    } finally {
      submit.removeAttribute('aria-busy');
    }
  });
}
