import React, { useState, useMemo } from 'react';
import { useExpenses } from '../context/ExpenseContext';
import MetricCard from './MetricCard';
import BudgetProgressBar from './BudgetProgressBar';
import ChartSection from './ChartSection';
import TransactionList from './TransactionList';
import AddTransactionModal from './AddTransactionModal';
import { Wallet, TrendingUp, TrendingDown, PiggyBank, Plus } from 'lucide-react';

export default function Dashboard() {
  const { transactions, currency, setCurrency } = useExpenses();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);

  // Reference month set to 2026-07 based on data timestamps
  const currentYearMonth = '2026-07';

  // Calculations
  const metrics = useMemo(() => {
    let totalIncome = 0;
    let totalExpenses = 0;
    let currentMonthIncome = 0;
    let currentMonthExpenses = 0;

    transactions.forEach(t => {
      if (t.type === 'income') {
        totalIncome += t.amount;
        if (t.date.startsWith(currentYearMonth)) {
          currentMonthIncome += t.amount;
        }
      } else {
        totalExpenses += t.amount;
        if (t.date.startsWith(currentYearMonth)) {
          currentMonthExpenses += t.amount;
        }
      }
    });

    const balance = totalIncome - totalExpenses;
    
    // Monthly Savings Rate = ((Income - Expense) / Income) * 100
    const savingsRate = currentMonthIncome > 0 
      ? ((currentMonthIncome - currentMonthExpenses) / currentMonthIncome) * 100 
      : 0;

    return {
      totalIncome,
      totalExpenses,
      balance,
      currentMonthExpenses,
      savingsRate
    };
  }, [transactions, currentYearMonth]);

  const handleEditTransaction = (tx) => {
    setEditingTransaction(tx);
    setIsModalOpen(true);
  };

  const handleAddClick = () => {
    setEditingTransaction(null);
    setIsModalOpen(true);
  };

  const formattedBalance = `${metrics.balance < 0 ? '-' : ''}${currency}${Math.abs(metrics.balance).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const formattedIncome = `${currency}${metrics.totalIncome.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const formattedExpenses = `${currency}${metrics.totalExpenses.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const formattedSavings = `${metrics.savingsRate >= 0 ? '+' : ''}${metrics.savingsRate.toFixed(1)}%`;

  return (
    <div className="flex flex-col gap-6 max-w-[1600px] mx-auto p-4 md:p-6 w-full">
      {/* Header controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-zinc-200/50 dark:border-zinc-800/50 pb-5">
        <div>
          <h2 className="text-xl md:text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            Financial Dashboard
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 font-semibold">
            Track, filter, and monitor your personal cash flows.
          </p>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          {/* Currency Selection dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-wider">Currency</span>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-805 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none text-zinc-950 dark:text-zinc-100 cursor-pointer"
            >
              <option value="$">$ USD</option>
              <option value="€">€ EUR</option>
              <option value="£">£ GBP</option>
              <option value="¥">¥ JPY</option>
            </select>
          </div>

          <button
            onClick={handleAddClick}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-4 py-2 font-bold text-sm transition-colors shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Transaction</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <MetricCard
          title="Total Balance"
          value={formattedBalance}
          icon={Wallet}
          trend={metrics.balance >= 0 ? "Positive Balance" : "Negative Balance"}
          trendType={metrics.balance >= 0 ? "positive" : "negative"}
        />
        <MetricCard
          title="Total Income"
          value={formattedIncome}
          icon={TrendingUp}
          trend="Lifetime Income"
          trendType="positive"
        />
        <MetricCard
          title="Total Expenses"
          value={formattedExpenses}
          icon={TrendingDown}
          trend="Lifetime Expense"
          trendType="negative"
        />
        <MetricCard
          title="Monthly Savings Rate"
          value={formattedSavings}
          icon={PiggyBank}
          trend={metrics.savingsRate >= 20 ? "Target met (>20%)" : "Below target limit"}
          trendType={metrics.savingsRate >= 20 ? "positive" : "negative"}
          subtitle="This Month"
        />
      </div>

      {/* Budget Limit Row */}
      <BudgetProgressBar monthlyExpenses={metrics.currentMonthExpenses} />

      {/* Charts Section */}
      <ChartSection />

      {/* Transaction Table and Details */}
      <div className="flex flex-col gap-4 border-t border-zinc-200/50 dark:border-zinc-800/50 pt-6">
        <h3 className="text-xs font-bold text-zinc-950 dark:text-zinc-50 uppercase tracking-wider">
          Transaction Records
        </h3>
        <TransactionList onEditTransaction={handleEditTransaction} />
      </div>

      {/* Modal Dialog */}
      <AddTransactionModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTransaction(null);
        }}
        transactionToEdit={editingTransaction}
      />
    </div>
  );
}
