import { FLEET, type Board, type Ship } from '../engine/types';
import { isShipSunk } from '../engine/board';

interface RemainingShipsProps {
  ships: Ship[];
  board: Board;
  title: string;
}

export function RemainingShips({ ships, board, title }: RemainingShipsProps) {
  return (
    <div className="rounded-lg border border-slate-700 bg-slate-900 p-4">
      <h4 className="mb-2 text-sm font-semibold uppercase tracking-wider text-slate-400">
        {title}
      </h4>
      <ul className="flex flex-wrap gap-2">
        {FLEET.map((def) => {
          const ship = ships.find((s) => s.type === def.type);
          const sunk = ship ? isShipSunk(board, ship) : true;
          return (
            <li
              key={def.type}
              className={`rounded-md px-2 py-1 text-sm ${
                sunk ? 'bg-slate-800 text-slate-500 line-through' : 'bg-sky-500/10 text-sky-300'
              }`}
            >
              {def.type}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
