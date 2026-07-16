import { useMemo } from 'react';
import { type Board, type Position, BOARD_SIZE } from '../engine/types';

type Preview = {
  positions: Position[];
  valid: boolean;
};

type BoardProps = {
  title: string;
  board: Board;
  showShips: boolean;
  onCellClick?: (position: Position) => void;
  onCellEnter?: (position: Position) => void;
  onCellLeave?: () => void;
  preview?: Preview | null;
  disabled?: boolean;
  className?: string;
};

const COL_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

export function Board({
  title,
  board,
  showShips,
  onCellClick,
  onCellEnter,
  onCellLeave,
  preview,
  disabled,
  className = '',
}: BoardProps) {
  const previewSet = useMemo(() => {
    const map = new Map<string, boolean>();
    if (!preview) return map;
    for (const pos of preview.positions) {
      map.set(`${pos.row},${pos.col}`, preview.valid);
    }
    return map;
  }, [preview]);

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <h3 className="text-lg font-semibold text-slate-200">{title}</h3>
      <div className="inline-grid grid-cols-[auto_repeat(10,minmax(0,1fr))] gap-1">
        <div className="w-6 h-6"></div>
        {COL_LABELS.map((label) => (
          <div key={label} className="flex h-6 items-center justify-center text-xs text-slate-400">
            {label}
          </div>
        ))}

        {Array.from({ length: BOARD_SIZE }).map((_, row) => (
          <div key={row} className="contents">
            <div className="flex w-6 items-center justify-center pr-1 text-xs text-slate-400">
              {row + 1}
            </div>
            {Array.from({ length: BOARD_SIZE }).map((__, col) => {
              const pos = { row, col };
              const cell = board[row][col];
              const key = `${row},${col}`;
              const isPreview = previewSet.has(key);
              const previewValid = previewSet.get(key) ?? false;

              const classes = getCellClasses(
                cell.status,
                showShips,
                isPreview,
                previewValid,
                !!onCellClick && !disabled && isClickable(cell.status, showShips)
              );

              const aria = `Row ${row + 1}, column ${COL_LABELS[col]}, ${describeStatus(cell.status, showShips)}`;

              return (
                <button
                  key={key}
                  type="button"
                  aria-label={aria}
                  disabled={disabled || !isClickable(cell.status, showShips)}
                  className={classes}
                  onClick={() => onCellClick?.(pos)}
                  onMouseEnter={() => onCellEnter?.(pos)}
                  onMouseLeave={() => onCellLeave?.()}
                >
                  <CellMarker status={cell.status} />
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

function isClickable(status: string, showShips: boolean): boolean {
  if (status === 'empty') return true;
  if (status === 'ship' && !showShips) return true;
  return false;
}

function describeStatus(status: string, showShips: boolean): string {
  if (status === 'empty') return 'unexplored';
  if (status === 'ship') return showShips ? 'ship' : 'unexplored';
  if (status === 'miss') return 'miss';
  if (status === 'hit') return 'hit';
  if (status === 'sunk') return 'sunk ship';
  return 'unknown';
}

function getCellClasses(
  status: string,
  showShips: boolean,
  isPreview: boolean,
  previewValid: boolean,
  clickable: boolean
): string {
  const base =
    'aspect-square min-w-[28px] min-h-[28px] w-full rounded-sm flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-sky-400';

  if (isPreview) {
    return `${base} ${previewValid ? 'bg-emerald-500/60 ring-1 ring-emerald-400' : 'bg-rose-500/60 ring-1 ring-rose-400'}`;
  }

  switch (status) {
    case 'ship':
      return `${base} ${showShips ? 'bg-slate-300 border border-slate-400' : 'bg-slate-700 hover:bg-slate-600'} ${clickable ? 'cursor-pointer' : ''}`;
    case 'miss':
      return `${base} bg-slate-800 text-slate-400`;
    case 'hit':
      return `${base} bg-rose-500 text-white`;
    case 'sunk':
      return `${base} bg-rose-900 border border-rose-950 text-rose-200`;
    default:
      return `${base} bg-slate-700 ${clickable ? 'hover:bg-slate-600 cursor-pointer' : ''}`;
  }
}

function CellMarker({ status }: { status: string }) {
  if (status === 'miss') {
    return <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />;
  }
  if (status === 'hit') {
    return <span className="text-sm font-bold">×</span>;
  }
  if (status === 'sunk') {
    return <span className="text-sm font-bold">×</span>;
  }
  return null;
}
