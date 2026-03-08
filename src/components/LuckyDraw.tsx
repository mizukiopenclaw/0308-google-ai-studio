import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Trophy, RefreshCw, Trash2, Settings2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'motion/react';

interface LuckyDrawProps {
  names: string[];
}

export function LuckyDraw({ names: initialNames }: LuckyDrawProps) {
  const [pool, setPool] = useState<string[]>(initialNames);
  const [winners, setWinners] = useState<string[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentDisplay, setCurrentDisplay] = useState<string>('Ready?');
  const [drawCount, setDrawCount] = useState(1);
  const [allowRepeats, setAllowRepeats] = useState(false);
  
  // Ref for the interval to clear it properly
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setPool(initialNames);
    setWinners([]);
  }, [initialNames]);

  const handleDraw = () => {
    if (pool.length === 0 && !allowRepeats) {
      alert("No more names in the pool!");
      return;
    }
    
    if (isDrawing) return;
    setIsDrawing(true);

    let counter = 0;
    const duration = 2000; // 2 seconds animation
    const intervalTime = 50; // Update every 50ms

    // Start the shuffle animation
    intervalRef.current = setInterval(() => {
      const randomIndex = Math.floor(Math.random() * (allowRepeats ? initialNames.length : pool.length));
      const name = allowRepeats ? initialNames[randomIndex] : pool[randomIndex];
      setCurrentDisplay(name);
      counter += intervalTime;

      if (counter >= duration) {
        finishDraw();
      }
    }, intervalTime);
  };

  const finishDraw = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    
    // Pick the actual winner(s)
    const currentPool = allowRepeats ? initialNames : pool;
    
    // Logic for single winner for now to keep animation simple
    // If we want multiple winners at once, we'd need a different UI logic
    // For now, let's just do one at a time or loop if drawCount > 1 (complex for animation)
    // Let's stick to 1 winner per "Spin" for the visual effect, 
    // but if drawCount > 1, we can just pick them instantly after the first animation?
    // Or just restrict to 1 for the "Slot Machine" feel. 
    // Let's keep it simple: 1 draw at a time for the big animation.
    
    const winnerIndex = Math.floor(Math.random() * currentPool.length);
    const winner = currentPool[winnerIndex];
    
    setCurrentDisplay(winner);
    setWinners(prev => [winner, ...prev]);
    
    if (!allowRepeats) {
      setPool(prev => prev.filter((_, i) => i !== winnerIndex));
    }

    setIsDrawing(false);
    triggerConfetti();
  };

  const triggerConfetti = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  const reset = () => {
    setPool(initialNames);
    setWinners([]);
    setCurrentDisplay('Ready?');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
      {/* Left Panel: Settings & Pool */}
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings2 className="h-5 w-5" />
              Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="repeats">Allow Repeat Winners</Label>
              <input
                id="repeats"
                type="checkbox"
                checked={allowRepeats}
                onChange={(e) => setAllowRepeats(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-600"
              />
            </div>
            <div className="pt-4 border-t border-slate-100">
              <p className="text-sm text-slate-500 mb-2">Pool Size: {pool.length}</p>
              <div className="max-h-[200px] overflow-y-auto bg-slate-50 p-2 rounded-md text-sm text-slate-600">
                {pool.map((name, i) => (
                  <div key={i} className="truncate">{name}</div>
                ))}
              </div>
            </div>
            <Button variant="outline" onClick={reset} disabled={isDrawing} className="w-full gap-2">
              <RefreshCw className="h-4 w-4" /> Reset All
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Center Panel: The Stage */}
      <div className="lg:col-span-2 flex flex-col gap-6">
        <Card className="flex-1 flex flex-col justify-center items-center min-h-[300px] bg-slate-900 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-800 to-slate-950 z-0" />
          
          <div className="z-10 text-center space-y-8">
            <motion.div
              key={currentDisplay}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-5xl md:text-7xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white to-slate-400"
            >
              {currentDisplay}
            </motion.div>
            
            <Button 
              size="lg" 
              onClick={handleDraw} 
              disabled={isDrawing || (pool.length === 0 && !allowRepeats)}
              className="px-12 py-8 text-xl bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-500/20 border-0"
            >
              {isDrawing ? 'Drawing...' : 'DRAW PRIZE'}
            </Button>
          </div>
        </Card>

        {/* Winners List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-yellow-500" />
              Winners History
            </CardTitle>
          </CardHeader>
          <CardContent>
            {winners.length === 0 ? (
              <p className="text-slate-400 text-center py-8">No winners yet. Start the draw!</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                <AnimatePresence>
                  {winners.map((winner, index) => (
                    <motion.div
                      key={`${winner}-${index}`}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="flex items-center gap-3 p-3 bg-yellow-50 border border-yellow-100 rounded-lg"
                    >
                      <div className="h-8 w-8 rounded-full bg-yellow-100 flex items-center justify-center text-yellow-700 font-bold text-xs">
                        {winners.length - index}
                      </div>
                      <span className="font-medium text-slate-900 truncate">{winner}</span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
