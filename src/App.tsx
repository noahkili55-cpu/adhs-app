// ─────────────────────────────────────────────
//  App.tsx – Globales Layout + Navigation
// ─────────────────────────────────────────────

import { useState } from 'react';
import { useGameStore } from './store/useGameStore';
import { XPBar } from './components/XPBar';
import { BottomNav, Screen } from './components/BottomNav';
import { QuestlogScreen } from './screens/QuestlogScreen';
import { SkilltreeScreen } from './screens/SkilltreeScreen';
import { ItemsScreen } from './screens/ItemsScreen';
import { LEVEL_TITLES } from './types';

function App() {
  const [screen, setScreen] = useState<Screen>('quests');
  const { state } = useGameStore();
  const { player } = state;
  const playerTitle = LEVEL_TITLES[player.level] ?? 'Abenteurer';

  return (
    <div className="app-root">
      <div className="app-bg" />

      {/* app-shell zentriert auf 480px und enthält Header + Content */}
      <div className="app-shell">
        {/* ── Globaler Header ── */}
        <header className="app-header">
          <div className="header-title-row">
            <span className="header-emblem">🐉</span>
            <div>
              <div className="app-title">ADHS Questlog</div>
              <div className="app-subtitle">Skyrim Edition</div>
            </div>
          </div>
          <XPBar player={player} />
        </header>

        {/* ── Screen-Content ── */}
        {screen === 'quests' && <QuestlogScreen />}
        {screen === 'skills' && (
          <SkilltreeScreen
            playerTitle={playerTitle}
            playerLevel={player.level}
          />
        )}
        {screen === 'items' && <ItemsScreen />}
      </div>

      {/* ── Bottom Navigation ── */}
      <BottomNav current={screen} onChange={setScreen} />
    </div>
  );
}

export default App;
