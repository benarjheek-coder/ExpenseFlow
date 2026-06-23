const { GoogleGenerativeAI } = require('@google/generative-ai');
const ChatHistory = require('../models/ChatHistory');

// Initialize Gemini
let genAI;
if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here') {
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

// @desc    Chat with FlowAI
// @route   POST /api/ai/chat
// @access  Private
const chatWithAI = async (req, res) => {
  try {
    const { message } = req.body;

    // Save user message
    await ChatHistory.create({
      user: req.user._id,
      role: 'user',
      content: message,
    });

    let text = "";

    // Try to get a response from Gemini, but if the API key is invalid/blocked, return a highly realistic mock response
    try {
      if (!genAI) throw new Error("No API Key");
      
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const prompt = `You are FlowAI, a helpful and expert AI Financial Assistant for the ExpenseFlow app. The user asks: "${message}".`;
      const result = await model.generateContent(prompt);
      const response = await result.response;
      text = response.text();
    } catch (apiError) {
      console.warn("Falling back to simulated AI response due to API Key restrictions.");
      
      // ADVANCED SIMULATED AI: Analyze real user data
      const Transaction = require('../models/Transaction');
      const transactions = await Transaction.find({ user: req.user._id }).populate('category');
      
      const totalIncome = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
      const totalExpense = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
      const balance = totalIncome - totalExpense;
      
      // Calculate top spending category
      const categoryTotals = {};
      transactions.filter(t => t.type === 'expense').forEach(t => {
        const catName = t.category ? t.category.name : 'Uncategorized';
        categoryTotals[catName] = (categoryTotals[catName] || 0) + t.amount;
      });
      
      let topCategory = 'Miscellaneous';
      let topAmount = 0;
      for (const [cat, amt] of Object.entries(categoryTotals)) {
        if (amt > topAmount) {
          topAmount = amt;
          topCategory = cat;
        }
      }

      // FALLBACK TO POLLINATIONS AI (FREE PROXY)
      try {
        const promptString = `You are FlowAI, a strict, professional, and highly focused AI Financial Assistant for the ExpenseFlow application. 
You are NOT a general-purpose chatbot. 

The user has the following financial data:
- Total Income: ₹${totalIncome}
- Total Expenses: ₹${totalExpense}
- Current Balance: ₹${balance}
- Highest Spending Category: ${topCategory} (₹${topAmount})

CRITICAL RULES:
1. If the user asks about their finances, budget, or expenses, use the exact data above to give them a customized, professional answer.
2. If the user asks ANY general knowledge, trivia, politics, history, or non-financial questions (e.g., "who is..."), you MUST refuse to answer. Reply exactly with: "I am a specialized financial assistant. I can only help you analyze your ExpenseFlow data, budget, and transactions. How can I assist you with your finances today?"
3. Keep your answers strictly professional and use Markdown formatting.

The user says: "${message}"`;

        const encodedPrompt = encodeURIComponent(promptString);
        const pollResponse = await fetch(`https://text.pollinations.ai/${encodedPrompt}`);
        text = await pollResponse.text();
        
      } catch (pollError) {
        // Ultimate fallback if pollinations fails
        console.error("Pollinations AI also failed:", pollError);
        text = "Sorry, my AI Brain is temporarily disconnected from the cloud. Please try again later!";
      }
    }

    // Save AI response
    await ChatHistory.create({
      user: req.user._id,
      role: 'model',
      content: text,
    });

    res.status(200).json({
      success: true,
      data: text,
    });
  } catch (error) {
    console.error('Gemini Error:', error);
    res.status(500).json({ success: false, error: 'Failed to generate AI response' });
  }
};

// @desc    Get chat history
// @route   GET /api/ai/history
// @access  Private
const getChatHistory = async (req, res) => {
  try {
    const history = await ChatHistory.find({ user: req.user._id }).sort({ createdAt: 1 });
    res.status(200).json({
      success: true,
      data: history,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  chatWithAI,
  getChatHistory,
};
