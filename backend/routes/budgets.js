const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { getBudgets, createBudget, deleteBudget } = require('../controllers/budgetController');

router.route('/').get(protect, getBudgets).post(protect, createBudget);
router.route('/:id').delete(protect, deleteBudget);

module.exports = router;
