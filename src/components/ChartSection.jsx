import React, { useMemo } from 'react';
import { useExpenses } from '../context/ExpenseContext';
import { 
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts';

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#06b6d4", "#84cc16", "#f97316", "#6366f1"];

export default function ChartSection() {
  const { transactions, theme, currency } = useExpenses();
  const isDark = theme === 'dark';

  // 1. Data Prep: Expenses by Category
  const expenseData = useMemo(() => {
    const expenseMap = {};
    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        expenseMap[t.category] = (expenseMap[t.category] || 0) + t.amount;
      });
    
    return Object.keys(expenseMap).map(category => ({
      name: category,
      value: Number(expenseMap[category].toFixed(2))
    }));
  }, [transactions]);

  // 2. Data Prep: Income vs Expense Monthly Trends
  const monthlyData = useMemo(() => {
    const groups = {};
    
    // Sort transactions by date ascending
    const sortedTx = [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date));
    
    sortedTx.forEach(t => {
      const date = new Date(t.date);
      // Month key e.g. "Jul 2026"
      const monthKey = date.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
      
      if (!groups[monthKey]) {
        groups[monthKey] = { month: monthKey, income: 0, expense: 0 };
      }
      
      if (t.type === 'income') {
        groups[monthKey].income += t.amount;
      } else {
        groups[monthKey].expense += t.amount;
      }
    });

    // Convert to array and format values
    const data = Object.values(groups).map(g => ({
      month: g.month,
      income: Number(g.income.toFixed(2)),
      expense: Number(g.expense.toFixed(2))
    }));

    // Return last 6 months
    return data.slice(-6);
  }, [transactions]);

  // SVG grid and text color configurations based on theme
  const textColor = isDark ? '#a1a1aa' : '#71717a';
  const gridColor = isDark ? '#27272a' : '#e4e4e7';
  const tooltipBg = isDark ? '#0c0c0f' : '#ffffff';
  const tooltipBorder = isDark ? '#27272a' : '#e4e4e7';

  // Custom tooltips
  const CustomPieTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div 
          className="p-3 rounded-lg border shadow-lg text-xs font-semibold"
          style={{ backgroundColor: tooltipBg, borderColor: tooltipBorder }}
        >
          <span className="text-zinc-550 dark:text-zinc-400 block mb-0.5">{data.name}</span>
          <span className="text-zinc-950 dark:text-zinc-100 text-sm font-bold">
            {currency}{data.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
      );
    }
    return null;
  };

  const CustomBarTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div 
          className="p-3 rounded-lg border shadow-lg text-xs font-semibold flex flex-col gap-1"
          style={{ backgroundColor: tooltipBg, borderColor: tooltipBorder }}
        >
          <span className="text-zinc-550 dark:text-zinc-400 font-bold block border-b border-zinc-200/50 dark:border-zinc-800/50 pb-1 mb-1">{label}</span>
          <span className="text-emerald-600 dark:text-emerald-400 flex justify-between gap-4">
            <span>Income:</span>
            <span className="font-bold">{currency}{payload[0].value.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
          </span>
          <span className="text-rose-650 dark:text-rose-400 flex justify-between gap-4">
            <span>Expense:</span>
            <span className="font-bold">{currency}{payload[1].value.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
          </span>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
      {/* Expenses by Category Doughnut */}
      <div className="glass-card rounded-xl p-5 border border-zinc-200/50 dark:border-zinc-800/50 flex flex-col h-[380px]">
        <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 mb-4 uppercase tracking-wider">
          Expenses by Category
        </h4>
        <div className="flex-1 min-h-0 relative">
          {expenseData.length === 0 ? (
            <div className="absolute inset-0 flex items-center justify-center text-zinc-500 dark:text-zinc-400 text-xs font-semibold">
              No expense data available
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={expenseData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={95}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {expenseData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomPieTooltip />} />
                <Legend 
                  verticalAlign="bottom" 
                  height={36} 
                  iconType="circle"
                  iconSize={8}
                  formatter={(value) => <span className="text-[11px] text-zinc-650 dark:text-zinc-350 font-semibold">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Income vs Expenses Bar Chart */}
      <div className="glass-card rounded-xl p-5 border border-zinc-200/50 dark:border-zinc-800/50 flex flex-col h-[380px]">
        <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 mb-4 uppercase tracking-wider">
          Monthly Comparison (Income vs Expense)
        </h4>
        <div className="flex-1 min-h-0 relative">
          {monthlyData.length === 0 ? (
            <div className="absolute inset-0 flex items-center justify-center text-zinc-500 dark:text-zinc-400 text-xs font-semibold">
              No historical data available
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis 
                  dataKey="month" 
                  stroke={textColor} 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                />
                <YAxis 
                  stroke={textColor} 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false} 
                  tickFormatter={(value) => `${currency}${value}`}
                />
                <Tooltip content={<CustomBarTooltip />} cursor={{ fill: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)' }} />
                <Legend 
                  verticalAlign="bottom" 
                  height={36} 
                  iconType="circle"
                  iconSize={8}
                  formatter={(value) => <span className="text-[11px] text-zinc-650 dark:text-zinc-350 font-semibold capitalize">{value}</span>}
                />
                <Bar dataKey="income" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={30} />
                <Bar dataKey="expense" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={30} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
