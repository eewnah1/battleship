import { useEffect } from 'react';
import { useGame } from './hooks/useGame';
import { PlacementView } from './components/PlacementView';
import { BattleView } from './components/BattleView';

function App() {
  const { state, actions } = useGame();

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (state.phase !== 'placement') return;
      if (e.key.toLowerCase() === 'r') {
        actions.toggleOrientation();
      }
    }

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [state.phase, actions]);

  if (state.phase === 'placement') {
    return (
      <div className="min-h-screen bg-slate-950">
        <div className="mx-auto max-w-6xl">
          <PlacementView state={state} actions={actions} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950">
      <div className="mx-auto max-w-6xl">
        <BattleView state={state} onFire={actions.shoot} onRestart={actions.restart} />
      </div>
    </div>
  );
}

export default App;
