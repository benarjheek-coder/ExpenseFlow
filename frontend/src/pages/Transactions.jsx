import React, { useState, useEffect, useCallback } from 'react';
import AppLayout from '../layouts/AppLayout';
import api from '../services/api';
import {
  Plus, Search, Filter, Trash2, Download, Edit2, X,
  TrendingUp, TrendingDown, ChevronDown, FileText
} from 'lucide-react';
import { format } from 'date-fns';

const TransactionModal = ({ onClose, onSave, editData, categories }) => {
  const [form, setForm] = useState({
    type: editData?.type || 'Expense',
    amount: editData?.amount || '',
    category: editData?.category?._id || editData?.category || '',
    description: editData?.description || '',
    date: editData?.date ? format(new Date(editData.date), 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd'),
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editData?._id) {
        await api.put(`/transactions/${editData._id}`, form);
      } else {
        await api.post('/transactions', form);
      }
      onSave();
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal animate-slide-up">
        <div className="modal-header">
          <h3 className="modal-title">{editData ? 'Edit Transaction' : 'Add Transaction'}</h3>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {['Income', 'Expense'].map(t => (
              <button key={t} type="button" onClick={() => setForm(f => ({ ...f, type: t }))}
                style={{ padding: '10px', borderRadius: 'var(--radius-md)', border: `2px solid ${form.type === t ? (t === 'Income' ? 'var(--success)' : 'var(--danger)') : 'var(--border)'}`, background: form.type === t ? (t === 'Income' ? 'var(--success-light)' : 'var(--danger-light)') : 'transparent', color: form.type === t ? (t === 'Income' ? 'var(--success)' : 'var(--danger)') : 'var(--text-muted)', fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s' }}>
                {t === 'Income' ? '↑ Income' : '↓ Expense'}
              </button>
            ))}
          </div>
          <div className="form-group">
            <label className="form-label">Amount (₹)</label>
            <input className="input" type="number" min="0" step="0.01" placeholder="0.00" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} required />
          </div>
          <div className="form-group">
            <label className="form-label">Category</label>
            <select className="select" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} required>
              <option value="">Select category</option>
              {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <input className="input" type="text" placeholder="What was this for?" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">Date</label>
            <input className="input" type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} required />
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
            <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={saving}>
              {saving ? 'Saving...' : editData ? 'Update' : 'Add Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [selected, setSelected] = useState([]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [txRes, catRes] = await Promise.all([api.get('/transactions'), api.get('/categories')]);
      setTransactions(txRes.data.data || []);
      setCategories(catRes.data.data || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = transactions.filter(tx => {
    const matchSearch = !search || tx.description?.toLowerCase().includes(search.toLowerCase());
    const matchType = !filterType || tx.type === filterType;
    const matchCat = !filterCategory || (tx.category?._id || tx.category) === filterCategory;
    return matchSearch && matchType && matchCat;
  });

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    await api.delete(`/transactions/${id}`);
    fetchData();
  };

  const handleBulkDelete = async () => {
    if (!window.confirm(`Delete ${selected.length} transactions?`)) return;
    await Promise.all(selected.map(id => api.delete(`/transactions/${id}`)));
    setSelected([]);
    fetchData();
  };

  const toggleSelect = (id) => setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);
  const toggleAll = () => setSelected(selected.length === filtered.length ? [] : filtered.map(t => t._id));

  const exportCSV = () => {
    const rows = [['Date', 'Description', 'Type', 'Category', 'Amount']];
    filtered.forEach(tx => rows.push([
      format(new Date(tx.date), 'dd/MM/yyyy'),
      tx.description || '',
      tx.type,
      tx.category?.name || '',
      tx.amount,
    ]));
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'transactions.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  const exportPDF = async () => {
    const { jsPDF } = await import('jspdf');
    const autoTable = (await import('jspdf-autotable')).default;
    const doc = new jsPDF();
    doc.setFontSize(18); doc.text('Transaction Report', 14, 20);
    doc.setFontSize(11); doc.setTextColor(100);
    doc.text(`Generated: ${format(new Date(), 'dd/MM/yyyy HH:mm')}`, 14, 30);
    autoTable(doc, {
      startY: 38,
      head: [['Date', 'Description', 'Type', 'Category', 'Amount']],
      body: filtered.map(tx => [
        format(new Date(tx.date), 'dd/MM/yyyy'),
        tx.description || '—',
        tx.type,
        tx.category?.name || '—',
        `₹${tx.amount?.toLocaleString('en-IN')}`,
      ]),
      styles: { fontSize: 10 },
      headStyles: { fillColor: [37, 99, 235] },
      alternateRowStyles: { fillColor: [248, 250, 252] },
    });
    doc.save('transactions.pdf');
  };

  const totalIncome = filtered.filter(t => t.type === 'Income').reduce((a, t) => a + t.amount, 0);
  const totalExpense = filtered.filter(t => t.type === 'Expense').reduce((a, t) => a + t.amount, 0);

  return (
    <AppLayout
      title="Transactions"
      subtitle="Track and manage all your financial activity"
      actions={
        <button className="btn btn-primary btn-sm" onClick={() => { setEditData(null); setShowModal(true); }}>
          <Plus size={16} /> Add Transaction
        </button>
      }
    >
      {/* Summary strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
        <div className="card" style={{ padding: '16px 20px' }}>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>FILTERED TRANSACTIONS</div>
          <div style={{ fontSize: 22, fontWeight: 800 }}>{filtered.length}</div>
        </div>
        <div className="card" style={{ padding: '16px 20px', borderLeft: '3px solid var(--success)' }}>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>TOTAL INCOME</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--success)' }}>₹{totalIncome.toLocaleString('en-IN')}</div>
        </div>
        <div className="card" style={{ padding: '16px 20px', borderLeft: '3px solid var(--danger)' }}>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>TOTAL EXPENSES</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--danger)' }}>₹{totalExpense.toLocaleString('en-IN')}</div>
        </div>
      </div>

      {/* Toolbar */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        <div className="search-bar" style={{ flex: 1, minWidth: 200 }}>
          <Search size={16} className="search-icon" />
          <input className="input search-input" placeholder="Search transactions..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="select" style={{ width: 'auto', minWidth: 130 }} value={filterType} onChange={e => setFilterType(e.target.value)}>
          <option value="">All Types</option>
          <option value="Income">Income</option>
          <option value="Expense">Expense</option>
        </select>
        <select className="select" style={{ width: 'auto', minWidth: 160 }} value={filterCategory} onChange={e => setFilterCategory(e.target.value)}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        {selected.length > 0 && (
          <button className="btn btn-danger btn-sm" onClick={handleBulkDelete}>
            <Trash2 size={14} /> Delete ({selected.length})
          </button>
        )}
        <button className="btn btn-secondary btn-sm" onClick={exportCSV}><Download size={14} /> CSV</button>
        <button className="btn btn-secondary btn-sm" onClick={exportPDF}><FileText size={14} /> PDF</button>
      </div>

      {/* Table */}
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th style={{ width: 40 }}>
                <input type="checkbox" checked={selected.length === filtered.length && filtered.length > 0} onChange={toggleAll} style={{ cursor: 'pointer' }} />
              </th>
              <th>Date</th>
              <th>Description</th>
              <th>Category</th>
              <th>Type</th>
              <th>Amount</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="table-empty"><div className="spinner" style={{ width: 24, height: 24, border: '2px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', margin: '0 auto' }} /></td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={7}><div className="empty-state"><div className="empty-icon"><Filter size={24} /></div><div className="empty-title">No transactions found</div><div className="empty-desc">Try adjusting your filters or add a new transaction</div></div></td></tr>
            ) : filtered.map(tx => (
              <tr key={tx._id} style={{ opacity: selected.includes(tx._id) ? 0.7 : 1 }}>
                <td><input type="checkbox" checked={selected.includes(tx._id)} onChange={() => toggleSelect(tx._id)} style={{ cursor: 'pointer' }} /></td>
                <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{format(new Date(tx.date), 'dd MMM yyyy')}</td>
                <td style={{ fontWeight: 500 }}>{tx.description || <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
                <td>
                  <span className="badge badge-primary">{tx.category?.name || 'Uncategorized'}</span>
                </td>
                <td>
                  <span className={`badge ${tx.type === 'Income' ? 'badge-success' : 'badge-danger'}`}>
                    {tx.type === 'Income' ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                    {tx.type}
                  </span>
                </td>
                <td style={{ fontWeight: 700, color: tx.type === 'Income' ? 'var(--success)' : 'var(--danger)' }}>
                  {tx.type === 'Income' ? '+' : '-'}₹{tx.amount?.toLocaleString('en-IN')}
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-ghost btn-icon btn-sm" onClick={() => { setEditData(tx); setShowModal(true); }} title="Edit">
                      <Edit2 size={14} />
                    </button>
                    <button className="btn btn-danger btn-icon btn-sm" onClick={() => handleDelete(tx._id)} title="Delete">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <TransactionModal
          onClose={() => setShowModal(false)}
          onSave={() => { setShowModal(false); fetchData(); }}
          editData={editData}
          categories={categories}
        />
      )}
    </AppLayout>
  );
}
