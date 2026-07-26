import { Store, RotateCcw } from 'lucide-react';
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
  const [is3DMode, setIs3DMode] = useState(false);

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
    <div className="min-h-screen bg-[#f5f5f0] text-[#4a4a40] flex flex-col font-sans select-none overflow-hidden">
      {/* Header */}
      <header className="h-20 bg-white border-b border-[#e5e5d8] px-4 md:px-8 flex items-center justify-between shadow-sm z-20 shrink-0">
        <div className="flex items-center gap-4">
          <div 
            onClick={handleLogoClick}
            className="w-12 h-12 bg-[#5A5A40] rounded-2xl flex items-center justify-center text-white font-serif text-2xl italic cursor-pointer hover:bg-[#4a4a35] transition-colors"
          >
            G
          </div>
          <div className="flex flex-col">
            <h1 className="font-serif text-xl font-bold leading-tight tracking-tight text-[#2d2d26]">GreenLeaf Market</h1>
            <div className="text-[10px] uppercase tracking-wider font-bold text-[#8a8a70]">Grow your retail empire</div>
          </div>
        </div>
        <div className="flex gap-3 md:gap-6 items-center">
          <button 
            onClick={() => setIs3DMode(!is3DMode)}
            className="bg-[#e5e5d8] text-[#5A5A40] hover:bg-[#d6d6c8] px-3 py-1.5 md:px-4 md:py-2 rounded-full text-[10px] md:text-xs font-bold uppercase tracking-wider transition-colors shadow-inner"
          >
            {is3DMode ? '2D View' : '3D View'}
          </button>
          <div className="bg-[#fdfdfb] border border-[#e5e5d8] rounded-full py-1.5 md:py-2 px-4 md:px-6 flex items-center gap-3 shadow-inner">
            <span className="text-[#5A5A40] font-bold text-base md:text-lg">{formatMoney(state.money)}</span>
            <div className="w-6 h-6 bg-[#d97706] rounded-full flex items-center justify-center text-white text-[10px] font-bold">$</div>
          </div>
          <div className="bg-[#fdfdfb] border border-[#e5e5d8] rounded-full py-1.5 md:py-2 px-4 md:px-6 hidden sm:flex items-center gap-3 shadow-inner">
            <span className="text-[#2563eb] font-bold text-base md:text-lg">+{formatMoney(totalIncome)}/s</span>
            <div className="w-6 h-6 bg-[#2563eb] rounded-full flex items-center justify-center text-white text-[10px] font-bold">◆</div>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <main className="flex-1 w-full mx-auto flex flex-col lg:flex-row h-[calc(100vh-80px)] overflow-hidden">
        {/* Left: Store Floor View */}
        <section className="flex-1 flex flex-col bg-[#e9e9e0] overflow-y-auto p-4 md:p-6">
          <div className="flex justify-between items-center mb-6 shrink-0">
            <h2 className="font-serif italic text-2xl text-[#2d2d26]">Store Floor</h2>
            <button 
              onClick={resetGame}
              className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 text-[#8a8a70] hover:text-red-600 transition-colors px-3 py-1.5 rounded-lg focus:outline-none"
              title="Hard Reset"
            >
              <RotateCcw size={14} /> Hard Reset
            </button>
          </div>
          <div className="flex-1 relative">
            <StoreFloor state={state} onManualClick={manualClick} is3DMode={is3DMode} />
          </div>
        </section>

        {/* Right: Upgrades Panel */}
        <section className="w-full lg:w-80 flex flex-col bg-white border-l border-[#e5e5d8] p-4 md:p-6 shrink-0 z-10 shadow-xl lg:shadow-none">
           <div className="shrink-0 mb-6">
            <h2 className="font-serif italic text-2xl text-[#2d2d26]">Upgrades</h2>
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
