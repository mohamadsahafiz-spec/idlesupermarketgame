import { ShoppingCart, Lock, User, Wallet, Store } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useState, useRef, useEffect } from 'react';
import { DEPARTMENTS, GameState } from '../gameConfig';
import { calculateIncome, formatMoney } from '../useGameLoop';
import * as Icons from 'lucide-react';

interface StoreFloorProps {
  state: GameState;
  onManualClick: () => void;
}

export function StoreFloor({ state, onManualClick }: StoreFloorProps) {
  const [clicks, setClicks] = useState<{id: number, x: number, y: number}[]>([]);
  const clickIdRef = useRef(0);
  const [customerQueue, setCustomerQueue] = useState([1, 2, 3, 4, 5]);

  const handleManualClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = clickIdRef.current++;
    
    setClicks(prev => [...prev, { id, x, y }]);
    setTimeout(() => {
      setClicks(prev => prev.filter(c => c.id !== id));
    }, 800);

    // Animate queue
    setCustomerQueue(prev => {
      const newQueue = [...prev.slice(1), id];
      return newQueue;
    });

    onManualClick();
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
      {/* Checkout / Clicker */}
      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={handleManualClick}
        className="col-span-full bg-white rounded-[32px] p-6 border border-[#d6d6c8] shadow-sm flex flex-col sm:flex-row items-center gap-6 group focus:outline-none overflow-hidden hover:border-[#b5b5a8] transition-colors relative"
      >
        <AnimatePresence>
          {clicks.map(click => (
            <motion.div
              key={click.id}
              initial={{ opacity: 1, y: 0, scale: 0.8 }}
              animate={{ opacity: 0, y: -60, scale: 1.2 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="absolute text-green-600 font-bold text-xl pointer-events-none z-20 drop-shadow-md"
              style={{ left: click.x - 20, top: click.y - 20 }}
            >
              +{formatMoney(state.clickLevel)}
            </motion.div>
          ))}
        </AnimatePresence>

        <div className="w-24 h-24 bg-[#f5f5f0] rounded-full flex flex-col items-center justify-center group-hover:scale-105 transition-transform shrink-0 border border-[#e5e5d8] relative shadow-inner z-10">
          <Store size={32} className="text-[#5A5A40] mb-1" />
          <div className="text-[10px] font-bold text-[#8a8a70] uppercase">Cashier</div>
        </div>

        <div className="flex-1 flex flex-col sm:items-start text-center sm:text-left z-10">
          <div className="font-serif italic text-2xl text-[#2d2d26] mb-1 flex items-center gap-2">
            Checkout Register
          </div>
          <div className="text-[10px] uppercase tracking-widest font-bold text-[#8a8a70] mb-3">
             Tap to serve customers & collect cash
          </div>
          <div className="bg-[#5A5A40] text-white px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider inline-block mx-auto sm:mx-0 shadow-md">
            +{formatMoney(state.clickLevel)} / click
          </div>
        </div>

        {/* Customer Queue Animation */}
        <div className="absolute right-6 bottom-6 flex items-end gap-2 z-0 opacity-40">
          <AnimatePresence mode="popLayout">
            {customerQueue.map((id, index) => (
              <motion.div
                key={id}
                layout
                initial={{ opacity: 0, x: 50, scale: 0.8 }}
                animate={{ opacity: 1 - (index * 0.15), x: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, x: -30, scale: 0.5 }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                className="w-10 h-10 bg-[#e5e5d8] rounded-full flex items-center justify-center"
              >
                <User size={20} className="text-[#5A5A40]" />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </motion.button>

      {/* Departments */}
      {DEPARTMENTS.map(dep => {
        const depState = state.departments[dep.id];
        
        if (!depState.unlocked) {
          return (
            <div key={dep.id} className="bg-[#f5f5f0]/50 rounded-[32px] border-2 border-dashed border-[#d6d6c8] flex flex-col items-center justify-center text-[#8a8a70] h-48 md:h-56 relative overflow-hidden group">
              <div className="w-12 h-12 rounded-full border-2 border-[#8a8a70] flex items-center justify-center mb-3 group-hover:bg-[#e5e5d8] transition-colors">
                <Lock size={20} />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-widest">Locked Area</span>
              <span className="text-[10px] opacity-60 mt-1">{dep.name}</span>
            </div>
          );
        }

        // @ts-ignore - dynamic icon lookup
        const Icon = Icons[dep.iconName];

        return (
          <DepartmentCard key={dep.id} dep={dep} depState={depState} Icon={Icon} />
        );
      })}
    </div>
  );
}

function DepartmentCard({ dep, depState, Icon }: { dep: any, depState: any, Icon: any }) {
  const incomeSpeed = calculateIncome(dep.baseIncome, depState.level);
  // Faster income = faster progress bar animation, clamped between 1s and 10s
  const animationDuration = Math.max(1, Math.min(10, 100 / (incomeSpeed || 1)));

  return (
    <div className="bg-white rounded-[32px] p-4 md:p-6 border border-[#d6d6c8] shadow-sm relative flex flex-col items-center justify-center h-48 md:h-56 overflow-hidden group">
      <div className="absolute top-4 left-4 text-[10px] font-bold text-[#8a8a70] uppercase max-w-[50%] truncate z-10">
        {dep.name}
      </div>
      
      <div className={`absolute -top-3 -right-3 w-10 h-10 ${dep.color.split(' ')[0]} rounded-full text-white flex items-center justify-center text-xs font-bold border-4 border-[#e9e9e0] z-20 shadow-sm`}>
        Lv {depState.level}
      </div>

      {/* Decorative Customers wandering in the background */}
      <motion.div 
        animate={{ x: [-20, 20, -20], y: [0, -5, 0] }}
        transition={{ duration: 4 + Math.random() * 2, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-6 left-6 opacity-20 z-0"
      >
        <User size={16} className={dep.color.split(' ')[0].replace('bg-', 'text-')} />
      </motion.div>
      <motion.div 
        animate={{ x: [20, -10, 20], y: [0, 5, 0] }}
        transition={{ duration: 5 + Math.random() * 2, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        className="absolute top-12 right-6 opacity-20 z-0"
      >
        <User size={16} className={dep.color.split(' ')[0].replace('bg-', 'text-')} />
      </motion.div>

      <div className={`w-32 h-20 ${dep.color.split(' ')[0].replace('bg-', 'bg-').replace('500', '100')} border-2 ${dep.color.split(' ')[0].replace('bg-', 'border-').replace('500', '800')}/20 rounded-2xl flex items-center justify-center relative overflow-hidden mt-4 z-10 group-hover:scale-105 transition-transform`}>
         <div className="absolute top-0 left-0 w-full h-1/2 bg-white/30"></div>
         <motion.div
           animate={{ rotate: [-5, 5, -5], scale: [1, 1.1, 1] }}
           transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
         >
           <Icon size={32} className={dep.color.split(' ')[0].replace('bg-', 'text-')} />
         </motion.div>
      </div>

      <div className="mt-4 flex flex-col items-center w-full z-10">
        <div className="text-xs font-bold text-[#4a4a40]">
          +{formatMoney(incomeSpeed)}/s
        </div>
        <div className="w-full max-w-[120px] h-1.5 bg-gray-100 rounded-full mt-2 overflow-hidden border border-black/5">
          <motion.div 
            animate={{ x: ["-100%", "0%"] }}
            transition={{ duration: animationDuration, repeat: Infinity, ease: "linear" }}
            className={`h-full ${dep.color.split(' ')[0]} w-full rounded-full`}
          />
        </div>
      </div>
    </div>
  );
}
