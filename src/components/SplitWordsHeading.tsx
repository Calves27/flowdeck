import React, { useLayoutEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { tokenizeTextSegments } from '../utils/splitText';

gsap.registerPlugin(ScrollTrigger);

export interface HeadingSegment {
  type?: 'text' | 'break' | 'node';
  text?: string;
  node?: React.ReactNode;
  className?: string;
}

interface SplitWordsHeadingProps {
  as?: 'h1' | 'h2' | 'h3';
  id?: string;
  className?: string;
  segments: HeadingSegment[];
  /**
   * When true (e.g. Hero H1), animates immediately on mount instead of waiting for ScrollTrigger.
   */
  triggerOnMount?: boolean;
  delay?: number;
  stagger?: number;
  duration?: number;
}

/**
 * GSAP + ScrollTrigger editorial heading that reveals smoothly word-by-word
 * out of a descender-safe vertical clip mask when scrolled into view,
 * preserving italic Instrument Serif spans and inline nodes.
 */
export const SplitWordsHeading: React.FC<SplitWordsHeadingProps> = ({
  as = 'h2',
  id,
  className = '',
  segments,
  triggerOnMount = false,
  delay = 0,
  stagger = 0.068,
  duration = 0.74,
}) => {
  const headingRef = useRef<HTMLHeadingElement>(null);

  const tokens = useMemo(() => tokenizeTextSegments(segments), [segments]);

  useLayoutEffect(() => {
    const el = headingRef.current;
    if (!el) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const wordEls = el.querySelectorAll<HTMLElement>('.gsap-split-word');
    if (wordEls.length === 0) return;

    if (prefersReducedMotion) {
      gsap.set(wordEls, { yPercent: 0, opacity: 1, rotateZ: 0 });
      el.dataset.splitRevealed = 'true';
      return;
    }

    const ctx = gsap.context(() => {
      if (triggerOnMount) {
        gsap.fromTo(
          wordEls,
          { yPercent: 115, opacity: 0, rotateZ: 1.6 },
          {
            yPercent: 0,
            opacity: 1,
            rotateZ: 0,
            duration,
            delay,
            stagger,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            onComplete: () => {
              el.dataset.splitRevealed = 'true';
            },
          },
        );
      } else {
        gsap.fromTo(
          wordEls,
          { yPercent: 115, opacity: 0, rotateZ: 1.6 },
          {
            yPercent: 0,
            opacity: 1,
            rotateZ: 0,
            duration,
            delay,
            stagger,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            onComplete: () => {
              el.dataset.splitRevealed = 'true';
            },
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              end: 'bottom 20%',
              toggleActions: 'play none none none',
              once: true,
              invalidateOnRefresh: true,
            },
          },
        );
      }
    }, headingRef);

    return () => {
      ctx.revert();
    };
  }, [triggerOnMount, delay, stagger, duration, tokens.length]);

  const Tag = as;

  return (
    <Tag
      ref={headingRef}
      id={id}
      data-split-heading="gsap"
      className={className}
    >
      {tokens.map((item) => {
        if (item.kind === 'break') {
          return <br key={item.id} />;
        }

        if (item.kind === 'node') {
          const seg = segments[item.segmentIndex];
          return (
            <React.Fragment key={item.id}>
              <span className="inline-block overflow-hidden align-middle">
                <span
                  className={`gsap-split-word inline-flex will-change-transform ${seg.className ?? ''}`}
                >
                  {seg.node}
                </span>
              </span>
              {item.trailingSpace ? ' ' : null}
            </React.Fragment>
          );
        }

        const { token } = item;
        return (
          <React.Fragment key={token.id}>
            <span className="inline-block overflow-hidden align-bottom pb-[0.14em] -mb-[0.14em] px-[0.02em] -mx-[0.02em]">
              <span
                className={`gsap-split-word inline-block will-change-transform ${token.className ?? ''}`}
              >
                {token.word}
              </span>
            </span>
            {token.trailingSpace ? ' ' : null}
          </React.Fragment>
        );
      })}
    </Tag>
  );
};
