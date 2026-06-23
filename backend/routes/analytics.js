const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { getMonthlyAnalytics, getCashflow, getYearlyAnalytics, getCategoryAnalytics, getSavingsTrend } = require('../controllers/analyticsController');

router.get('/monthly', protect, getMonthlyAnalytics);
router.get('/cashflow', protect, getCashflow);
router.get('/yearly', protect, getYearlyAnalytics);
router.get('/categories', protect, getCategoryAnalytics);
router.get('/savings', protect, getSavingsTrend);

module.exports = router;
