import { motion } from 'framer-motion';

interface VictoryConfettiProps {
  active: boolean;
}

const PIECES = Array.from({ length: 30 }, (_, i) => {
  const angle = (i / 30) * Math.PI * 2;
  const dist = 120 + (i % 5) * 48;
  const colors = ['#FACC15', '#FF6B1A', '#10B981', '#F43F5E', '#A855F7', '#FEF08A'];
  return {
    id: i,
    x: Math.cos(angle) * dist,
    y: Math.sin(angle) * dist - 80,
    rotate: (i % 2 === 0 ? 1 : -1) * (180 + i * 23),
    color: colors[i % colors.length],
    size: 6 + (i % 4) * 3,
    delay: (i % 6) * 0.04,
  };
});

export function VictoryConfetti({ active }: VictoryConfettiProps) {
  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
    >
      {PIECES.map((piece) => (
        <motion.span
          key={piece.id}
          initial={{ x: 0, y: 0, opacity: 1, scale: 0.4, rotate: 0 }}
          animate={{
            x: piece.x,
            y: [0, piece.y, piece.y + 340],
            opacity: [1, 1, 0],
            scale: [0.5, 1.15, 0.8],
            rotate: piece.rotate,
          }}
          transition={{
            duration: 2.1,
            delay: piece.delay,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="absolute rounded-sm"
          style={{
            width: `${piece.size}px`,
            height: `${piece.size * 0.65}px`,
            backgroundColor: piece.color,
            boxShadow: `0 0 8px ${piece.color}`,
          }}
        />
      ))}
    </div>
  );
}
