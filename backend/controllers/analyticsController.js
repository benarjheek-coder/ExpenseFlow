const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');
const mongoose = require('mongoose');

// Helper to get ObjectId
const toId = (id) => new mongoose.Types.ObjectId(id);

// @desc    Get monthly analytics
// @route   GET /api/analytics/monthly
const getMonthlyAnalytics = async (req, res) => {
  try {
    const year = parseInt(req.query.year) || new Date().getFullYear();
    const month = parseInt(req.query.month) || new Date().getMonth() + 1;
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const transactions = await Transaction.aggregate([
      { $match: { user: toId(req.user._id), date: { $gte: startDate, $lte: endDate } } },
      { $group: { _id: '$type', total: { $sum: '$amount' } } },
    ]);

    const categoryBreakdown = await Transaction.aggregate([
      { $match: { user: toId(req.user._id), date: { $gte: startDate, $lte: endDate }, type: 'Expense' } },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
      { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'cat' } },
      { $unwind: { path: '$cat', preserveNullAndEmptyArrays: true } },
      { $project: { name: { $ifNull: ['$cat.name', 'Uncategorized'] }, color: { $ifNull: ['$cat.color', '#6B7280'] }, total: 1 } },
      { $sort: { total: -1 } },
    ]);

    let totalIncome = 0, totalExpense = 0;
    transactions.forEach(t => {
      if (t._id === 'Income') totalIncome = t.total;
      if (t._id === 'Expense') totalExpense = t.total;
    });

    const savingsRate = totalIncome > 0 ? Math.round(((totalIncome - totalExpense) / totalIncome) * 100) : 0;
    
    // Budget utilization
    const budgets = await Budget.find({ user: req.user._id, month, year });
    const totalBudgeted = budgets.reduce((acc, b) => acc + b.amount, 0);
    const budgetUtilization = totalBudgeted > 0 ? Math.round((totalExpense / totalBudgeted) * 100) : 0;

    res.status(200).json({
      success: true,
      data: { totalIncome, totalExpense, netSavings: totalIncome - totalExpense, savingsRate, budgetUtilization, categoryBreakdown },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get last 6 months cashflow (for area chart) — single aggregation pipeline
// @route   GET /api/analytics/cashflow
const getCashflow = async (req, res) => {
  try {
    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const agg = await Transaction.aggregate([
      {
        $match: {
          user: toId(req.user._id),
          date: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: { year: { $year: '$date' }, month: { $month: '$date' }, type: '$type' },
          total: { $sum: '$amount' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Build a map: "year-month" -> { income, expense }
    const map = {};
    agg.forEach(({ _id, total }) => {
      const key = `${_id.year}-${_id.month}`;
      if (!map[key]) map[key] = { income: 0, expense: 0 };
      if (_id.type === 'Income') map[key].income = total;
      if (_id.type === 'Expense') map[key].expense = total;
    });

    // Build full 6-month array (fill zeros for missing months)
    const results = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
      const { income = 0, expense = 0 } = map[key] || {};
      results.push({
        month: d.toLocaleString('default', { month: 'short' }),
        income, expense, savings: income - expense,
      });
    }

    res.status(200).json({ success: true, data: results });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get yearly analytics (12 months bar chart)
// @route   GET /api/analytics/yearly
const getYearlyAnalytics = async (req, res) => {
  try {
    const year = parseInt(req.query.year) || new Date().getFullYear();
    const results = [];
    for (let month = 1; month <= 12; month++) {
      const start = new Date(year, month - 1, 1);
      const end = new Date(year, month, 0, 23, 59, 59);
      const txs = await Transaction.aggregate([
        { $match: { user: toId(req.user._id), date: { $gte: start, $lte: end } } },
        { $group: { _id: '$type', total: { $sum: '$amount' } } },
      ]);
      let income = 0, expense = 0;
      txs.forEach(t => { if (t._id === 'Income') income = t.total; if (t._id === 'Expense') expense = t.total; });
      results.push({ month: new Date(year, month - 1).toLocaleString('default', { month: 'short' }), income, expense });
    }
    res.status(200).json({ success: true, data: results });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get all-time category breakdown
// @route   GET /api/analytics/categories
const getCategoryAnalytics = async (req, res) => {
  try {
    const data = await Transaction.aggregate([
      { $match: { user: toId(req.user._id), type: 'Expense' } },
      { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'cat' } },
      { $unwind: { path: '$cat', preserveNullAndEmptyArrays: true } },
      { $project: { name: { $ifNull: ['$cat.name', 'Uncategorized'] }, color: { $ifNull: ['$cat.color', '#6B7280'] }, total: 1, count: 1 } },
      { $sort: { total: -1 } },
    ]);
    res.status(200).json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get savings trend (line chart) — single pipeline
// @route   GET /api/analytics/savings
const getSavingsTrend = async (req, res) => {
  try {
    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth() - 11, 1);

    const agg = await Transaction.aggregate([
      { $match: { user: toId(req.user._id), date: { $gte: startDate } } },
      { $group: { _id: { year: { $year: '$date' }, month: { $month: '$date' }, type: '$type' }, total: { $sum: '$amount' } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    const map = {};
    agg.forEach(({ _id, total }) => {
      const key = `${_id.year}-${_id.month}`;
      if (!map[key]) map[key] = { income: 0, expense: 0 };
      if (_id.type === 'Income') map[key].income = total;
      if (_id.type === 'Expense') map[key].expense = total;
    });

    const results = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
      const { income = 0, expense = 0 } = map[key] || {};
      results.push({ month: d.toLocaleString('default', { month: 'short', year: '2-digit' }), savings: income - expense });
    }
    res.status(200).json({ success: true, data: results });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = { getMonthlyAnalytics, getCashflow, getYearlyAnalytics, getCategoryAnalytics, getSavingsTrend };
