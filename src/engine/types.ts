export const BOARD_SIZE = 10;

export type ShipType =
  | 'Carrier'
  | 'Battleship'
  | 'Cruiser'
  | 'Submarine'
  | 'Destroyer';

export type Orientation = 'horizontal' | 'vertical';

export type Position = {
  row: number;
  col: number;
};

export type Ship = {
  id: string;
  type: ShipType;
  size: number;
  start: Position;
  orientation: Orientation;
};

export type CellStatus = 'empty' | 'ship' | 'hit' | 'miss' | 'sunk';

export type Cell = {
  status: CellStatus;
  shipId?: string;
};

export type Board = Cell[][];

export type ShotOutcome = 'miss' | 'hit' | 'sunk';

export type ShotResult = {
  position: Position;
  outcome: ShotOutcome;
  ship?: Ship;
};

export type GamePhase =
  | 'placement'
  | 'player-turn'
  | 'ai-turn'
  | 'won'
  | 'lost';

export type Difficulty = 'easy' | 'hard';

export type FleetDef = {
  type: ShipType;
  size: number;
};

export const FLEET: FleetDef[] = [
  { type: 'Carrier', size: 5 },
  { type: 'Battleship', size: 4 },
  { type: 'Cruiser', size: 3 },
  { type: 'Submarine', size: 3 },
  { type: 'Destroyer', size: 2 },
];
