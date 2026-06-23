import React, { useState } from 'react';
import { ArrowUpRight, ArrowDownRight, Tag, Trash2, Download, Loader2 } from 'lucide-react';
import api from '../services/api';

const TransactionList = ({ transactions, onTransactionDeleted }) => {
  const [deletingId, setDeletingId] = useState(null);

  const handleDelete = async (id) => {
    try {
      setDeletingId(id);
      await api.delete(`/transactions/${id}`);
      if (onTransactionDeleted) onTransactionDeleted(id);
    } catch (error) {
      console.error('Error deleting transaction:', error);
    } finally {
      setDeletingId(null);
    }
  };

  const exportCSV = () => {
    const headers = ['Date,Description,Category,Type,Amount\n'];
    const csvContent = transactions.map(t => {
      const date = new Date(t.date).toLocaleDateString();
      const desc = t.description.replace(/,/g, ''); // prevent csv break
      const cat = t.category?.name || 'General';
      const type = t.type;
      const amount = t.amount;
      return `${date},${desc},${cat},${type},${amount}`;
    }).join('\n');

    const blob = new Blob([headers + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'expenseflow_transactions.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  return (
    <div className="glass p-8 rounded-3xl flex flex-col h-[400px] hover:shadow-lg transition-shadow duration-300">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Recent Transactions</h3>
        <button onClick={exportCSV} className="text-xs flex items-center gap-1 text-slate-500 hover:text-primary transition-colors bg-white/50 dark:bg-slate-800/50 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700">
          <Download size={14} /> Export CSV
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
        {transactions.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400">
            <p>No transactions yet.</p>
          </div>
        ) : (
          transactions.map((t) => (
            <div key={t._id} className="flex items-center justify-between p-3 rounded-xl hover:bg-white/40 dark:hover:bg-slate-800/40 transition-colors border border-transparent hover:border-slate-200 dark:hover:border-slate-700">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${t.type === 'Income' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
                  {t.type === 'Income' ? <ArrowUpRight size={18} /> : <ArrowDownRight size={18} />}
                </div>
                <div>
                  <p className="font-medium text-slate-800 dark:text-slate-200">{t.description}</p>
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <Tag size={10} />
                    {t.category?.name || 'General'} • {new Date(t.date).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className={`font-semibold ${t.type === 'Income' ? 'text-emerald-600' : 'text-slate-800 dark:text-slate-200'}`}>
                  {t.type === 'Income' ? '+' : '-'}₹{t.amount.toLocaleString()}
                </div>
                <button 
                  onClick={() => handleDelete(t._id)}
                  disabled={deletingId === t._id}
                  className="text-slate-400 hover:text-red-500 transition-colors p-1"
                  title="Delete Transaction"
                >
                  {deletingId === t._id ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default TransactionList;
