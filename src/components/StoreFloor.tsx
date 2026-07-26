import { ShoppingCart, Lock, User, Store as StoreIcon, Car } from 'lucide-react';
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
  // Use a fixed isometric transform for the tycoon look
  const transform = 'rotateX(60deg) rotateZ(-45deg) scale(0.65)';

  return (
    <div className="w-full h-full flex items-center justify-center overflow-hidden bg-[#86dc3d]" style={{ perspective: '2000px' }}>
      <motion.div 
        animate={{ transform }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative"
        style={{ 
          width: '800px', 
          height: '1000px', 
          transformStyle: 'preserve-3d',
          transformOrigin: 'center center'
        }}
      >
        {/* PARKING LOT */}
        <div className="absolute bottom-0 w-[400px] h-[300px] left-1/2 -translate-x-1/2 bg-[#5d6771] border-8 border-[#3b4147] shadow-[20px_20px_0px_rgba(0,0,0,0.1)]" style={{ transformStyle: 'preserve-3d', transform: 'translateZ(1px)' }}>
           {/* Parking lines */}
           <div className="w-full h-full border-t-[6px] border-dashed border-white/40 flex justify-around pt-6">
             {[...Array(3)].map((_, i) => (
               <div key={i} className="w-24 h-40 border-4 border-white/30 rounded flex items-center justify-center relative">
                 <motion.div
                   initial={{ y: 250, opacity: 0 }}
                   animate={{ y: [250, 0, 0, 0, 250], opacity: [0, 1, 1, 1, 0] }}
                   transition={{ duration: 10 + i * 3, repeat: Infinity, repeatType: 'loop', ease: "easeInOut", delay: i * 2 }}
                   className={`absolute w-16 h-32 rounded-xl shadow-[5px_5px_15px_rgba(0,0,0,0.3)] border-2 flex items-center justify-center z-10 ${['bg-[#ef4444]', 'bg-[#3b82f6]', 'bg-[#eab308]'][i]}`}
                   style={{ transformStyle: 'preserve-3d', transform: 'translateZ(15px)' }}
                 >
                   {/* Car roof */}
                   <div className="absolute inset-2 bg-white/20 rounded border border-white/30"></div>
                 </motion.div>
               </div>
             ))}
           </div>
        </div>

        {/* PATH TO STORE */}
        <div className="absolute top-[600px] w-[160px] h-[100px] left-1/2 -translate-x-1/2 bg-[#d1d5db]" style={{ transform: 'translateZ(1px)' }}></div>

        {/* STORE BUILDING BASE */}
        <div className="absolute top-0 w-full h-[600px] bg-[#fdfbf7] shadow-[30px_30px_0px_rgba(0,0,0,0.15)]" style={{ transformStyle: 'preserve-3d', transform: 'translateZ(5px)' }}>
          
          {/* Walls (3D effect) */}
          <div className="absolute top-0 left-0 w-full h-full pointer-events-none" style={{ transformStyle: 'preserve-3d' }}>
            {/* North Wall */}
            <div className="absolute top-0 left-0 w-full h-[40px] bg-[#cbd5e1] origin-top" style={{ transform: 'rotateX(-90deg) translateZ(0)' }}></div>
            {/* West Wall */}
            <div className="absolute top-0 left-0 w-[40px] h-full bg-[#94a3b8] origin-left" style={{ transform: 'rotateY(90deg) translateZ(0)' }}></div>
            {/* East Wall */}
            <div className="absolute top-0 right-0 w-[40px] h-full bg-[#f1f5f9] origin-right" style={{ transform: 'rotateY(-90deg) translateZ(0)' }}></div>
          </div>

          {/* Floor Grid */}
          <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(#000 2px, transparent 2px), linear-gradient(90deg, #000 2px, transparent 2px)', backgroundSize: '60px 60px' }}></div>

          {/* Entrance Mat */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-48 h-20 bg-[#1e293b]"></div>

          {/* Cashier Area (Front) */}
          <div className="absolute bottom-16 left-0 w-full flex justify-center gap-12" style={{ transformStyle: 'preserve-3d' }}>
             <CashierStation 
                onClick={onManualClick} 
                level={state.clickLevel} 
             />
             <CashierStation onClick={() => {}} level={0} disabled />
             <CashierStation onClick={() => {}} level={0} disabled />
          </div>

          {/* Departments Area */}
          <div className="absolute top-8 left-12 right-12 bottom-64 flex flex-wrap gap-8 justify-center content-start" style={{ transformStyle: 'preserve-3d' }}>
             {DEPARTMENTS.map(dep => (
               <DepartmentBooth 
                 key={dep.id} 
                 dep={dep} 
                 depState={state.departments[dep.id]} 
               />
             ))}
          </div>
          
          {/* Wandering Customers */}
          <CustomerSwarm state={state} />
        </div>
      </motion.div>
    </div>
  );
}

function CashierStation({ onClick, level, disabled = false }: any) {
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

  const depth = disabled ? 20 : 40;

  return (
    <motion.button
      onClick={handleClick}
      disabled={disabled}
      whileTap={!disabled ? { scale: 0.95, z: depth - 10 } : {}}
      className={`w-32 h-24 rounded relative flex flex-col items-center justify-center border-t-2 border-l-2 focus:outline-none transition-colors ${disabled ? 'bg-[#94a3b8] border-[#cbd5e1] opacity-90 cursor-not-allowed' : 'bg-[#3b82f6] border-[#60a5fa] cursor-pointer hover:bg-[#2563eb]'}`}
      style={{ 
        transformStyle: 'preserve-3d',
      }}
      animate={{ 
        z: depth,
        boxShadow: `-15px 15px 0px 0px rgba(0,0,0,0.15), -${depth/2}px ${depth/2}px 0px 0px rgba(0,0,0,0.2)`
      }}
      transition={{ duration: 0.3 }}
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
            className="absolute text-[#4ade80] font-black text-3xl pointer-events-none z-50 drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]"
            style={{ left: '50%', top: '0%', transform: 'translateX(-50%) translateZ(40px) rotateZ(45deg) rotateX(-60deg)' }}
          >
            $$$
          </motion.div>
        ))}
      </AnimatePresence>

      <StoreIcon size={32} className={`${disabled ? 'text-slate-200' : 'text-white'} mb-1`} style={{ transform: 'translateZ(10px)' }} />
      <div className={`${disabled ? 'bg-slate-700/30' : 'bg-black/20'} text-white px-2 py-0.5 rounded text-[10px] font-bold shadow-inner uppercase tracking-wider`} style={{ transform: 'translateZ(10px)' }}>
         {disabled ? 'Closed' : `LV.${level}`}
      </div>
    </motion.button>
  );
}

function DepartmentBooth({ dep, depState }: any) {
  const isUnlocked = depState?.unlocked;
  const incomeSpeed = calculateIncome(dep.baseIncome, depState?.level || 0);

  const [particles, setParticles] = useState<{id: number, x: number, y: number}[]>([]);
  const particleIdRef = useRef(0);

  useEffect(() => {
    if (!isUnlocked) return;
    
    // Spawn particles faster at higher levels, capped at 500ms
    const baseInterval = 3000;
    const intervalReduction = ((depState?.level || 1) - 1) * 200;
    const interval = Math.max(500, baseInterval - intervalReduction);
    
    const intervalId = setInterval(() => {
      const id = particleIdRef.current++;
      const x = 20 + Math.random() * 60; // 20% to 80%
      const y = 20 + Math.random() * 60; // 20% to 80%
      
      setParticles(prev => [...prev, { id, x, y }]);
      
      setTimeout(() => {
        setParticles(prev => prev.filter(p => p.id !== id));
      }, 1500);
    }, interval);

    return () => clearInterval(intervalId);
  }, [isUnlocked, depState?.level]);

  const depth = isUnlocked ? 50 : 15;
  // @ts-ignore
  const Icon = Icons[dep.iconName];

  if (!isUnlocked) {
    return (
      <motion.div 
        animate={{ z: depth, boxShadow: `-5px 5px 0px 0px rgba(0,0,0,0.05)` }}
        className="w-[180px] h-[120px] bg-[#e2e8f0] border-[4px] border-dashed border-[#94a3b8] flex flex-col items-center justify-center opacity-70"
        style={{ transformStyle: 'preserve-3d' }}
      >
         <Lock className="text-[#64748b] mb-1" size={24} style={{ transform: 'translateZ(10px)' }} />
         <span className="text-[10px] font-black text-[#475569] uppercase tracking-widest text-center leading-tight" style={{ transform: 'translateZ(10px)' }}>{dep.name}<br/>Area</span>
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
      className="w-[180px] h-[120px] relative flex flex-col items-center justify-center border-t-[4px] border-l-[4px] border-white/50 group"
      style={{ 
        backgroundColor: baseColor,
        transformStyle: 'preserve-3d',
      }}
      animate={{ 
        z: depth,
        boxShadow: `-20px 20px 0px 0px rgba(0,0,0,0.1), -${depth/1.5}px ${depth/1.5}px 0px 0px rgba(0,0,0,0.2)`
      }}
      transition={{ duration: 0.5 }}
    >
       <AnimatePresence>
        {particles.map(p => (
          <motion.div
            key={p.id}
            initial={{ opacity: 1, y: 0, scale: 0.5 }}
            animate={{ 
              opacity: 0, 
              y: -50, 
              scale: 1.2,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="absolute text-white font-black text-2xl pointer-events-none z-50 drop-shadow-[0_2px_2px_rgba(0,0,0,0.5)]"
            style={{ 
              left: `${p.x}%`, 
              top: `${p.y}%`, 
              transform: 'translateZ(40px) rotateZ(45deg) rotateX(-60deg)' 
            }}
          >
            +$
          </motion.div>
        ))}
       </AnimatePresence>

       <div className="absolute -top-3 -right-3 w-8 h-8 bg-[#1e293b] rounded-full text-white flex items-center justify-center text-xs font-black shadow-xl z-20" style={{ transform: 'translateZ(30px) rotateZ(45deg) rotateX(-60deg)' }}>
         {depState.level}
       </div>
       
       <motion.div 
         animate={{ rotateY: 360 }} 
         transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
         style={{ transformStyle: 'preserve-3d' }}
         className="text-white drop-shadow-[0_5px_5px_rgba(0,0,0,0.3)] mb-2"
       >
         <Icon size={40} style={{ transform: 'translateZ(20px)' }} />
       </motion.div>

       <div className="bg-black/30 text-white px-3 py-1 rounded text-[10px] font-bold shadow-inner z-20 uppercase tracking-widest" style={{ transform: 'translateZ(20px)' }}>
          +{formatMoney(incomeSpeed)}/s
       </div>
    </motion.div>
  );
}

function CustomerSwarm({ state }: { state: GameState }) {
  const [customers, setCustomers] = useState<{id: number, delay: number}[]>([]);
  
  useEffect(() => {
    // Determine how many customers to show based on unlocked departments
    const unlockedCount = Object.values(state.departments).filter((d: any) => d.unlocked).length;
    const count = 10 + (unlockedCount * 5); 
    const initial = Array.from({length: count}).map((_, i) => ({ id: i, delay: Math.random() * 20 }));
    setCustomers(initial);
  }, [state.departments]);

  return (
    <div className="absolute inset-0 pointer-events-none" style={{ transformStyle: 'preserve-3d' }}>
      {customers.map(c => (
        <Customer key={c.id} delay={c.delay} index={c.id} />
      ))}
    </div>
  );
}

function Customer({ delay, index }: { delay: number, index: number }) {
  const depXs = ['20%', '50%', '80%', '35%', '65%'];
  const depYs = ['25%', '45%', '65%'];
  
  const targetX = depXs[index % depXs.length];
  const targetY = depYs[index % depYs.length];

  const duration = 12 + (index % 6) * 3;

  return (
    <motion.div
      initial={{ left: '50%', top: '120%', opacity: 0 }}
      animate={{ 
        left: ['50%', targetX, targetX, '50%', '50%'],
        top:  ['120%', targetY, targetY, '90%', '120%'],
        opacity: [0, 1, 1, 1, 0]
      }}
      transition={{ duration, delay, repeat: Infinity, ease: "linear" }}
      className="absolute w-6 h-6 bg-[#facc15] flex items-center justify-center shadow-[5px_5px_0px_rgba(0,0,0,0.1)] border-2 border-[#ca8a04] z-50 origin-bottom"
      style={{ 
        transformStyle: 'preserve-3d',
        transform: 'translateZ(5px)',
      }}
    >
      {/* Stand up straight in isometric view */}
      <motion.div 
         className="text-black/60"
         style={{ transform: 'translateZ(10px) rotateZ(45deg) rotateX(-60deg)' }}
      >
        <User size={16} />
      </motion.div>
    </motion.div>
  );
}
