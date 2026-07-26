import { useState, useEffect, useCallback, useRef } from 'react';
import { GameState, DEPARTMENTS, INITIAL_STATE, COST_MULTIPLIER, CLICK_BASE_COST } from './gameConfig';

const SAVE_KEY = 'idle_supermarket_save_v1';

export function formatMoney(amount: number): string {
  if (amount >= 1e9) return `$${(amount / 1e9).toFixed(2)}B`;
  if (amount >= 1e6) return `$${(amount / 1e6).toFixed(2)}M`;
  if (amount >= 1e3) return `$${(amount / 1e3).toFixed(2)}k`;
  return `$${Math.floor(amount).toString()}`;
}

export function calculateCost(baseCost: number, level: number, multiplier = 1.15): number {
  return Math.floor(baseCost * Math.pow(multiplier, level));
}

export function calculateIncome(baseIncome: number, level: number): number {
  return baseIncome * level;
}

export function getTotalIncome(state: GameState): number {
  let total = 0;
  DEPARTMENTS.forEach(dep => {
    const depState = state.departments[dep.id];
    if (depState?.unlocked) {
      total += calculateIncome(dep.baseIncome, depState.level);
    }
  });
  return total;
}

export function useGameLoop() {
  const [state, setState] = useState<GameState>(() => {
    const saved = localStorage.getItem(SAVE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Time away logic (offline progress)
        const now = Date.now();
        let timeAwaySeconds = (now - (parsed.lastUpdated || now)) / 1000;
        if (timeAwaySeconds > 86400) timeAwaySeconds = 86400; // Max 24 hours of offline progress
        
        let offlineEarnings = 0;
        if (timeAwaySeconds > 0) {
          DEPARTMENTS.forEach(dep => {
             const depState = parsed.departments[dep.id];
             if (depState?.unlocked) {
                offlineEarnings += calculateIncome(dep.baseIncome, depState.level) * timeAwaySeconds;
             }
          });
        }
        
        parsed.money += offlineEarnings;
        parsed.lastUpdated = now;
        return { ...INITIAL_STATE, ...parsed };
      } catch (e) {
        console.error("Failed to load save", e);
      }
    }
    return INITIAL_STATE;
  });

  // Save to local storage whenever state changes
  useEffect(() => {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  }, [state]);

  const lastTickRef = useRef<number>(Date.now());

  // Game Loop interval
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const delta = (now - lastTickRef.current) / 1000;
      lastTickRef.current = now;

      setState(prev => {
        let incomeThisTick = 0;
        DEPARTMENTS.forEach(dep => {
          const depState = prev.departments[dep.id];
          if (depState?.unlocked && depState.level > 0) {
            incomeThisTick += calculateIncome(dep.baseIncome, depState.level) * delta;
          }
        });

        if (incomeThisTick > 0) {
          return {
            ...prev,
            money: prev.money + incomeThisTick,
            lastUpdated: now
          };
        }
        return { ...prev, lastUpdated: now };
      });
    }, 100); // 10 ticks per second for smooth money updates

    return () => clearInterval(interval);
  }, []);

  const manualClick = useCallback(() => {
    setState(prev => ({
      ...prev,
      money: prev.money + prev.clickLevel
    }));
  }, []);

  const upgradeClick = useCallback(() => {
    setState(prev => {
      const cost = calculateCost(CLICK_BASE_COST, prev.clickLevel, 1.5);
      if (prev.money >= cost) {
        return {
          ...prev,
          money: prev.money - cost,
          clickLevel: prev.clickLevel + 1
        };
      }
      return prev;
    });
  }, []);

  const unlockDepartment = useCallback((id: string) => {
    setState(prev => {
      const config = DEPARTMENTS.find(d => d.id === id);
      if (!config) return prev;
      
      const cost = config.baseCost;
      if (prev.money >= cost && !prev.departments[id].unlocked) {
        return {
          ...prev,
          money: prev.money - cost,
          departments: {
            ...prev.departments,
            [id]: { ...prev.departments[id], unlocked: true, level: 1 }
          }
        };
      }
      return prev;
    });
  }, []);

  const upgradeDepartment = useCallback((id: string) => {
    setState(prev => {
      const config = DEPARTMENTS.find(d => d.id === id);
      if (!config) return prev;
      
      const depState = prev.departments[id];
      if (!depState.unlocked) return prev;

      const cost = calculateCost(config.baseCost, depState.level, COST_MULTIPLIER);
      if (prev.money >= cost) {
        return {
          ...prev,
          money: prev.money - cost,
          departments: {
            ...prev.departments,
            [id]: { ...depState, level: depState.level + 1 }
          }
        };
      }
      return prev;
    });
  }, []);

  const resetGame = useCallback(() => {
    if (window.confirm("Are you sure you want to reset all progress? This cannot be undone.")) {
       setState(INITIAL_STATE);
       lastTickRef.current = Date.now();
    }
  }, []);

  const cheatMoney = useCallback(() => {
    setState(prev => ({
      ...prev,
      money: prev.money + 1000000000 // Add $1 Billion
    }));
  }, []);

  return {
    state,
    manualClick,
    upgradeClick,
    unlockDepartment,
    upgradeDepartment,
    resetGame,
    cheatMoney,
    totalIncome: getTotalIncome(state)
  };
}
