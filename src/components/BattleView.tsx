import { type GameState } from '../engine/game';
import { type Position } from '../engine/types';
import { Board } from './Board';
import { MessageLog } from './MessageLog';
import { RemainingShips } from './RemainingShips';

interface BattleViewProps {
  state: GameState;
  onFire: (position: Position) => void;
  onRestart: () => void;
}

export function BattleView({ state, onFire, onRestart }: BattleViewProps) {
  const isPlayerTurn = state.phase === 'player-turn';
  const isOver = state.phase === 'won' || state.phase === 'lost';

  return (
    <div className="relative flex flex-col gap-6 p-4 lg:p-8">
      <header className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">Battleship</h1>
          <p className="text-slate-400">
            {isOver
              ? state.phase === 'won'
                ? 'You win!'
                : 'You lost.'
              : isPlayerTurn
                ? 'Your turn — fire on the enemy waters.'
                : 'Enemy is thinking...'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-md bg-slate-800 px-3 py-1 text-sm text-slate-300">
            Difficulty: <strong className="text-white capitalize">{state.difficulty}</strong>
          </span>
          {isOver && (
            <button
              type="button"
              onClick={onRestart}
              className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500"
            >
              Play Again
            </button>
          )}
        </div>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <Board
          title="Your Fleet"
          board={state.playerBoard}
          showShips={true}
          disabled={true}
        />
        <Board
          title="Enemy Waters"
          board={state.enemyBoard}
          showShips={false}
          onCellClick={onFire}
          disabled={!isPlayerTurn}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <MessageLog messages={state.messageLog} />
        </div>
        <div className="flex flex-col gap-4">
          <RemainingShips ships={state.playerShips} board={state.playerBoard} title="Your Ships" />
          <RemainingShips ships={state.enemyShips} board={state.enemyBoard} title="Enemy Ships" />
        </div>
      </div>

      {isOver && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-8 text-center shadow-2xl">
            <h2 className="mb-2 text-4xl font-bold text-white">
              {state.phase === 'won' ? 'Victory!' : 'Defeat'}
            </h2>
            <p className="mb-6 text-slate-300">
              {state.phase === 'won'
                ? 'You sunk the entire enemy fleet.'
                : 'The enemy sunk your fleet.'}
            </p>
            <button
              type="button"
              onClick={onRestart}
              className="rounded-md bg-emerald-600 px-6 py-3 font-medium text-white hover:bg-emerald-500"
            >
              Play Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
