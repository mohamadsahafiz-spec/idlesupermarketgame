import { ShoppingCart, Lock, User, Store as StoreIcon, Car } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useState, useRef, useEffect } from 'react';
import { DEPARTMENTS, GameState } from '../gameConfig';
import { calculateIncome, formatMoney } from '../useGameLoop';
import * as Icons from 'lucide-react';

interface StoreFloorProps {
  state: GameState;
  onManualClick: () => void;
  is3DMode: boolean;
}

export function StoreFloor({ state, onManualClick, is3DMode }: StoreFloorProps) {
  const transform = is3DMode 
    ? 'rotateX(55deg) rotateZ(-35deg) scale(0.65)' 
    : 'scale(0.95)';

  return (
    <div className="w-full h-full flex items-center justify-center overflow-hidden bg-[#a3c977]" style={{ perspective: '2000px' }}>
      <motion.div 
        animate={{ transform }}
        transition={{ duration: 1, ease: [0.34, 1.56, 0.64, 1] }}
        className="relative"
        style={{ 
          width: '800px', 
          height: '1000px', 
          transformStyle: 'preserve-3d',
          transformOrigin: 'center center'
        }}
      >
        {/* PARKING LOT */}
        <div className="absolute bottom-0 w-full h-[250px] bg-[#4b5563] rounded-b-3xl border-8 border-gray-800 p-4 shadow-xl" style={{ transformStyle: 'preserve-3d' }}>
           <div className="w-full h-full border-t-4 border-dashed border-white/30 flex justify-around pt-6">
             {[...Array(5)].map((_, i) => (
               <div key={i} className="w-24 h-36 border-4 border-white/20 rounded-lg flex items-center justify-center relative">
                 <motion.div
                   initial={{ y: 200, opacity: 0 }}
                   animate={{ y: [200, 0, 0, 0, 200], opacity: [0, 1, 1, 1, 0] }}
                   transition={{ duration: 12 + i * 2, repeat: Infinity, repeatType: 'loop', ease: "easeInOut", delay: i * 1.5 }}
                   className={`absolute w-16 h-28 rounded-xl shadow-2xl border-2 flex items-center justify-center z-10 ${['bg-red-500', 'bg-blue-500', 'bg-yellow-500', 'bg-green-500', 'bg-purple-500'][i]}`}
                   style={{ transformStyle: 'preserve-3d', transform: 'translateZ(10px)' }}
                 >
                   <Car className="text-white opacity-60" size={32} />
                 </motion.div>
               </div>
             ))}
           </div>
        </div>

        {/* STORE BUILDING */}
        <div className="absolute top-0 w-full h-[750px] bg-[#fdfbf7] rounded-t-3xl border-[12px] border-slate-300 shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden" style={{ transformStyle: 'preserve-3d', transform: 'translateZ(5px)' }}>
          
          {/* Floor pattern */}
          <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'linear-gradient(#000 2px, transparent 2px), linear-gradient(90deg, #000 2px, transparent 2px)', backgroundSize: '40px 40px' }}></div>

          {/* Entrance Mat */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-64 h-24 bg-gray-800 rounded-t-xl opacity-20"></div>

          {/* Cashier Area (Front) */}
          <div className="absolute bottom-24 left-0 w-full flex justify-center gap-8" style={{ transformStyle: 'preserve-3d' }}>
             <CashierStation 
                onClick={onManualClick} 
                level={state.clickLevel} 
                is3DMode={is3DMode} 
             />
             <CashierStation onClick={() => {}} level={0} is3DMode={is3DMode} disabled />
             <CashierStation onClick={() => {}} level={0} is3DMode={is3DMode} disabled />
          </div>

          {/* Departments Area */}
          <div className="absolute top-8 left-8 right-8 bottom-64 flex flex-wrap gap-4 justify-center content-start" style={{ transformStyle: 'preserve-3d' }}>
             {DEPARTMENTS.map(dep => (
               <DepartmentBooth 
                 key={dep.id} 
                 dep={dep} 
                 depState={state.departments[dep.id]} 
                 is3DMode={is3DMode} 
               />
             ))}
          </div>
          
          {/* Wandering Customers */}
          <CustomerSwarm is3DMode={is3DMode} state={state} />
        </div>
      </motion.div>
    </div>
  );
}

function CashierStation({ onClick, level, is3DMode, disabled = false }: any) {
  const [clicks, setClicks] = useState<{id: number, x: number, y: number}[]>([]);
  const clickIdRef = useRef(0);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = clickIdRef.current++;
    
    setClicks(prev => [...prev, { id, x, y }]);
    setTimeout(() => {
      setClicks(prev => prev.filter(c => c.id !== id));
    }, 800);
    onClick();
  };

  const depth = is3DMode ? (disabled ? 10 : 30) : 0;

  return (
    <motion.button
      onClick={handleClick}
      disabled={disabled}
      whileTap={!disabled ? { scale: 0.95, z: depth - 10 } : {}}
      className={`w-40 h-32 rounded-2xl relative flex flex-col items-center justify-center border-4 border-white focus:outline-none transition-colors ${disabled ? 'bg-slate-200 opacity-80 cursor-not-allowed' : 'bg-blue-500 cursor-pointer hover:bg-blue-400'}`}
      style={{ 
        transformStyle: 'preserve-3d',
      }}
      animate={{ 
        z: depth,
        boxShadow: is3DMode 
          ? `-10px 10px 0px 0px rgba(0,0,0,0.1), -${depth/2}px ${depth/2}px 0px 0px rgba(0,0,0,0.2)` 
          : '0px 4px 6px -1px rgba(0,0,0,0.1)'
      }}
      transition={{ duration: 0.8 }}
    >
      <AnimatePresence>
        {clicks.map(click => (
          <motion.div
            key={click.id}
            initial={{ opacity: 1, y: 0, scale: 0.8 }}
            animate={{ 
              opacity: 0, 
              y: -80, 
              scale: 1.5,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="absolute text-green-400 font-bold text-3xl pointer-events-none z-50 drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]"
            style={{ left: '30%', top: '0%' }}
          >
            $$$
          </motion.div>
        ))}
      </AnimatePresence>

      <StoreIcon size={40} className={`${disabled ? 'text-slate-400' : 'text-white'} mb-2`} style={{ transform: is3DMode ? 'translateZ(10px)' : 'none' }} />
      <div className={`${disabled ? 'bg-slate-300 text-slate-500' : 'bg-black/20 text-white'} px-4 py-1.5 rounded-full text-xs font-bold backdrop-blur-sm shadow-inner`} style={{ transform: is3DMode ? 'translateZ(10px)' : 'none' }}>
         {disabled ? 'Closed' : `Cashier (Lv ${level})`}
      </div>
    </motion.button>
  );
}

function DepartmentBooth({ dep, depState, is3DMode }: any) {
  const isUnlocked = depState?.unlocked;
  const incomeSpeed = calculateIncome(dep.baseIncome, depState?.level || 0);

  const depth = is3DMode ? (isUnlocked ? 40 : 10) : 0;
  // @ts-ignore
  const Icon = Icons[dep.iconName];

  if (!isUnlocked) {
    return (
      <motion.div 
        animate={{ z: depth, boxShadow: is3DMode ? `-5px 5px 0px 0px rgba(0,0,0,0.05)` : 'none' }}
        className="w-[220px] h-[160px] bg-slate-100 border-4 border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center shadow-inner opacity-70"
        style={{ transformStyle: 'preserve-3d' }}
      >
         <Lock className="text-slate-400 mb-2" size={32} />
         <span className="text-xs font-bold text-slate-500 uppercase tracking-widest text-center px-4 leading-tight">{dep.name}<br/>Area</span>
      </motion.div>
    );
  }

  const baseColor = dep.color.includes('bg-green') ? '#4ade80' : 
                    dep.color.includes('bg-yellow') ? '#facc15' : 
                    dep.color.includes('bg-red') ? '#f87171' :
                    dep.color.includes('bg-blue') ? '#60a5fa' :
                    dep.color.includes('bg-purple') ? '#c084fc' :
                    dep.color.includes('bg-gray') ? '#9ca3af' : '#2dd4bf';

  return (
    <motion.div 
      className="w-[220px] h-[160px] rounded-3xl relative flex flex-col items-center justify-center border-[6px] border-white group"
      style={{ 
        backgroundColor: baseColor,
        transformStyle: 'preserve-3d',
      }}
      animate={{ 
        z: depth,
        boxShadow: is3DMode 
          ? `-15px 15px 0px 0px rgba(0,0,0,0.1), -${depth/2}px ${depth/2}px 0px 0px rgba(0,0,0,0.2)` 
          : '0px 8px 16px -4px rgba(0,0,0,0.1)'
      }}
      transition={{ duration: 0.8 }}
    >
       <div className="absolute -top-5 -right-5 w-12 h-12 bg-white rounded-full text-black flex items-center justify-center text-sm font-bold border-4 border-slate-200 shadow-xl z-20" style={{ transform: is3DMode ? 'translateZ(20px) rotateX(-20deg)' : 'none' }}>
         Lv{depState.level}
       </div>
       
       <motion.div 
         animate={{ rotateY: 360 }} 
         transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
         style={{ transformStyle: 'preserve-3d' }}
         className="text-white drop-shadow-[0_10px_10px_rgba(0,0,0,0.3)] mb-3"
       >
         <Icon size={56} />
       </motion.div>

       <div className="bg-black/25 text-white px-4 py-1.5 rounded-full text-sm font-bold backdrop-blur-sm shadow-inner z-20" style={{ transform: is3DMode ? 'translateZ(15px)' : 'none' }}>
          +{formatMoney(incomeSpeed)}/s
       </div>
    </motion.div>
  );
}

function CustomerSwarm({ is3DMode, state }: { is3DMode: boolean, state: GameState }) {
  const [customers, setCustomers] = useState<{id: number, delay: number}[]>([]);
  
  useEffect(() => {
    const count = 20; 
    const initial = Array.from({length: count}).map((_, i) => ({ id: i, delay: Math.random() * 15 }));
    setCustomers(initial);
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none" style={{ transformStyle: 'preserve-3d' }}>
      {customers.map(c => (
        <Customer key={c.id} delay={c.delay} is3DMode={is3DMode} index={c.id} />
      ))}
    </div>
  );
}

function Customer({ delay, is3DMode, index }: { delay: number, is3DMode: boolean, index: number }) {
  const depXs = ['15%', '50%', '85%', '30%', '70%'];
  const depYs = ['15%', '35%', '55%'];
  
  const targetX = depXs[index % depXs.length];
  const targetY = depYs[index % depYs.length];

  const duration = 16 + (index % 5) * 3;

  return (
    <motion.div
      initial={{ left: '50%', top: '110%', opacity: 0 }}
      animate={{ 
        left: ['50%', targetX, targetX, '50%', '50%'],
        top:  ['110%', targetY, targetY, '80%', '110%'],
        opacity: [0, 1, 1, 1, 0]
      }}
      transition={{ duration, delay, repeat: Infinity, ease: "linear" }}
      className="absolute w-8 h-8 rounded-full bg-[#facc15] flex items-center justify-center shadow-lg border-2 border-[#ca8a04] z-50"
      style={{ 
        transformStyle: 'preserve-3d',
        transform: is3DMode ? 'translateZ(10px)' : 'translateZ(10px)',
      }}
    >
      <motion.div 
         animate={{ rotateZ: is3DMode ? 35 : 0, rotateX: is3DMode ? -55 : 0 }} 
         className="text-black/60"
      >
        <User size={18} />
      </motion.div>
    </motion.div>
  );
}
