import { describe, expect, test } from 'vitest';
import { makeShip, buildBoard } from '../board';
import { HuntTargetAI } from '../ai';
import type { Position } from '../types';

describe('HuntTargetAI', () => {
  test('hard AI starts with parity hunt', () => {
    const ai = new HuntTargetAI([5, 4, 3, 3, 2], 'hard');
    const move = ai.nextMove();
    expect((move.row + move.col) % 2).toBe(0);
  });

  test('AI never repeats a shot', () => {
    const ai = new HuntTargetAI([5, 4, 3, 3, 2], 'hard');
    const taken = new Set<string>();
    for (let i = 0; i < 100; i++) {
      const move = ai.nextMove();
      const key = `${move.row},${move.col}`;
      expect(taken.has(key)).toBe(false);
      taken.add(key);
      ai.update({ position: move, outcome: 'miss' });
    }
  });

  test('AI targets adjacent cells after a hit', () => {
    const ai = new HuntTargetAI([2], 'hard');
    const move1 = ai.nextMove();
    ai.update({ position: move1, outcome: 'hit' });
    const move2 = ai.nextMove();

    const adjacent: Position[] = [
      { row: move1.row - 1, col: move1.col },
      { row: move1.row + 1, col: move1.col },
      { row: move1.row, col: move1.col - 1 },
      { row: move1.row, col: move1.col + 1 },
    ].filter((p) => p.row >= 0 && p.row < 10 && p.col >= 0 && p.col < 10);

    expect(adjacent.some((p) => p.row === move2.row && p.col === move2.col)).toBe(true);
  });

  test('AI stops targeting a ship once it is sunk', () => {
    const ship = makeShip('Destroyer', 2, { row: 5, col: 5 }, 'horizontal');
    buildBoard([ship]);

    const ai = new HuntTargetAI([2], 'hard');
    const first = { row: 5, col: 5 };
    ai.update({ position: first, outcome: 'hit' });

    const second = { row: 5, col: 6 };
    ai.update({
      position: second,
      outcome: 'sunk',
      sunkShipCells: getCells(ship),
    });

    expect(ai.getStatus(first)).toBe('sunk');
    expect(ai.getStatus(second)).toBe('sunk');

    const next = ai.nextMove();
    const dist = Math.abs(next.row - first.row) + Math.abs(next.col - first.col);
    expect(dist).not.toBe(1);
  });

  test('remaining ship size map is cleaned up after a sink', () => {
    const ai = new HuntTargetAI([2, 3], 'hard');

    // Sink the size-2 ship immediately at the top-left corner.
    const first = { row: 0, col: 0 };
    ai.update({ position: first, outcome: 'hit' });
    const second = { row: 0, col: 1 };
    ai.update({
      position: second,
      outcome: 'sunk',
      sunkShipCells: [first, second],
    });

    // The size-2 ship is gone, so parity should now use the remaining size-3.
    const move = ai.nextMove();
    expect((move.row + move.col) % 3).toBe(0);
  });

  test('throws when no unknown cells remain', () => {
    const ai = new HuntTargetAI([2], 'hard');
    for (let row = 0; row < 10; row++) {
      for (let col = 0; col < 10; col++) {
        ai.update({ position: { row, col }, outcome: 'miss' });
      }
    }
    expect(() => ai.nextMove()).toThrow('AI has no remaining unknown cells');
  });

  test('easy AI is weaker and does not use parity', () => {
    const ai = new HuntTargetAI([2], 'easy');
    let parityCount = 0;
    for (let i = 0; i < 20; i++) {
      const move = ai.nextMove();
      if ((move.row + move.col) % 2 === 0) parityCount++;
      ai.update({ position: move, outcome: 'miss' });
    }
    expect(parityCount).toBeLessThan(20);
  });
});

function getCells(ship: ReturnType<typeof makeShip>) {
  const cells: Position[] = [];
  for (let i = 0; i < ship.size; i++) {
    if (ship.orientation === 'horizontal') {
      cells.push({ row: ship.start.row, col: ship.start.col + i });
    } else {
      cells.push({ row: ship.start.row + i, col: ship.start.col });
    }
  }
  return cells;
}
