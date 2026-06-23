import React, { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import AppLayout from '../layouts/AppLayout';
import api from '../services/api';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import {
  Wallet, TrendingUp, TrendingDown, PiggyBank, Target,
  Activity, Star, Plus, ArrowRight, RefreshCw
} from 'lucide-react';

const COLORS = ['#2563EB', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16'];

const KpiCard = ({ label, value, icon: Icon, iconBg, iconColor, change, changeLabel, prefix = '₹', isPercent }) => (
  <div className="kpi-card card-hover animate-fade-in">
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <span className="kpi-label">{label}</span>
      <div className="kpi-icon" style={{ background: iconBg }}>
        <Icon size={20} style={{ color: iconColor }} />
      </div>
    </div>
    <div className="kpi-value">
      {isPercent ? `${value}%` : `${prefix}${typeof value === 'number' ? value.toLocaleString('en-IN') : value}`}
    </div>
    {change !== undefined && (
      <div className={`kpi-change ${change >= 0 ? 'up' : 'down'}`}>
        {change >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
        {changeLabel || `${Math.abs(change)}% vs last month`}
      </div>
    )}
  </div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="card" style={{ padding: '12px 16px', fontSize: 13 }}>
        <p style={{ fontWeight: 600, marginBottom: 8, color: 'var(--text-secondary)' }}>{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color, fontWeight: 500 }}>
            {p.name}: ₹{Number(p.value).toLocaleString('en-IN')}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const { user } = useContext(AuthContext);
  const [monthly, setMonthly] = useState(null);
  const [cashflow, setCashflow] = useState([]);
  const [categories, setCategories] = useState([]);
  const [recentTx, setRecentTx] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [mRes, cfRes, catRes, txRes] = await Promise.all([
        api.get('/analytics/monthly'),
        api.get('/analytics/cashflow'),
        api.get('/analytics/categories'),
        api.get('/transactions?limit=5'),
      ]);
      setMonthly(mRes.data.data);
      setCashflow(cfRes.data.data);
      setCategories(catRes.data.data);
      setRecentTx(txRes.data.data?.slice(0, 5) || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []);

  const balance = monthly?.netSavings || 0;
  const income = monthly?.totalIncome || 0;
  const expense = monthly?.totalExpense || 0;
  const savingsRate = monthly?.savingsRate || 0;
  const budgetUtil = monthly?.budgetUtilization || 0;
  const healthScore = Math.max(0, Math.min(100, savingsRate > 20 ? 90 : savingsRate > 10 ? 75 : savingsRate > 0 ? 55 : 30));

  const kpiCards = [
    { label: 'Total Balance', value: balance, icon: Wallet, iconBg: 'rgba(37,99,235,0.1)', iconColor: 'var(--primary)' },
    { label: 'Monthly Income', value: income, icon: TrendingUp, iconBg: 'var(--success-light)', iconColor: 'var(--success)' },
    { label: 'Monthly Expenses', value: expense, icon: TrendingDown, iconBg: 'var(--danger-light)', iconColor: 'var(--danger)' },
    { label: 'Savings Rate', value: savingsRate, icon: PiggyBank, iconBg: 'rgba(139,92,246,0.1)', iconColor: 'var(--purple)', isPercent: true },
    { label: 'Budget Used', value: budgetUtil, icon: Activity, iconBg: 'var(--warning-light)', iconColor: 'var(--warning)', isPercent: true },
    { label: 'Net Worth', value: balance, icon: Star, iconBg: 'rgba(6,182,212,0.1)', iconColor: '#06B6D4' },
    { label: 'Health Score', value: healthScore, icon: Target, iconBg: 'rgba(16,185,129,0.1)', iconColor: 'var(--success)', isPercent: true },
  ];

  if (loading) {
    return (
      <AppLayout title="Dashboard" subtitle={`Welcome back, ${user?.name?.split(' ')[0]}!`}>
        <div className="grid-4" style={{ marginBottom: 24 }}>
          {[...Array(7)].map((_, i) => <div key={i} className="skeleton" style={{ height: 120, borderRadius: 'var(--radius-xl)' }} />)}
        </div>
        <div className="grid-2" style={{ marginBottom: 24 }}>
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: 280, borderRadius: 'var(--radius-xl)' }} />)}
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout
      title="Dashboard"
      subtitle={`Welcome back, ${user?.name?.split(' ')[0]}! Here's your financial overview`}
      actions={
        <button className="btn btn-primary btn-sm" onClick={fetchAll}>
          <RefreshCw size={14} /> Refresh
        </button>
      }
    >
      {/* KPI Cards — 4 + 3 layout */}
      <div className="grid-4" style={{ marginBottom: 20 }}>
        {kpiCards.slice(0, 4).map((card, i) => (
          <KpiCard key={i} {...card} />
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginBottom: 28 }}>
        {kpiCards.slice(4).map((card, i) => (
          <KpiCard key={i} {...card} />
        ))}
      </div>

      {/* Charts Row 1: Area + Pie */}
      <div className="grid-2" style={{ marginBottom: 20 }}>
        <div className="chart-card">
          <div className="chart-title">Cashflow Trend</div>
          <div className="chart-subtitle">Income vs Expenses over last 6 months</div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={cashflow} margin={{ top: 5, right: 10, bottom: 5, left: 10 }}>
              <defs>
                <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EF4444" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v/1000}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="income" name="Income" stroke="#10B981" strokeWidth={2} fill="url(#incomeGrad)" />
              <Area type="monotone" dataKey="expense" name="Expense" stroke="#EF4444" strokeWidth={2} fill="url(#expGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <div className="chart-title">Expense by Category</div>
          <div className="chart-subtitle">Where your money is going this month</div>
          {categories.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={categories} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3} dataKey="total" nameKey="name">
                  {categories.map((entry, index) => (
                    <Cell key={index} fill={entry.color || COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => [`₹${Number(v).toLocaleString('en-IN')}`, 'Amount']} />
                <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ fontSize: 12 }}>{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state" style={{ height: 240 }}>
              <div className="empty-icon"><Activity size={24} /></div>
              <div className="empty-desc">Add transactions to see your spending breakdown</div>
            </div>
          )}
        </div>
      </div>

      {/* Charts Row 2: Bar + Line */}
      <div className="grid-2" style={{ marginBottom: 28 }}>
        <div className="chart-card">
          <div className="chart-title">Monthly Income vs Expenses</div>
          <div className="chart-subtitle">Comparison over the last 6 months</div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={cashflow} margin={{ top: 5, right: 10, bottom: 5, left: 10 }} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v/1000}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="income" name="Income" fill="#10B981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expense" name="Expense" fill="#EF4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <div className="chart-title">Savings Trend</div>
          <div className="chart-subtitle">Net savings growth over time</div>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={cashflow} margin={{ top: 5, right: 10, bottom: 5, left: 10 }}>
              <defs>
                <linearGradient id="savingsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563EB" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v/1000}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="savings" name="Savings" stroke="#2563EB" strokeWidth={2.5} dot={{ fill: '#2563EB', r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="chart-card" style={{ marginBottom: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div>
            <div className="chart-title" style={{ marginBottom: 0 }}>Recent Transactions</div>
            <div className="chart-subtitle" style={{ marginBottom: 0 }}>Your latest financial activity</div>
          </div>
          <Link to="/transactions" className="btn btn-secondary btn-sm">
            View All <ArrowRight size={14} />
          </Link>
        </div>
        {recentTx.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {recentTx.map((tx, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: i < recentTx.length - 1 ? '1px solid var(--border-subtle)' : 'none' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', background: tx.type === 'Income' ? 'var(--success-light)' : 'var(--danger-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {tx.type === 'Income' ? <TrendingUp size={18} color="var(--success)" /> : <TrendingDown size={18} color="var(--danger)" />}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{tx.description || tx.type}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{new Date(tx.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                  </div>
                </div>
                <div style={{ fontWeight: 700, color: tx.type === 'Income' ? 'var(--success)' : 'var(--danger)' }}>
                  {tx.type === 'Income' ? '+' : '-'}₹{tx.amount?.toLocaleString('en-IN')}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state" style={{ padding: '32px 20px' }}>
            <div className="empty-icon"><Plus size={24} /></div>
            <div className="empty-title">No transactions yet</div>
            <div className="empty-desc">Go to Transactions page to add your first one</div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
