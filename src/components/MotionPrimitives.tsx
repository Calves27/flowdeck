import React from 'react';
import { motion, useScroll, useSpring } from 'motion/react';

export const EASE_EDITORIAL = [0.16, 1, 0.3, 1] as const;

export const SPRING_CARD = {
  type: 'spring',
  stiffness: 340,
  damping: 25,
  mass: 0.85,
} as const;

/**
 * Hairline electric-lime scroll progress bar pinned to the top viewport edge.
 */
export const ScrollProgressBar: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="pointer-events-none fixed top-0 right-0 left-0 z-50 h-[3px] origin-left bg-[#D4FF33] shadow-[0_0_12px_rgba(212,255,51,0.65)]"
    />
  );
};

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

/**
 * Motion scroll-triggered entrance reveal using GPU-friendly transform & opacity.
 */
export const Reveal: React.FC<RevealProps> = ({
  children,
  className = '',
  delay = 0,
  y = 24,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.56, delay, ease: EASE_EDITORIAL }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface StaggerGroupProps {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
}

export const StaggerGroup: React.FC<StaggerGroupProps> = ({
  children,
  className = '',
  stagger = 0.09,
}) => {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface StaggerItemProps {
  children: React.ReactNode;
  className?: string;
  hoverLift?: boolean;
}

export const StaggerItem: React.FC<StaggerItemProps> = ({
  children,
  className = '',
  hoverLift = false,
}) => {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 30, scale: 0.965 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.58, ease: EASE_EDITORIAL },
        },
      }}
      whileHover={
        hoverLift
          ? {
              y: -7,
              scale: 1.015,
              transition: SPRING_CARD,
            }
          : undefined
      }
      whileTap={hoverLift ? { scale: 0.99 } : undefined}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface MotionCardProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  hoverY?: number;
  hoverScale?: number;
  dataTestId?: string;
}

/**
 * Motion-powered editorial card with smooth viewport entrance and spring hover elevation.
 */
export const MotionCard: React.FC<MotionCardProps> = ({
  children,
  className = '',
  delay = 0,
  hoverY = -5,
  hoverScale = 1.01,
  dataTestId,
}) => {
  return (
    <motion.div
      data-testid={dataTestId}
      initial={{ opacity: 0, y: 26, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.54, delay, ease: EASE_EDITORIAL }}
      whileHover={{
        y: hoverY,
        scale: hoverScale,
        transition: SPRING_CARD,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
