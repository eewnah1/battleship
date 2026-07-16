import {
  FLEET,
  type Board,
  type Difficulty,
  type GamePhase,
  type Orientation,
  type Position,
  type Ship,
  type ShipType,
} from './types';
import {
  allShipsSunk,
  applyShot,
  buildBoard,
  createEmptyBoard,
  isValidPlacement,
  makeShip,
  randomFleet,
  remainingShips,
} from './board';


export type GameState = {
  phase: GamePhase;
  playerShips: Ship[];
  playerBoard: Board;
  enemyShips: Ship[];
  enemyBoard: Board;
  selectedShip: ShipType | null;
  orientation: Orientation;
  messageLog: string[];
  difficulty: Difficulty;
};

export const SHIP_NAMES: Record<ShipType, string> = {
  Carrier: 'Carrier',
  Battleship: 'Battleship',
  Cruiser: 'Cruiser',
  Submarine: 'Submarine',
  Destroyer: 'Destroyer',
};

function formatResult(role: 'You' | 'Enemy', result: { outcome: 'miss' | 'hit' | 'sunk'; ship?: Ship }): string {
  if (result.outcome === 'miss') return `${role}: Miss.`;
  if (result.outcome === 'hit') return `${role}: Hit!`;
  if (result.outcome === 'sunk' && result.ship) {
    return role === 'You'
      ? `${role}: You sunk the enemy ${result.ship.type}!`
      : `${role}: They sunk your ${result.ship.type}!`;
  }
  return `${role}: Hit!`;
}

export function initialState(): GameState {
  return {
    phase: 'placement',
    playerShips: [],
    playerBoard: createEmptyBoard(),
    enemyShips: [],
    enemyBoard: createEmptyBoard(),
    selectedShip: 'Carrier',
    orientation: 'horizontal',
    messageLog: ['Place your fleet. Click a cell to set the ship start.'],
    difficulty: 'hard',
  };
}

function buildOtherBoard(ships: Ship[], excludeType: ShipType): Board {
  return buildBoard(ships.filter((s) => s.type !== excludeType));
}

export function selectShip(state: GameState, shipType: ShipType): GameState {
  return { ...state, selectedShip: shipType };
}

export function toggleOrientation(state: GameState): GameState {
  const orientation = state.orientation === 'horizontal' ? 'vertical' : 'horizontal';
  return { ...state, orientation };
}

export function setDifficulty(state: GameState, difficulty: Difficulty): GameState {
  return { ...state, difficulty };
}

export function placeSelectedShip(
  state: GameState,
  position: Position
): GameState {
  if (state.phase !== 'placement' || !state.selectedShip) return state;

  const size = FLEET.find((f) => f.type === state.selectedShip!)!.size;
  const newShip = makeShip(
    state.selectedShip,
    size,
    position,
    state.orientation
  );

  const otherShips = state.playerShips.filter((s) => s.type !== state.selectedShip);
  const tempBoard = buildOtherBoard(state.playerShips, state.selectedShip!);

  if (!isValidPlacement(tempBoard, newShip)) {
    return { ...state, messageLog: [...state.messageLog, 'Invalid placement.'] };
  }

  const playerShips = [...otherShips, newShip];
  const playerBoard = buildBoard(playerShips);
  const nextSelected = nextUnplacedShip(playerShips);

  return {
    ...state,
    playerShips,
    playerBoard,
    selectedShip: nextSelected,
    messageLog: [...state.messageLog, `${SHIP_NAMES[newShip.type]} placed.`],
  };
}

function nextUnplacedShip(ships: Ship[]): ShipType | null {
  const placed = new Set(ships.map((s) => s.type));
  const next = FLEET.find((f) => !placed.has(f.type));
  return next ? next.type : null;
}

export function randomizePlacement(state: GameState): GameState {
  const playerShips = randomFleet(FLEET);
  const playerBoard = buildBoard(playerShips);
  return {
    ...state,
    playerShips,
    playerBoard,
    selectedShip: null,
    messageLog: [...state.messageLog, 'Fleet randomized.'],
  };
}

export function resetPlacement(state: GameState): GameState {
  return {
    ...state,
    playerShips: [],
    playerBoard: createEmptyBoard(),
    selectedShip: 'Carrier',
    messageLog: [...state.messageLog, 'Placement reset.'],
  };
}

export function startGame(state: GameState): GameState {
  if (state.playerShips.length !== FLEET.length) return state;

  const enemyShips = randomFleet(FLEET);
  const enemyBoard = buildBoard(enemyShips);

  return {
    ...state,
    phase: 'player-turn',
    enemyShips,
    enemyBoard,
    messageLog: [...state.messageLog, 'Battle begins! Your turn.'],
  };
}

export function playerShoot(
  state: GameState,
  position: Position
): GameState {
  if (state.phase !== 'player-turn') return state;

  const cell = state.enemyBoard[position.row][position.col];
  if (cell.status === 'hit' || cell.status === 'miss' || cell.status === 'sunk') {
    return state;
  }

  const { board: enemyBoard, result } = applyShot(
    state.enemyBoard,
    state.enemyShips,
    position
  );

  const messageLog = [...state.messageLog, formatResult('You', result)];

  if (allShipsSunk(enemyBoard, state.enemyShips)) {
    return {
      ...state,
      enemyBoard,
      phase: 'won',
      messageLog: [...messageLog, 'You win!'],
    };
  }

  return {
    ...state,
    enemyBoard,
    phase: 'ai-turn',
    messageLog,
  };
}

export function aiShoot(state: GameState, position: Position): GameState {
  if (state.phase !== 'ai-turn') return state;

  const { board: playerBoard, result } = applyShot(
    state.playerBoard,
    state.playerShips,
    position
  );

  const messageLog = [...state.messageLog, formatResult('Enemy', result)];

  if (allShipsSunk(playerBoard, state.playerShips)) {
    return {
      ...state,
      playerBoard,
      phase: 'lost',
      messageLog: [...messageLog, 'You lost.'],
    };
  }

  return {
    ...state,
    playerBoard,
    phase: 'player-turn',
    messageLog,
  };
}

export function restartGame(): GameState {
  return initialState();
}

export function playerRemainingShips(state: GameState): ShipType[] {
  return remainingShips(state.playerShips, state.playerBoard);
}

export function enemyRemainingShips(state: GameState): ShipType[] {
  return remainingShips(state.enemyShips, state.enemyBoard);
}
