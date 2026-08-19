import { useState } from 'react';
import BackgroundCanvas from './components/BackgroundCanvas';
import Calculator from './components/Calculator';
import { HistoryItem, Theme } from './types';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [theme, setTheme] = useState<Theme>('midnight');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [burstCount, setBurstCount] = useState(0);

  const toggleTheme = () => {
    setTheme(prev => prev === 'midnight' ? 'twilight' : 'midnight');
    setShowHistory(prev => !prev); // Toggle drawer with KATAWARE key as requested
  };

  const addHistory = (item: HistoryItem) => {
    setHistory(prev => [item, ...prev]);
  };

  return (
    <div className={`relative min-h-screen w-full overflow-hidden flex items-center justify-center font-sans theme-transition
      ${theme === 'midnight' 
        ? 'bg-gradient-to-b from-[#0B0E23] to-[#1A1140]' 
        : 'bg-gradient-to-b from-[#FF7E5F] via-[#FEB47B] to-[#7A1B60]'
      }`}
    >
      <BackgroundCanvas isTwilight={theme === 'twilight'} triggerBurst={burstCount} />

      {/* Spline Embed - Sandboxed in iframe to prevent buffer errors */}
      <div className="absolute top-4 right-4 w-40 h-40 opacity-70 pointer-events-none z-0 hidden md:block">
        <iframe src="https://my.spline.design/bK9O3e6uX6V19Sgq/" frameBorder="0" width="100%" height="100%" style={{pointerEvents: 'none', background: 'transparent'}}></iframe>
      </div>

      <Calculator 
        theme={theme} 
        toggleTheme={toggleTheme} 
        addHistory={addHistory}
        triggerBurst={() => setBurstCount(prev => prev + 1)}
      />

      {/* High-School Diary Log Drawer */}
      <AnimatePresence>
        {showHistory && (
          <motion.div
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="absolute right-0 top-0 bottom-0 w-80 bg-[#f4ebd0]/95 backdrop-blur-xl shadow-[-20px_0_40px_rgba(0,0,0,0.3)] z-30 p-6 overflow-y-auto border-l-4 border-dashed border-[#d2b48c]"
          >
            <h2 className="font-['Caveat'] text-3xl text-blue-800 mb-6 border-b border-blue-300 pb-2 flex items-center gap-2">
              <span>📓</span> Memories
            </h2>
            
            <div className="flex flex-col gap-4 font-['Caveat'] text-blue-900 text-2xl">
              {history.length === 0 ? (
                <p className="text-center text-blue-900/50 mt-10">No memories yet...</p>
              ) : (
                history.map((item, i) => (
                  <div key={item.timestamp} className="bg-white/50 p-3 rounded-lg shadow-sm border border-blue-100 relative">
                    <div className="text-sm opacity-60 absolute top-2 right-2 font-sans">
                      {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                    <div className="text-lg opacity-70 mt-2">{item.equation}</div>
                    <div className="font-bold text-3xl leading-none">= {item.result}</div>
                  </div>
                ))
              )}
            </div>
            
            <button 
              onClick={() => setShowHistory(false)}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full hover:bg-black/5 text-blue-900 transition-colors"
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}