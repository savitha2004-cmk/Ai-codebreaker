<div align="center">

# Dragon Codebreaker

### A 10-Level Fantasy Puzzle Adventure Powered by Steepest-Descent Hill Climbing

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tests](https://img.shields.io/badge/Tests-20%2F20_Passing-10B981?style=flat-square)
![Vercel](https://img.shields.io/badge/Deploy-Vercel_Ready-000000?style=flat-square&logo=vercel&logoColor=white)

**Crack ancient 4-digit treasure vaults alongside an expressive animated dragon, race the real Hill Climbing AI Rival, collect dragon skins, and inspect live optimization curves.**

[Live Demo (Add Vercel URL)](#deploy-to-vercel) · [Game Screens](#7-game-screens) · [Algorithm](#hill-climbing-algorithm) · [Setup](#local-development) · [Deploy to Vercel](#deploy-to-vercel)

</div>

---

## Visual Preview

| Title Cavern | Adventure World Map | Royal Dragon Sanctuary |
| :---: | :---: | :---: |
| <img src="src/assets/images/dragon_vault_cavern_1798037358035.jpg" alt="Dragon Codebreaker Title Cavern" width="100%" /> | <img src="src/assets/images/dragon_quest_map_bg_1798038119861.jpg" alt="Dragon Codebreaker Adventure Map" width="100%" /> | <img src="src/assets/images/dragon_sanctuary_bg_1798038119992.jpg" alt="Dragon Sanctuary Pedestal" width="100%" /> |

> **100% Local Educational Simulation:** Every puzzle, clue verification check, and AI Hill Climbing step runs locally in the browser with zero paid APIs and never interacts with real passwords, accounts, or authentication systems.

---

## 7 Game Screens

1. **Main Game Title Screen** — Full-viewport illustrated cavern with floating vault runes, animated dragon mascot, glowing treasure chest, and crisp arcade menu.
2. **Adventure Level-Selection Map** — Interactive illustrated world map linking 10 unlockable vaults from the mossy clearing up to the Obsidian Dragon King Citadel, with Daily Vault seal, stars, and XP/coin HUD.
3. **Active Puzzle Gameplay Screen** — Distraction-free puzzle table featuring 4 tactile `+/-` tumbler rune dials, physical attempt pips, verified clue scroll (with memory frost blur on later levels), reactive dragon companion, and hints.
4. **AI vs Player Competition Screen** — Head-to-head twin arena where you and the **real Hill Climbing AI Dragon Rival** race to solve the **exact same 4-digit secret code** with live comparative Recharts fitness progression.
5. **Victory Screen** — Celebratory chest opening with radiant light beam, confetti burst, animated 1–3 stars, XP & coins, bonus treasure chest drops, and achievement notifications.
6. **Level Failure Screen** — Dramatic sealed vault reveal showing the true secret code, closest distance reached, retry action, and direct link to inspect how the AI solves it.
7. **Dragon Sanctuary (Collection & Achievements)** — Stone pedestal showcase for 5 unlockable Dragon Skins (`Ember Hatchling`, `Jade Wyrm`, `Frost Drake`, `Void Mystic`, `Dragon King`), 12 achievement trophies (including 3 hidden mysteries), and interactive Treasure Chest opener.

Plus the **AI Solver Lab**, preserving the complete live Hill Climbing visualizer: automated solver, speed controls (`Slow` / `Normal` / `Fast` / **Booster Mode**), live **±1 Neighbor Rune Scan**, **Trap the AI** mid-search battle restart with fiery screen flash, live Recharts fitness curve, Quest Game Log, and interactive **Algorithm Spellbook** with a smooth vs rugged **Local Optima Simulator**.

---

## 10 Unlockable Adventure Levels

| # | Level | Difficulty | Core Mechanics | Attempts | Hints | Reward |
| :---: | :--- | :--- | :--- | :---: | :---: | :---: |
| 1 | Baby Dragon's First Vault | Beginner | Digit sum + directional feedback | 10 | 3 | 60 XP · 40g |
| 2 | The Number Hunter | Beginner | Exact rune position + Bulls & Cows | 9 | 3 | 85 XP · 60g |
| 3 | The Forest of Odd Numbers | Easy | Per-position odd/even parity | 9 | 2 | 110 XP · 85g |
| 4 | The Ancient Runes | Easy | Strictly unique digits (no duplicates) | 8 | 2 | 140 XP · 110g |
| 5 | The Frozen Vault | Medium | Addition/subtraction + memory fade | 8 | 2 | 175 XP · 140g |
| 6 | The Fire Trial | Medium | Number pattern + guaranteed repeat | 7 | 2 | 210 XP · 175g |
| 7 | The Deception Chamber | Hard | Multi-clue deduction | 7 | 1 | 260 XP · 210g |
| 8 | The Labyrinth | Hard | Memory fade + multi-clue deduction | 7 | 1 | 310 XP · 260g |
| 9 | Dragon vs Dragon | **Boss** | Boss duel vs AI Dragon Rival | 6 | 1 | 380 XP · 340g |
| 10 | The Dragon King's Final Vault | **Final Boss** | Unique digits, memory fade, rival duel | 6 | 1 | 550 XP · 500g |

Includes a deterministic **Daily Vault** seeded by today's date (`YYYY-MM-DD`) so every player faces the same daily challenge.

---

## Hill Climbing Algorithm

The core optimizer in [`src/algorithm/hillClimbing.ts`](src/algorithm/hillClimbing.ts) is pure, framework-free TypeScript completely decoupled from both React UI state and player puzzle generation:

- **State Representation:** 4-digit decimal string `/^\d{4}$/` preserving leading zeros (`0000`–`9999`).
- **Fitness Function (L1 / Manhattan Distance):**

$$f(g, s) = \sum_{i=0}^{3} \left| g_i - s_i \right|$$

  - Exact match: `0`
  - Worst-case distance (`0000` vs `9999`): `36`
- **Neighbor Generation:** Generates every valid single-digit move (`-1` or `+1`) strictly within `[0, 9]`:
  - Corner codes (`0000`, `9999`) → **4** neighbors
  - Mixed boundaries (`0595`) → **6** neighbors
  - Interior codes (`5555`) → **8** neighbors
- **Steepest-Descent Selection & Deterministic Tie-Breaking:**
  1. Lowest fitness score
  2. Leftmost digit position (`R1 → R4`)
  3. Decrement (`-1`) before increment (`+1`)
- **Safety Guarantees:** Handles `already_solved`, `solved`, `local_optimum`, `cycle_detected` (visited set), and configurable `max_iterations` limits.

### Why L1 Always Converges (and Its Real-World Limits)
Because each digit error $|g_i - s_i|$ is independent and convex, the L1 landscape over $[0..9]^4$ is **unimodal**: zero local optima and zero flat plateaus. Hill Climbing converges monotonically in exactly $f(\text{start}, \text{secret})$ iterations. In general rugged optimization landscapes, greedy Hill Climbing can stall at local minima — explored interactively inside the **AI Solver Lab → Algorithm Spellbook**.

---

## Architecture & Project Structure

```text
├── .github/workflows/ci.yml           # GitHub Actions CI (type check, tests, build)
├── vercel.json                        # Vercel SPA rewrite, build & cache headers
├── index.html                         # Meta tags & Google Fonts (Cinzel, DM Sans, JetBrains Mono)
├── vite.config.ts                     # Vite config (copies src/assets into dist/)
└── src/
    ├── algorithm/
    │   ├── hillClimbing.ts            # Pure steepest-descent Hill Climbing engine
    │   └── hillClimbing.test.ts       # 11 algorithm edge-case unit tests
    ├── game/
    │   ├── levels.ts                  # 10 levels, Daily Vault, 5 Dragon Skins
    │   ├── puzzleEngine.ts            # Verified clue generator, Bulls & Cows, AI Rival runner
    │   ├── progression.ts             # XP, coins, stars, chests, streaks, unlocking, hidden badges
    │   └── adventure.test.ts          # 9 puzzle, clue, unlocking & progression unit tests
    ├── hooks/
    │   ├── useCodebreakerGame.ts      # Live animated AI Solver Lab controller
    │   └── usePlayerProgress.ts       # localStorage persistence hook
    ├── screens/
    │   ├── TitleScreen.tsx            # Screen 1: Main Title Cavern
    │   ├── WorldMapScreen.tsx         # Screen 2: Illustrated 10-Level Adventure Map
    │   ├── GameplayScreen.tsx         # Screen 3: Tactile 4-Rune Gameplay Table
    │   ├── DuelScreen.tsx             # Screen 4: AI vs Player Head-to-Head Arena
    │   ├── VictoryScreen.tsx          # Screen 5: Treasure Chest Victory Screen
    │   ├── DefeatScreen.tsx           # Screen 6: Sealed Vault Retry Screen
    │   ├── CollectionScreen.tsx       # Screen 7: Dragon Sanctuary & Trophy Hall
    │   └── SolverLabScreen.tsx        # Preserved interactive Hill Climbing AI Lab
    ├── components/                    # Reusable game pieces (DragonMascot, TreasureVault, DigitReel, Charts)
    ├── utils/                         # Dragon dialogue & optional Web Audio synthesizer
    ├── assets/images/                 # Illustrated cavern, map, and sanctuary art
    ├── App.tsx                        # Full-viewport game screen router
    └── index.css                      # Fantasy arcade palette tokens & animations
```

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start dev server (http://localhost:3000)
npm run dev

# 3. Run type check
npm run lint

# 4. Run all 20 automated unit tests
npm test

# 5. Build for production
npm run build
```

---

## Deploy to Vercel

This repository ships pre-configured with [`vercel.json`](vercel.json) (Vite framework preset, SPA fallback rewrite, and asset caching). **Zero environment variables are required** because everything runs locally in the browser.

### Option A — Deploy via GitHub + Vercel Dashboard (Recommended)
1. Push this project to your GitHub repository (using AI Studio's GitHub panel or Git CLI below).
2. Go to [vercel.com/new](https://vercel.com/new) and import your GitHub repository.
3. Vercel automatically detects **Vite** and reads `vercel.json`:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Install Command:** `npm install`
4. Click **Deploy** — your live URL will be ready in under a minute!
5. Update the **Live Demo** link at the top of this README and add your Vercel URL to your GitHub repository's **About** sidebar.

### Option B — Deploy via Vercel CLI
```bash
npm install -g vercel
vercel
# For production deploy:
vercel --prod
```

---

## Push to GitHub (CLI Reference)

If pushing from a local terminal instead of the built-in GitHub button:

```bash
git init
git add .
git commit -m "feat: Dragon Codebreaker 10-level Hill Climbing puzzle game"
git branch -M main
git remote add origin https://github.com/<your-username>/dragon-codebreaker.git
git push -u origin main
```

### Suggested GitHub Repo Showcase Settings
- **Description:** *10-level fantasy arcade puzzle game & interactive Hill Climbing visualizer built with React, TypeScript, Framer Motion, and Recharts.*
- **Topics:** `react` `typescript` `vite` `tailwindcss` `framer-motion` `recharts` `hill-climbing` `puzzle-game` `indie-game` `algorithms` `vercel`
- **Social Preview:** Upload `src/assets/images/dragon_vault_cavern_1798037358035.jpg` in **Settings → Social preview** for a striking link card on LinkedIn, X, and portfolios.

---

## Tech Stack

- **UI & State:** React 19 + TypeScript
- **Styling:** Tailwind CSS v4
- **Animations:** Framer Motion + custom animated SVG Dragon Mascot & Treasure Vault
- **Data Visualization:** Recharts
- **Icons:** Lucide React
- **Build & Tooling:** Vite 8, `tsx`, GitHub Actions CI, Vercel

---

## License

MIT — feel free to fork, customize dragon skins, add new levels, or showcase in your portfolio.
