import { motion } from 'framer-motion';

interface TreasureVaultProps {
  isUnlocked: boolean;
  isTrembling: boolean;
  isTrapped: boolean;
  code: string;
  revealCode: boolean;
  size?: 'hero' | 'compact';
}

export function TreasureVault({
  isUnlocked,
  isTrembling,
  isTrapped,
  code,
  revealCode,
  size = 'compact',
}: TreasureVaultProps) {
  const isHero = size === 'hero';
  const dimClass = isHero
    ? 'w-52 h-48 sm:w-60 sm:h-56'
    : 'w-28 h-24 sm:w-32 sm:h-28';

  const shakeAnim = isTrapped
    ? { x: [0, -6, 6, -5, 5, -2, 0], rotate: [0, -2, 2, -1, 1, 0] }
    : isTrembling && !isUnlocked
      ? { x: [0, -2, 2, -2, 0] }
      : { x: 0, rotate: 0 };

  return (
    <div className={`relative flex items-center justify-center select-none ${dimClass}`}>
      {/* Radiant Treasure Glow */}
      <motion.div
        aria-hidden="true"
        animate={
          isUnlocked
            ? { scale: [0.95, 1.28, 1.05], opacity: [0.6, 0.95, 0.7] }
            : isTrapped
              ? { scale: [0.95, 1.15, 0.95], opacity: [0.45, 0.8, 0.45] }
              : { scale: [0.96, 1.04, 0.96], opacity: [0.22, 0.35, 0.22] }
        }
        transition={{ duration: isUnlocked ? 1.8 : 2.8, repeat: Infinity }}
        className="absolute inset-0 rounded-full blur-2xl"
        style={{
          background: isUnlocked
            ? 'radial-gradient(circle, rgba(250,204,21,0.7) 0%, rgba(16,185,129,0.35) 48%, transparent 74%)'
            : isTrapped
              ? 'radial-gradient(circle, rgba(239,68,68,0.6) 0%, rgba(168,85,247,0.3) 50%, transparent 75%)'
              : 'radial-gradient(circle, rgba(250,204,21,0.3) 0%, rgba(124,58,237,0.22) 55%, transparent 75%)',
        }}
      />

      <motion.svg
        viewBox="0 0 200 180"
        className="relative z-10 h-full w-full overflow-visible drop-shadow-[0_14px_26px_rgba(0,0,0,0.6)]"
        animate={shakeAnim}
        transition={{
          duration: isTrapped ? 0.5 : 0.35,
          repeat: isTrembling && !isUnlocked ? Infinity : 0,
          repeatDelay: isTrembling ? 0.45 : 0,
        }}
        role="img"
        aria-label={isUnlocked ? 'Treasure vault unlocked' : 'Locked treasure vault'}
      >
        <defs>
          <linearGradient id="chestWood" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#4A2768" />
            <stop offset="100%" stopColor="#1E102E" />
          </linearGradient>
          <linearGradient id="goldTrim" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="50%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
          <linearGradient id="treasureBeam" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#FACC15" stopOpacity="0.85" />
            <stop offset="60%" stopColor="#10B981" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#FEF08A" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Ground Shadow */}
        <ellipse cx="100" cy="158" rx="68" ry="10" fill="rgba(0,0,0,0.48)" />

        {/* Radiant Light Beam when unlocked */}
        {isUnlocked && (
          <motion.polygon
            points="44,92 156,92 184,4 16,4"
            fill="url(#treasureBeam)"
            initial={{ opacity: 0, scaleY: 0.2 }}
            animate={{ opacity: [0.65, 1, 0.72], scaleY: 1 }}
            transition={{ duration: 0.5 }}
            style={{ transformOrigin: '100px 92px' }}
          />
        )}

        {/* Base Vault Body */}
        <rect
          x="34"
          y="88"
          width="132"
          height="66"
          rx="10"
          fill="url(#chestWood)"
          stroke="url(#goldTrim)"
          strokeWidth="5"
        />

        {/* Vertical gold straps */}
        <rect x="52" y="88" width="12" height="66" fill="url(#goldTrim)" opacity="0.92" />
        <rect x="136" y="88" width="12" height="66" fill="url(#goldTrim)" opacity="0.92" />

        {/* Treasure Pile & Gems visible when open */}
        {isUnlocked && (
          <motion.g
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <ellipse cx="100" cy="88" rx="52" ry="13" fill="#FACC15" />
            <circle cx="76" cy="82" r="8" fill="#FDE047" stroke="#B45309" strokeWidth="1.5" />
            <circle cx="94" cy="78" r="9" fill="#FACC15" stroke="#B45309" strokeWidth="1.5" />
            <circle cx="112" cy="80" r="8.5" fill="#FDE047" stroke="#B45309" strokeWidth="1.5" />
            <circle cx="128" cy="84" r="7.5" fill="#FACC15" stroke="#B45309" strokeWidth="1.5" />
            {/* Sparkling Emerald Gem */}
            <polygon points="100,56 112,72 100,86 88,72" fill="#10B981" stroke="#A7F3D0" strokeWidth="2" />
            <motion.circle
              cx="70"
              cy="46"
              r="3.5"
              fill="#FEF08A"
              animate={{ y: [0, -14, 0], opacity: [0, 1, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
            <motion.circle
              cx="134"
              cy="42"
              r="3"
              fill="#34D399"
              animate={{ y: [0, -16, 0], opacity: [0, 1, 0] }}
              transition={{ duration: 1.8, delay: 0.4, repeat: Infinity }}
            />
          </motion.g>
        )}

        {/* Vault Lid (Swings open when unlocked) */}
        <motion.g
          style={{ transformOrigin: '36px 88px' }}
          animate={
            isUnlocked
              ? { rotate: -34, y: -12 }
              : isTrembling
                ? { rotate: [0, -1.5, 1.5, 0] }
                : { rotate: 0, y: 0 }
          }
          transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
        >
          <path
            d="M 32 90 L 32 62 C 32 42, 168 42, 168 62 L 168 90 Z"
            fill="url(#chestWood)"
            stroke="url(#goldTrim)"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <rect x="52" y="49" width="12" height="41" fill="url(#goldTrim)" opacity="0.92" />
          <rect x="136" y="49" width="12" height="41" fill="url(#goldTrim)" opacity="0.92" />
        </motion.g>

        {/* Center Lock Plate & Code Display */}
        <rect
          x="74"
          y="99"
          width="52"
          height="38"
          rx="9"
          fill="#120B1F"
          stroke={isUnlocked ? '#10B981' : isTrapped ? '#EF4444' : '#FACC15'}
          strokeWidth="3"
        />

        {/* Rotating Outer Rune Ring when locked */}
        {!isUnlocked && (
          <motion.circle
            cx="100"
            cy="118"
            r="14"
            fill="none"
            stroke={isTrapped ? '#EF4444' : '#FF6B1A'}
            strokeWidth="1.5"
            strokeDasharray="4 4"
            animate={{ rotate: 360 }}
            transition={{ duration: isTrapped ? 2.2 : 12, repeat: Infinity, ease: 'linear' }}
            style={{ transformOrigin: '100px 118px' }}
            opacity="0.7"
          />
        )}

        <text
          x="100"
          y="123"
          textAnchor="middle"
          fill={isUnlocked ? '#34D399' : isTrapped ? '#FCA5A5' : '#FEF08A'}
          fontFamily="JetBrains Mono, monospace"
          fontWeight="700"
          fontSize="13"
          letterSpacing="1.5"
        >
          {isUnlocked || revealCode ? code : '????'}
        </text>
      </motion.svg>
    </div>
  );
}
