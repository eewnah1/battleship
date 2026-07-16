import { FLEET, type Ship, type ShipType } from '../engine/types';

interface ShipPaletteProps {
  playerShips: Ship[];
  selectedShip: ShipType | null;
  onSelect: (shipType: ShipType) => void;
}

export function ShipPalette({ playerShips, selectedShip, onSelect }: ShipPaletteProps) {
  const placed = new Set(playerShips.map((s) => s.type));

  return (
    <div className="flex flex-col gap-3">
      {FLEET.map((def) => {
        const isPlaced = placed.has(def.type);
        const isSelected = selectedShip === def.type;
        return (
          <button
            key={def.type}
            type="button"
            onClick={() => onSelect(def.type)}
            className={`flex items-center justify-between rounded-lg border px-4 py-3 text-left transition ${
              isSelected
                ? 'border-sky-500 bg-sky-500/10'
                : 'border-slate-700 bg-slate-800 hover:bg-slate-700'
            }`}
          >
            <span className="font-medium text-slate-200">{def.type}</span>
            <span className="flex gap-1">
              {Array.from({ length: def.size }).map((_, i) => (
                <span
                  key={i}
                  className={`h-3 w-3 rounded-sm ${isPlaced ? 'bg-slate-400' : 'bg-slate-600'}`}
                />
              ))}
            </span>
          </button>
        );
      })}
    </div>
  );
}
