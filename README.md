# ExpenseFlow AI - Enterprise Expense Tracker

ExpenseFlow AI is a production-ready, enterprise-grade AI-powered Expense Tracker Web Application. It features advanced data analytics, an intuitive fintech-style dashboard, and a built-in AI Financial Assistant powered by Google Gemini.

## Tech Stack
- **Frontend**: React.js (Vite), Tailwind CSS, Recharts, Lucide React
- **Backend**: Node.js, Express.js, MongoDB (Mongoose), JWT Auth, Google Generative AI
- **Architecture**: Clean, modular MVC-inspired layer architecture

## Features
1. **Secure Authentication**: JWT-based login, registration, and protected routes.
2. **Dashboard & Analytics**: Real-time charts, category breakdowns, and financial health summaries.
3. **Expense Management**: Add, view, and categorize income and expenses.
4. **FlowAI Assistant**: A floating AI chatbot that analyzes your spending and provides financial advice via the Gemini API.
5. **Modern Aesthetics**: Glassmorphism UI, smooth animations, and fully responsive design.

## Installation Guide

### Prerequisites
- Node.js installed
- MongoDB URI (e.g., MongoDB Atlas)
- Google Gemini API Key

### Backend Setup
1. Open terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `backend` folder and add the following:
   ```env
   PORT=5000
   MONGODB_URI=your_mongodb_connection_string_here
   JWT_SECRET=your_super_secret_jwt_key_here
   GEMINI_API_KEY=your_gemini_api_key_here
   NODE_ENV=development
   ```
4. Start the backend server:
   ```bash
   node server.js
   ```

### Frontend Setup
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## Usage
- Open your browser to `http://localhost:5173`.
- Create a new account.
- Start logging your expenses and incomes.
- Click the floating **Message icon** in the bottom right to chat with the FlowAI Assistant for financial insights.

---
*Built for Internship Submissions, Portfolios, and Real-world usage.*
