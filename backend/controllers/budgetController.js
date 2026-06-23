const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');
const mongoose = require('mongoose');

// @desc    Get budgets
// @route   GET /api/budgets
const getBudgets = async (req, res) => {
  try {
    const month = parseInt(req.query.month) || new Date().getMonth() + 1;
    const year = parseInt(req.query.year) || new Date().getFullYear();
    const budgets = await Budget.find({ user: req.user._id, month, year }).populate('category');
    
    // For each budget, calculate actual spending
    const budgetsWithSpending = await Promise.all(budgets.map(async (budget) => {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0, 23, 59, 59);
      
      const matchFilter = {
        user: new mongoose.Types.ObjectId(req.user._id),
        date: { $gte: startDate, $lte: endDate },
        type: 'Expense',
      };
      if (budget.category) matchFilter.category = budget.category._id;

      const agg = await Transaction.aggregate([
        { $match: matchFilter },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]);
      const spent = agg[0]?.total || 0;
      return { ...budget.toObject(), spent };
    }));

    res.status(200).json({ success: true, data: budgetsWithSpending });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Create or update budget
// @route   POST /api/budgets
const createBudget = async (req, res) => {
  try {
    const { category, amount, month, year, name } = req.body;
    
    // Upsert: update if exists, create if not
    const budget = await Budget.findOneAndUpdate(
      { user: req.user._id, month, year, category: category || null },
      { amount, name: name || 'Monthly Budget', user: req.user._id, month, year, category: category || null },
      { new: true, upsert: true, runValidators: true }
    );
    res.status(201).json({ success: true, data: budget });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Delete budget
// @route   DELETE /api/budgets/:id
const deleteBudget = async (req, res) => {
  try {
    const budget = await Budget.findById(req.params.id);
    if (!budget) return res.status(404).json({ success: false, error: 'Budget not found' });
    if (budget.user.toString() !== req.user._id.toString()) return res.status(401).json({ success: false, error: 'Not authorized' });
    await budget.deleteOne();
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = { getBudgets, createBudget, deleteBudget };
