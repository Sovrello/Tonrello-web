import gsap from 'gsap';

const FULL_MOTION = '(prefers-reduced-motion: no-preference)';

function queryAll(root: ParentNode, selector: string): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(selector));
}

/**
 * Runs GSAP animations inside a scoped MatchMedia container so reduced-motion
 * preferences and React unmounts revert all tweens automatically.
 */
export function runReducedMotionScope(
  scope: Element | null,
  setup: (api: { gsap: typeof gsap }) => void | (() => void),
  fallback?: (api: { gsap: typeof gsap }) => void,
): () => void {
  if (typeof window === 'undefined') return () => undefined;
  const mm = gsap.matchMedia(scope ?? undefined);
  mm.add(FULL_MOTION, () => setup({ gsap }));
  if (fallback) {
    mm.add('(prefers-reduced-motion: reduce)', () => fallback({ gsap }));
  }
  return () => mm.revert();
}

/**
 * Subtle tactile feedback on discrete UI interactions (scene switches, presets).
 */
export function pulseElement(el: Element | null, scale = 1.03): void {
  if (!el || typeof window === 'undefined') return;
  if (!window.matchMedia(FULL_MOTION).matches) return;
  gsap.fromTo(
    el,
    { scale },
    { scale: 1, duration: 0.36, ease: 'power2.out', overwrite: 'auto', clearProps: 'transform' },
  );
}

/**
 * Site-wide progressive GSAP entrance and tactile press micro-interactions
 * for Astro-rendered pages and shells.
 */
export function animatePageShell(root: ParentNode = document): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return () => undefined;

  const mm = gsap.matchMedia();
  mm.add(FULL_MOTION, () => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    const header = queryAll(root, '.site-header');
    if (header.length) {
      tl.from(header, { y: -10, opacity: 0, duration: 0.45, clearProps: 'transform,opacity' }, 0);
    }

    const hero = queryAll(root, '.page > .eyebrow, .page > h1, .page > .lede');
    if (hero.length) {
      tl.from(hero, { y: 18, opacity: 0, duration: 0.62, stagger: 0.075, clearProps: 'transform,opacity' }, 0.06);
    }

    const cards = queryAll(root, '.page > .card-grid .product-card');
    if (cards.length) {
      tl.from(
        cards,
        { y: 22, scale: 0.985, opacity: 0, duration: 0.56, stagger: 0.06, clearProps: 'transform,opacity' },
        0.16,
      );
    }

    const interactive = queryAll(root, '.page > .panel, .page > .studio');
    if (interactive.length) {
      tl.from(interactive, { y: 16, opacity: 0, duration: 0.54, clearProps: 'transform,opacity' }, 0.14);
    }

    const trailing = queryAll(root, '.page > .copy, .site-footer');
    if (trailing.length) {
      tl.from(trailing, { y: 10, opacity: 0, duration: 0.48, stagger: 0.06, clearProps: 'transform,opacity' }, 0.22);
    }

    const pressables = queryAll(root, '.tool-button, .product-card');
    const cleanups: Array<() => void> = [];
    for (const el of pressables) {
      const onDown = () => {
        if (el.matches(':disabled')) return;
        gsap.to(el, { scale: 0.975, duration: 0.12, ease: 'power2.out', overwrite: 'auto' });
      };
      const onUp = () => {
        gsap.to(el, { scale: 1, duration: 0.28, ease: 'power2.out', overwrite: 'auto', clearProps: 'transform' });
      };
      el.addEventListener('pointerdown', onDown);
      el.addEventListener('pointerup', onUp);
      el.addEventListener('pointerleave', onUp);
      el.addEventListener('pointercancel', onUp);
      cleanups.push(() => {
        el.removeEventListener('pointerdown', onDown);
        el.removeEventListener('pointerup', onUp);
        el.removeEventListener('pointerleave', onUp);
        el.removeEventListener('pointercancel', onUp);
      });
    }

    return () => {
      for (const fn of cleanups) fn();
    };
  });

  return () => mm.revert();
}
