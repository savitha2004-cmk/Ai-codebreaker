import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowUp, Check, Flame } from 'lucide-react';

interface DigitReelProps {
  code: string;
  label: string;
  masked?: boolean;
  isSolved?: boolean;
  isTrapped?: boolean;
  changedIndex?: number | null;
  changedDelta?: -1 | 1 | null;
  digitDistances?: number[];
  showDistanceBars?: boolean;
  size?: 'lg' | 'md';
}

export function DigitReel({
  code,
  label,
  masked = false,
  isSolved = false,
  isTrapped = false,
  changedIndex = null,
  changedDelta = null,
  digitDistances,
  showDistanceBars = false,
  size = 'lg',
}: DigitReelProps) {
  const digits = code.padStart(4, '0').slice(0, 4).split('');
  const isLarge = size === 'lg';

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold tracking-wider text-[#FDE68A]/85">
          {label}
        </span>
        {!masked && showDistanceBars && digitDistances && (
          <span className="font-mono text-xs tabular-nums text-[#C4B5FD]">
            {digitDistances.filter((d) => d === 0).length}/4 runes matched
          </span>
        )}
      </div>

      <div className="grid grid-cols-4 gap-2.5 sm:gap-3.5" role="group" aria-label={label}>
        {digits.map((digit, index) => {
          const isActive = !masked && changedIndex === index;
          const dist = digitDistances?.[index] ?? null;
          const isDigitLocked = !masked && dist === 0;
          const direction = isActive ? changedDelta : null;

          let frameClass =
            'border-[#FACC15]/20 bg-gradient-to-b from-[#261938] to-[#120B1F] text-[#FEF9E7] shadow-[inset_0_2px_10px_rgba(0,0,0,0.55)]';
          if (isSolved && !masked) {
            frameClass =
              'border-[#10B981]/75 bg-gradient-to-b from-[#064E3B]/80 to-[#062E24] text-[#6EE7B7] shadow-[0_0_28px_rgba(16,185,129,0.28),inset_0_1px_0_rgba(167,243,208,0.25)]';
          } else if (isTrapped && !masked) {
            frameClass =
              'border-[#EF4444]/80 bg-gradient-to-b from-[#4C1219] to-[#220912] text-[#FECACA] shadow-[0_0_26px_rgba(239,68,68,0.3)]';
          } else if (isActive) {
            frameClass =
              'border-[#FF6B1A]/85 bg-gradient-to-b from-[#432018] to-[#1E0F19] text-[#FEF08A] shadow-[0_0_26px_rgba(255,107,26,0.35),inset_0_1px_0_rgba(254,240,138,0.25)]';
          } else if (isDigitLocked) {
            frameClass =
              'border-[#10B981]/45 bg-gradient-to-b from-[#13332C] to-[#0D1E1D] text-[#A7F3D0]';
          }

          return (
            <div key={index} className="flex flex-col items-center gap-1.5">
              <motion.div
                animate={
                  isActive
                    ? { scale: [1, 1.05, 1] }
                    : isSolved && !masked
                      ? { scale: [1, 1.04, 1] }
                      : { scale: 1 }
                }
                transition={{ duration: 0.2 }}
                className={`relative flex w-full items-center justify-center overflow-hidden rounded-2xl border-2 transition-colors duration-200 ${frameClass} ${
                  isLarge ? 'h-20 sm:h-24 md:h-28' : 'h-14 sm:h-16'
                }`}
              >
                {/* Forged metallic top gleam */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-white/[0.11] to-transparent"
                />
                {/* Center hinge line like an arcade reel */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-2 top-1/2 h-px bg-black/30"
                />

                {/* Active move arrow */}
                {isActive && direction !== null && (
                  <span
                    className="absolute top-1.5 right-1.5 flex items-center gap-0.5 font-mono text-[11px] font-bold text-[#FF9240]"
                    aria-label={direction === 1 ? 'Incremented by 1' : 'Decremented by 1'}
                  >
                    {direction === 1 ? (
                      <>
                        <ArrowUp className="h-3 w-3" />
                        +1
                      </>
                    ) : (
                      <>
                        <ArrowDown className="h-3 w-3" />
                        -1
                      </>
                    )}
                  </span>
                )}

                {/* Locked gem check */}
                {!isActive && isDigitLocked && !isSolved && isLarge && (
                  <span
                    className="absolute top-1.5 right-1.5 text-[#34D399]"
                    aria-label="Digit matches vault"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </span>
                )}

                {/* Solved flame accent */}
                {isSolved && !masked && isLarge && (
                  <Flame
                    className="absolute top-1.5 left-1.5 h-3.5 w-3.5 text-[#FACC15]/80"
                    aria-hidden="true"
                  />
                )}

                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={masked ? `masked-${index}` : `${index}-${digit}`}
                    initial={
                      masked
                        ? { opacity: 0.4, rotateX: 0 }
                        : {
                            opacity: 0,
                            y: direction === 1 ? 22 : direction === -1 ? -22 : 12,
                            rotateX: direction === 1 ? 55 : -55,
                          }
                    }
                    animate={{ opacity: 1, y: 0, rotateX: 0 }}
                    exit={
                      masked
                        ? { opacity: 0 }
                        : {
                            opacity: 0,
                            y: direction === 1 ? -22 : direction === -1 ? 22 : -12,
                            rotateX: direction === 1 ? -55 : 55,
                          }
                    }
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className={`font-mono font-bold tabular-nums tracking-tight select-none ${
                      isLarge ? 'text-4xl sm:text-5xl md:text-[3.5rem]' : 'text-2xl sm:text-3xl'
                    } ${masked ? 'text-[#7C6A99]' : ''}`}
                  >
                    {masked ? '?' : digit}
                  </motion.span>
                </AnimatePresence>
              </motion.div>

              <div className="flex w-full items-center justify-between px-1 font-mono text-[11px] tabular-nums text-[#A798C2]">
                <span>R{index + 1}</span>
                {showDistanceBars && !masked && dist !== null && (
                  <span className={dist === 0 ? 'font-semibold text-[#34D399]' : 'text-[#FDBA74]'}>
                    {dist === 0 ? 'MATCH' : `Δ${dist}`}
                  </span>
                )}
              </div>

              {showDistanceBars && !masked && dist !== null && (
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                  <motion.div
                    className={`h-full rounded-full ${
                      dist === 0
                        ? 'bg-gradient-to-r from-[#10B981] to-[#6EE7B7]'
                        : 'bg-gradient-to-r from-[#EF4444] via-[#FF6B1A] to-[#FACC15]'
                    }`}
                    initial={false}
                    animate={{ scaleX: Math.max(0.06, 1 - dist / 9) }}
                    transition={{ duration: 0.22 }}
                    style={{ transformOrigin: 'left center' }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
