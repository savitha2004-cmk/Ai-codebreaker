import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, Flame, Minus, Sparkles } from 'lucide-react';
import type { EvaluatedNeighbor } from '../algorithm/hillClimbing';

interface NeighborhoodInspectorProps {
  currentCode: string;
  currentFitness: number;
  neighbors: EvaluatedNeighbor[];
  isSolved: boolean;
}

export function NeighborhoodInspector({
  currentCode,
  currentFitness,
  neighbors,
  isSolved,
}: NeighborhoodInspectorProps) {
  const tiesCount = neighbors.filter((n) => n.isTiedForBest).length;

  return (
    <section className="quest-panel rounded-3xl p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-bold tracking-wide text-[#FEF3C7] sm:text-xl">
            Neighbor Rune Scan
          </h2>
          <p className="mt-0.5 text-sm text-[#B8A9D4]">
            {isSolved
              ? `Exact match locked at ${currentCode}. The vault runes align perfectly!`
              : `Testing all ${neighbors.length} single-digit moves (±1) around ${currentCode}`}
          </p>
        </div>

        {!isSolved && neighbors.length > 0 && (
          <div className="flex items-center gap-2 font-mono text-xs tabular-nums text-[#FDE68A]/85">
            <span>Fitness {currentFitness}</span>
            {tiesCount > 1 && (
              <>
                <span aria-hidden="true" className="text-[#7C6A99]">·</span>
                <span className="text-[#FDBA74]">{tiesCount} tied for best</span>
              </>
            )}
          </div>
        )}
      </div>

      {isSolved ? (
        <div className="flex items-center gap-3 rounded-2xl border border-[#10B981]/40 bg-[#10B981]/[0.12] px-4 py-4 text-sm text-[#D1FAE5]">
          <Sparkles className="h-5 w-5 shrink-0 text-[#34D399]" />
          <span>
            Distance reached <strong className="font-mono text-[#6EE7B7]">0</strong>. Every neighboring move is now higher, so the dragon claims the treasure.
          </span>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {neighbors.map((neighbor) => {
            const labelText = neighbor.isSelected
              ? 'Chosen'
              : neighbor.isTiedForBest
                ? 'Tied'
                : neighbor.isImprovement
                  ? 'Warmer'
                  : 'Colder';

            let tileStyle =
              'border-white/[0.07] bg-[#120B1F]/80 text-[#C4B5FD]';
            if (neighbor.isSelected) {
              tileStyle =
                'border-[#10B981]/75 bg-gradient-to-br from-[#064E3B]/75 to-[#12252A] text-white shadow-[0_0_20px_rgba(16,185,129,0.2)]';
            } else if (neighbor.isTiedForBest) {
              tileStyle =
                'border-[#FACC15]/45 bg-[#2A1E30]/90 text-[#FEF3C7]';
            } else if (neighbor.isImprovement) {
              tileStyle =
                'border-[#FF6B1A]/35 bg-[#271625]/90 text-[#FFEDD5]';
            }

            return (
              <motion.div
                key={`${neighbor.digitIndex}-${neighbor.delta}-${neighbor.code}`}
                layout="position"
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className={`flex flex-col justify-between rounded-2xl border px-3.5 py-3 transition-colors duration-150 ${tileStyle}`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-[#A798C2]">
                    R{neighbor.digitIndex + 1} {neighbor.delta === 1 ? '+1' : '-1'}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-semibold ${
                      neighbor.isSelected
                        ? 'text-[#34D399]'
                        : neighbor.isTiedForBest
                          ? 'text-[#FACC15]'
                          : neighbor.isImprovement
                            ? 'text-[#FF9240]'
                            : 'text-[#8B7AA8]'
                    }`}
                  >
                    {neighbor.isSelected && <Flame className="h-3 w-3" />}
                    {labelText}
                  </span>
                </div>

                <div className="mt-2.5 flex items-baseline justify-between gap-2">
                  <span className="font-mono text-lg font-bold tabular-nums tracking-wider">
                    {neighbor.code}
                  </span>
                  <span className="flex items-center gap-0.5 font-mono text-xs tabular-nums">
                    {neighbor.fitnessDelta < 0 ? (
                      <ArrowDownRight className="h-3.5 w-3.5 text-[#34D399]" />
                    ) : neighbor.fitnessDelta > 0 ? (
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#F87171]" />
                    ) : (
                      <Minus className="h-3.5 w-3.5 text-[#8B7AA8]" />
                    )}
                    <span
                      className={
                        neighbor.fitnessDelta < 0
                          ? 'font-semibold text-[#34D399]'
                          : neighbor.fitnessDelta > 0
                            ? 'text-[#F87171]'
                            : 'text-[#A798C2]'
                      }
                    >
                      {neighbor.fitness}
                    </span>
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {!isSolved && neighbors.length > 0 && (
        <p className="mt-3.5 text-xs text-[#9D8EB8]">
          Tie-breaker: lowest fitness wins, then leftmost rune (R1–R4), then decrement (-1) before increment (+1).
        </p>
      )}
    </section>
  );
}
