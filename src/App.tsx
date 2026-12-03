import { useEffect } from 'react';
import { APP_NAME, APP_VERSION } from './01-domain/constants/appMetadata';
import { useGameStore } from './02-application/stores/useGameStore';
import { LobbyView } from './04-presentation/views/LobbyView';
import { GameView } from './04-presentation/views/GameView';
import { StageClearView } from './04-presentation/views/StageClearView';
import { EncyclopediaView } from './04-presentation/views/EncyclopediaView';
import { EndingView } from './04-presentation/views/EndingView';

const VIEW_TITLE_SUFFIX: Record<string, string> = {
  GAME: '탐험 진행 중',
  STAGE_CLEAR: '봉인 해제 완료',
  ENCYCLOPEDIA: '역사 대도감',
  ENDING: '수호 인증서',
};

export function App() {
  const currentView = useGameStore((s) => s.currentView);

  useEffect(() => {
    const suffix = VIEW_TITLE_SUFFIX[currentView];
    document.title = suffix ? `${APP_NAME} · ${suffix}` : APP_NAME;
    document.documentElement.dataset.appName = APP_NAME;
    document.documentElement.dataset.appVersion = APP_VERSION;
  }, [currentView]);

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
