import { useEffect, useRef } from 'react';
import { Crown } from 'lucide-react';
import type { HistoryEntry } from '../types/game';

interface GuessHistoryTableProps {
  history: HistoryEntry[];
  bestStepIndex: number | null;
}

const STATUS_LABELS: Record<HistoryEntry['status'], { label: string; colorClass: string }> = {
  start: { label: 'Launch', colorClass: 'text-[#C4B5FD]' },
  improved: { label: 'Warmer', colorClass: 'text-[#FF9240]' },
  solved: { label: 'Unlocked!', colorClass: 'text-[#34D399]' },
  stalled: { label: 'Stuck', colorClass: 'text-[#FACC15]' },
  trapped: { label: 'Trapped!', colorClass: 'text-[#F87171]' },
};

export function GuessHistoryTable({ history, bestStepIndex }: GuessHistoryTableProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [history.length]);

  return (
    <section className="quest-panel flex h-full flex-col rounded-3xl p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-bold tracking-wide text-[#FEF3C7] sm:text-xl">
            Quest Game Log
          </h2>
          <p className="mt-0.5 text-sm text-[#B8A9D4]">
            Every dragon move with the best guess crowned
          </p>
        </div>
        <span className="font-mono text-xs tabular-nums text-[#FDE68A]/80">
          {history.length} {history.length === 1 ? 'log' : 'logs'}
        </span>
      </div>

      <div
        ref={scrollContainerRef}
        className="custom-scroll max-h-[300px] overflow-auto rounded-2xl border border-[#FACC15]/15 bg-[#10091C]/90"
      >
        <table className="w-full min-w-[460px] border-collapse text-left text-xs">
          <thead className="sticky top-0 z-10 border-b border-[#FACC15]/15 bg-[#1B122B] text-[#FDE68A]/80">
            <tr>
              <th className="px-3.5 py-2.5 font-semibold">Iter</th>
              <th className="px-3.5 py-2.5 font-semibold">Code</th>
              <th className="px-3.5 py-2.5 font-semibold">Action</th>
              <th className="px-3.5 py-2.5 text-right font-semibold">Dist</th>
              <th className="px-3.5 py-2.5 text-right font-semibold">Scans</th>
              <th className="px-3.5 py-2.5 text-right font-semibold">Result</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05] font-mono tabular-nums">
            {history.map((entry) => {
              const isBest = bestStepIndex === entry.stepIndex;
              const statusMeta = STATUS_LABELS[entry.status];
              const moveText =
                entry.status === 'trapped'
                  ? 'Vault changed!'
                  : entry.changedIndex === null
                    ? 'Starting rune'
                    : `R${entry.changedIndex + 1}: ${entry.fromDigit}→${entry.toDigit} (${entry.changeDelta === 1 ? '+1' : '-1'})`;

              return (
                <tr
                  key={entry.stepIndex}
                  className={`transition-colors ${
                    isBest
                      ? 'bg-[#10B981]/[0.11] text-white'
                      : entry.status === 'trapped'
                        ? 'bg-[#EF4444]/[0.12] text-[#FECACA]'
                        : 'text-[#E9E0F7] hover:bg-white/[0.03]'
                  }`}
                >
                  <td className="px-3.5 py-2.5 text-[#A798C2]">
                    {entry.iteration}
                  </td>
                  <td className="px-3.5 py-2.5 font-bold tracking-wider">
                    <span className="inline-flex items-center gap-1.5">
                      {entry.guess}
                      {isBest && (
                        <Crown
                          className="h-3.5 w-3.5 text-[#FACC15]"
                          aria-label="Best guess"
                        />
                      )}
                    </span>
                  </td>
                  <td className="px-3.5 py-2.5 font-sans text-xs text-[#C4B5FD]">
                    {moveText}
                  </td>
                  <td className="px-3.5 py-2.5 text-right">
                    <span className={isBest ? 'font-bold text-[#34D399]' : 'text-[#FEF3C7]'}>
                      {entry.fitness}
                    </span>
                  </td>
                  <td className="px-3.5 py-2.5 text-right text-[#A798C2]">
                    {entry.neighborsEvaluated > 0 ? entry.neighborsEvaluated : '—'}
                  </td>
                  <td className={`px-3.5 py-2.5 text-right font-sans font-semibold ${statusMeta.colorClass}`}>
                    {isBest && entry.status !== 'solved' && entry.fitness < (history[0]?.fitness ?? Infinity)
                      ? 'Best'
                      : statusMeta.label}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
