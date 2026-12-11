import { useEffect, useRef, useState } from 'react';

interface UseRevealOptions {
  /** Intersection threshold (0..1). Defaults to 0.08 */
  threshold?: number;
  /** Root margin to trigger slightly before full entry */
  rootMargin?: string;
  /** Optional stagger delay in milliseconds */
  delayMs?: number;
}

/**
 * Lightweight IntersectionObserver scroll-reveal hook.
 * Progressively enhances elements from `opacity-0 translate-y-5` to
 * `opacity-100 translate-y-0` while guaranteeing content is never stuck hidden
 * if JS delays, reduced motion is enabled, or IntersectionObserver is unsupported.
 */
export function useReveal<T extends HTMLElement = HTMLDivElement>(
  options: UseRevealOptions = {},
) {
  const { threshold = 0.08, rootMargin = '0px 0px -36px 0px', delayMs = 0 } = options;
  const ref = useRef<T>(null);
  const [isVisible, setIsVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    if (typeof window.IntersectionObserver === 'undefined') return true;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (isVisible) return;
    const node = ref.current;
    if (!node) {
      setIsVisible(true);
      return;
    }

    // Reveal immediately if already within or above the viewport on mount
    const rect = node.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.96) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold, rootMargin },
    );

    observer.observe(node);

    // Failsafe guarantee: never leave content permanently invisible if observer stalls
    const failsafeTimer = window.setTimeout(() => {
      setIsVisible(true);
      observer.disconnect();
    }, 1800);

    return () => {
      window.clearTimeout(failsafeTimer);
      observer.disconnect();
    };
  }, [isVisible, threshold, rootMargin]);

  const revealClassName = `transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[opacity,transform] ${
    isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
  }`;

  const revealStyle = delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined;

  return {
    ref,
    isVisible,
    revealClassName,
    revealStyle,
  };
}
