import React, { useState } from 'react';
import api from '../services/api';
import { PlusCircle, Loader2 } from 'lucide-react';

const TransactionForm = ({ onTransactionAdded }) => {
  const [type, setType] = useState('Expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [categories, setCategories] = useState([]);
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  React.useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get('/categories');
        setCategories(res.data.data);
        if (res.data.data.length > 0) {
          setCategory(res.data.data.find(c => c.type === 'Expense')?._id || res.data.data[0]._id);
        }
      } catch (err) {
        console.error('Failed to fetch categories', err);
      }
    };
    fetchCategories();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const res = await api.post('/transactions', {
        type,
        amount: Number(amount),
        description,
        category: category
      });
      
      onTransactionAdded(res.data.data);
      setAmount('');
      setDescription('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add transaction');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="glass p-6 rounded-2xl h-full flex flex-col">
      <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-slate-100 flex items-center gap-2">
        <PlusCircle size={20} className="text-primary" />
        Add Transaction
      </h3>

      {error && <div className="text-red-500 text-sm mb-4">{error}</div>}

      <form onSubmit={handleSubmit} className="flex-1 flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex gap-4 mb-2">
            <button
              type="button"
              className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${type === 'Expense' ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-slate-50 text-slate-500 border border-transparent'}`}
              onClick={() => {
                setType('Expense');
                const expCat = categories.find(c => c.type === 'Expense');
                if(expCat) setCategory(expCat._id);
              }}
            >
              Expense
            </button>
            <button
              type="button"
              className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${type === 'Income' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-slate-50 text-slate-500 border border-transparent'}`}
              onClick={() => {
                setType('Income');
                const incCat = categories.find(c => c.type === 'Income');
                if(incCat) setCategory(incCat._id);
              }}
            >
              Income
            </button>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-2 bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary outline-none"
            >
              {categories.filter(c => c.type === type).map(c => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Amount</label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-slate-400 font-medium">₹</span>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                className="w-full pl-8 pr-4 py-2 bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                placeholder="0.00"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              className="w-full px-4 py-2 bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary outline-none"
              placeholder="E.g., Groceries"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full mt-6 bg-primary hover:bg-primary-dark text-white font-medium py-2.5 rounded-xl transition-all flex items-center justify-center shadow-lg shadow-primary/20"
        >
          {isLoading ? <Loader2 className="animate-spin" size={18} /> : 'Save Transaction'}
        </button>
      </form>
    </div>
  );
};

export default TransactionForm;
