import React, { useState, useEffect } from 'react';
import { Target, Plus, Loader2 } from 'lucide-react';
import api from '../services/api';

const GoalsWidget = () => {
  const [goals, setGoals] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [deadline, setDeadline] = useState('');

  useEffect(() => {
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    try {
      const res = await api.get('/goals');
      setGoals(res.data.data);
    } catch (error) {
      console.error('Error fetching goals:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddGoal = async (e) => {
    e.preventDefault();
    if (!name || !targetAmount || !deadline) return;

    try {
      await api.post('/goals', {
        name,
        targetAmount: Number(targetAmount),
        deadline,
        color: ['#10B981', '#3B82F6', '#8B5CF6', '#F59E0B'][Math.floor(Math.random() * 4)]
      });
      setIsAdding(false);
      setName('');
      setTargetAmount('');
      setDeadline('');
      fetchGoals();
    } catch (error) {
      console.error('Error adding goal:', error);
    }
  };

  return (
    <div className="glass p-8 rounded-3xl flex flex-col h-full min-h-[300px] hover:shadow-lg transition-shadow duration-300">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <Target className="text-primary" size={20} /> Financial Goals
        </h3>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center hover:bg-primary/20 transition-colors"
        >
          <Plus size={18} className={isAdding ? 'rotate-45 transition-transform' : 'transition-transform'} />
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleAddGoal} className="mb-4 space-y-3 bg-slate-50/50 dark:bg-slate-800/50 p-4 rounded-xl">
          <input
            type="text"
            placeholder="Goal Name (e.g. New Car)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-primary outline-none"
            required
          />
          <div className="flex gap-2">
            <input
              type="number"
              placeholder="Target ₹"
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
              className="w-1/2 px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-primary outline-none"
              required
            />
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-1/2 px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-primary outline-none"
              required
            />
          </div>
          <button type="submit" className="w-full bg-primary hover:bg-primary-dark text-white py-2 rounded-lg text-sm font-medium transition-colors">
            Save Goal
          </button>
        </form>
      )}

      <div className="flex-1 overflow-y-auto pr-2 space-y-4 custom-scrollbar">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="animate-spin text-slate-400" />
          </div>
        ) : goals.length === 0 ? (
          <div className="flex items-center justify-center h-full text-slate-400 text-sm">
            No goals yet. Set one!
          </div>
        ) : (
          goals.map(goal => {
            const progress = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
            return (
              <div key={goal._id} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-slate-700 dark:text-slate-200">{goal.name}</span>
                  <span className="text-slate-500">₹{goal.currentAmount.toLocaleString()} / ₹{goal.targetAmount.toLocaleString()}</span>
                </div>
                <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full transition-all duration-1000 ease-out"
                    style={{ width: `${progress}%`, backgroundColor: goal.color }}
                  ></div>
                </div>
                <div className="text-xs text-slate-400 text-right">
                  Due {new Date(goal.deadline).toLocaleDateString()}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default GoalsWidget;
