import { useState, useRef, useEffect } from 'react';
import { audio } from '../lib/audio';
import { HistoryItem, Theme } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface CalculatorProps {
  theme: Theme;
  toggleTheme: () => void;
  addHistory: (item: HistoryItem) => void;
  triggerBurst: () => void;
}

const Chibi = ({ type, state, position }: { type: 'mitsuha' | 'taki', state: string, position: 'left' | 'right' }) => {
  const isLeft = position === 'left';
  
  const variants = {
    idle: { y: [0, -5, 0], transition: { repeat: Infinity, duration: 2.5, ease: "easeInOut" } },
    typing: { rotate: isLeft ? 15 : -15, y: 5, transition: { type: 'spring', stiffness: 200 } },
    calculate: { rotate: [0, 360], scale: [1, 1.2, 1], transition: { duration: 0.6 } },
    error: { rotate: isLeft ? -20 : 20, x: isLeft ? -10 : 10, transition: { type: 'spring', damping: 10, stiffness: 300 } }
  };

  const emojis = { mitsuha: '👧🏻', taki: '👦🏻' };
  
  const accessories = {
    idle: null,
    typing: <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute -right-2 -top-2 text-sm">✍️</motion.span>,
    calculate: <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -right-2 -top-2 text-sm">✨</motion.span>,
    error: <motion.span initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="absolute -right-2 -top-2 text-sm">💦</motion.span>
  };

  return (
    <motion.div 
      className={`absolute -top-10 ${isLeft ? 'left-6' : 'right-6'} text-4xl origin-bottom z-20`}
      variants={variants}
      animate={state}
    >
      {emojis[type]}
      <AnimatePresence>
        {state !== 'idle' && (
          accessories[state as keyof typeof accessories]
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default function Calculator({ theme, toggleTheme, addHistory, triggerBurst }: CalculatorProps) {
  const [display, setDisplay] = useState('0');
  const [equation, setEquation] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [meteorWipe, setMeteorWipe] = useState(false);
  const [threadStrike, setThreadStrike] = useState(false);

  const displayRef = useRef<HTMLDivElement>(null);

  // Auto-scale font
  useEffect(() => {
    if (displayRef.current) {
      const len = display.length;
      if (len > 12) {
        displayRef.current.style.fontSize = '1.5rem';
      } else if (len > 8) {
        displayRef.current.style.fontSize = '2rem';
      } else {
        displayRef.current.style.fontSize = '3rem';
      }
    }
  }, [display]);

  const calculateResult = (expr: string) => {
    try {
      // Basic safety check for eval
      if (/[^0-9+\-*/(). ]/.test(expr)) {
        throw new Error("Invalid");
      }
      
      // Handle division by zero
      if (expr.includes('/0') || expr.includes('/ 0')) {
        return "We Met in Twilight";
      }

      // eslint-disable-next-line no-eval
      const result = eval(expr);
      
      if (!isFinite(result)) {
        return "We Met in Twilight";
      }

      return Number.isInteger(result) ? result.toString() : parseFloat(result.toFixed(8)).toString();
    } catch (e) {
      return "Error";
    }
  };

  const handleInput = (val: string, type: 'number' | 'operator' | 'action') => {
    setErrorMsg(null);
    audio.playKeyTap(type);

    if (val === 'AC') {
      setDisplay('0');
      setEquation('');
      return;
    }

    if (val === 'C') {
      setDisplay(display.slice(0, -1) || '0');
      return;
    }

    if (val === '=') {
      const fullExpr = equation ? equation + display : display;
      const res = calculateResult(fullExpr);
      
      if (res === "We Met in Twilight" || res === "Error") {
        setErrorMsg(res);
      } else {
        setDisplay(res);
        setEquation('');
        audio.playAnimeTheme();
        triggerBurst();
        addHistory({ equation: fullExpr, result: res, timestamp: Date.now() });
      }
      return;
    }

    if (type === 'operator') {
      if (display === '0' && equation) {
        setEquation(equation.slice(0, -1) + val);
      } else {
        setEquation(equation + display + val);
      }
      setDisplay('0');
      return;
    }

    if (display === '0' && val !== '.') {
      setDisplay(val);
    } else {
      setDisplay(display + val);
    }
  };

  const handleSpecial = (key: string) => {
    if (key === 'MUSUBI') {
      audio.playChime(659.25, 2.0); // E5 harmonic bell
      setThreadStrike(true);
      setTimeout(() => setThreadStrike(false), 1500);
      
      const currentVal = parseFloat(display) || 0;
      const result = (currentVal * 1.6180339887).toFixed(6);
      setDisplay(result.toString());
      addHistory({ equation: `${currentVal} * φ`, result: result.toString(), timestamp: Date.now() });
      triggerBurst();
    } else if (key === 'TIAMAT') {
      audio.playWipeSFX();
      setMeteorWipe(true);
      setTimeout(() => setMeteorWipe(false), 1000);
      setDisplay('0');
      setEquation('');
    } else if (key === 'KATAWARE') {
      toggleTheme();
    }
  };

  const buttons = [
    { label: '結', type: 'special', action: () => handleSpecial('MUSUBI'), color: 'text-red-400 border-red-500/50' },
    { label: '☄', type: 'special', action: () => handleSpecial('TIAMAT'), color: 'text-blue-400 border-blue-500/50' },
    { label: 'C', type: 'action', action: () => handleInput('C', 'action') },
    { label: '÷', type: 'operator', action: () => handleInput('/', 'operator'), color: 'text-teal-400' },
    
    { label: '7', type: 'number', action: () => handleInput('7', 'number') },
    { label: '8', type: 'number', action: () => handleInput('8', 'number') },
    { label: '9', type: 'number', action: () => handleInput('9', 'number') },
    { label: '×', type: 'operator', action: () => handleInput('*', 'operator'), color: 'text-teal-400' },
    
    { label: '4', type: 'number', action: () => handleInput('4', 'number') },
    { label: '5', type: 'number', action: () => handleInput('5', 'number') },
    { label: '6', type: 'number', action: () => handleInput('6', 'number') },
    { label: '-', type: 'operator', action: () => handleInput('-', 'operator'), color: 'text-teal-400' },
    
    { label: '1', type: 'number', action: () => handleInput('1', 'number') },
    { label: '2', type: 'number', action: () => handleInput('2', 'number') },
    { label: '3', type: 'number', action: () => handleInput('3', 'number') },
    { label: '+', type: 'operator', action: () => handleInput('+', 'operator'), color: 'text-teal-400' },
    
    { label: '黄昏', type: 'special', action: () => handleSpecial('KATAWARE'), color: 'text-orange-400 border-orange-500/50 text-sm' },
    { label: '0', type: 'number', action: () => handleInput('0', 'number') },
    { label: '.', type: 'number', action: () => handleInput('.', 'number') },
    { label: '=', type: 'action', action: () => handleInput('=', 'action'), color: 'bg-pink-500/20 text-pink-300 border-pink-500/50' },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative z-10 w-full max-w-sm mx-auto rounded-3xl p-6 backdrop-blur-xl transition-colors duration-1000
        ${theme === 'midnight' 
          ? 'bg-slate-900/45 border border-white/15 shadow-[0_30px_60px_rgba(0,0,0,0.5)]' 
          : 'bg-orange-900/30 border border-orange-200/20 shadow-[0_30px_60px_rgba(122,27,96,0.3)]'
        }`}
    >

      {/* Header */}
      <h1 className="font-['Caveat'] text-2xl text-center mb-6 tracking-wider text-white/90">
        Kimi no Na wa. <br/> <span className="text-sm text-white/60">Celestial Calculator</span>
      </h1>

      {/* Display Panel */}
      <div className="relative w-full h-24 mb-6 rounded-xl bg-slate-950/70 border border-white/5 overflow-hidden flex flex-col justify-end p-4 crt-lines">
        
        {/* Thread Strike Animation */}
        <AnimatePresence>
          {threadStrike && (
            <motion.div 
              initial={{ width: 0, opacity: 1 }}
              animate={{ width: '100%', opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className="absolute top-1/2 left-0 h-1 bg-red-500 shadow-[0_0_15px_#FF003F] z-20 origin-left"
            />
          )}
        </AnimatePresence>

        {/* Meteor Wipe Animation */}
        <AnimatePresence>
          {meteorWipe && (
            <motion.div 
              initial={{ x: '-100%', y: '-100%', opacity: 1 }}
              animate={{ x: '100%', y: '100%', opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: "easeInOut" }}
              className="absolute inset-0 z-20 flex items-center justify-center bg-gradient-to-br from-cyan-400/30 to-pink-500/30 blur-md"
            />
          )}
        </AnimatePresence>

        <div className="text-right text-teal-300/60 font-['Fira_Code'] text-sm h-5 mb-1 overflow-hidden">
          {equation}
        </div>
        <div 
          ref={displayRef}
          className={`text-right font-['Fira_Code'] text-white transition-all duration-200 ${errorMsg ? 'text-pink-400 text-lg' : ''}`}
        >
          {errorMsg || display}
        </div>
      </div>

      {/* Button Grid (4x5 layout) */}
      <div className="grid grid-cols-4 gap-3">
        {buttons.map((btn, i) => (
          <button
            key={i}
            onClick={btn.action}
            className={`
              relative overflow-hidden rounded-2xl h-14 font-medium text-lg flex items-center justify-center
              backdrop-blur-md transition-all duration-200 active:scale-95
              hover:shadow-[0_0_15px_rgba(255,255,255,0.2)]
              ${theme === 'midnight' ? 'bg-white/5 border border-white/10 hover:bg-white/10' : 'bg-orange-100/10 border border-orange-200/20 hover:bg-orange-100/20 text-orange-50'}
              ${btn.color || 'text-white'}
            `}
          >
            {btn.label}
          </button>
        ))}
      </div>
    </motion.div>
  );
}