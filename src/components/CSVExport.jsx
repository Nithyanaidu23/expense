import React from 'react';
import { Download } from 'lucide-react';

export default function CSVExport({ transactions, filename = 'transactions.csv' }) {
  const exportToCSV = () => {
    if (transactions.length === 0) {
      alert('No transactions to export.');
      return;
    }

    // CSV headers
    const headers = ['Date', 'Title', 'Type', 'Category', 'Amount'];
    
    // Map transactions to rows
    const rows = transactions.map(t => [
      t.date,
      `"${t.title.replace(/"/g, '""')}"`, // escape quotes
      t.type.toUpperCase(),
      `"${t.category.replace(/"/g, '""')}"`,
      t.amount
    ]);
    
    // Combine headers and rows
    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    // Create blob and trigger download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <button
      onClick={exportToCSV}
      className="flex items-center gap-2 bg-[#ffffff] dark:bg-[#262626] hover:bg-[#f8fafc] dark:hover:bg-zinc-800 text-[#334155] dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 rounded-[8px] px-[16px] py-[8px] font-[500] text-sm transition-colors shadow-sm cursor-pointer"
      title="Export filtered transactions to CSV"
    >
      <Download className="w-4 h-4" />
      <span>Export CSV</span>
    </button>
  );
}
