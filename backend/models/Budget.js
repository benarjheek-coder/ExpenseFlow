const mongoose = require('mongoose');

const BudgetSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true,
  },
  category: {
    type: mongoose.Schema.ObjectId,
    ref: 'Category',
    // If not provided, it's a total monthly budget
  },
  amount: {
    type: Number,
    required: [true, 'Please add a budget amount'],
  },
  month: {
    type: Number, // 1-12
    required: true,
  },
  year: {
    type: Number,
    required: true,
  },
  name: {
    type: String,
    default: 'Monthly Budget',
  },
}, {
  timestamps: true
});

module.exports = mongoose.model('Budget', BudgetSchema);
