import React, { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { getLenisInstance, setLenisInstance, smoothScrollToId } from '../utils/smoothScroll';

gsap.registerPlugin(ScrollTrigger);

interface SmoothScrollProviderProps {
  isPaused?: boolean;
  children: React.ReactNode;
}

/**
 * Mounts Lenis inertial smooth scrolling tightly synchronized with GSAP ScrollTrigger
 * via gsap.ticker, automatically recalculates ScrollTrigger on layout/font changes,
 * intercepts internal hash links, and pauses cleanly when modals open.
 */
export const SmoothScrollProvider: React.FC<SmoothScrollProviderProps> = ({
  isPaused = false,
  children,
}) => {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.5,
      autoRaf: false,
    });

    setLenisInstance(lenis);

    const handleLenisScroll = () => {
      ScrollTrigger.update();
    };
    lenis.on('scroll', handleLenisScroll);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Intercept internal hash links (e.g., #fitur, #skill-ai, #playground, #faq)
    const handleAnchorClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const targetId = href.slice(1);
      if (!document.getElementById(targetId)) return;

      event.preventDefault();
      smoothScrollToId(targetId, -16);
      window.history.replaceState(null, '', href);
    };

    document.addEventListener('click', handleAnchorClick);

    // Keep Lenis & ScrollTrigger synced whenever dynamic content (accordions, "Lihat Semua", tabs) resizes the page
    let refreshTimer: number | null = null;
    const scheduleRefresh = () => {
      if (refreshTimer !== null) {
        window.clearTimeout(refreshTimer);
      }
      refreshTimer = window.setTimeout(() => {
        lenis.resize();
        ScrollTrigger.refresh();
        refreshTimer = null;
      }, 120);
    };

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            scheduleRefresh();
          })
        : null;

    if (resizeObserver) {
      resizeObserver.observe(document.body);
    }

    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        scheduleRefresh();
      });
    }

    const initialRefresh = window.setTimeout(() => {
      lenis.resize();
      ScrollTrigger.refresh();
    }, 220);

    return () => {
      window.clearTimeout(initialRefresh);
      if (refreshTimer !== null) {
        window.clearTimeout(refreshTimer);
      }
      resizeObserver?.disconnect();
      document.removeEventListener('click', handleAnchorClick);
      gsap.ticker.remove(tick);
      lenis.off('scroll', handleLenisScroll);
      lenis.destroy();
      setLenisInstance(null);
    };
  }, []);

  useEffect(() => {
    const lenis = getLenisInstance();
    if (!lenis) return;
    if (isPaused) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [isPaused]);

  return <>{children}</>;
};
