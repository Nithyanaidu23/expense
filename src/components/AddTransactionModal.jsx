import React, { useState, useEffect } from 'react';
import { useExpenses } from '../context/ExpenseContext';
import { X } from 'lucide-react';

const EXPENSE_CATEGORIES = [
  'Food',
  'Utilities',
  'Entertainment',
  'Healthcare',
  'Transportation',
  'Shopping',
  'Travel',
  'Education',
  'Miscellaneous'
];

const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Investment',
  'Gift',
  'Refund',
  'Miscellaneous'
];

export default function AddTransactionModal({ isOpen, onClose, transactionToEdit }) {
  const { addTransaction, editTransaction } = useExpenses();

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [type, setType] = useState('expense');
  const [errors, setErrors] = useState({});

  // Prefill when editing
  useEffect(() => {
    if (transactionToEdit) {
      setTitle(transactionToEdit.title);
      setAmount(transactionToEdit.amount.toString());
      setCategory(transactionToEdit.category);
      setDate(transactionToEdit.date);
      setType(transactionToEdit.type);
    } else {
      // Reset form
      setTitle('');
      setAmount('');
      setType('expense');
      setCategory(EXPENSE_CATEGORIES[0]);
      setDate(new Date().toISOString().split('T')[0]);
    }
    setErrors({});
  }, [transactionToEdit, isOpen]);

  // Adjust category when type changes
  useEffect(() => {
    if (!transactionToEdit) {
      if (type === 'expense') {
        setCategory(EXPENSE_CATEGORIES[0]);
      } else {
        setCategory(INCOME_CATEGORIES[0]);
      }
    }
  }, [type]);

  if (!isOpen) return null;

  const validate = () => {
    const newErrors = {};
    if (!title.trim()) newErrors.title = 'Title is required';
    if (!amount) {
      newErrors.amount = 'Amount is required';
    } else if (Number(amount) <= 0) {
      newErrors.amount = 'Amount must be greater than zero';
    }
    if (!category) newErrors.category = 'Category is required';
    if (!date) newErrors.date = 'Date is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const data = {
      title: title.trim(),
      amount: Number(amount),
      category,
      date,
      type
    };

    if (transactionToEdit) {
      editTransaction({ ...data, id: transactionToEdit.id });
    } else {
      addTransaction(data);
    }

    onClose();
  };

  const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-zinc-950/60 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />
      
      {/* Modal Card */}
      <div className="relative w-full max-w-md transform overflow-hidden rounded-xl bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 shadow-2xl p-6 transition-all">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">
            {transactionToEdit ? 'Edit Transaction' : 'Add Transaction'}
          </h3>
          <button 
            onClick={onClose}
            className="text-zinc-400 dark:text-zinc-500 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800/50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          
          {/* Segmented Controller for Type */}
          <div>
            <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-455 uppercase tracking-wider block mb-2">
              Transaction Type
            </label>
            <div className="grid grid-cols-2 bg-zinc-100 dark:bg-[#09090b] p-1 rounded-lg border border-zinc-200/50 dark:border-zinc-800/30">
              <button
                type="button"
                onClick={() => setType('expense')}
                className={`py-1.5 rounded-md text-sm font-semibold transition-all cursor-pointer ${
                  type === 'expense'
                    ? 'bg-white dark:bg-zinc-800 text-rose-600 dark:text-rose-400 shadow-sm'
                    : 'text-zinc-505 hover:text-zinc-700 dark:hover:text-zinc-300'
                }`}
              >
                Expense
              </button>
              <button
                type="button"
                onClick={() => setType('income')}
                className={`py-1.5 rounded-md text-sm font-semibold transition-all cursor-pointer ${
                  type === 'income'
                    ? 'bg-white dark:bg-zinc-800 text-emerald-600 dark:text-emerald-400 shadow-sm'
                    : 'text-zinc-505 hover:text-zinc-700 dark:hover:text-zinc-300'
                }`}
              >
                Income
              </button>
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider block mb-1.5">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Whole Foods Groceries"
              className={`w-full bg-white dark:bg-[#09090b] border rounded-lg px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 text-zinc-950 dark:text-zinc-100 transition-all ${
                errors.title ? 'border-rose-500 focus:ring-rose-500/50 focus:border-rose-500' : 'border-zinc-200 dark:border-zinc-800'
              }`}
            />
            {errors.title && <span className="text-xs text-rose-500 mt-1 block">{errors.title}</span>}
          </div>

          {/* Amount and Date (Grid) */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider block mb-1.5">
                Amount
              </label>
              <input
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className={`w-full bg-white dark:bg-[#09090b] border rounded-lg px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 text-zinc-950 dark:text-zinc-100 transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${
                  errors.amount ? 'border-rose-500 focus:ring-rose-500/50 focus:border-rose-500' : 'border-zinc-200 dark:border-zinc-800'
                }`}
              />
              {errors.amount && <span className="text-xs text-rose-500 mt-1 block">{errors.amount}</span>}
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider block mb-1.5">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={`w-full bg-white dark:bg-[#09090b] border rounded-lg px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 text-zinc-950 dark:text-zinc-100 transition-all ${
                  errors.date ? 'border-rose-500 focus:ring-rose-500/50 focus:border-rose-500' : 'border-zinc-200 dark:border-zinc-800'
                }`}
              />
              {errors.date && <span className="text-xs text-rose-500 mt-1 block">{errors.date}</span>}
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider block mb-1.5">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-white dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 text-zinc-950 dark:text-zinc-100 transition-all cursor-pointer"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-white dark:bg-[#262626] hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 rounded-lg px-4 py-2 font-semibold text-sm transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-4 py-2 font-semibold text-sm transition-colors shadow-sm cursor-pointer"
            >
              {transactionToEdit ? 'Save Changes' : 'Add Item'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
