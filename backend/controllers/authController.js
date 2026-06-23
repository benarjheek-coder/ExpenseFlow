const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const Category = require('../models/Category');

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ success: false, error: 'User already exists' });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
    });

    if (user) {
      // Create default categories for the new user
      const defaultCategories = [
        { name: 'Food', type: 'Expense', user: user._id, isDefault: true, color: '#F87171', icon: 'pizza' },
        { name: 'Travel', type: 'Expense', user: user._id, isDefault: true, color: '#60A5FA', icon: 'car' },
        { name: 'Shopping', type: 'Expense', user: user._id, isDefault: true, color: '#F472B6', icon: 'shopping-bag' },
        { name: 'Bills', type: 'Expense', user: user._id, isDefault: true, color: '#A78BFA', icon: 'file-text' },
        { name: 'Entertainment', type: 'Expense', user: user._id, isDefault: true, color: '#FBBF24', icon: 'film' },
        { name: 'Salary', type: 'Income', user: user._id, isDefault: true, color: '#34D399', icon: 'dollar-sign' },
        { name: 'Investments', type: 'Income', user: user._id, isDefault: true, color: '#6EE7B7', icon: 'trending-up' },
        { name: 'Other', type: 'Expense', user: user._id, isDefault: true, color: '#9CA3AF', icon: 'grid' },
      ];
      await Category.insertMany(defaultCategories);

      res.status(201).json({
        success: true,
        _id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ success: false, error: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Authenticate a user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check for user email
    const user = await User.findOne({ email }).select('+password');

    if (user && (await user.matchPassword(password))) {
      res.json({
        success: true,
        _id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ success: false, error: 'Invalid credentials' });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get user data
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      data: req.user,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
};
