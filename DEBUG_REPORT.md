# Battleship Debug Report

## Summary
I ran the full test suite, launched the app in `npm run dev` and `npm run preview`, and played multiple complete games against the AI (3 in dev, 5 in production preview via an autoplay harness, plus manual edge-placement checks). After the fixes below, every game completed cleanly, placement validation rejected bad positions, the AI hunted/targeted correctly, win/loss overlays appeared, and no JavaScript errors were logged. I also added unit tests for the fixed pure logic.

## Bugs Found & Fixed

### Bug 1: `isShipSunk` counted partially-hit ships as sunk
- **Symptoms / How to reproduce:** `isShipSunk` returned `true` whenever every cell of a ship was merely `hit`, even if `applyShot` had not yet promoted those cells to `sunk`. This could make the remaining-ships list and win checks report a ship as gone one step early if the board ever entered an inconsistent state.
- **Root cause:** `isShipSunk` used `cell?.status === 'sunk' || cell?.status === 'hit'`.
- **Fix applied:** In `src/engine/board.ts`, changed `isShipSunk` to require every cell to be `sunk`. Updated `applyShot`'s internal sink check to look only for `hit` cells (the correct precondition before promoting to `sunk`).
- **Verification:** New test in `src/engine/__tests__/engine.test.ts` verifies a ship that has been hit once is not reported sunk and still appears in `remainingShips`. Existing sink/win tests still pass.

### Bug 2: `HuntTargetAI` parity spacing kept already-sunk ship sizes
- **Symptoms / How to reproduce:** After the AI sank the smallest ship in the fleet, its internal `remainingShips` map retained a zero-count entry for that size. Because `minRemainingSize` ignores zero counts this did not cause a crash, but it meant the map no longer accurately reflected the live fleet and could confuse future parity/spacing decisions if any code inspected the raw map.
- **Root cause:** `HuntTargetAI.update` decremented the count but never deleted the key when it reached 0.
- **Fix applied:** In `src/engine/ai.ts`, delete the size key from `remainingShips` when its count reaches 0.
- **Verification:** New test in `src/engine/__tests__/ai.test.ts` sinks a size-2 ship and confirms the next hunt move uses parity for the remaining size-3 ship.

### Bug 3: `HuntTargetAI.nextMove` could return `undefined`
- **Symptoms / How to reproduce:** If the AI's internal status map ever became fully known (for example because of an integration mismatch), `nextMove` would call `pickRandom([])` and return `undefined`, which then crashed `applyShot`.
- **Root cause:** `nextMove` did not guard the empty unknown-cell pool.
- **Fix applied:** In `src/engine/ai.ts`, `nextMove` now throws a descriptive error when no unknown cells remain, making any internal inconsistency fail fast and loud instead of producing an invalid shot.
- **Verification:** New test in `src/engine/__tests__/ai.test.ts` marks every cell as a miss and asserts `nextMove` throws with the expected message.

### Bug 4: Temporary debug logging left in `useGame.ts`
- **Symptoms / How to reproduce:** `src/hooks/useGame.ts` contained `window.__*` assignments, `__scheduled`/`__fired` counters, and a try/catch `console.error` added during earlier troubleshooting. These polluted the console in production builds.
- **Root cause:** Debug instrumentation was committed during prior session.
- **Fix applied:** Removed all debug globals and `console.error` from `useGame.ts`; restored the clean AI-turn scheduling effect.
- **Verification:** Rebuilt (`npm run build`) and confirmed no extra console output during autoplay.

## Remaining Known Limitations
- Ships are allowed to touch/adjoin horizontally, vertically, or diagonally. This is permitted by the current rules and placement validator, which only checks for overlap and in-bounds placement. It can occasionally confuse the AI's line-extension targeting if two ships are adjacent.
- The AI turn has a fixed 700ms delay, which is intentional for UX.
- No persistence, sound, animations, or multiplayer — all out of scope.

## Test Coverage Notes
- `src/engine/__tests__/engine.test.ts`: Added `isShipSunk` strictness test and partial-hit `remainingShips` test.
- `src/engine/__tests__/ai.test.ts`: Added tests for `remainingShips` cleanup/parity and the empty-pool throw.
- `src/engine/__tests__/ai-stress.test.ts`: New 100-game stress test that generates random fleets and ensures the AI can sink every cell without running out of moves.
- All 16 tests pass and `npm run build` succeeds.
