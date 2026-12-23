import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { HistoryEntry } from '../types/game';

interface FitnessChartProps {
  history: HistoryEntry[];
  startingFitness: number;
}

interface ChartPoint {
  step: number;
  iteration: number;
  fitness: number;
  guess: string;
  delta: number;
  isTrap: boolean;
  status: string;
}

export function FitnessChart({ history, startingFitness }: FitnessChartProps) {
  const data: ChartPoint[] = history.map((entry) => ({
    step: entry.stepIndex,
    iteration: entry.iteration,
    fitness: entry.fitness,
    guess: entry.guess,
    delta: entry.fitnessDelta,
    isTrap: Boolean(entry.isTrapMarker),
    status: entry.status,
  }));

  const maxFitness = Math.max(4, startingFitness, ...data.map((d) => d.fitness));
  const trapSteps = data.filter((d) => d.isTrap).map((d) => d.step);

  return (
    <section className="quest-panel flex h-full flex-col rounded-3xl p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-bold tracking-wide text-[#FEF3C7] sm:text-xl">
            Dragon Descent Curve
          </h2>
          <p className="mt-0.5 text-sm text-[#B8A9D4]">
            Live L1 distance dropping toward 0 (treasure unlocked)
          </p>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs text-[#C4B5FD]">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full bg-[#FF6B1A]" aria-hidden="true" />
            Fitness
          </span>
          {trapSteps.length > 0 && (
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full bg-[#EF4444]" aria-hidden="true" />
              Trap flash
            </span>
          )}
        </div>
      </div>

      <div className="min-h-[280px] w-full flex-1">
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={data} margin={{ top: 12, right: 14, left: -12, bottom: 8 }}>
            <defs>
              <linearGradient id="dragonFitnessFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FF6B1A" stopOpacity={0.34} />
                <stop offset="55%" stopColor="#FACC15" stopOpacity={0.14} />
                <stop offset="100%" stopColor="#10B981" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="dragonFitnessStroke" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#EF4444" />
                <stop offset="48%" stopColor="#FACC15" />
                <stop offset="100%" stopColor="#10B981" />
              </linearGradient>
            </defs>

            <CartesianGrid
              stroke="rgba(250,204,21,0.08)"
              strokeDasharray="3 4"
              vertical={false}
            />

            <XAxis
              dataKey="step"
              stroke="rgba(196,181,253,0.65)"
              tick={{ fill: '#B8A9D4', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
              tickLine={false}
              axisLine={{ stroke: 'rgba(250,204,21,0.16)' }}
              label={{
                value: 'Move',
                position: 'insideBottomRight',
                offset: -4,
                fill: '#9D8EB8',
                fontSize: 11,
              }}
            />

            <YAxis
              domain={[0, maxFitness + 2]}
              allowDecimals={false}
              stroke="rgba(196,181,253,0.65)"
              tick={{ fill: '#B8A9D4', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
              tickLine={false}
              axisLine={false}
            />

            <ReferenceLine
              y={0}
              stroke="rgba(16,185,129,0.55)"
              strokeDasharray="4 4"
              label={{
                value: 'Vault (0)',
                position: 'insideTopRight',
                fill: '#34D399',
                fontSize: 10,
                fontFamily: 'JetBrains Mono, monospace',
              }}
            />

            {trapSteps.map((stepNum) => (
              <ReferenceLine
                key={stepNum}
                x={stepNum}
                stroke="#EF4444"
                strokeDasharray="3 3"
                strokeWidth={1.8}
              />
            ))}

            <Tooltip
              cursor={{ stroke: 'rgba(250,204,21,0.35)', strokeWidth: 1 }}
              content={({ active, payload }) => {
                if (!active || !payload || payload.length === 0) return null;
                const point = payload[0].payload as ChartPoint;
                return (
                  <div className="rounded-xl border border-[#FACC15]/35 bg-[#150E22]/95 px-3.5 py-2.5 shadow-xl">
                    <div className="font-mono text-xs text-[#B8A9D4]">
                      Move {point.step}
                      {point.isTrap ? ' · Vault trapped!' : ` · Iter ${point.iteration}`}
                    </div>
                    <div className="mt-1 flex items-baseline gap-3">
                      <span className="font-mono text-base font-bold tabular-nums text-[#FEF3C7]">
                        {point.guess}
                      </span>
                      <span className="font-mono text-sm font-semibold tabular-nums text-[#FF9240]">
                        fitness {point.fitness}
                      </span>
                    </div>
                    {point.delta !== 0 && !point.isTrap && (
                      <div className="mt-0.5 font-mono text-xs tabular-nums text-[#34D399]">
                        delta {point.delta > 0 ? `+${point.delta}` : point.delta}
                      </div>
                    )}
                  </div>
                );
              }}
            />

            <Area
              type="monotone"
              dataKey="fitness"
              stroke="url(#dragonFitnessStroke)"
              strokeWidth={3}
              fill="url(#dragonFitnessFill)"
              isAnimationActive={false}
              dot={(dotProps) => {
                const { cx, cy, payload } = dotProps;
                if (typeof cx !== 'number' || typeof cy !== 'number') return <g />;
                const pt = payload as ChartPoint;
                if (pt.isTrap) {
                  return (
                    <circle
                      key={`dot-${pt.step}`}
                      cx={cx}
                      cy={cy}
                      r={5.5}
                      fill="#EF4444"
                      stroke="#FEF08A"
                      strokeWidth={2}
                    />
                  );
                }
                if (pt.fitness === 0) {
                  return (
                    <circle
                      key={`dot-${pt.step}`}
                      cx={cx}
                      cy={cy}
                      r={6}
                      fill="#10B981"
                      stroke="#FEF08A"
                      strokeWidth={2}
                    />
                  );
                }
                if (data.length <= 24) {
                  return (
                    <circle
                      key={`dot-${pt.step}`}
                      cx={cx}
                      cy={cy}
                      r={3.2}
                      fill="#FACC15"
                      stroke="#140C24"
                      strokeWidth={1.5}
                    />
                  );
                }
                return <g key={`dot-${pt.step}`} />;
              }}
              activeDot={{ r: 6, fill: '#FACC15', stroke: '#140C24', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
