import { describe, expect, test } from 'vitest';
import { FLEET } from '../types';
import { applyShot, buildBoard, randomFleet, shipCells } from '../board';
import { HuntTargetAI } from '../ai';

describe('HuntTargetAI stress test', () => {
  test('can sink every cell of 100 random fleets without running out of moves', () => {
    for (let game = 0; game < 100; game++) {
      const ships = randomFleet(FLEET);
      let board = buildBoard(ships);
      const ai = new HuntTargetAI(FLEET.map((f) => f.size), 'hard');

      let shots = 0;
      while (board.some((row) => row.some((c) => c.status === 'ship'))) {
        shots++;
        const move = ai.nextMove();
        if (!move) {
          throw new Error(`AI ran out of moves in game ${game} after ${shots} shots`);
        }
        const { board: nextBoard, result } = applyShot(board, ships, move);
        board = nextBoard;
        ai.update({
          position: move,
          outcome: result.outcome,
          sunkShipCells: result.ship ? shipCells(result.ship) : undefined,
        });
        if (shots > 200) {
          throw new Error(`AI did not finish game ${game} within 200 shots`);
        }
      }
      expect(shots).toBeGreaterThan(0);
    }
  });
});
