import React, { createContext, useContext, useState, useEffect } from 'react';

const ExpenseContext = createContext();

const MOCK_TRANSACTIONS = [
  { id: '1', title: 'Monthly Salary', amount: 5000, category: 'Salary', date: '2026-07-01', type: 'income' },
  { id: '2', title: 'Freelance Design Project', amount: 1200, category: 'Freelance', date: '2026-07-15', type: 'income' },
  { id: '3', title: 'Whole Foods Groceries', amount: 245.50, category: 'Food', date: '2026-07-18', type: 'expense' },
  { id: '4', title: 'Electric Utility Bill', amount: 112.80, category: 'Utilities', date: '2026-07-05', type: 'expense' },
  { id: '5', title: 'Netflix Subscription', amount: 15.49, category: 'Entertainment', date: '2026-07-10', type: 'expense' },
  { id: '6', title: 'Equinox Fitness Club', amount: 220.00, category: 'Healthcare', date: '2026-07-03', type: 'expense' },
  { id: '7', title: 'Uber Ride City Center', amount: 45.20, category: 'Transportation', date: '2026-07-20', type: 'expense' },
  { id: '8', title: 'Coffee & Pastries', amount: 12.75, category: 'Food', date: '2026-07-22', type: 'expense' },
];

export const ExpenseProvider = ({ children }) => {
  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem('et_transactions');
    return saved ? JSON.parse(saved) : MOCK_TRANSACTIONS;
  });

  const [budgetLimit, setBudgetLimit] = useState(() => {
    const saved = localStorage.getItem('et_budget_limit');
    return saved ? Number(saved) : 2000;
  });

  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('et_theme');
    return saved ? saved : 'dark';
  });

  const [currency, setCurrency] = useState(() => {
    const saved = localStorage.getItem('et_currency');
    return saved ? saved : '$';
  });

  // Sync state to local storage
  useEffect(() => {
    localStorage.setItem('et_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('et_budget_limit', budgetLimit.toString());
  }, [budgetLimit]);

  useEffect(() => {
    localStorage.setItem('et_theme', theme);
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('et_currency', currency);
  }, [currency]);

  const addTransaction = (transaction) => {
    setTransactions((prev) => [
      { ...transaction, id: Date.now().toString() },
      ...prev,
    ]);
  };

  const editTransaction = (updatedTransaction) => {
    setTransactions((prev) =>
      prev.map((t) => (t.id === updatedTransaction.id ? updatedTransaction : t))
    );
  };

  const deleteTransaction = (id) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <ExpenseContext.Provider
      value={{
        transactions,
        budgetLimit,
        theme,
        currency,
        setBudgetLimit,
        setCurrency,
        addTransaction,
        editTransaction,
        deleteTransaction,
        toggleTheme,
      }}
    >
      {children}
    </ExpenseContext.Provider>
  );
};

export const useExpenses = () => {
  const context = useContext(ExpenseContext);
  if (!context) {
    throw new Error('useExpenses must be used within an ExpenseProvider');
  }
  return context;
};
