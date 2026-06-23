import React, { useState, useEffect } from 'react';
import AppLayout from '../layouts/AppLayout';
import api from '../services/api';
import { format } from 'date-fns';
import {
  TrendingUp, TrendingDown, ShoppingBag, Zap,
  Award, AlertTriangle, Lightbulb, RefreshCw, BarChart2
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis
} from 'recharts';

const COLORS = ['#2563EB','#10B981','#F59E0B','#EF4444','#8B5CF6','#EC4899','#06B6D4','#84CC16'];

const InsightCard = ({ icon: Icon, iconBg, iconColor, title, value, sub, color }) => (
  <div className="insight-card card-hover">
    <div className="kpi-icon" style={{ background: iconBg, flexShrink: 0 }}>
      <Icon size={20} style={{ color: iconColor }} />
    </div>
    <div>
      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 4 }}>{title}</div>
      <div style={{ fontSize: 20, fontWeight: 800, color: color || 'var(--text-primary)', marginBottom: 2 }}>{value}</div>
      {sub && <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{sub}</div>}
    </div>
  </div>
);

const TipCard = ({ tip, index }) => (
  <div className="card" style={{ padding: '16px 20px', display: 'flex', gap: 14, alignItems: 'flex-start', borderLeft: `4px solid ${COLORS[index % COLORS.length]}` }}>
    <div style={{ width: 32, height: 32, borderRadius: 'var(--radius-sm)', background: `${COLORS[index % COLORS.length]}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <Lightbulb size={16} style={{ color: COLORS[index % COLORS.length] }} />
    </div>
    <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{tip}</p>
  </div>
);

export default function Insights() {
  const [monthly, setMonthly] = useState(null);
  const [categories, setCategories] = useState([]);
  const [cashflow, setCashflow] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [mRes, catRes, cfRes, txRes] = await Promise.all([
        api.get('/analytics/monthly'),
        api.get('/analytics/categories'),
        api.get('/analytics/cashflow'),
        api.get('/transactions'),
      ]);
      setMonthly(mRes.data.data);
      setCategories(catRes.data.data || []);
      setCashflow(cfRes.data.data || []);
      setTransactions(txRes.data.data || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []);

  if (loading) {
    return (
      <AppLayout title="Insights" subtitle="Your personalized financial intelligence report">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 24 }}>
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: 110, borderRadius: 'var(--radius-xl)' }} />)}
        </div>
      </AppLayout>
    );
  }

  const income = monthly?.totalIncome || 0;
  const expense = monthly?.totalExpense || 0;
  const savingsRate = monthly?.savingsRate || 0;
  const topCat = categories[0];
  const txExpenses = transactions.filter(t => t.type === 'Expense');
  const biggestTx = txExpenses.sort((a, b) => b.amount - a.amount)[0];
  const totalDays = txExpenses.length > 0 ? Math.max(1, Math.ceil((new Date() - new Date(txExpenses[txExpenses.length - 1]?.date)) / (1000 * 60 * 60 * 24))) : 1;
  const avgDailySpend = expense > 0 ? Math.round(expense / 30) : 0;

  // Month-over-month growth
  const lastMonthExpense = cashflow.length >= 2 ? cashflow[cashflow.length - 2]?.expense || 0 : 0;
  const growth = lastMonthExpense > 0 ? Math.round(((expense - lastMonthExpense) / lastMonthExpense) * 100) : 0;

  // Generate smart tips
  const tips = [];
  if (savingsRate < 10) tips.push("Your savings rate is below 10%. Financial experts recommend saving at least 20% of your income. Try cutting discretionary spending first.");
  if (savingsRate >= 20) tips.push("Excellent! You're saving more than 20% of your income. Consider investing your surplus in index funds or a fixed deposit for better returns.");
  if (topCat) tips.push(`Your highest expense category is "${topCat.name}" at ₹${topCat.total?.toLocaleString('en-IN')}. Reducing it by just 15% would save you ₹${Math.round(topCat.total * 0.15).toLocaleString('en-IN')} this month.`);
  if (growth > 15) tips.push(`Your expenses grew ${growth}% vs last month. This is a concerning upward trend. Review your recent transactions for any unusual spends.`);
  if (income === 0) tips.push("You haven't logged any income this month. Make sure to log your salary and other income sources to get accurate analytics.");
  if (tips.length < 3) tips.push("Build an emergency fund worth 3–6 months of your expenses. Based on your spending, that would be ₹" + (expense * 4).toLocaleString('en-IN') + ".");
  if (tips.length < 4) tips.push("Use the 50/30/20 rule: 50% of income for needs, 30% for wants, and 20% for savings. Tap 'Budgets' to set up category limits.");

  // Radar data for category distribution
  const radarData = categories.slice(0, 6).map(c => ({ subject: c.name, amount: c.total }));

  const insightCards = [
    { icon: ShoppingBag, iconBg: 'rgba(37,99,235,0.1)', iconColor: 'var(--primary)', title: 'Top Spending Category', value: topCat?.name || 'N/A', sub: topCat ? `₹${topCat.total?.toLocaleString('en-IN')} total spent` : 'No expenses yet' },
    { icon: Zap, iconBg: 'var(--danger-light)', iconColor: 'var(--danger)', title: 'Biggest Transaction', value: biggestTx ? `₹${biggestTx.amount?.toLocaleString('en-IN')}` : 'N/A', sub: biggestTx?.description || 'No transactions yet', color: 'var(--danger)' },
    { icon: BarChart2, iconBg: 'var(--warning-light)', iconColor: 'var(--warning)', title: 'Avg Daily Spend', value: `₹${avgDailySpend.toLocaleString('en-IN')}`, sub: 'This month', color: 'var(--warning)' },
    { icon: TrendingUp, iconBg: growth > 0 ? 'var(--danger-light)' : 'var(--success-light)', iconColor: growth > 0 ? 'var(--danger)' : 'var(--success)', title: 'Monthly Growth', value: `${growth > 0 ? '+' : ''}${growth}%`, sub: 'vs last month expenses', color: growth > 0 ? 'var(--danger)' : 'var(--success)' },
    { icon: Award, iconBg: 'rgba(139,92,246,0.1)', iconColor: 'var(--purple)', title: 'Savings Rate', value: `${savingsRate}%`, sub: savingsRate >= 20 ? '🎉 Excellent!' : savingsRate >= 10 ? 'Good, aim for 20%' : 'Below target', color: 'var(--purple)' },
  ];

  return (
    <AppLayout
      title="Insights"
      subtitle={`Personalized financial intelligence · ${format(new Date(), 'MMMM yyyy')}`}
      actions={<button className="btn btn-secondary btn-sm" onClick={fetchAll}><RefreshCw size={14} /> Refresh</button>}
    >
      {/* Insight cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 16, marginBottom: 28 }}>
        {insightCards.map((card, i) => <InsightCard key={i} {...card} />)}
      </div>

      {/* Charts row */}
      <div className="grid-2" style={{ marginBottom: 28 }}>
        <div className="chart-card">
          <div className="chart-title">Category Performance</div>
          <div className="chart-subtitle">All-time spending by category</div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={categories.slice(0, 8)} layout="vertical" margin={{ top: 0, right: 20, bottom: 0, left: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} tickFormatter={v => `₹${v/1000}k`} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fill: 'var(--text-secondary)', fontWeight: 500 }} axisLine={false} tickLine={false} width={60} />
              <Tooltip formatter={(v) => [`₹${Number(v).toLocaleString('en-IN')}`, 'Amount']} />
              <Bar dataKey="total" radius={[0, 6, 6, 0]}>
                {categories.slice(0, 8).map((_, i) => (
                  <rect key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <div className="chart-title">6-Month Cashflow Overview</div>
          <div className="chart-subtitle">Income, expenses and savings trend</div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={cashflow} margin={{ top: 0, right: 10, bottom: 0, left: 10 }} barGap={2}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v/1000}k`} />
              <Tooltip formatter={(v) => [`₹${Number(v).toLocaleString('en-IN')}`]} />
              <Bar dataKey="income" name="Income" fill="#10B981" radius={[3,3,0,0]} />
              <Bar dataKey="expense" name="Expense" fill="#EF4444" radius={[3,3,0,0]} />
              <Bar dataKey="savings" name="Savings" fill="#2563EB" radius={[3,3,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Smart Tips */}
      <div className="chart-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-md)', background: 'rgba(37,99,235,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Lightbulb size={18} color="var(--primary)" />
          </div>
          <div>
            <div className="chart-title" style={{ marginBottom: 0 }}>Smart Financial Tips</div>
            <div className="chart-subtitle" style={{ marginBottom: 0 }}>Personalized recommendations based on your data</div>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {tips.map((tip, i) => <TipCard key={i} tip={tip} index={i} />)}
        </div>
      </div>
    </AppLayout>
  );
}
