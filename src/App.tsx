import { useGameStore } from './02-application/stores/useGameStore';
import { LobbyView } from './04-presentation/views/LobbyView';
import { GameView } from './04-presentation/views/GameView';
import { StageClearView } from './04-presentation/views/StageClearView';
import { EncyclopediaView } from './04-presentation/views/EncyclopediaView';
import { EndingView } from './04-presentation/views/EndingView';

export function App() {
  const currentView = useGameStore((s) => s.currentView);

  switch (currentView) {
    case 'GAME':
      return <GameView />;
    case 'STAGE_CLEAR':
      return <StageClearView />;
    case 'ENCYCLOPEDIA':
      return <EncyclopediaView />;
    case 'ENDING':
      return <EndingView />;
    case 'LOBBY':
    default:
      return <LobbyView />;
  }
}

export default App;
