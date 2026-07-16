# Battleship

A complete, polished, browser-playable Battleship game built with **React**, **TypeScript**, **Vite**, and **Tailwind CSS**. Play a full game against a Hunt/Target AI on a 10×10 grid, entirely in the browser.

**Play online:** https://dist-zbxggkxf.devinapps.com

## Features

- **Ship placement phase**: place ships by clicking cells, rotate, randomize, reset, and confirm.
- **Battle phase**: two responsive boards — your fleet and enemy waters.
- **Hunt/Target AI**: uses parity hunting, switches to targeted follow-up shots after hits, and clears targets around sunk ships.
- **Difficulty**: choose Easy (weaker, random hunt) or Hard before starting.
- **Win/loss overlay** with a Play Again button.
- **Accessible cells**: keyboard-focusable buttons with ARIA labels.
- **Unit tests** for the pure game engine and AI logic.

## Getting Started

Requires **Node.js 20+**.

```bash
cd /home/ubuntu/repos/battleship
npm install
npm run dev
```

Open the URL shown by Vite (default `http://localhost:5173/`).

## Scripts

| Script          | Description                              |
|-----------------|------------------------------------------|
| `npm run dev`   | Start the Vite dev server                |
| `npm run build` | Type-check and build for production      |
| `npm run preview` | Preview the production build locally     |
| `npm test`      | Run the Vitest unit test suite           |
| `npm run lint`  | Run TypeScript type checks               |

## How to Play

1. **Placement** — place all five ships (Carrier 5, Battleship 4, Cruiser 3, Submarine 3, Destroyer 2). Use the palette to select a ship, click a starting cell on your board, and press **R** or click **Rotate** to change orientation. Click **Randomize** to place a legal fleet instantly.
2. Confirm your fleet to start the battle.
3. **Battle** — click an unexplored cell on the **Enemy Waters** board to fire. The AI will respond after a short delay.
4. Sink all five enemy ships before the AI sinks yours to win.

## Deployment

The build outputs a static site to the `dist/` folder.

```bash
npm run build
```

You can then serve `dist/` with any static host, for example:

```bash
npx serve dist
```

Or deploy the `dist/` directory to Netlify, Vercel, GitHub Pages, or any static-site host.

## Project Structure

```
src/
  engine/        # Pure game logic (board, AI, game state)
    types.ts
    board.ts
    ai.ts
    game.ts
  components/    # React UI components
  hooks/         # useGame hook
  App.tsx
  main.tsx
public/
index.html
```

## Architecture

- `engine/types.ts` — domain types (`Ship`, `Board`, `CellStatus`, etc.).
- `engine/board.ts` — board creation, ship placement validation, shot application, win checks.
- `engine/ai.ts` — `HuntTargetAI` class implementing hunt/target with parity.
- `engine/game.ts` — pure state transitions for placement and battle.
- `hooks/useGame.ts` — React hook wiring engine to UI and scheduling AI turns.
- `components/` — `Board`, `PlacementView`, `BattleView`, `MessageLog`, etc.

## Testing

```bash
npm test
```

Tests cover board creation, placement validation, shot outcomes, win detection, fleet generation, and basic AI behavior (parity, target follow-up, avoiding already-sunk ships).

## Known Limitations

- AI receives the cells of a ship it just sunk (all of which it has already hit) so it can mark them and avoid surrounding targets. It does not see the rest of the opponent’s fleet.
- No multiplayer or persistent session storage.
- No sound or animation effects.
