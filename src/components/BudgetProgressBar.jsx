import React, { useState } from 'react';
import { useExpenses } from '../context/ExpenseContext';
import { Edit2, Check, X, AlertTriangle } from 'lucide-react';

export default function BudgetProgressBar({ monthlyExpenses }) {
  const { budgetLimit, setBudgetLimit, currency } = useExpenses();
  const [isEditing, setIsEditing] = useState(false);
  const [tempLimit, setTempLimit] = useState(budgetLimit);

  const percentage = budgetLimit > 0 ? (monthlyExpenses / budgetLimit) * 100 : 0;
  const roundedPercent = Math.min(Math.round(percentage), 100);

  const isNearLimit = percentage >= 80 && percentage < 100;
  const isOverLimit = percentage >= 100;

  const handleSave = () => {
    const val = Number(tempLimit);
    if (!isNaN(val) && val >= 0) {
      setBudgetLimit(val);
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setTempLimit(budgetLimit);
    setIsEditing(false);
  };

  // Status-based colors
  let barColor = 'bg-emerald-500';
  let textColor = 'text-emerald-600 dark:text-emerald-400';
  let bgColor = 'bg-emerald-500/10';
  let borderColor = 'border-emerald-550/20 dark:border-emerald-400/20';

  if (isNearLimit) {
    barColor = 'bg-amber-500';
    textColor = 'text-amber-600 dark:text-amber-400';
    bgColor = 'bg-amber-500/10';
    borderColor = 'border-amber-550/20 dark:border-amber-400/20';
  } else if (isOverLimit) {
    barColor = 'bg-rose-500';
    textColor = 'text-rose-600 dark:text-rose-450';
    bgColor = 'bg-rose-500/10';
    borderColor = 'border-rose-550/20 dark:border-rose-400/20';
  }

  return (
    <div className="glass-card rounded-xl p-5 border border-zinc-200/50 dark:border-zinc-800/50 flex flex-col gap-4">
      <div className="flex justify-between items-center">
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Monthly Budget Limit
          </h4>
          {isEditing ? (
            <div className="flex items-center gap-2 mt-1">
              <span className="text-lg font-bold text-zinc-900 dark:text-zinc-100">{currency}</span>
              <input
                type="number"
                value={tempLimit}
                onChange={(e) => setTempLimit(e.target.value)}
                className="w-24 bg-white dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 rounded px-2 py-0.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 text-zinc-950 dark:text-zinc-100"
                autoFocus
              />
              <button
                onClick={handleSave}
                className="p-1 text-emerald-600 dark:text-emerald-450 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded transition-colors"
              >
                <Check className="w-4 h-4" />
              </button>
              <button
                onClick={handleCancel}
                className="p-1 text-rose-600 dark:text-rose-450 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xl font-extrabold text-zinc-950 dark:text-zinc-50 tracking-tight">
                {currency}
                {budgetLimit.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
              </span>
              <button
                onClick={() => {
                  setTempLimit(budgetLimit);
                  setIsEditing(true);
                }}
                className="p-1 text-zinc-400 dark:text-zinc-500 hover:text-zinc-655 dark:hover:text-zinc-300 rounded transition-colors"
                title="Edit Budget Limit"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        <div className="text-right">
          <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider block">
            Spent
          </span>
          <span className="text-lg font-extrabold text-zinc-900 dark:text-zinc-105">
            {currency}
            {monthlyExpenses.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
          </span>
        </div>
      </div>

      <div>
        {/* Progress bar container */}
        <div className="w-full bg-zinc-200 dark:bg-zinc-800 rounded-full h-3 overflow-hidden">
          <div
            className={`h-full ${barColor} rounded-full transition-all duration-500 ease-out`}
            style={{ width: `${roundedPercent}%` }}
          />
        </div>

        <div className="flex justify-between items-center mt-2">
          <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-450">
            {roundedPercent}% of budget used
          </span>
          <span className="text-xs font-semibold text-zinc-550 dark:text-zinc-400">
            {budgetLimit - monthlyExpenses >= 0 ? (
              `${currency}${(budgetLimit - monthlyExpenses).toLocaleString(undefined, { maximumFractionDigits: 2 })} left`
            ) : (
              `${currency}${Math.abs(budgetLimit - monthlyExpenses).toLocaleString(undefined, { maximumFractionDigits: 2 })} over`
            )}
          </span>
        </div>
      </div>

      {(isNearLimit || isOverLimit) && (
        <div className={`flex gap-3 items-start p-3 rounded-lg border ${bgColor} ${borderColor} ${textColor} text-xs font-semibold`}>
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 animate-bounce" />
          <div>
            {isOverLimit ? (
              <p><strong>Over Budget Alert:</strong> You have exceeded your monthly budget limit! Plan your next expenses carefully.</p>
            ) : (
              <p><strong>Warning:</strong> You have used over 80% of your monthly budget limit.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
