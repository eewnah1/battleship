import { useMemo, useState } from 'react';
import { type GameState } from '../engine/game';
import { FLEET, type Difficulty, type Position, type ShipType } from '../engine/types';
import { buildBoard, isValidPlacement, makeShip, shipCells } from '../engine/board';
import { Board } from './Board';
import { ShipPalette } from './ShipPalette';
import { MessageLog } from './MessageLog';

interface PlacementViewProps {
  state: GameState;
  actions: {
    selectShip: (shipType: ShipType) => void;
    toggleOrientation: () => void;
    setDifficulty: (difficulty: Difficulty) => void;
    placeShip: (position: Position) => void;
    randomize: () => void;
    reset: () => void;
    start: () => void;
  };
}

export function PlacementView({ state, actions }: PlacementViewProps) {
  const [hover, setHover] = useState<Position | null>(null);

  const preview = useMemo(() => {
    if (!state.selectedShip || !hover) return null;
    const size = FLEET.find((f) => f.type === state.selectedShip!)!.size;
    const ship = makeShip(state.selectedShip, size, hover, state.orientation);
    const otherShips = state.playerShips.filter((s) => s.type !== state.selectedShip);
    const tempBoard = buildBoard(otherShips);
    const valid = isValidPlacement(tempBoard, ship);
    const positions = shipCells(ship);
    return { positions, valid };
  }, [state.selectedShip, state.orientation, hover, state.playerShips]);

  const allPlaced = state.playerShips.length === FLEET.length;

  return (
    <div className="flex flex-col gap-6 p-4 lg:p-8">
      <header className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">Battleship</h1>
          <p className="text-slate-400">Place your fleet on the 10×10 grid.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-slate-400">
            Difficulty
            <select
              value={state.difficulty}
              onChange={(e) => actions.setDifficulty(e.target.value as Difficulty)}
              className="rounded-md border border-slate-600 bg-slate-800 px-2 py-1 text-slate-200"
            >
              <option value="easy">Easy</option>
              <option value="hard">Hard</option>
            </select>
          </label>
          <span className="text-sm text-slate-400">
            Orientation: <strong className="text-slate-200 capitalize">{state.orientation}</strong>
          </span>
          <button
            type="button"
            onClick={actions.toggleOrientation}
            className="rounded-md bg-slate-700 px-4 py-2 text-sm font-medium text-white hover:bg-slate-600"
          >
            Rotate (R)
          </button>
          <button
            type="button"
            onClick={actions.randomize}
            className="rounded-md bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-500"
          >
            Randomize
          </button>
          <button
            type="button"
            onClick={actions.reset}
            className="rounded-md bg-slate-700 px-4 py-2 text-sm font-medium text-white hover:bg-slate-600"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={actions.start}
            disabled={!allPlaced}
            className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500 disabled:opacity-50"
          >
            Confirm
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_320px]">
        <Board
          title="Your Fleet"
          board={state.playerBoard}
          showShips={true}
          onCellClick={actions.placeShip}
          onCellEnter={(pos) => setHover(pos)}
          onCellLeave={() => setHover(null)}
          preview={preview}
        />

        <div className="flex flex-col gap-4">
          <ShipPalette
            playerShips={state.playerShips}
            selectedShip={state.selectedShip}
            onSelect={actions.selectShip}
          />
          <MessageLog messages={state.messageLog} />
        </div>
      </div>
    </div>
  );
}
