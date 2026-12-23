import { Code2, Cpu, FolderGit2, ShieldCheck } from 'lucide-react';

export function PortfolioAboutSection() {
  return (
    <section id="about" className="scroll-mt-24 pt-2">
      <div className="quest-panel rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#FACC15]/15 pb-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold tracking-wide text-[#FEF3C7] sm:text-3xl">
              About This Project
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#C4B5FD] sm:text-base">
              Built as a portfolio-ready educational puzzle combining classical AI optimization with indie arcade craft. Every search step executes a genuine steepest-descent Hill Climbing algorithm locally in the browser — zero paid APIs, zero backend dependencies, zero faked animations.
            </p>
          </div>

          <a
            href="#about"
            aria-label="GitHub Repository link placeholder"
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-[#FACC15]/35 bg-[#FACC15]/[0.08] px-4 py-2.5 text-sm font-semibold text-[#FEF08A] transition-colors hover:border-[#FACC15]/70 hover:bg-[#FACC15]/[0.16]"
          >
            <FolderGit2 className="h-4 w-4" />
            GitHub Repo Placeholder
          </a>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-white/[0.07] bg-[#130C1F]/80 p-5">
            <div className="flex items-center gap-2.5 text-[#FF9240]">
              <Cpu className="h-5 w-5" />
              <h3 className="font-display text-base font-bold text-[#FEF3C7]">
                Optimization Algorithm
              </h3>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-[#C4B5FD]">
              Uses <strong className="text-[#FEF3C7]">Hill Climbing</strong> (steepest-descent local search) minimizing L1 Manhattan digit distance with deterministic tie-breaking, leading-zero preservation, and loop safeguards.
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-[#130C1F]/80 p-5">
            <div className="flex items-center gap-2.5 text-[#FACC15]">
              <Code2 className="h-5 w-5" />
              <h3 className="font-display text-base font-bold text-[#FEF3C7]">
                Technical Architecture
              </h3>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-[#C4B5FD]">
              React 19, TypeScript, Tailwind CSS v4, Framer Motion, and Recharts. Algorithm logic lives strictly in <code className="font-mono text-xs text-[#FEF08A]">src/algorithm/hillClimbing.ts</code>, completely decoupled from UI hooks and components.
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-[#130C1F]/80 p-5">
            <div className="flex items-center gap-2.5 text-[#34D399]">
              <ShieldCheck className="h-5 w-5" />
              <h3 className="font-display text-base font-bold text-[#FEF3C7]">
                Verified Reliability
              </h3>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-[#C4B5FD]">
              Backed by 11 automated unit tests (<code className="font-mono text-xs text-[#6EE7B7]">hillClimbing.test.ts</code>) verifying <code className="font-mono text-xs">0000</code>, <code className="font-mono text-xs">9999</code>, already-solved starts, iteration caps, trap restarts, and 200 random code pairs.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
