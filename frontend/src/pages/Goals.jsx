import React, { useState, useEffect, useCallback } from 'react';
import AppLayout from '../layouts/AppLayout';
import api from '../services/api';
import { Plus, Trash2, X, Target, Calendar, CheckCircle, Clock } from 'lucide-react';
import { format, differenceInDays, addMonths } from 'date-fns';

const GOAL_COLORS = ['#2563EB', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4'];

const GoalModal = ({ onClose, onSave }) => {
  const [form, setForm] = useState({ name: '', targetAmount: '', currentAmount: 0, deadline: '', color: GOAL_COLORS[0] });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/goals', form);
      onSave();
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal animate-slide-up">
        <div className="modal-header">
          <h3 className="modal-title">Create Savings Goal</h3>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="form-group">
            <label className="form-label">Goal Name</label>
            <input className="input" placeholder="e.g. New Laptop, Emergency Fund" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Target Amount (₹)</label>
              <input className="input" type="number" min="1" placeholder="50000" value={form.targetAmount} onChange={e => setForm(f => ({ ...f, targetAmount: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label className="form-label">Current Savings (₹)</label>
              <input className="input" type="number" min="0" placeholder="0" value={form.currentAmount} onChange={e => setForm(f => ({ ...f, currentAmount: e.target.value }))} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Target Date</label>
            <input className="input" type="date" value={form.deadline} onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))} required />
          </div>
          <div className="form-group">
            <label className="form-label">Color</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {GOAL_COLORS.map(c => (
                <button key={c} type="button" onClick={() => setForm(f => ({ ...f, color: c }))}
                  style={{ width: 32, height: 32, borderRadius: '50%', background: c, border: form.color === c ? '3px solid var(--text-primary)' : '3px solid transparent', cursor: 'pointer', transition: 'transform 0.1s' }}
                />
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={saving}>{saving ? 'Saving...' : 'Create Goal'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

const GoalCard = ({ goal, onDelete }) => {
  const current = goal.currentAmount || 0;
  const target = goal.targetAmount || 1;
  const pct = Math.min(100, Math.round((current / target) * 100));
  const isComplete = pct >= 100;
  const daysLeft = goal.deadline ? differenceInDays(new Date(goal.deadline), new Date()) : null;

  // Forecast: remaining / monthly savings needed
  const remaining = target - current;
  const monthsLeft = daysLeft ? Math.ceil(daysLeft / 30) : null;
  const monthlySavingsNeeded = monthsLeft && monthsLeft > 0 ? Math.ceil(remaining / monthsLeft) : null;

  return (
    <div className="card kpi-card card-hover" style={{ borderTop: `4px solid ${goal.color || 'var(--primary)'}`, position: 'relative' }}>
      <button className="btn btn-ghost btn-icon btn-sm" onClick={() => onDelete(goal._id)} style={{ position: 'absolute', top: 12, right: 12, color: 'var(--danger)' }}>
        <Trash2 size={14} />
      </button>

      <div style={{ paddingRight: 32 }}>
        <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>{goal.name}</div>
        {goal.deadline && (
          <div style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4, marginBottom: 12 }}>
            <Calendar size={12} />
            {format(new Date(goal.deadline), 'dd MMM yyyy')}
            {daysLeft !== null && (
              <span className={`badge ${daysLeft < 0 ? 'badge-danger' : daysLeft < 30 ? 'badge-warning' : 'badge-success'}`} style={{ marginLeft: 6 }}>
                {daysLeft < 0 ? 'Overdue' : `${daysLeft}d left`}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Circular-ish progress using SVG */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ position: 'relative', width: 80, height: 80, flexShrink: 0 }}>
          <svg width="80" height="80" viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="32" fill="none" stroke="var(--surface-2)" strokeWidth="8" />
            <circle cx="40" cy="40" r="32" fill="none" stroke={isComplete ? 'var(--success)' : goal.color || 'var(--primary)'} strokeWidth="8"
              strokeDasharray={`${2 * Math.PI * 32}`} strokeDashoffset={`${2 * Math.PI * 32 * (1 - pct / 100)}`}
              strokeLinecap="round" transform="rotate(-90 40 40)" style={{ transition: 'stroke-dashoffset 1s ease' }} />
          </svg>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 800, color: goal.color || 'var(--primary)' }}>
            {pct}%
          </div>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 18 }}>₹{current.toLocaleString('en-IN')}</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>of ₹{target.toLocaleString('en-IN')}</div>
          {monthlySavingsNeeded && !isComplete && (
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 6 }}>
              Save <strong style={{ color: goal.color }}>₹{monthlySavingsNeeded.toLocaleString('en-IN')}/mo</strong> to reach goal
            </div>
          )}
          {isComplete && (
            <span className="badge badge-success" style={{ marginTop: 6 }}><CheckCircle size={10} /> Goal Achieved!</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default function Goals() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/goals');
      setGoals(res.data.data || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this goal?')) return;
    await api.delete(`/goals/${id}`);
    fetchData();
  };

  const totalTarget = goals.reduce((a, g) => a + g.targetAmount, 0);
  const totalSaved = goals.reduce((a, g) => a + (g.currentAmount || 0), 0);
  const completed = goals.filter(g => (g.currentAmount || 0) >= g.targetAmount).length;

  return (
    <AppLayout
      title="Financial Goals"
      subtitle="Track your savings goals and stay on target"
      actions={
        <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
          <Plus size={16} /> New Goal
        </button>
      }
    >
      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 28 }}>
        <div className="card" style={{ padding: '16px 20px' }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, marginBottom: 4, textTransform: 'uppercase' }}>Active Goals</div>
          <div style={{ fontSize: 22, fontWeight: 800 }}>{goals.length}</div>
        </div>
        <div className="card" style={{ padding: '16px 20px', borderLeft: '3px solid var(--primary)' }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, marginBottom: 4, textTransform: 'uppercase' }}>Total Saved</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--primary)' }}>₹{totalSaved.toLocaleString('en-IN')}</div>
        </div>
        <div className="card" style={{ padding: '16px 20px', borderLeft: '3px solid var(--success)' }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, marginBottom: 4, textTransform: 'uppercase' }}>Goals Achieved</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--success)' }}>{completed}</div>
        </div>
      </div>

      {/* Goals grid */}
      {loading ? (
        <div className="grid-3">
          {[...Array(3)].map((_, i) => <div key={i} className="skeleton" style={{ height: 200, borderRadius: 'var(--radius-xl)' }} />)}
        </div>
      ) : goals.length === 0 ? (
        <div className="empty-state card" style={{ padding: '60px 20px' }}>
          <div className="empty-icon"><Target size={28} /></div>
          <div className="empty-title">No goals yet</div>
          <div className="empty-desc">Create your first savings goal to start planning your financial future</div>
          <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={() => setShowModal(true)}>
            <Plus size={16} /> Create Your First Goal
          </button>
        </div>
      ) : (
        <div className="grid-3">
          {goals.map(g => <GoalCard key={g._id} goal={g} onDelete={handleDelete} />)}
        </div>
      )}

      {showModal && (
        <GoalModal onClose={() => setShowModal(false)} onSave={() => { setShowModal(false); fetchData(); }} />
      )}
    </AppLayout>
  );
}
