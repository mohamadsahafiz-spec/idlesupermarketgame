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
      <div className="bg-slate-50 p-4 rounded-2xl border-2 border-slate-200 flex flex-col gap-3 transition-colors hover:border-slate-300">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-slate-200 rounded-xl flex items-center justify-center text-slate-500 shadow-inner border-2 border-slate-300">
            <MousePointerClick size={24} />
          </div>
          <div className="flex-1 pt-1">
            <h4 className="text-sm font-black text-slate-800 uppercase tracking-wide">Cashiers</h4>
            <p className="text-[11px] font-bold text-slate-500">
              Tap income +{formatMoney(state.clickLevel + 1)}
            </p>
          </div>
        </div>
        <button
          onClick={onUpgradeClick}
          disabled={!canAffordClick}
          className={`w-full py-2.5 rounded-xl text-xs font-black uppercase tracking-wider flex justify-between px-4 transition-all focus:outline-none border-b-4 ${
            canAffordClick 
              ? 'bg-[#3b82f6] border-[#2563eb] text-white hover:bg-[#2563eb] active:translate-y-1 active:border-b-0 active:mb-1' 
              : 'bg-slate-300 border-slate-400 text-slate-500 cursor-not-allowed'
          }`}
        >
          <span>Lv. {state.clickLevel}</span>
          <span className={canAffordClick ? 'text-[#a3e635]' : ''}>{formatMoney(clickCost)}</span>
        </button>
      </div>

      <div className="h-1 bg-slate-100 rounded-full w-full my-4"></div>
      
      <div className="flex items-center gap-2 mb-3 px-2">
        <TrendingUp size={16} className="text-slate-400" />
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Departments</h3>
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
            <div key={dep.id} className={`bg-slate-50 p-4 rounded-2xl border-2 border-slate-200 flex flex-col gap-3 transition-colors hover:border-slate-300 ${!isUnlocked && !canAfford ? 'opacity-70 grayscale' : ''}`}>
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-inner border-2 ${isUnlocked ? 'bg-white border-slate-200 ' + dep.color.split(' ')[0].replace('bg-', 'text-') : 'bg-slate-200 text-slate-400 border-slate-300'}`}>
                  <Icon size={24} />
                </div>
                <div className="flex-1 pt-1">
                  <h4 className="text-sm font-black text-slate-800 uppercase tracking-wide">{dep.name}</h4>
                  <p className="text-[11px] font-bold text-slate-500">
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
                className={`w-full py-2.5 rounded-xl text-xs font-black uppercase tracking-wider flex justify-between px-4 transition-all focus:outline-none border-b-4 ${
                  canAfford 
                    ? (isUnlocked 
                        ? 'bg-[#3b82f6] border-[#2563eb] text-white hover:bg-[#2563eb] active:translate-y-1 active:border-b-0 active:mb-1' 
                        : 'bg-[#22c55e] border-[#16a34a] text-white hover:bg-[#16a34a] active:translate-y-1 active:border-b-0 active:mb-1')
                    : 'bg-slate-300 border-slate-400 text-slate-500 cursor-not-allowed uppercase'
                }`}
              >
                {isUnlocked ? (
                  <>
                    <span>Lv. {depState.level}</span>
                    <span className={canAfford ? 'text-[#a3e635]' : ''}>{formatMoney(cost)}</span>
                  </>
                ) : (
                  canAfford ? (
                    <>
                      <span>Unlock</span>
                      <span className="text-yellow-300">{formatMoney(cost)}</span>
                    </>
                  ) : (
                     <span className="w-full text-center tracking-normal">Requires {formatMoney(cost)}</span>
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
