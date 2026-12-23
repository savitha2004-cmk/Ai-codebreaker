import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { getSkinById, type DragonSkinId } from '../game/levels';
import type { DragonMood } from '../utils/dragonQuotes';

interface DragonMascotProps {
  mood: DragonMood;
  skinId?: DragonSkinId;
  size?: 'hero' | 'compact';
  className?: string;
}

export function DragonMascot({
  mood,
  skinId = 'ember',
  size = 'compact',
  className = '',
}: DragonMascotProps) {
  const [isBlinking, setIsBlinking] = useState(false);
  const skin = getSkinById(skinId);

  // Natural periodic eye blinking during calm/active moods
  useEffect(() => {
    if (mood === 'celebrating') return;
    const interval = setInterval(() => {
      setIsBlinking(true);
      const closeTimer = setTimeout(() => setIsBlinking(false), 150);
      return () => clearTimeout(closeTimer);
    }, mood === 'furious' ? 2800 : 3900);
    return () => clearInterval(interval);
  }, [mood]);

  const isHero = size === 'hero';
  const dimClass = isHero
    ? 'w-52 h-52 sm:w-64 sm:h-64'
    : 'w-28 h-28 sm:w-32 sm:h-32';

  const bodyBounce =
    mood === 'celebrating'
      ? { y: [0, -14, 0, -9, 0], rotate: [0, -3, 3, -2, 0] }
      : mood === 'furious'
        ? { x: [0, -3, 3, -3, 2, 0], y: [0, -2, 0] }
        : mood === 'booster'
          ? { y: [0, -8, 0], scale: [1, 1.04, 1] }
          : mood === 'excited'
            ? { y: [0, -5, 0], rotate: [0, 1.5, 0] }
            : mood === 'confused'
              ? { rotate: [0, -5, -4, -5], y: [0, -2, 0] }
              : { y: [0, -3, 0] };

  const bodyTransition =
    mood === 'furious'
      ? { duration: 0.45, repeat: Infinity, repeatDelay: 0.9 }
      : mood === 'celebrating'
        ? { duration: 0.9, repeat: Infinity, ease: 'easeInOut' as const }
        : mood === 'booster'
          ? { duration: 0.55, repeat: Infinity, ease: 'easeInOut' as const }
          : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' as const };

  const primaryColor =
    mood === 'celebrating'
      ? '#10B981'
      : mood === 'furious'
        ? '#DC2626'
        : skin.bodyMid;

  const bellyColor = mood === 'furious' ? '#FDBA74' : skin.belly;
  const spineColor = mood === 'celebrating' ? '#34D399' : skin.spine;
  const wingTopColor = mood === 'celebrating' ? '#FEF08A' : skin.wingTop;
  const wingDarkColor = mood === 'celebrating' ? '#059669' : skin.wingDark;
  const topGradColor =
    mood === 'celebrating' ? '#34D399' : mood === 'furious' ? '#EF4444' : skin.bodyTop;
  const darkGradColor =
    mood === 'celebrating' ? '#047857' : mood === 'furious' ? '#7F1D1D' : skin.bodyDark;

  const showFlames =
    mood === 'booster' || mood === 'furious' || mood === 'celebrating' || mood === 'excited';

  return (
    <div className={`relative flex items-center justify-center select-none ${dimClass} ${className}`}>
      {/* Radiant Booster / Celebration Aura */}
      <motion.div
        aria-hidden="true"
        animate={
          mood === 'booster'
            ? { scale: [0.95, 1.18, 0.95], opacity: [0.45, 0.85, 0.45] }
            : mood === 'celebrating'
              ? { scale: [0.95, 1.15, 0.95], opacity: [0.4, 0.75, 0.4] }
              : mood === 'furious'
                ? { scale: [0.96, 1.12, 0.96], opacity: [0.4, 0.7, 0.4] }
                : { scale: [0.96, 1.04, 0.96], opacity: [0.22, 0.34, 0.22] }
        }
        transition={{ duration: mood === 'booster' ? 0.7 : 2.8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-2 rounded-full blur-2xl"
        style={{
          background:
            mood === 'celebrating'
              ? 'radial-gradient(circle, rgba(16,185,129,0.55) 0%, rgba(250,204,21,0.3) 45%, transparent 72%)'
              : mood === 'furious'
                ? 'radial-gradient(circle, rgba(239,68,68,0.65) 0%, rgba(255,107,26,0.3) 50%, transparent 72%)'
                : `radial-gradient(circle, ${skin.aura} 0%, rgba(168,85,247,0.22) 55%, transparent 75%)`,
        }}
      />

      <motion.svg
        viewBox="0 0 200 200"
        className="relative z-10 h-full w-full overflow-visible drop-shadow-[0_14px_24px_rgba(0,0,0,0.55)]"
        animate={bodyBounce}
        transition={bodyTransition}
        role="img"
        aria-label={`${skin.name} mascot currently ${mood}`}
      >
        <defs>
          <linearGradient id={`dragonBody-${skin.id}-${mood}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={topGradColor} />
            <stop offset="55%" stopColor={primaryColor} />
            <stop offset="100%" stopColor={darkGradColor} />
          </linearGradient>
          <linearGradient id={`dragonWing-${skin.id}-${mood}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={wingTopColor} stopOpacity="0.92" />
            <stop offset="100%" stopColor={wingDarkColor} />
          </linearGradient>
          <linearGradient id="flameGrad" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="45%" stopColor="#FF8A1F" />
            <stop offset="100%" stopColor="#EF4444" stopOpacity="0.1" />
          </linearGradient>
        </defs>

        {/* Ground contact shadow */}
        <ellipse cx="100" cy="176" rx="44" ry="8" fill="rgba(0,0,0,0.42)" />

        {/* Wagging Tail */}
        <motion.g
          style={{ transformOrigin: '66px 142px' }}
          animate={
            mood === 'booster' || mood === 'celebrating'
              ? { rotate: [-14, 16, -14] }
              : { rotate: [-7, 9, -7] }
          }
          transition={{
            duration: mood === 'booster' ? 0.4 : 1.7,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <path
            d="M 68 142 C 42 142, 28 124, 34 102 C 40 112, 48 120, 68 124 Z"
            fill={`url(#dragonBody-${skin.id}-${mood})`}
            stroke="#3B0D0C"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Tail flame tip */}
          <motion.path
            d="M 33 104 C 24 94, 29 82, 37 89 C 40 80, 48 92, 38 103 Z"
            fill={mood === 'celebrating' ? '#34D399' : '#FACC15'}
            animate={{ scale: [0.9, 1.2, 0.9], opacity: [0.85, 1, 0.85] }}
            transition={{ duration: 0.45, repeat: Infinity }}
            style={{ transformOrigin: '35px 98px' }}
          />
        </motion.g>

        {/* Left & Right Wings */}
        <motion.g
          style={{ transformOrigin: '80px 105px' }}
          animate={
            mood === 'booster' || mood === 'celebrating'
              ? { rotate: [-18, 12, -18] }
              : { rotate: [-5, 4, -5] }
          }
          transition={{
            duration: mood === 'booster' ? 0.3 : 1.9,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <path
            d="M 76 106 L 34 72 L 46 98 L 28 104 L 54 118 L 76 120 Z"
            fill={`url(#dragonWing-${skin.id}-${mood})`}
            stroke="#3B0D0C"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </motion.g>

        <motion.g
          style={{ transformOrigin: '124px 105px' }}
          animate={
            mood === 'booster' || mood === 'celebrating'
              ? { rotate: [18, -12, 18] }
              : { rotate: [5, -4, 5] }
          }
          transition={{
            duration: mood === 'booster' ? 0.3 : 1.9,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <path
            d="M 124 106 L 166 72 L 154 98 L 172 104 L 146 118 L 124 120 Z"
            fill={`url(#dragonWing-${skin.id}-${mood})`}
            stroke="#3B0D0C"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </motion.g>

        {/* Back Dorsal Spines */}
        <path
          d="M 88 52 L 94 34 L 100 50 Z M 102 52 L 109 36 L 114 54 Z M 74 62 L 73 45 L 84 56 Z"
          fill={spineColor}
          stroke="#3B0D0C"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Dragon Feet */}
        <ellipse cx="82" cy="162" rx="14" ry="8.5" fill={`url(#dragonBody-${skin.id}-${mood})`} stroke="#3B0D0C" strokeWidth="2.5" />
        <ellipse cx="118" cy="162" rx="14" ry="8.5" fill={`url(#dragonBody-${skin.id}-${mood})`} stroke="#3B0D0C" strokeWidth="2.5" />

        {/* Dragon Body */}
        <motion.ellipse
          cx="100"
          cy="128"
          rx="36"
          ry="34"
          fill={`url(#dragonBody-${skin.id}-${mood})`}
          stroke="#3B0D0C"
          strokeWidth="2.8"
          animate={{ ry: [34, 35.6, 34], rx: [36, 35, 36] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Golden Belly Plate */}
        <path
          d="M 80 112 C 80 148, 120 148, 120 112 C 110 106, 90 106, 80 112 Z"
          fill={bellyColor}
          stroke="#92400E"
          strokeWidth="1.8"
        />
        <path d="M 83 122 Q 100 128 117 122" stroke="#D97706" strokeWidth="1.6" fill="none" />
        <path d="M 84 134 Q 100 140 116 134" stroke="#D97706" strokeWidth="1.6" fill="none" />

        {/* Little Arms */}
        <path
          d="M 69 124 Q 58 130 62 140 Q 69 144 75 135"
          fill={`url(#dragonBody-${skin.id}-${mood})`}
          stroke="#3B0D0C"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <path
          d="M 131 124 Q 142 130 138 140 Q 131 144 125 135"
          fill={`url(#dragonBody-${skin.id}-${mood})`}
          stroke="#3B0D0C"
          strokeWidth="2.3"
          strokeLinecap="round"
        />

        {/* Dragon Head */}
        <ellipse
          cx="100"
          cy="78"
          rx="36"
          ry="30"
          fill={`url(#dragonBody-${skin.id}-${mood})`}
          stroke="#3B0D0C"
          strokeWidth="2.8"
        />

        {/* Cute Horns */}
        <path
          d="M 74 56 L 62 34 L 84 48 Z"
          fill="#FDE68A"
          stroke="#78350F"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M 126 56 L 138 34 L 116 48 Z"
          fill="#FDE68A"
          stroke="#78350F"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Snout / Cheek highlight */}
        <ellipse cx="100" cy="89" rx="22" ry="13" fill={mood === 'celebrating' ? '#6EE7B7' : '#FB923C'} opacity="0.55" />

        {/* Rosy cheeks */}
        <circle cx="72" cy="85" r="5" fill="#F43F5E" opacity={mood === 'celebrating' || mood === 'excited' ? 0.55 : 0.25} />
        <circle cx="128" cy="85" r="5" fill="#F43F5E" opacity={mood === 'celebrating' || mood === 'excited' ? 0.55 : 0.25} />

        {/* Eyes */}
        {mood === 'celebrating' ? (
          <>
            <path d="M 77 74 Q 84 66 91 74" stroke="#1E1019" strokeWidth="3.2" fill="none" strokeLinecap="round" />
            <path d="M 109 74 Q 116 66 123 74" stroke="#1E1019" strokeWidth="3.2" fill="none" strokeLinecap="round" />
          </>
        ) : isBlinking ? (
          <>
            <line x1="77" y1="74" x2="91" y2="74" stroke="#1E1019" strokeWidth="3.2" strokeLinecap="round" />
            <line x1="109" y1="74" x2="123" y2="74" stroke="#1E1019" strokeWidth="3.2" strokeLinecap="round" />
          </>
        ) : (
          <>
            <ellipse cx="84" cy="73" rx="7.2" ry="8.5" fill="#FFFDF5" stroke="#241016" strokeWidth="1.8" />
            <ellipse cx="116" cy="73" rx="7.2" ry="8.5" fill="#FFFDF5" stroke="#241016" strokeWidth="1.8" />
            <circle cx={mood === 'confused' ? 86 : 85} cy={mood === 'confused' ? 75 : 73} r="4.2" fill="#170E1C" />
            <circle cx={mood === 'confused' ? 114 : 115} cy={mood === 'confused' ? 71 : 73} r="4.2" fill="#170E1C" />
            <circle cx="86.5" cy="70.5" r="1.7" fill="#FFFFFF" />
            <circle cx="116.5" cy="70.5" r="1.7" fill="#FFFFFF" />
          </>
        )}

        {/* Eyebrows expressing mood */}
        {mood === 'furious' && (
          <>
            <line x1="74" y1="60" x2="92" y2="66" stroke="#240B0B" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="126" y1="60" x2="108" y2="66" stroke="#240B0B" strokeWidth="3.5" strokeLinecap="round" />
          </>
        )}
        {mood === 'confused' && (
          <>
            <path d="M 75 63 Q 83 56 91 63" stroke="#240B0B" strokeWidth="2.8" fill="none" strokeLinecap="round" />
            <line x1="108" y1="62" x2="124" y2="59" stroke="#240B0B" strokeWidth="2.8" strokeLinecap="round" />
          </>
        )}

        {/* Nostrils */}
        <circle cx="94" cy="86" r="2.2" fill="#3B0D0C" />
        <circle cx="106" cy="86" r="2.2" fill="#3B0D0C" />

        {/* Mouth */}
        {mood === 'celebrating' ? (
          <path d="M 88 92 Q 100 105 112 92 Z" fill="#450A0A" stroke="#3B0D0C" strokeWidth="1.5" />
        ) : mood === 'furious' ? (
          <path d="M 88 97 Q 100 90 112 97" stroke="#3B0D0C" strokeWidth="2.8" fill="none" strokeLinecap="round" />
        ) : mood === 'confused' ? (
          <path d="M 92 95 Q 98 92 103 96 T 110 94" stroke="#3B0D0C" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        ) : (
          <path d="M 90 93 Q 100 101 110 93" stroke="#3B0D0C" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        )}

        {/* Fire / Energy Breath Effect */}
        {showFlames && (
          <motion.g
            style={{ transformOrigin: '132px 92px' }}
            animate={
              mood === 'booster'
                ? { scale: [0.85, 1.35, 0.95], opacity: [0.75, 1, 0.75] }
                : mood === 'furious'
                  ? { scale: [0.8, 1.25, 0.75], opacity: [0.7, 1, 0.5] }
                  : { scale: [0.6, 1.05, 0.6], opacity: [0.35, 0.85, 0.35] }
            }
            transition={{ duration: mood === 'booster' ? 0.35 : 0.7, repeat: Infinity }}
          >
            <path
              d="M 134 90 Q 158 76 178 88 Q 160 104 134 94 Z"
              fill="url(#flameGrad)"
            />
          </motion.g>
        )}

        {/* Confused floating question rune */}
        {mood === 'confused' && (
          <motion.text
            x="146"
            y="46"
            fill="#FACC15"
            fontFamily="Cinzel, serif"
            fontWeight="800"
            fontSize="28"
            animate={{ y: [46, 38, 46], opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 1.4, repeat: Infinity }}
          >
            ?
          </motion.text>
        )}

        {/* Celebrating golden crown sparkle */}
        {mood === 'celebrating' && (
          <motion.path
            d="M 86 38 L 90 24 L 100 33 L 110 24 L 114 38 Z"
            fill="#FACC15"
            stroke="#92400E"
            strokeWidth="2"
            strokeLinejoin="round"
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 0.9, repeat: Infinity }}
          />
        )}
      </motion.svg>
    </div>
  );
}
