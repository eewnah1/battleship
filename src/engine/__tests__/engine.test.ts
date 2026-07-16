import { describe, expect, test } from 'vitest';
import { BOARD_SIZE, FLEET } from '../types';
import {
  allShipsSunk,
  applyShot,
  buildBoard,
  createEmptyBoard,
  isShipSunk,
  isValidPlacement,
  makeShip,
  randomFleet,
  remainingShips,
  shipCells,
} from '../board';

describe('Board engine', () => {
  test('creates an empty 10x10 board', () => {
    const board = createEmptyBoard();
    expect(board).toHaveLength(BOARD_SIZE);
    board.forEach((row) => {
      expect(row).toHaveLength(BOARD_SIZE);
      row.forEach((cell) => expect(cell.status).toBe('empty'));
    });
  });

  test('shipCells returns correct coordinates', () => {
    const horizontal = makeShip('Destroyer', 2, { row: 3, col: 4 }, 'horizontal');
    expect(shipCells(horizontal)).toEqual([
      { row: 3, col: 4 },
      { row: 3, col: 5 },
    ]);

    const vertical = makeShip('Carrier', 5, { row: 0, col: 0 }, 'vertical');
    expect(shipCells(vertical)).toHaveLength(5);
    expect(shipCells(vertical)[4]).toEqual({ row: 4, col: 0 });
  });

  test('validates placement in bounds and without overlap', () => {
    const board = createEmptyBoard();
    const ship = makeShip('Carrier', 5, { row: 0, col: 0 }, 'horizontal');
    expect(isValidPlacement(board, ship)).toBe(true);

    const outOfBounds = makeShip('Carrier', 5, { row: 0, col: 6 }, 'horizontal');
    expect(isValidPlacement(board, outOfBounds)).toBe(false);

    const placed = buildBoard([ship]);
    const overlap = makeShip('Battleship', 4, { row: 0, col: 2 }, 'vertical');
    expect(isValidPlacement(placed, overlap)).toBe(false);
  });

  test('applyShot marks misses, hits, and sinks', () => {
    const ship = makeShip('Destroyer', 2, { row: 0, col: 0 }, 'horizontal');
    const board = buildBoard([ship]);

    const missResult = applyShot(board, [ship], { row: 5, col: 5 });
    expect(missResult.result.outcome).toBe('miss');
    expect(missResult.board[5][5].status).toBe('miss');

    const hitResult = applyShot(missResult.board, [ship], { row: 0, col: 0 });
    expect(hitResult.result.outcome).toBe('hit');
    expect(hitResult.board[0][0].status).toBe('hit');

    const sinkResult = applyShot(hitResult.board, [ship], { row: 0, col: 1 });
    expect(sinkResult.result.outcome).toBe('sunk');
    expect(sinkResult.board[0][1].status).toBe('sunk');
    expect(sinkResult.board[0][0].status).toBe('sunk');
  });

  test('applyShot ignores already shot cells', () => {
    const board = createEmptyBoard();
    const first = applyShot(board, [], { row: 0, col: 0 });
    const second = applyShot(first.board, [], { row: 0, col: 0 });
    expect(second.result.outcome).toBe('miss');
  });

  test('detects sunk ships and win condition', () => {
    const ship = makeShip('Destroyer', 2, { row: 0, col: 0 }, 'horizontal');
    const board = buildBoard([ship]);
    expect(allShipsSunk(board, [ship])).toBe(false);

    const afterFirst = applyShot(board, [ship], { row: 0, col: 0 });
    const afterSecond = applyShot(afterFirst.board, [ship], { row: 0, col: 1 });
    expect(isShipSunk(afterSecond.board, ship)).toBe(true);
    expect(allShipsSunk(afterSecond.board, [ship])).toBe(true);
    expect(remainingShips([ship], afterSecond.board)).toEqual([]);
  });

  test('isShipSunk requires cells to be marked sunk, not merely hit', () => {
    const ship = makeShip('Destroyer', 2, { row: 0, col: 0 }, 'horizontal');
    const board = buildBoard([ship]);
    const afterFirst = applyShot(board, [ship], { row: 0, col: 0 });
    expect(afterFirst.board[0][0].status).toBe('hit');
    expect(isShipSunk(afterFirst.board, ship)).toBe(false);
    expect(remainingShips([ship], afterFirst.board)).toEqual(['Destroyer']);
  });

  test('randomFleet creates a full valid fleet', () => {
    const ships = randomFleet(FLEET);
    expect(ships).toHaveLength(FLEET.length);
    const board = buildBoard(ships);
    ships.forEach((ship) => {
      expect(shipCells(ship).every((pos) => board[pos.row][pos.col].status === 'ship')).toBe(true);
    });
  });
});
