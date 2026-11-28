import { motion, useReducedMotion } from 'framer-motion';
import { useMemo } from 'react';

interface Petal {
  id: number;
  left: number;
  delay: number;
  duration: number;
  size: number;
  color: string;
  drift: number;
  rotate: number;
}

const PETAL_COLORS = [
  'rgba(229, 149, 64, 0.45)',  // Marigold
  'rgba(184, 93, 67, 0.35)',   // Terracotta rose
  'rgba(242, 216, 202, 0.65)', // Soft peach
  'rgba(122, 35, 46, 0.25)',   // Muted burgundy petal
];

export function FloatingPetals({ count = 12 }: { count?: number }) {
  const prefersReduced = useReducedMotion();

  const petals = useMemo<Petal[]>(() => {
    return Array.from({ length: count }).map((_, i) => ({
      id: i,
      left: (i * 100) / count + (i % 3) * 3,
      delay: (i * 1.1) % 8,
      duration: 11 + (i % 5) * 2.5,
      size: 10 + (i % 4) * 4,
      color: PETAL_COLORS[i % PETAL_COLORS.length],
      drift: (i % 2 === 0 ? 1 : -1) * (18 + (i % 3) * 14),
      rotate: (i * 47) % 360,
    }));
  }, [count]);

  if (prefersReduced) return null;

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-10" aria-hidden="true">
      {petals.map((petal) => (
        <motion.div
          key={petal.id}
          initial={{
            y: -30,
            x: 0,
            opacity: 0,
            rotate: petal.rotate,
          }}
          animate={{
            y: ['0vh', '105vh'],
            x: [0, petal.drift, -petal.drift * 0.5, petal.drift * 0.6],
            opacity: [0, 0.75, 0.75, 0],
            rotate: [petal.rotate, petal.rotate + 180],
          }}
          transition={{
            duration: petal.duration,
            delay: petal.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
          style={{
            position: 'absolute',
            left: `${petal.left}%`,
            width: petal.size,
            height: petal.size * 1.25,
            backgroundColor: petal.color,
            borderRadius: '70% 30% 65% 35% / 60% 40% 60% 40%',
            boxShadow: '0 1px 4px rgba(122, 35, 46, 0.08)',
          }}
        />
      ))}
    </div>
  );
}

