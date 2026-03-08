/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { DataInput } from '@/components/DataInput';
import { LuckyDraw } from '@/components/LuckyDraw';
import { TeamGrouping } from '@/components/TeamGrouping';
import { Button } from '@/components/ui/button';
import { Users, Gift, ArrowLeft, LayoutGrid } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type ViewState = 'input' | 'draw' | 'group';

export default function App() {
  const [names, setNames] = useState<string[]>([]);
  const [currentView, setCurrentView] = useState<ViewState>('input');

  const handleDataLoaded = (newNames: string[]) => {
    setNames(newNames);
    setCurrentView('draw'); // Default to draw view after loading
  };

  const handleBackToInput = () => {
    if (confirm('Going back will reset your current session. Continue?')) {
      setNames([]);
      setCurrentView('input');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Users className="h-5 w-5 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              HR Team Toolkit
            </h1>
          </div>

          {names.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-500 hidden sm:inline-block mr-2">
                {names.length} People Loaded
              </span>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleBackToInput}
                className="text-slate-500 hover:text-red-600"
              >
                <ArrowLeft className="h-4 w-4 mr-1" />
                Reset
              </Button>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {names.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
                Welcome, HR Professional
              </h2>
              <p className="mt-4 text-lg text-slate-600 max-w-2xl mx-auto">
                Upload your employee list to start lucky draws or generate team groupings instantly.
              </p>
            </div>
            <DataInput onDataLoaded={handleDataLoaded} />
          </motion.div>
        ) : (
          <div className="space-y-8">
            {/* Navigation Tabs */}
            <div className="flex justify-center">
              <div className="bg-white p-1 rounded-xl border border-slate-200 shadow-sm inline-flex">
                <button
                  onClick={() => setCurrentView('draw')}
                  className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    currentView === 'draw'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Gift className="h-4 w-4" />
                  Lucky Draw
                </button>
                <button
                  onClick={() => setCurrentView('group')}
                  className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    currentView === 'group'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <LayoutGrid className="h-4 w-4" />
                  Team Grouping
                </button>
              </div>
            </div>

            {/* View Content */}
            <AnimatePresence mode="wait">
              {currentView === 'draw' ? (
                <motion.div
                  key="draw"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.2 }}
                >
                  <LuckyDraw names={names} />
                </motion.div>
              ) : (
                <motion.div
                  key="group"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <TeamGrouping names={names} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </main>
    </div>
  );
}

