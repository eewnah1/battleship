import { useEffect, useMemo, useReducer, useRef } from 'react';
import {
  type Difficulty,
  FLEET,
  type Position,
  type ShipType,
} from '../engine/types';
import {
  type GameState,
  aiShoot,
  initialState,
  placeSelectedShip,
  playerShoot,
  randomizePlacement,
  resetPlacement,
  restartGame,
  selectShip,
  setDifficulty,
  startGame,
  toggleOrientation,
} from '../engine/game';
import { HuntTargetAI } from '../engine/ai';
import { applyShot, shipCells } from '../engine/board';

type Action =
  | { type: 'selectShip'; shipType: ShipType }
  | { type: 'toggleOrientation' }
  | { type: 'setDifficulty'; difficulty: Difficulty }
  | { type: 'placeShip'; position: Position }
  | { type: 'randomize' }
  | { type: 'reset' }
  | { type: 'start' }
  | { type: 'shoot'; position: Position }
  | { type: 'aiShoot'; position: Position }
  | { type: 'restart' };

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'selectShip':
      return selectShip(state, action.shipType);
    case 'toggleOrientation':
      return toggleOrientation(state);
    case 'setDifficulty':
      return setDifficulty(state, action.difficulty);
    case 'placeShip':
      return placeSelectedShip(state, action.position);
    case 'randomize':
      return randomizePlacement(state);
    case 'reset':
      return resetPlacement(state);
    case 'start':
      return startGame(state);
    case 'shoot':
      return playerShoot(state, action.position);
    case 'aiShoot':
      return aiShoot(state, action.position);
    case 'restart':
      return restartGame();
    default:
      return state;
  }
}

export function useGame() {
  const aiRef = useRef<HuntTargetAI | null>(null);
  const [state, dispatch] = useReducer(reducer, undefined, initialState);

  useEffect(() => {
    if (state.phase !== 'ai-turn' || !aiRef.current) return;

    const id = setTimeout(() => {
      const move = aiRef.current!.nextMove();
      const { result } = applyShot(state.playerBoard, state.playerShips, move);

      aiRef.current!.update({
        position: move,
        outcome: result.outcome,
        sunkShipCells:
          result.outcome === 'sunk' && result.ship ? shipCells(result.ship) : undefined,
      });

      dispatch({ type: 'aiShoot', position: move });
    }, 700);

    return () => clearTimeout(id);
  }, [state.phase]);

  const actions = useMemo(
    () => ({
      selectShip: (shipType: ShipType) => dispatch({ type: 'selectShip', shipType }),
      toggleOrientation: () => dispatch({ type: 'toggleOrientation' }),
      setDifficulty: (difficulty: Difficulty) => dispatch({ type: 'setDifficulty', difficulty }),
      placeShip: (position: Position) => dispatch({ type: 'placeShip', position }),
      randomize: () => dispatch({ type: 'randomize' }),
      reset: () => dispatch({ type: 'reset' }),
      start: () => {
        aiRef.current = new HuntTargetAI(
          FLEET.map((f) => f.size),
          state.difficulty
        );
        dispatch({ type: 'start' });
      },
      shoot: (position: Position) => dispatch({ type: 'shoot', position }),
      restart: () => {
        aiRef.current = null;
        dispatch({ type: 'restart' });
      },
    }),
    [dispatch, state.difficulty]
  );

  return { state, actions };
}
