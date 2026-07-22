import React, { useState, useMemo } from 'react';
import { useExpenses } from '../context/ExpenseContext';
import CSVExport from './CSVExport';
import { 
  Search, Edit2, Trash2, X, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, SlidersHorizontal
} from 'lucide-react';

const EXPENSE_CATEGORIES = [
  'Food', 'Utilities', 'Entertainment', 'Healthcare', 'Transportation', 
  'Shopping', 'Travel', 'Education', 'Miscellaneous'
];

const INCOME_CATEGORIES = [
  'Salary', 'Freelance', 'Investment', 'Gift', 'Refund', 'Miscellaneous'
];

export default function TransactionList({ onEditTransaction }) {
  const { transactions, deleteTransaction, currency } = useExpenses();
  
  // Search & Filter state
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [datePreset, setDatePreset] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  
  // Selected transaction for side detail panel
  const [selectedTxId, setSelectedTxId] = useState(null);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Reset page when filters change
  const resetPage = () => setCurrentPage(1);

  // Categories list based on selected type
  const availableCategories = useMemo(() => {
    if (typeFilter === 'expense') return EXPENSE_CATEGORIES;
    if (typeFilter === 'income') return INCOME_CATEGORIES;
    return [...new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES])];
  }, [typeFilter]);

  // Filtered transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      // 1. Search
      const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase()) ||
                            t.category.toLowerCase().includes(search.toLowerCase());
      
      // 2. Type
      const matchesType = typeFilter === 'all' || t.type === typeFilter;
      
      // 3. Category
      const matchesCategory = categoryFilter === 'all' || t.category === categoryFilter;
      
      // 4. Date Filter
      let matchesDate = true;
      const txDate = new Date(t.date);
      const today = new Date('2026-07-23'); // Set reference date matching current system time
      
      if (datePreset === 'this_month') {
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        matchesDate = txDate >= startOfMonth && txDate <= today;
      } else if (datePreset === 'last_30_days') {
        const thirtyDaysAgo = new Date(today);
        thirtyDaysAgo.setDate(today.getDate() - 30);
        matchesDate = txDate >= thirtyDaysAgo && txDate <= today;
      } else if (datePreset === 'this_year') {
        const startOfYear = new Date(today.getFullYear(), 0, 1);
        matchesDate = txDate >= startOfYear && txDate <= today;
      } else if (datePreset === 'custom') {
        if (startDate) {
          const start = new Date(startDate);
          matchesDate = matchesDate && txDate >= start;
        }
        if (endDate) {
          const end = new Date(endDate);
          matchesDate = matchesDate && txDate <= end;
        }
      }

      return matchesSearch && matchesType && matchesCategory && matchesDate;
    });
  }, [transactions, search, typeFilter, categoryFilter, datePreset, startDate, endDate]);

  // Selected Transaction detail
  const selectedTx = useMemo(() => {
    return transactions.find(t => t.id === selectedTxId);
  }, [transactions, selectedTxId]);

  // Pagination calculations
  const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / itemsPerPage));
  
  // Adjust page if it exceeds total pages
  const currentPageSanitized = Math.min(currentPage, totalPages);
  
  const paginatedTransactions = useMemo(() => {
    const start = (currentPageSanitized - 1) * itemsPerPage;
    return filteredTransactions.slice(start, start + itemsPerPage);
  }, [filteredTransactions, currentPageSanitized, itemsPerPage]);

  const handleDelete = (id, e) => {
    e.stopPropagation(); // prevent opening details
    if (confirm('Are you sure you want to delete this transaction?')) {
      deleteTransaction(id);
      if (selectedTxId === id) {
        setSelectedTxId(null);
      }
    }
  };

  const handleEdit = (tx, e) => {
    e.stopPropagation();
    onEditTransaction(tx);
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 items-start w-full transition-all duration-300">
      
      {/* Table & Filtering Section */}
      <div className={`w-full ${selectedTx ? 'lg:w-2/3' : 'w-full'} transition-all duration-300 flex flex-col gap-4`}>
        
        {/* Filters Panel */}
        <div className="glass-panel rounded-xl p-5 border border-zinc-200/50 dark:border-zinc-800/50 flex flex-col gap-4">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* Search */}
            <div className="relative w-full md:w-72">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400 dark:text-zinc-500">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => { setSearch(e.target.value); resetPage(); }}
                placeholder="Search description or category..."
                className="w-full bg-white dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-805 rounded-lg pl-9 pr-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-zinc-950 dark:text-zinc-100 transition-all"
              />
            </div>
            
            {/* CSV export */}
            <CSVExport transactions={filteredTransactions} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {/* Type Filter */}
            <div>
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">Type</label>
              <select
                value={typeFilter}
                onChange={(e) => { setTypeFilter(e.target.value); setCategoryFilter('all'); resetPage(); }}
                className="w-full bg-white dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs shadow-sm focus:outline-none text-zinc-950 dark:text-zinc-100 cursor-pointer"
              >
                <option value="all">All Types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>

            {/* Category Filter */}
            <div>
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">Category</label>
              <select
                value={categoryFilter}
                onChange={(e) => { setCategoryFilter(e.target.value); resetPage(); }}
                className="w-full bg-white dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs shadow-sm focus:outline-none text-zinc-950 dark:text-zinc-100 cursor-pointer"
              >
                <option value="all">All Categories</option>
                {availableCategories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Date Preset Filter */}
            <div>
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">Date Range</label>
              <select
                value={datePreset}
                onChange={(e) => { setDatePreset(e.target.value); resetPage(); }}
                className="w-full bg-white dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs shadow-sm focus:outline-none text-zinc-950 dark:text-zinc-100 cursor-pointer"
              >
                <option value="all">All Time</option>
                <option value="this_month">This Month</option>
                <option value="last_30_days">Last 30 Days</option>
                <option value="this_year">This Year</option>
                <option value="custom">Custom Date</option>
              </select>
            </div>

            {/* Empty space or custom date fields */}
            {datePreset === 'custom' ? (
              <div className="grid grid-cols-2 gap-2 sm:col-span-1">
                <div>
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">Start</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => { setStartDate(e.target.value); resetPage(); }}
                    className="w-full bg-white dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 rounded-lg px-2 py-1 text-[10px] text-zinc-950 dark:text-zinc-100 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">End</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => { setEndDate(e.target.value); resetPage(); }}
                    className="w-full bg-white dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 rounded-lg px-2 py-1 text-[10px] text-zinc-950 dark:text-zinc-100 focus:outline-none"
                  />
                </div>
              </div>
            ) : (
              <div className="hidden sm:block" />
            )}
          </div>
        </div>

        {/* Transactions Table/List Container */}
        <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200/50 dark:border-zinc-800/50 rounded-xl overflow-hidden shadow-sm flex flex-col min-h-[460px]">
          
          {/* Desktop Table View */}
          <div className="hidden md:block flex-1 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="sticky top-0 bg-zinc-50/75 dark:bg-[#09090b]/75 backdrop-blur border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 text-xs font-semibold uppercase tracking-wider">
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Title</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4 text-right">Amount</th>
                  <th className="py-3.5 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200/50 dark:divide-zinc-800/50 text-sm">
                {paginatedTransactions.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-12 text-center text-zinc-550 dark:text-zinc-400">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <SlidersHorizontal className="w-8 h-8 text-zinc-300 dark:text-zinc-700 animate-pulse" />
                        <p className="font-semibold">No transactions found</p>
                        <p className="text-xs text-zinc-400 dark:text-zinc-500">Try adjusting your filters or search terms.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedTransactions.map((tx) => {
                    const isSelected = selectedTxId === tx.id;
                    return (
                      <tr 
                        key={tx.id}
                        onClick={() => setSelectedTxId(tx.id)}
                        className={`hover:bg-zinc-50/50 dark:hover:bg-zinc-800/20 cursor-pointer transition-colors ${
                          isSelected ? 'bg-blue-500/5 dark:bg-blue-500/10 border-l-2 border-l-blue-500' : ''
                        }`}
                      >
                        <td className="py-3.5 px-4 text-zinc-500 dark:text-zinc-400 whitespace-nowrap">{formatDate(tx.date)}</td>
                        <td className="py-3.5 px-4 font-bold text-zinc-950 dark:text-zinc-50">{tx.title}</td>
                        <td className="py-3.5 px-4 text-zinc-500 dark:text-zinc-400">
                          <span className="px-2 py-0.5 rounded-full text-xs bg-zinc-100 dark:bg-zinc-800 border border-zinc-200/30 dark:border-zinc-700/30 text-zinc-600 dark:text-zinc-300">
                            {tx.category}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${
                            tx.type === 'income' 
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400' 
                              : 'bg-rose-100 text-rose-800 dark:bg-rose-950/30 dark:text-rose-400'
                          }`}>
                            {tx.type === 'income' ? 'Income' : 'Expense'}
                          </span>
                        </td>
                        <td className={`py-3.5 px-4 text-right font-bold whitespace-nowrap ${
                          tx.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-455'
                        }`}>
                          {tx.type === 'income' ? '+' : '-'}{currency}{tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                        <td className="py-3.5 px-4 text-center whitespace-nowrap">
                          <div className="flex justify-center gap-1">
                            <button
                              onClick={(e) => handleEdit(tx, e)}
                              className="p-1.5 text-zinc-450 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800/50 transition-colors cursor-pointer"
                              title="Edit"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={(e) => handleDelete(tx.id, e)}
                              className="p-1.5 text-zinc-450 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800/50 transition-colors cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Card-Based View */}
          <div className="md:hidden flex-1 p-4 divide-y divide-zinc-200/50 dark:divide-zinc-800/50">
            {paginatedTransactions.length === 0 ? (
              <div className="py-12 text-center text-zinc-550">
                <SlidersHorizontal className="w-8 h-8 text-zinc-350 dark:text-zinc-700 mx-auto mb-2" />
                <p className="font-semibold">No transactions found</p>
                <p className="text-xs">Adjust your search or filter presets.</p>
              </div>
            ) : (
              paginatedTransactions.map((tx) => (
                <div 
                  key={tx.id} 
                  onClick={() => setSelectedTxId(tx.id)}
                  className={`py-3.5 flex justify-between items-center cursor-pointer ${
                    selectedTxId === tx.id ? 'bg-blue-500/5 -mx-4 px-4 border-l-2 border-l-blue-500' : ''
                  }`}
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] text-zinc-550 dark:text-zinc-400 font-semibold">{formatDate(tx.date)}</span>
                    <span className="font-semibold text-sm text-zinc-950 dark:text-zinc-50">{tx.title}</span>
                    <span className="text-[10px] text-zinc-400 dark:text-zinc-500">{tx.category}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-sm font-extrabold ${
                      tx.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-455'
                    }`}>
                      {tx.type === 'income' ? '+' : '-'}{currency}{tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                    <button
                      onClick={(e) => handleDelete(tx.id, e)}
                      className="p-1 text-zinc-450 hover:text-rose-650 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="border-t border-zinc-200 dark:border-zinc-800 p-4 flex items-center justify-between bg-zinc-50/50 dark:bg-[#09090b]/50">
              <span className="text-xs text-zinc-550 dark:text-zinc-400 font-semibold">
                Page {currentPageSanitized} of {totalPages}
              </span>
              
              <div className="flex gap-1.5">
                {/* First Page */}
                <button
                  onClick={() => setCurrentPage(1)}
                  disabled={currentPageSanitized === 1}
                  className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800/50 disabled:opacity-40 disabled:cursor-not-allowed text-zinc-600 dark:text-zinc-300 bg-white dark:bg-[#0c0c0f] cursor-pointer"
                  title="First Page"
                >
                  <ChevronsLeft className="w-4 h-4" />
                </button>

                {/* Previous Page */}
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPageSanitized === 1}
                  className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800/50 disabled:opacity-40 disabled:cursor-not-allowed text-zinc-600 dark:text-zinc-300 bg-white dark:bg-[#0c0c0f] cursor-pointer"
                  title="Previous Page"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {/* Next Page */}
                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPageSanitized === totalPages}
                  className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800/50 disabled:opacity-40 disabled:cursor-not-allowed text-zinc-600 dark:text-zinc-300 bg-white dark:bg-[#0c0c0f] cursor-pointer"
                  title="Next Page"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>

                {/* Last Page */}
                <button
                  onClick={() => setCurrentPage(totalPages)}
                  disabled={currentPageSanitized === totalPages}
                  className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800/50 disabled:opacity-40 disabled:cursor-not-allowed text-zinc-600 dark:text-zinc-300 bg-white dark:bg-[#0c0c0f] cursor-pointer"
                  title="Last Page"
                >
                  <ChevronsRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Side Detail Panel (Investigation Panel) */}
      {selectedTx && (
        <div className="w-full lg:w-1/3 glass-panel rounded-xl p-5 border border-zinc-200/50 dark:border-zinc-800/50 shadow-md relative flex flex-col gap-4 animate-fade-in">
          <button
            onClick={() => setSelectedTxId(null)}
            className="absolute top-4 right-4 p-1 text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/50 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div>
            <h4 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-3">
              Transaction Details
            </h4>
            <div className="flex flex-col gap-3.5 bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/40 dark:border-zinc-800/40 rounded-lg p-4">
              
              <div>
                <span className="text-[10px] uppercase tracking-wider font-bold text-zinc-400 dark:text-zinc-500 block">Title</span>
                <span className="text-sm font-bold text-zinc-950 dark:text-zinc-50">{selectedTx.title}</span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[10px] uppercase tracking-wider font-bold text-zinc-400 dark:text-zinc-500 block">Amount</span>
                  <span className={`text-sm font-extrabold ${
                    selectedTx.type === 'income' ? 'text-emerald-600 dark:text-emerald-450' : 'text-rose-600 dark:text-rose-400'
                  }`}>
                    {selectedTx.type === 'income' ? '+' : '-'}{currency}{selectedTx.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-wider font-bold text-zinc-400 dark:text-zinc-500 block">Type</span>
                  <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-200 capitalize">{selectedTx.type}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[10px] uppercase tracking-wider font-bold text-zinc-400 dark:text-zinc-500 block">Category</span>
                  <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-200">{selectedTx.category}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-wider font-bold text-zinc-400 dark:text-zinc-500 block">Date</span>
                  <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-200">{formatDate(selectedTx.date)}</span>
                </div>
              </div>

              <div>
                <span className="text-[10px] uppercase tracking-wider font-bold text-zinc-400 dark:text-zinc-500 block">Reference ID</span>
                <code className="font-mono text-[10px] text-zinc-550 dark:text-zinc-400 bg-zinc-200/50 dark:bg-zinc-800 rounded px-1.5 py-0.5">
                  TX-{selectedTx.id}
                </code>
              </div>
            </div>
          </div>

          <div className="flex gap-2.5 mt-2">
            <button
              onClick={(e) => handleEdit(selectedTx, e)}
              className="flex-1 flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-2 font-semibold text-xs transition-colors shadow-sm cursor-pointer"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
            <button
              onClick={(e) => handleDelete(selectedTx.id, e)}
              className="flex-1 flex items-center justify-center gap-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg py-2 font-semibold text-xs transition-colors shadow-sm cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
