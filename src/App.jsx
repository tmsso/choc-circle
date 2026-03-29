import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, RotateCcw, HelpCircle, ChevronRight, ChevronLeft, ArrowRightLeft, Flag, ChevronDown, ChevronUp } from 'lucide-react';
import confetti from 'canvas-confetti';

const App = () => {
  const [numKids, setNumKids] = useState(10);
  const [chocolates, setChocolates] = useState([]);
  const [selectedKid, setSelectedKid] = useState(null);
  const [history, setHistory] = useState([]);
  const [isGameOver, setIsGameOver] = useState(false);
  const [language, setLanguage] = useState('en'); // 'en' or 'hu'
  const [instructionsOpen, setInstructionsOpen] = useState(false);
  const [lastDistribution, setLastDistribution] = useState({ from: null, to: [], type: null });

  const translations = {
    en: {
      title: 'ChocoPuzzle',
      subtitle: 'The Chocolate Distribution Problem',
      participants: 'Participants',
      eachChild: 'Each child must end up with exactly',
      exactlyOne: '1 chocolate',
      aChildCan: 'A child with 2+ items can:',
      giveTwoLeft: 'Give 2 to left neighbor',
      giveTwoRight: 'Give 2 to right neighbor',
      giveBoth: 'Give 1 to both neighbors',
      totalSteps: 'Total Steps',
      success: 'Success!',
      equalDistribution: 'Equal distribution achieved in',
      steps: 'steps',
      playAgain: 'Play Again',
      undo: 'Undo',
      reset: 'Reset',
      give2Left: 'Give 2 Left',
      give2Right: 'Give 2 Right',
      giveBothShort: 'Give Both',
      instructions: 'Instructions',
    },
    hu: {
      title: 'CsokiFeladvány',
      subtitle: 'Körben ülve csokit osztunk...',
      participants: 'Résztvevők száma',
      eachChild: 'A cél, hogy mindenkinél pontosan',
      exactlyOne: '1 csoki legyen',
      aChildCan: 'Akinek van legalább 2 csokija:',
      giveTwoLeft: 'Ad 2-t a bal szomszédnak',
      giveTwoRight: 'Ad 2-t a jobb szomszédnak',
      giveBoth: 'Ad 1-et mindkét szomszédnak',
      totalSteps: 'Lépések',
      success: 'Sikerült!',
      equalDistribution: 'Mindenki kapott csokit',
      steps: 'lépésből',
      playAgain: 'Új játék',
      undo: 'Visszavonás',
      reset: 'Alaphelyzet',
      give2Left: 'Balra 2',
      give2Right: 'Jobbra 2',
      giveBothShort: 'Kettéoszt',
      instructions: 'Szabályok',
    }
  };

  const t = translations[language];

  // Initialize game
  const initGame = (count) => {
    const newChocs = Array(count).fill(0);
    newChocs[0] = count;
    setChocolates(newChocs);
    setHistory([]);
    setSelectedKid(null);
    setIsGameOver(false);
    setLastDistribution({ from: null, to: [], type: null });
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
    const distribution = { from: kidIdx, to: [], type: actionType };

    if (actionType === 'give-left') {
      nextChocs[kidIdx] -= 2;
      nextChocs[leftNeighbor] += 2;
      distribution.to = [leftNeighbor];
    } else if (actionType === 'give-right') {
      nextChocs[kidIdx] -= 2;
      nextChocs[rightNeighbor] += 2;
      distribution.to = [rightNeighbor];
    } else if (actionType === 'give-both') {
      nextChocs[kidIdx] -= 2;
      nextChocs[leftNeighbor] += 1;
      nextChocs[rightNeighbor] += 1;
      distribution.to = [leftNeighbor, rightNeighbor];
    }

    setLastDistribution(distribution);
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
    setLastDistribution({ from: null, to: [], type: null });
  };

  useEffect(() => {
    if (lastDistribution.from !== null) {
      const timer = setTimeout(() => {
        setLastDistribution({ from: null, to: [], type: null });
      }, 200); // Super quick feedback
      return () => clearTimeout(timer);
    }
  }, [lastDistribution]);

  const getNeighbors = (idx) => {
    const left = (idx - 1 + numKids) % numKids;
    const right = (idx + 1) % numKids;
    return { left, right };
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans p-4 md:p-8">
      <header className="max-w-4xl mx-auto mb-8 flex justify-between items-center">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-extrabold text-indigo-600 tracking-tight">{t.title}</h1>
            <button
              onClick={() => setLanguage(language === 'en' ? 'hu' : 'en')}
              className="px-3 py-1.5 border border-slate-200 rounded-lg hover:bg-slate-100 transition-all font-bold text-lg"
              title={language === 'en' ? 'Váltás magyarra' : 'Switch to English'}
            >
              {language === 'en' ? '🇭🇺 HU' : '🇬🇧 EN'}
            </button>
          </div>
          <p className="text-slate-500">{t.subtitle}</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={undo}
            disabled={history.length === 0}
            className="p-2 bg-white border border-slate-200 rounded-lg shadow-sm hover:bg-slate-100 disabled:opacity-50 transition-all"
            title={t.undo}
          >
            <RotateCcw size={20} />
          </button>
          <button 
            onClick={() => initGame(numKids)}
            className="p-2 bg-indigo-600 text-white rounded-lg shadow-md hover:bg-indigo-700 transition-all"
            title={t.reset}
          >
            <RotateCcw size={20} />
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Controls */}
        <section className="bg-white p-6 rounded-2xl shadow-xl border border-slate-100 h-fit">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-indigo-600 font-bold uppercase text-xs tracking-widest">
              <Users size={16} />
              <span>{t.participants}</span>
            </div>
            <button 
              onClick={() => setInstructionsOpen(!instructionsOpen)}
              className="text-slate-400 hover:text-slate-600 transition-colors"
            >
              {instructionsOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>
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

          <AnimatePresence>
            {instructionsOpen && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="bg-indigo-50 p-4 rounded-xl text-sm text-indigo-800 leading-relaxed mb-4">
                  <HelpCircle size={18} className="mb-2" />
                  <span>{t.eachChild} <strong>{t.exactlyOne}</strong>.</span>
                  <p className="mt-2 font-semibold">{t.aChildCan}</p>
                  <ul className="list-disc ml-4 mt-2 space-y-1">
                    <li>{t.giveTwoLeft}</li>
                    <li>{t.giveTwoRight}</li>
                    <li>{t.giveBoth}</li>
                  </ul>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          
          <div className="text-xs text-slate-400">
            {t.totalSteps}: {history.length}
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
              <h2 className="text-4xl font-black mb-2">{t.success}</h2>
              <p className="text-lg opacity-90 mb-6">{t.equalDistribution} {history.length} {t.steps}!</p>
              <button 
                onClick={() => initGame(numKids)}
                className="px-8 py-3 bg-white text-indigo-600 font-bold rounded-full shadow-lg hover:bg-slate-100 transition-all"
              >
                {t.playAgain}
              </button>
            </motion.div>
          )}

          <div className="relative w-full h-full flex items-center justify-center p-12">
            {/* The Table */}
            <div className="absolute w-64 h-64 md:w-80 md:h-80 bg-slate-50 border-2 border-slate-100 rounded-full" />
            
            {chocolates.map((count, idx) => {
              const angle = (idx / numKids) * 2 * Math.PI - Math.PI / 2;
              const radius = 140;
              const x = Math.cos(angle) * radius;
              const y = Math.sin(angle) * radius;
              const neighbors = getNeighbors(idx);
              const isSelected = selectedKid === idx;
              const isNeighbor = selectedKid !== null && 
                (idx === neighbors.left || idx === neighbors.right);
              const isReceiving = lastDistribution.to.includes(idx);
              const isGiving = lastDistribution.from === idx;

              return (
                <div
                  key={idx}
                  style={{ 
                    position: 'absolute',
                    transform: `translate(${x}px, ${y}px)`
                  }}
                  className={`z-10 w-12 h-12 md:w-16 md:h-16 rounded-full flex flex-col items-center justify-center cursor-pointer transition-all duration-75
                    ${isSelected ? 'bg-indigo-50 border-2 border-indigo-400 shadow-md scale-105' : ''}
                    ${isNeighbor && selectedKid !== null ? 'border-2 border-amber-300 bg-amber-50' : ''}
                    ${count >= 2 && !isSelected ? 'bg-white border-2 border-indigo-100' : ''}
                    ${count < 2 && !isSelected ? 'bg-slate-50 border border-slate-100' : ''}
                    ${isReceiving ? 'bg-emerald-100 border-emerald-400' : ''}
                    ${isGiving ? 'bg-rose-100 border-rose-400' : ''}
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
                  
                  {/* Distribution animation indicator */}
                  {isReceiving && (
                    <motion.div 
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full shadow-sm"
                    />
                  )}
                </div>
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
                    <span className="text-[10px] font-bold text-slate-500">{t.give2Left}</span>
                  </button>
                  <button 
                    onClick={() => handleAction(selectedKid, 'give-both')}
                    className="flex flex-col items-center gap-1 p-3 bg-white border-2 border-indigo-100 rounded-xl shadow-lg hover:border-indigo-500 transition-all group"
                  >
                    <ArrowRightLeft className="text-indigo-600 group-hover:scale-125 transition-transform" />
                    <span className="text-[10px] font-bold text-slate-500">{t.giveBothShort}</span>
                  </button>
                  <button 
                    onClick={() => handleAction(selectedKid, 'give-right')}
                    className="flex flex-col items-center gap-1 p-3 bg-white border-2 border-indigo-100 rounded-xl shadow-lg hover:border-indigo-500 transition-all group"
                  >
                    <ChevronRight className="text-indigo-600 group-hover:scale-125 transition-transform" />
                    <span className="text-[10px] font-bold text-slate-500">{t.give2Right}</span>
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