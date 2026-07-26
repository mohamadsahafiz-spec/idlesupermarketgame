import { Store, RotateCcw, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { useGameLoop, formatMoney } from './useGameLoop';
import { StoreFloor } from './components/StoreFloor';
import { UpgradePanel } from './components/UpgradePanel';

export default function App() {
  const { 
    state, 
    manualClick, 
    upgradeClick, 
    unlockDepartment, 
    upgradeDepartment, 
    resetGame,
    cheatMoney,
    totalIncome 
  } = useGameLoop();

  const [cheatClicks, setCheatClicks] = useState(0);

  const handleLogoClick = () => {
    setCheatClicks(prev => {
      if (prev + 1 >= 5) {
         cheatMoney();
         return 0;
      }
      return prev + 1;
    });
  };

  return (
    <div className="min-h-screen bg-[#f1f5f9] text-[#334155] flex flex-col font-sans select-none overflow-hidden">
      {/* Header */}
      <header className="h-20 bg-white border-b-4 border-[#e2e8f0] px-4 md:px-8 flex items-center justify-between shadow-sm z-20 shrink-0">
        <div className="flex items-center gap-4">
          <div 
            onClick={handleLogoClick}
            className="w-12 h-12 bg-[#3b82f6] rounded-xl flex items-center justify-center text-white font-black text-2xl cursor-pointer hover:bg-[#2563eb] transition-colors border-b-4 border-[#1d4ed8]"
          >
            SM
          </div>
          <div className="flex flex-col">
            <h1 className="text-xl font-black leading-tight tracking-tight text-[#0f172a] uppercase">Supermarket</h1>
            <div className="text-[11px] uppercase tracking-widest font-bold text-[#3b82f6]">Idle Tycoon</div>
          </div>
        </div>
        <div className="flex gap-3 md:gap-6 items-center">
          <div className="bg-[#f8fafc] border-2 border-[#e2e8f0] rounded-xl py-1.5 md:py-2 px-4 md:px-6 flex items-center gap-3 shadow-inner">
            <span className="text-[#0f172a] font-black text-base md:text-lg">{formatMoney(state.money)}</span>
            <div className="w-6 h-6 bg-[#22c55e] rounded flex items-center justify-center text-white text-[12px] font-black border-b-2 border-[#16a34a]">$</div>
          </div>
          <div className="bg-[#f8fafc] border-2 border-[#e2e8f0] rounded-xl py-1.5 md:py-2 px-4 md:px-6 hidden sm:flex items-center gap-3 shadow-inner">
            <span className="text-[#3b82f6] font-black text-base md:text-lg">+{formatMoney(totalIncome)}/s</span>
            <div className="w-6 h-6 bg-[#3b82f6] rounded flex items-center justify-center text-white text-[12px] font-black border-b-2 border-[#2563eb]">
              <TrendingUp size={14} />
            </div>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <main className="flex-1 w-full mx-auto flex flex-col lg:flex-row overflow-hidden">
        {/* Left: Store Floor View */}
        <section className="flex-1 flex flex-col bg-[#0f172a] overflow-hidden relative">
          <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10 shrink-0 pointer-events-none">
            <button 
              onClick={resetGame}
              className="pointer-events-auto text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 text-white/50 hover:text-red-400 transition-colors px-3 py-1.5 rounded-lg focus:outline-none bg-black/20 backdrop-blur-sm"
              title="Hard Reset"
            >
              <RotateCcw size={12} /> Reset
            </button>
          </div>
          <div className="flex-1 relative w-full h-full overflow-hidden">
            {/* We scale the store floor and center it using flex */}
            <div className="absolute inset-0 flex items-center justify-center min-w-[800px] min-h-[800px] pointer-events-auto">
              <StoreFloor state={state} onManualClick={manualClick} />
            </div>
          </div>
        </section>

        {/* Right: Upgrades Panel */}
        <section className="w-full lg:w-96 flex flex-col bg-white border-l-4 border-[#e2e8f0] p-4 md:p-6 shrink-0 z-10 shadow-2xl lg:shadow-none">
           <div className="shrink-0 mb-4 border-b-2 border-slate-100 pb-4">
            <h2 className="text-xl font-black text-[#0f172a] uppercase tracking-wider">Management</h2>
          </div>
          <div className="flex-1 overflow-y-auto pr-2 -mr-2">
            <UpgradePanel 
              state={state} 
              onUpgradeClick={upgradeClick}
              onUnlockDepartment={unlockDepartment}
              onUpgradeDepartment={upgradeDepartment}
            />
          </div>
        </section>
      </main>
    </div>
  );
}
