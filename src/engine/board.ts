import {
  BOARD_SIZE,
  type Board,
  type Cell,
  type FleetDef,
  type Orientation,
  type Position,
  type Ship,
  type ShipType,
  type ShotResult,
} from './types';

export function inBounds({ row, col }: Position): boolean {
  return row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE;
}

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => ({ status: 'empty' } as Cell))
  );
}

export function cloneBoard(board: Board): Board {
  return board.map((row) => row.map((cell) => ({ ...cell })));
}

export function shipCells(ship: Ship): Position[] {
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

export function getCell(board: Board, pos: Position): Cell | undefined {
  if (!inBounds(pos)) return undefined;
  return board[pos.row][pos.col];
}

export function makeShip(
  type: ShipType,
  size: number,
  start: Position,
  orientation: Orientation
): Ship {
  return {
    id: `${type}-${start.row}-${start.col}`,
    type,
    size,
    start,
    orientation,
  };
}

export function isValidPlacement(
  board: Board,
  ship: Ship,
  ignoreShipId?: string
): boolean {
  for (const pos of shipCells(ship)) {
    if (!inBounds(pos)) return false;
    const cell = board[pos.row][pos.col];
    if (cell.status === 'ship' && cell.shipId !== ignoreShipId) return false;
  }
  return true;
}

export function buildBoard(ships: Ship[]): Board {
  const board = createEmptyBoard();
  for (const ship of ships) {
    for (const pos of shipCells(ship)) {
      board[pos.row][pos.col] = { status: 'ship', shipId: ship.id };
    }
  }
  return board;
}

export function placeShip(board: Board, ship: Ship): Board {
  const next = cloneBoard(board);
  for (const pos of shipCells(ship)) {
    next[pos.row][pos.col] = { status: 'ship', shipId: ship.id };
  }
  return next;
}

export function randomInt(max: number): number {
  return Math.floor(Math.random() * max);
}

export function shuffle<T>(array: T[]): T[] {
  const arr = array.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function randomOrientation(): Orientation {
  return Math.random() < 0.5 ? 'horizontal' : 'vertical';
}

export function randomFleet(fleet: FleetDef[], attemptsPerShip = 200): Ship[] {
  const order = shuffle(fleet.slice());

  function tryPlace(remaining: FleetDef[], placed: Ship[] = []): Ship[] | null {
    if (remaining.length === 0) return placed;

    const current = remaining[0];
    const rest = remaining.slice(1);
    const board = buildBoard(placed);

    for (let attempt = 0; attempt < attemptsPerShip; attempt++) {
      const start: Position = {
        row: randomInt(BOARD_SIZE),
        col: randomInt(BOARD_SIZE),
      };
      const orientation = randomOrientation();
      const ship = makeShip(current.type, current.size, start, orientation);

      if (isValidPlacement(board, ship)) {
        const result = tryPlace(rest, [...placed, ship]);
        if (result) return result;
      }
    }

    // If random attempts failed, do a deterministic scan with backtracking.
    const candidates: Ship[] = [];
    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        for (const orientation of ['horizontal', 'vertical'] as Orientation[]) {
          const ship = makeShip(current.type, current.size, { row, col }, orientation);
          if (isValidPlacement(board, ship)) candidates.push(ship);
        }
      }
    }

    for (const ship of shuffle(candidates)) {
      const result = tryPlace(rest, [...placed, ship]);
      if (result) return result;
    }

    return null;
  }

  const ships = tryPlace(order);
  if (!ships) {
    throw new Error('Unable to generate a valid random fleet');
  }
  return ships;
}

export function findShipById(ships: Ship[], shipId: string): Ship | undefined {
  return ships.find((s) => s.id === shipId);
}

export function isShipSunk(board: Board, ship: Ship): boolean {
  return shipCells(ship).every((pos) => {
    const cell = getCell(board, pos);
    return cell?.status === 'sunk' || cell?.status === 'hit';
  });
}

export function applyShot(
  board: Board,
  ships: Ship[],
  position: Position
): { board: Board; result: ShotResult } {
  const next = cloneBoard(board);
  const cell = getCell(next, position);

  if (!cell) {
    return {
      board: next,
      result: { position, outcome: 'miss' },
    };
  }

  if (cell.status === 'hit' || cell.status === 'sunk' || cell.status === 'miss') {
    return {
      board: next,
      result: { position, outcome: 'miss' },
    };
  }

  if (cell.status === 'empty') {
    cell.status = 'miss';
    return {
      board: next,
      result: { position, outcome: 'miss' },
    };
  }

  cell.status = 'hit';
  const shipId = cell.shipId!;
  const ship = findShipById(ships, shipId);

  if (!ship) {
    return { board: next, result: { position, outcome: 'hit' } };
  }

  const cells = shipCells(ship);
  const allHit = cells.every(
    (pos) => getCell(next, pos)?.status === 'hit' || getCell(next, pos)?.status === 'sunk'
  );

  if (allHit) {
    for (const pos of cells) {
      const c = getCell(next, pos)!;
      c.status = 'sunk';
    }
    return {
      board: next,
      result: { position, outcome: 'sunk', ship },
    };
  }

  return {
    board: next,
    result: { position, outcome: 'hit', ship },
  };
}

export function allShipsSunk(board: Board, ships: Ship[]): boolean {
  return ships.every((ship) => isShipSunk(board, ship));
}

export function remainingShips(ships: Ship[], board: Board): ShipType[] {
  return ships
    .filter((ship) => !isShipSunk(board, ship))
    .map((ship) => ship.type);
}

export function outcomeMessage(result: ShotResult): string {
  if (result.outcome === 'miss') return 'Miss.';
  if (result.outcome === 'hit') return `Hit!`;
  if (result.outcome === 'sunk' && result.ship) {
    return `You sunk my ${result.ship.type}!`;
  }
  return 'Hit!';
}
