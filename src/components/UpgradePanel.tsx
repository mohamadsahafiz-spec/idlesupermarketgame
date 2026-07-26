import { MousePointerClick, TrendingUp } from 'lucide-react';
import { DEPARTMENTS, GameState, COST_MULTIPLIER, CLICK_BASE_COST } from '../gameConfig';
import { calculateCost, calculateIncome, formatMoney } from '../useGameLoop';
import * as Icons from 'lucide-react';

interface UpgradePanelProps {
  state: GameState;
  onUpgradeClick: () => void;
  onUnlockDepartment: (id: string) => void;
  onUpgradeDepartment: (id: string) => void;
}

export function UpgradePanel({ state, onUpgradeClick, onUnlockDepartment, onUpgradeDepartment }: UpgradePanelProps) {
  const clickCost = calculateCost(CLICK_BASE_COST, state.clickLevel, 1.5);
  const canAffordClick = state.money >= clickCost;

  return (
    <div className="space-y-4">
      {/* Click Upgrade */}
      <div className="bg-[#fcfcfa] p-4 rounded-3xl border border-[#f0f0e8] flex flex-col gap-3 shadow-sm transition-colors hover:border-[#e5e5d8]">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 bg-[#f5f5f0] rounded-xl flex items-center justify-center text-[#5A5A40] shadow-inner border border-[#e5e5d8]">
            <MousePointerClick size={20} />
          </div>
          <div className="flex-1">
            <h4 className="text-xs font-bold text-[#4a4a40] mb-0.5">Upgrade Registers</h4>
            <p className="text-[10px] text-[#8a8a70]">
              Increases tap to +{formatMoney(state.clickLevel + 1)}
            </p>
          </div>
        </div>
        <button
          onClick={onUpgradeClick}
          disabled={!canAffordClick}
          className={`w-full py-2 rounded-xl text-xs font-bold flex justify-between px-4 transition-all focus:outline-none ${
            canAffordClick 
              ? 'bg-[#5A5A40] text-white hover:bg-[#4a4a35] active:scale-[0.98]' 
              : 'bg-gray-200 text-gray-500 cursor-not-allowed'
          }`}
        >
          <span>Lv. {state.clickLevel}</span>
          <span>{formatMoney(clickCost)}</span>
        </button>
      </div>

      <div className="h-px bg-[#e5e5d8] w-full my-4"></div>
      
      <div className="flex items-center gap-2 mb-3 px-2">
        <TrendingUp size={14} className="text-[#8a8a70]" />
        <h3 className="text-[10px] font-bold text-[#8a8a70] uppercase tracking-widest">Departments</h3>
      </div>

      {/* Departments */}
      <div className="space-y-4 pb-8">
        {DEPARTMENTS.map(dep => {
          const depState = state.departments[dep.id];
          const isUnlocked = depState?.unlocked;
          
          const cost = isUnlocked 
            ? calculateCost(dep.baseCost, depState.level, COST_MULTIPLIER)
            : dep.baseCost;
          
          const canAfford = state.money >= cost;
          // @ts-ignore - dynamic icon lookup
          const Icon = Icons[dep.iconName];

          return (
            <div key={dep.id} className={`bg-[#fcfcfa] p-4 rounded-3xl border border-[#f0f0e8] flex flex-col gap-3 shadow-sm transition-colors hover:border-[#e5e5d8] ${!isUnlocked && !canAfford ? 'opacity-70 grayscale' : ''}`}>
              <div className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-inner border border-black/5 ${isUnlocked ? dep.color.split(' ')[0].replace('bg-', 'bg-').replace('500', '50') + ' ' + dep.color.split(' ')[0].replace('bg-', 'text-') : 'bg-[#f5f5f0] text-gray-400 border-[#e5e5d8]'}`}>
                  <Icon size={20} />
                </div>
                <div className="flex-1">
                  <h4 className="text-xs font-bold text-[#4a4a40] mb-0.5">{dep.name}</h4>
                  <p className="text-[10px] text-[#8a8a70]">
                    {isUnlocked 
                      ? `Next: +${formatMoney(calculateIncome(dep.baseIncome, depState.level + 1))}/s`
                      : `Income: +${formatMoney(dep.baseIncome)}/s`
                    }
                  </p>
                </div>
              </div>
              
              <button
                onClick={() => isUnlocked ? onUpgradeDepartment(dep.id) : onUnlockDepartment(dep.id)}
                disabled={!canAfford}
                className={`w-full py-2 rounded-xl text-xs font-bold flex justify-between px-4 transition-all focus:outline-none ${
                  canAfford 
                    ? (isUnlocked 
                        ? 'bg-[#5A5A40] text-white hover:bg-[#4a4a35] active:scale-[0.98]' 
                        : 'bg-[#5A5A40] text-white hover:bg-[#4a4a35] active:scale-[0.98]')
                    : 'bg-gray-200 text-gray-500 cursor-not-allowed uppercase'
                }`}
              >
                {isUnlocked ? (
                  <>
                    <span>Lv. {depState.level}</span>
                    <span>{formatMoney(cost)}</span>
                  </>
                ) : (
                  canAfford ? (
                    <>
                      <span className="uppercase">Unlock</span>
                      <span>{formatMoney(cost)}</span>
                    </>
                  ) : (
                     <span className="w-full text-center">Requires {formatMoney(cost)}</span>
                  )
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
