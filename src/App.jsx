import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, RotateCcw, HelpCircle, ChevronRight, ChevronLeft, ArrowRightLeft } from 'lucide-react';
import confetti from 'canvas-confetti';

const App = () => {
  const [numKids, setNumKids] = useState(10);
  const [chocolates, setChocolates] = useState([]);
  const [selectedKid, setSelectedKid] = useState(null);
  const [history, setHistory] = useState([]);
  const [isGameOver, setIsGameOver] = useState(false);

  // Initialize game
  const initGame = (count) => {
    const newChocs = Array(count).fill(0);
    newChocs[0] = count; // Start with all chocolates at the first kid
    setChocolates(newChocs);
    setHistory([]);
    setSelectedKid(null);
    setIsGameOver(false);
  };

  useEffect(() => {
    initGame(numKids);
  }, [numKids]);

  useEffect(() => {
    if (chocolates.length > 0 && chocolates.every(c => c === 1)) {
      setIsGameOver(true);
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }, [chocolates]);

  const handleAction = (kidIdx, actionType) => {
    if (chocolates[kidIdx] < 2) return;

    const nextChocs = [...chocolates];
    const leftNeighbor = (kidIdx - 1 + numKids) % numKids;
    const rightNeighbor = (kidIdx + 1) % numKids;

    if (actionType === 'give-left') {
      nextChocs[kidIdx] -= 2;
      nextChocs[leftNeighbor] += 2;
    } else if (actionType === 'give-right') {
      nextChocs[kidIdx] -= 2;
      nextChocs[rightNeighbor] += 2;
    } else if (actionType === 'give-both') {
      nextChocs[kidIdx] -= 2;
      nextChocs[leftNeighbor] += 1;
      nextChocs[rightNeighbor] += 1;
    }

    setHistory([...history, chocolates]);
    setChocolates(nextChocs);
    setSelectedKid(null);
  };

  const undo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setChocolates(prev);
    setHistory(history.slice(0, -1));
    setSelectedKid(null);
    setIsGameOver(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans p-4 md:p-8">
      <header className="max-w-4xl mx-auto mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-indigo-600 tracking-tight">ChocoPuzzle</h1>
          <p className="text-slate-500">The Chocolate Distribution Problem</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={undo}
            disabled={history.length === 0}
            className="p-2 bg-white border border-slate-200 rounded-lg shadow-sm hover:bg-slate-100 disabled:opacity-50 transition-all"
            title="Undo"
          >
            <RotateCcw size={20} />
          </button>
          <button 
            onClick={() => initGame(numKids)}
            className="p-2 bg-indigo-600 text-white rounded-lg shadow-md hover:bg-indigo-700 transition-all"
            title="Reset"
          >
            <RotateCcw size={20} />
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Controls */}
        <section className="bg-white p-6 rounded-2xl shadow-xl border border-slate-100 h-fit">
          <div className="flex items-center gap-2 mb-4 text-indigo-600 font-bold uppercase text-xs tracking-widest">
            <Users size={16} />
            <span>Participants</span>
          </div>
          <div className="flex items-center justify-between mb-6">
            <input 
              type="range" 
              min="3" 
              max="15" 
              value={numKids} 
              onChange={(e) => setNumKids(parseInt(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
            <span className="ml-4 text-2xl font-bold font-mono">{numKids}</span>
          </div>

          <div className="bg-indigo-50 p-4 rounded-xl text-sm text-indigo-800 leading-relaxed mb-4">
            <HelpCircle size={18} className="mb-2" />
            Each child must end up with exactly <strong>1 chocolate</strong>.
            A child with 2+ items can:
            <ul className="list-disc ml-4 mt-2 space-y-1">
              <li>Give 2 to one neighbor</li>
              <li>Give 1 to both neighbors</li>
            </ul>
          </div>
          
          <div className="text-xs text-slate-400">
            Total Steps: {history.length}
          </div>
        </section>

        {/* Visualizer */}
        <section className="lg:col-span-2 flex flex-col items-center justify-center min-h-[500px] relative bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
          {isGameOver && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-indigo-600/90 text-white p-8 text-center"
            >
              <h2 className="text-4xl font-black mb-2">Success!</h2>
              <p className="text-lg opacity-90 mb-6">Equal distribution achieved in {history.length} steps.</p>
              <button 
                onClick={() => initGame(numKids)}
                className="px-8 py-3 bg-white text-indigo-600 font-bold rounded-full shadow-lg hover:bg-slate-100 transition-all"
              >
                Play Again
              </button>
            </motion.div>
          )}

          <div className="relative w-full h-full flex items-center justify-center p-12">
            {/* The Table */}
            <div className="absolute w-64 h-64 md:w-80 md:h-80 bg-slate-100/50 border-4 border-slate-50 rounded-full shadow-inner" />
            
            {chocolates.map((count, idx) => {
              const angle = (idx / numKids) * 2 * Math.PI - Math.PI / 2;
              const radius = 140; // Base radius for desktop
              const x = Math.cos(angle) * radius;
              const y = Math.sin(angle) * radius;

              return (
                <motion.div
                  key={idx}
                  layoutId={`kid-${idx}`}
                  style={{ x, y }}
                  className={`absolute z-10 w-12 h-12 md:w-16 md:h-16 rounded-full flex flex-col items-center justify-center cursor-pointer transition-all
                    ${selectedKid === idx ? 'ring-4 ring-indigo-400 scale-110 shadow-lg' : ''}
                    ${count >= 2 ? 'bg-white border-2 border-indigo-200' : 'bg-slate-50 border border-slate-200'}
                    hover:shadow-md
                  `}
                  onClick={() => count >= 2 ? setSelectedKid(selectedKid === idx ? null : idx) : null}
                >
                  <span className={`text-xl md:text-2xl font-black ${count >= 2 ? 'text-indigo-600' : 'text-slate-400'}`}>
                    {count}
                  </span>
                  {count > 0 && (
                    <div className="flex gap-0.5 mt-[-4px]">
                      {Array.from({ length: Math.min(count, 5) }).map((_, i) => (
                        <div key={i} className="w-1.5 h-1.5 bg-amber-800 rounded-full" />
                      ))}
                      {count > 5 && <span className="text-[8px] text-amber-900">+</span>}
                    </div>
                  )}
                </motion.div>
              );
            })}

            {/* Action Overlay */}
            <AnimatePresence>
              {selectedKid !== null && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  className="absolute bottom-8 flex gap-3 z-30"
                >
                  <button 
                    onClick={() => handleAction(selectedKid, 'give-left')}
                    className="flex flex-col items-center gap-1 p-3 bg-white border-2 border-indigo-100 rounded-xl shadow-lg hover:border-indigo-500 transition-all group"
                  >
                    <ChevronLeft className="text-indigo-600 group-hover:scale-125 transition-transform" />
                    <span className="text-[10px] font-bold text-slate-500">Give 2 Left</span>
                  </button>
                  <button 
                    onClick={() => handleAction(selectedKid, 'give-both')}
                    className="flex flex-col items-center gap-1 p-3 bg-white border-2 border-indigo-100 rounded-xl shadow-lg hover:border-indigo-500 transition-all group"
                  >
                    <ArrowRightLeft className="text-indigo-600 group-hover:scale-125 transition-transform" />
                    <span className="text-[10px] font-bold text-slate-500">Give Both</span>
                  </button>
                  <button 
                    onClick={() => handleAction(selectedKid, 'give-right')}
                    className="flex flex-col items-center gap-1 p-3 bg-white border-2 border-indigo-100 rounded-xl shadow-lg hover:border-indigo-500 transition-all group"
                  >
                    <ChevronRight className="text-indigo-600 group-hover:scale-125 transition-transform" />
                    <span className="text-[10px] font-bold text-slate-500">Give 2 Right</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>
      </main>
    </div>
  );
};

export default App;
