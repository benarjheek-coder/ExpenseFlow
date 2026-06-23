import React, { useState, useEffect, useCallback } from 'react';
import AppLayout from '../layouts/AppLayout';
import api from '../services/api';
import { Plus, Trash2, AlertTriangle, CheckCircle, X, Wallet } from 'lucide-react';

const BudgetModal = ({ onClose, onSave, categories }) => {
  const [form, setForm] = useState({ name: 'Monthly Budget', amount: '', category: '', month: new Date().getMonth() + 1, year: new Date().getFullYear() });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/budgets', form);
      onSave();
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal animate-slide-up">
        <div className="modal-header">
          <h3 className="modal-title">Set Budget</h3>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="form-group">
            <label className="form-label">Budget Name</label>
            <input className="input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
          </div>
          <div className="form-group">
            <label className="form-label">Category (optional — leave empty for total monthly budget)</label>
            <select className="select" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
              <option value="">Overall Monthly Budget</option>
              {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Budget Amount (₹)</label>
            <input className="input" type="number" min="1" placeholder="e.g. 10000" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} required />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Month</label>
              <select className="select" value={form.month} onChange={e => setForm(f => ({ ...f, month: parseInt(e.target.value) }))}>
                {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((m, i) => (
                  <option key={i} value={i + 1}>{m}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Year</label>
              <input className="input" type="number" value={form.year} onChange={e => setForm(f => ({ ...f, year: parseInt(e.target.value) }))} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={saving}>{saving ? 'Saving...' : 'Set Budget'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

const BudgetCard = ({ budget, onDelete }) => {
  const pct = budget.amount > 0 ? Math.min(100, Math.round((budget.spent / budget.amount) * 100)) : 0;
  const isOver = pct >= 100;
  const isWarning = pct >= 80 && pct < 100;
  const color = isOver ? 'var(--danger)' : isWarning ? 'var(--warning)' : 'var(--success)';

  return (
    <div className="card kpi-card card-hover" style={{ position: 'relative' }}>
      <button className="btn btn-ghost btn-icon btn-sm" onClick={() => onDelete(budget._id)} style={{ position: 'absolute', top: 12, right: 12, color: 'var(--danger)' }}>
        <Trash2 size={14} />
      </button>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingRight: 32 }}>
        <div className="kpi-icon" style={{ background: isOver ? 'var(--danger-light)' : 'rgba(37,99,235,0.1)' }}>
          {isOver ? <AlertTriangle size={20} color="var(--danger)" /> : <Wallet size={20} color="var(--primary)" />}
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 15 }}>{budget.name}</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{budget.category?.name || 'Overall'} · {new Date(2024, budget.month - 1).toLocaleString('default', { month: 'long' })} {budget.year}</div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
        <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Spent: <strong style={{ color }}>₹{budget.spent?.toLocaleString('en-IN') || 0}</strong></span>
        <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Limit: <strong>₹{budget.amount?.toLocaleString('en-IN')}</strong></span>
      </div>

      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${pct}%`, background: color }} />
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 13, fontWeight: 700, color }}>{pct}% used</span>
        {isOver ? (
          <span className="badge badge-danger"><AlertTriangle size={10} /> Overspent</span>
        ) : isWarning ? (
          <span className="badge badge-warning"><AlertTriangle size={10} /> Near Limit</span>
        ) : (
          <span className="badge badge-success"><CheckCircle size={10} /> On Track</span>
        )}
      </div>
    </div>
  );
};

export default function Budgets() {
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [bRes, cRes] = await Promise.all([
        api.get(`/budgets?month=${month}&year=${year}`),
        api.get('/categories'),
      ]);
      setBudgets(bRes.data.data || []);
      setCategories(cRes.data.data || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [month, year]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this budget?')) return;
    await api.delete(`/budgets/${id}`);
    fetchData();
  };

  const totalBudgeted = budgets.reduce((a, b) => a + (b.amount || 0), 0);
  const totalSpent = budgets.reduce((a, b) => a + (b.spent || 0), 0);
  const overBudget = budgets.filter(b => b.spent >= b.amount).length;

  return (
    <AppLayout
      title="Budgets"
      subtitle="Set limits and monitor your spending habits"
      actions={
        <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
          <Plus size={16} /> Set Budget
        </button>
      }
    >
      {/* Summary + month filter */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 24, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, flex: 1 }}>
          <div className="card" style={{ padding: '16px 20px' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, marginBottom: 4, textTransform: 'uppercase' }}>Total Budgeted</div>
            <div style={{ fontSize: 22, fontWeight: 800 }}>₹{totalBudgeted.toLocaleString('en-IN')}</div>
          </div>
          <div className="card" style={{ padding: '16px 20px', borderLeft: '3px solid var(--danger)' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, marginBottom: 4, textTransform: 'uppercase' }}>Total Spent</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--danger)' }}>₹{totalSpent.toLocaleString('en-IN')}</div>
          </div>
          <div className="card" style={{ padding: '16px 20px', borderLeft: '3px solid var(--warning)' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, marginBottom: 4, textTransform: 'uppercase' }}>Over Budget</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: overBudget > 0 ? 'var(--danger)' : 'var(--success)' }}>{overBudget} budget{overBudget !== 1 ? 's' : ''}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <select className="select" style={{ width: 'auto' }} value={month} onChange={e => setMonth(parseInt(e.target.value))}>
            {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((m, i) => (
              <option key={i} value={i + 1}>{m}</option>
            ))}
          </select>
          <input className="input" type="number" style={{ width: 90 }} value={year} onChange={e => setYear(parseInt(e.target.value))} />
        </div>
      </div>

      {/* Budget cards */}
      {loading ? (
        <div className="grid-3">
          {[...Array(3)].map((_, i) => <div key={i} className="skeleton" style={{ height: 180, borderRadius: 'var(--radius-xl)' }} />)}
        </div>
      ) : budgets.length === 0 ? (
        <div className="empty-state card" style={{ padding: '60px 20px' }}>
          <div className="empty-icon"><Wallet size={28} /></div>
          <div className="empty-title">No budgets set</div>
          <div className="empty-desc">Create your first budget to start tracking your spending limits</div>
          <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={() => setShowModal(true)}>
            <Plus size={16} /> Set Your First Budget
          </button>
        </div>
      ) : (
        <div className="grid-3">
          {budgets.map(b => <BudgetCard key={b._id} budget={b} onDelete={handleDelete} />)}
        </div>
      )}

      {showModal && (
        <BudgetModal onClose={() => setShowModal(false)} onSave={() => { setShowModal(false); fetchData(); }} categories={categories} />
      )}
    </AppLayout>
  );
}
