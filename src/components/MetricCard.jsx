import React from 'react';

export default function MetricCard({ title, value, icon: Icon, trend, trendType, subtitle }) {
  const isPositive = trendType === 'positive';
  const isNegative = trendType === 'negative';

  return (
    <div className="glass-card rounded-xl p-5 flex flex-col justify-between border border-zinc-200/50 dark:border-zinc-800/50">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1">
            {title}
          </p>
          <h3 className="text-2xl md:text-3xl font-extrabold text-zinc-950 dark:text-zinc-50 tracking-tight">
            {value}
          </h3>
        </div>
        <div className="p-2.5 rounded-lg bg-zinc-100 dark:bg-zinc-800/50 text-zinc-600 dark:text-zinc-300 border border-zinc-200/30 dark:border-zinc-750/30">
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        {trend ? (
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
              isPositive
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400'
                : isNegative
                ? 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400'
                : 'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-400'
            }`}
          >
            {isPositive && (
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 10l7-7m0 0l7 7m-7-7v18" />
              </svg>
            )}
            {isNegative && (
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
              </svg>
            )}
            {trend}
          </span>
        ) : (
          <span />
        )}
        {subtitle && (
          <span className="text-xs text-zinc-400 dark:text-zinc-550 font-medium">
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
}
