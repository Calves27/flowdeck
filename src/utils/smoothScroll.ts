import type Lenis from 'lenis';

let activeLenis: Lenis | null = null;

export function setLenisInstance(instance: Lenis | null): void {
  activeLenis = instance;
}

export function getLenisInstance(): Lenis | null {
  return activeLenis;
}

/**
 * Smoothly scrolls to a DOM element ID via Lenis when active,
 * falling back to native scrollIntoView if reduced motion is enabled.
 */
export function smoothScrollToId(id: string, offset = -16): void {
  const cleanId = id.replace(/^#/, '');
  const target = document.getElementById(cleanId);
  if (!target) return;

  if (activeLenis) {
    activeLenis.scrollTo(target, {
      offset,
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    return;
  }

  target.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
