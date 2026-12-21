import { useEffect } from 'react';
import { GameProvider, useGame, type Screen } from './game/GameContext';
import { Toasts } from './components/ui';
import { TitleScreen } from './screens/TitleScreen';
import { NewGame } from './screens/NewGame';
import { Dashboard } from './screens/Dashboard';
import { Missions, BriefingScreen } from './screens/Missions';
import { Workstation } from './screens/Workstation';
import { Results } from './screens/Results';
import { Achievements, Instructions, SettingsScreen, Stats } from './screens/Pages';
import { Explorer } from './screens/Explorer';
import { sound } from './audio/sound';

/** Screens that need a registered player. */
const NEEDS_PLAYER: Screen[] = ['dashboard', 'missions', 'briefing', 'workstation', 'results', 'explorer', 'stats'];

function Router() {
  const { screen, save, go } = useGame();
  const blocked = NEEDS_PLAYER.includes(screen) && !save.player;

  useEffect(() => {
    if (blocked) go('title');
  }, [blocked, go]);

  // Browsers only allow audio after a user gesture.
  useEffect(() => {
    const unlock = () => sound.unlock();
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  if (blocked) return <TitleScreen />;
  switch (screen) {
    case 'title':
      return <TitleScreen />;
    case 'newgame':
      return <NewGame />;
    case 'dashboard':
      return <Dashboard />;
    case 'missions':
      return <Missions />;
    case 'briefing':
      return <BriefingScreen />;
    case 'workstation':
      return <Workstation />;
    case 'results':
      return <Results />;
    case 'achievements':
      return <Achievements />;
    case 'instructions':
      return <Instructions />;
    case 'settings':
      return <SettingsScreen />;
    case 'explorer':
      return <Explorer />;
    case 'stats':
      return <Stats />;
  }
}

/** Remounts the screens when the language changes, so canvases and cached text are rebuilt in the new direction. */
function LanguageScope() {
  const { save } = useGame();
  return <Router key={save.settings.language} />;
}

export default function App() {
  return (
    <GameProvider>
      <LanguageScope />
      <Toasts />
    </GameProvider>
  );
}
