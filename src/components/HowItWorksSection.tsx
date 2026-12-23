import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Play, RotateCcw } from 'lucide-react';
import { calculateFitness, runHillClimbing } from '../algorithm/hillClimbing';

interface HowItWorksSectionProps {
  onTryExample: () => void;
}

type LessonTab = 'fitness' | 'neighbors' | 'descent' | 'limits';

const LESSONS: { id: LessonTab; title: string; summary: string }[] = [
  {
    id: 'fitness',
    title: '01. Distance Spell',
    summary: 'Measure how far each guess is from the vault using L1 distance.',
  },
  {
    id: 'neighbors',
    title: '02. Neighbor Scan',
    summary: 'Test every valid +1 or -1 single-digit move within bounds 0–9.',
  },
  {
    id: 'descent',
    title: '03. Steepest Descent',
    summary: 'Pick the lowest-cost neighbor with deterministic tie-breaking.',
  },
  {
    id: 'limits',
    title: '04. Traps & Limits',
    summary: 'Compare smooth L1 convergence with a rugged local-minimum trap.',
  },
];

const RUGGED_PROFILE = [14, 10, 6, 4, 7, 11, 13, 9, 5, 2, 0, 3, 8, 12];
const SMOOTH_PROFILE = [13, 11, 9, 7, 5, 3, 1, 0, 1, 3, 5, 7, 9, 11];

export function HowItWorksSection({ onTryExample }: HowItWorksSectionProps) {
  const [activeTab, setActiveTab] = useState<LessonTab>('fitness');
  const [demoGuess, setDemoGuess] = useState<string>('2741');
  const demoSecret = '5460';

  const [landscapeMode, setLandscapeMode] = useState<'smooth' | 'rugged'>('smooth');
  const [ballIndex, setBallIndex] = useState<number>(1);
  const [landscapeMessage, setLandscapeMessage] = useState<string>(
    'Click Step to send your dragon downhill toward cost 0.',
  );

  const profile = landscapeMode === 'smooth' ? SMOOTH_PROFILE : RUGGED_PROFILE;
  const demoFitness = calculateFitness(demoGuess, demoSecret);
  const demoRun = runHillClimbing(demoGuess, demoSecret);

  const stepLandscape = () => {
    const currentVal = profile[ballIndex];
    const leftVal = ballIndex > 0 ? profile[ballIndex - 1] : Infinity;
    const rightVal = ballIndex < profile.length - 1 ? profile[ballIndex + 1] : Infinity;

    if (leftVal >= currentVal && rightVal >= currentVal) {
      if (currentVal === 0) {
        setLandscapeMessage('Treasure valley reached (cost = 0)! Global minimum solved.');
      } else {
        setLandscapeMessage(
          `Oops! Dragon hit a dead end (local minimum cost = ${currentVal})! Both neighbors climb uphill.`,
        );
      }
      return;
    }

    if (leftVal <= rightVal) {
      setBallIndex(ballIndex - 1);
      setLandscapeMessage(`Stepped left: cost dropped from ${currentVal} to ${leftVal}.`);
    } else {
      setBallIndex(ballIndex + 1);
      setLandscapeMessage(`Stepped right: cost dropped from ${currentVal} to ${rightVal}.`);
    }
  };

  const resetLandscape = (mode: 'smooth' | 'rugged' = landscapeMode) => {
    setLandscapeMode(mode);
    setBallIndex(1);
    setLandscapeMessage(
      mode === 'smooth'
        ? 'Smooth L1 curve (this vault): every downhill step reaches cost 0.'
        : 'Rugged curve with two valleys: greedy search gets trapped before the real treasure.',
    );
  };

  const handleDemoDigit = (index: number, delta: -1 | 1) => {
    const digits = demoGuess.split('').map(Number);
    digits[index] = Math.max(0, Math.min(9, digits[index] + delta));
    setDemoGuess(digits.join(''));
  };

  const svgW = 520;
  const svgH = 160;
  const padX = 28;
  const padY = 24;
  const stepX = (svgW - padX * 2) / (profile.length - 1);
  const toY = (val: number) => svgH - padY - (1 - val / 15) * (svgH - padY * 2);
  const points = profile.map((v, i) => `${padX + i * stepX},${toY(v)}`).join(' ');

  return (
    <section id="how-it-works" className="scroll-mt-24 pt-2">
      <div className="quest-panel rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#FACC15]/15 pb-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold tracking-wide text-[#FEF3C7] sm:text-3xl [text-wrap:balance]">
              Algorithm Spellbook — How Hill Climbing Works
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#C4B5FD] sm:text-base">
              Behind the dragon flames sits a pure steepest-descent Hill Climbing optimizer running locally in TypeScript. Explore each step interactively.
            </p>
          </div>
          <button
            type="button"
            onClick={onTryExample}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-[#FACC15]/35 bg-[#FACC15]/[0.08] px-4 py-2 text-sm font-semibold text-[#FEF08A] transition-colors hover:bg-[#FACC15]/[0.16] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
          >
            Back to Vault Arena
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div
          className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4"
          role="tablist"
          aria-label="Hill Climbing lessons"
        >
          {LESSONS.map((lesson) => {
            const active = activeTab === lesson.id;
            return (
              <button
                key={lesson.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(lesson.id)}
                className={`rounded-2xl border px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B1A] ${
                  active
                    ? 'border-[#FF6B1A]/65 bg-gradient-to-br from-[#3B1B1D] to-[#23142C] text-white'
                    : 'border-white/[0.08] bg-[#130C1F]/70 text-[#B8A9D4] hover:border-[#FACC15]/30 hover:text-white'
                }`}
              >
                <div className={`font-display text-sm font-bold ${active ? 'text-[#FACC15]' : 'text-[#FEF3C7]'}`}>
                  {lesson.title}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#B8A9D4]">{lesson.summary}</p>
              </button>
            );
          })}
        </div>

        <div className="mt-6 rounded-2xl border border-[#FACC15]/12 bg-[#110A1E]/90 p-5 sm:p-6">
          <AnimatePresence mode="wait">
            {activeTab === 'fitness' && (
              <motion.div
                key="fitness"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center"
              >
                <div>
                  <h3 className="font-display text-lg font-bold text-[#FEF3C7]">
                    Sum of Absolute Digit Differences (L1 Distance)
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#D8CCF0]">
                    For guess <code className="font-mono text-[#FF9240]">g</code> and secret code{' '}
                    <code className="font-mono text-[#34D399]">s</code>, fitness measures total distance across all four runes. Score{' '}
                    <code className="font-mono text-[#34D399]">0</code> unlocks the vault; maximum distance is{' '}
                    <code className="font-mono text-[#FACC15]">36</code> (<code className="font-mono">0000</code> vs <code className="font-mono">9999</code>).
                  </p>
                  <div className="mt-4 rounded-xl border border-[#FACC15]/20 bg-[#0C0716] px-4 py-3 font-mono text-sm text-[#FEF08A]">
                    fitness(g, s) = |g₁ − s₁| + |g₂ − s₂| + |g₃ − s₃| + |g₄ − s₄|
                  </div>
                </div>

                <div className="flex flex-col gap-4 rounded-2xl border border-white/[0.08] bg-[#1A112A] p-4">
                  <div className="flex items-center justify-between text-xs text-[#C4B5FD]">
                    <span>Sample Target: <strong className="font-mono text-[#34D399]">{demoSecret}</strong></span>
                    <span className="font-mono font-semibold tabular-nums text-[#FACC15]">Fitness = {demoFitness}</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {demoGuess.split('').map((d, i) => {
                      const targetD = Number(demoSecret[i]);
                      const diff = Math.abs(Number(d) - targetD);
                      return (
                        <div key={i} className="flex flex-col items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDemoDigit(i, 1)}
                            className="w-full rounded-lg border border-[#FACC15]/20 bg-[#120B1F] py-1 font-mono text-xs text-[#FEF3C7] transition-colors hover:border-[#FF6B1A]/60 hover:bg-[#FF6B1A]/20"
                          >
                            +1
                          </button>
                          <div className="font-mono text-2xl font-bold tabular-nums text-white">
                            {d}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDemoDigit(i, -1)}
                            className="w-full rounded-lg border border-[#FACC15]/20 bg-[#120B1F] py-1 font-mono text-xs text-[#FEF3C7] transition-colors hover:border-[#FF6B1A]/60 hover:bg-[#FF6B1A]/20"
                          >
                            -1
                          </button>
                          <span className="font-mono text-[11px] tabular-nums text-[#B8A9D4]">
                            |{d}−{targetD}|={diff}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'neighbors' && (
              <motion.div
                key="neighbors"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="grid gap-6 lg:grid-cols-2"
              >
                <div>
                  <h3 className="font-display text-lg font-bold text-[#FEF3C7]">
                    Single-Digit ±1 Neighborhood
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#D8CCF0]">
                    Every step tests all valid codes produced by shifting one rune by <code className="font-mono text-[#FF9240]">+1</code> or <code className="font-mono text-[#FF9240]">-1</code> without wrapping past <code className="font-mono">0</code> or <code className="font-mono">9</code>.
                  </p>
                  <ul className="mt-4 space-y-2 text-sm text-[#D8CCF0]">
                    <li className="flex justify-between border-b border-white/[0.08] pb-2">
                      <span className="text-[#B8A9D4]">Corner codes (0000, 9999)</span>
                      <span className="font-mono font-semibold text-[#FACC15]">4 neighbors</span>
                    </li>
                    <li className="flex justify-between border-b border-white/[0.08] pb-2">
                      <span className="text-[#B8A9D4]">Mixed boundary (0595)</span>
                      <span className="font-mono font-semibold text-[#FACC15]">6 neighbors</span>
                    </li>
                    <li className="flex justify-between">
                      <span className="text-[#B8A9D4]">Interior codes (5555)</span>
                      <span className="font-mono font-semibold text-[#FACC15]">8 neighbors</span>
                    </li>
                  </ul>
                </div>

                <div className="rounded-2xl border border-white/[0.08] bg-[#1A112A] p-4">
                  <div className="text-xs font-semibold text-[#FDE68A]">
                    Sample trace ({demoGuess} → {demoSecret})
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-xs tabular-nums">
                    {demoRun.steps.slice(0, 8).map((s, idx) => (
                      <span key={s.iteration} className="inline-flex items-center gap-1.5">
                        <span className="rounded-lg border border-[#FACC15]/20 bg-[#0C0716] px-2.5 py-1 text-[#FEF3C7]">
                          {s.guess} <span className="text-[#FF9240]">({s.fitness})</span>
                        </span>
                        {idx < Math.min(7, demoRun.steps.length - 1) && (
                          <span className="text-[#8B7AA8]">→</span>
                        )}
                      </span>
                    ))}
                    {demoRun.steps.length > 8 && (
                      <span className="text-[#34D399]">… unlocked in {demoRun.iterations} moves</span>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'descent' && (
              <motion.div
                key="descent"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="grid gap-6 lg:grid-cols-2"
              >
                <div>
                  <h3 className="font-display text-lg font-bold text-[#FEF3C7]">
                    Steepest Descent & Deterministic Tie-Breaking
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#D8CCF0]">
                    Our dragon checks every neighbor before stepping — choosing strictly the lowest distance. Ties always break the same way so runs are 100% reproducible:
                  </p>
                  <ol className="mt-4 space-y-2 text-sm text-[#D8CCF0]">
                    <li><span className="font-mono font-bold text-[#34D399]">1.</span> Lowest fitness score wins.</li>
                    <li><span className="font-mono font-bold text-[#FACC15]">2.</span> Leftmost rune index (R1 before R2, R3, R4).</li>
                    <li><span className="font-mono font-bold text-[#FF9240]">3.</span> Decrement (-1) before increment (+1).</li>
                  </ol>
                </div>

                <div className="rounded-2xl border border-[#FACC15]/15 bg-[#0C0716] p-4 font-mono text-xs leading-relaxed text-[#E9E0F7]">
                  <div className="text-[#FACC15]">Core Loop</div>
                  <pre className="mt-2 overflow-x-auto text-[#D8CCF0]">
{`current = startGuess
while fitness(current, secret) > 0:
  neighbors = generateSingleDigitMoves(current)
  best = minBy(neighbors, [fitness, index, delta])
  if best.fitness >= fitness(current, secret):
    stop (local optimum)
  current = best.code`}
                  </pre>
                </div>
              </motion.div>
            )}

            {activeTab === 'limits' && (
              <motion.div
                key="limits"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-center"
              >
                <div>
                  <h3 className="font-display text-lg font-bold text-[#FEF3C7]">
                    Global Victory vs Local-Minimum Traps
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#D8CCF0]">
                    Because L1 digit distance is convex and unimodal, this vault has zero false valleys. In rugged optimization landscapes, greedy Hill Climbing can stall at a suboptimal dip while a deeper treasure sits nearby.
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2.5">
                    <div className="inline-flex rounded-xl bg-[#0C0716] p-1">
                      <button
                        type="button"
                        onClick={() => resetLandscape('smooth')}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                          landscapeMode === 'smooth'
                            ? 'bg-[#10B981] text-[#051F16]'
                            : 'text-[#C4B5FD] hover:text-white'
                        }`}
                      >
                        Smooth (L1)
                      </button>
                      <button
                        type="button"
                        onClick={() => resetLandscape('rugged')}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                          landscapeMode === 'rugged'
                            ? 'bg-[#EF4444] text-white'
                            : 'text-[#C4B5FD] hover:text-white'
                        }`}
                      >
                        Rugged Trap
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={stepLandscape}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#FACC15]/40 bg-[#FACC15]/10 px-3 py-1.5 text-xs font-semibold text-[#FEF08A] transition-colors hover:bg-[#FACC15]/20"
                    >
                      <Play className="h-3.5 w-3.5" />
                      Step
                    </button>
                    <button
                      type="button"
                      onClick={() => resetLandscape(landscapeMode)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3 py-1.5 text-xs font-medium text-[#D8CCF0] transition-colors hover:text-white"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset
                    </button>
                  </div>
                  <p className="mt-3 text-xs text-[#FDBA74]">{landscapeMessage}</p>
                </div>

                <div className="rounded-2xl border border-[#FACC15]/15 bg-[#0C0716] p-3">
                  <svg
                    viewBox={`0 0 ${svgW} ${svgH}`}
                    className="h-auto w-full"
                    role="img"
                    aria-label="Smooth versus rugged optimization landscape simulator"
                  >
                    <line
                      x1={padX}
                      y1={svgH - padY}
                      x2={svgW - padX}
                      y2={svgH - padY}
                      stroke="rgba(250,204,21,0.16)"
                      strokeWidth="1"
                    />
                    <polyline
                      fill="none"
                      stroke={landscapeMode === 'smooth' ? '#10B981' : '#EF4444'}
                      strokeWidth="2.8"
                      strokeLinejoin="round"
                      strokeLinecap="round"
                      points={points}
                    />
                    {profile.map((val, i) =>
                      val === 0 ? (
                        <g key={`goal-${i}`}>
                          <circle
                            cx={padX + i * stepX}
                            cy={toY(val)}
                            r={6.5}
                            fill="none"
                            stroke="#FACC15"
                            strokeWidth="2"
                          />
                          <text
                            x={padX + i * stepX}
                            y={toY(val) + 18}
                            textAnchor="middle"
                            fill="#FACC15"
                            fontSize="10"
                            fontFamily="JetBrains Mono, monospace"
                          >
                            0
                          </text>
                        </g>
                      ) : null,
                    )}
                    <motion.circle
                      animate={{
                        cx: padX + ballIndex * stepX,
                        cy: toY(profile[ballIndex]),
                      }}
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                      r={7.5}
                      fill="#FF6B1A"
                      stroke="#FEF08A"
                      strokeWidth="2"
                    />
                  </svg>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
