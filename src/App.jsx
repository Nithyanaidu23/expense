import React from 'react';
import { ExpenseProvider, useExpenses } from './context/ExpenseContext';
import Dashboard from './components/Dashboard';
import { Sun, Moon, Coins } from 'lucide-react';

function AppContent() {
  const { theme, toggleTheme } = useExpenses();

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-[#09090b] text-zinc-900 dark:text-zinc-50 transition-colors duration-300">
      
      {/* Header Shell */}
      <header className="sticky top-0 z-40 w-full bg-white/80 dark:bg-[#09090b]/80 backdrop-blur-md border-b border-zinc-200/50 dark:border-zinc-800/50 shadow-sm">
        <div className="max-w-[1600px] mx-auto px-4 md:px-6 py-4 flex justify-between items-center">
          
          {/* Logo / Brand */}
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-blue-600 text-white shadow-md shadow-blue-500/20">
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50 flex items-center gap-1.5 leading-none">
                <span>Spendee</span>
                <span className="text-[10px] uppercase bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400 px-1.5 py-0.5 rounded-md font-bold tracking-wider">
                  Pro
                </span>
              </h1>
              <span className="text-[10px] text-zinc-400 dark:text-zinc-500 font-bold block mt-0.5 uppercase tracking-wide">
                Expense Tracker
              </span>
            </div>
          </div>

          {/* Theme Switcher Toggle */}
          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0c0c0f] text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/50 hover:text-zinc-700 dark:hover:text-zinc-200 transition-all shadow-sm cursor-pointer"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-500 animate-spin-slow" />
              ) : (
                <Moon className="w-4 h-4 text-indigo-600" />
              )}
            </button>
          </div>

        </div>
      </header>

      {/* Main Dashboard Panel */}
      <main className="pb-16">
        <Dashboard />
      </main>

    </div>
  );
}

export default function App() {
  return (
    <ExpenseProvider>
      <AppContent />
    </ExpenseProvider>
  );
}
