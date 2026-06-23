import React, { useState, useEffect, useRef } from 'react';
import AppLayout from '../layouts/AppLayout';
import api from '../services/api';
import { Send, Bot, Trash2, Zap } from 'lucide-react';

const QUICK_PROMPTS = [
  "How much did I spend this month?",
  "What is my savings rate?",
  "Show my highest expense category",
  "How can I save ₹5000 this month?",
  "Give me a daily budget plan",
  "Analyze my spending patterns",
];

const MessageBubble = ({ msg }) => {
  const isUser = msg.role === 'user';
  return (
    <div style={{ display: 'flex', justifyContent: isUser ? 'flex-end' : 'flex-start', gap: 10, alignItems: 'flex-end' }}>
      {!isUser && (
        <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--purple))', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Bot size={16} color="white" />
        </div>
      )}
      <div className={`chat-bubble ${isUser ? 'chat-bubble-user' : 'chat-bubble-ai'}`}
        style={{ maxWidth: '70%' }}
        dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }}
      />
    </div>
  );
};

function formatMessage(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code style="background:rgba(0,0,0,0.06);padding:1px 4px;border-radius:4px;font-size:12px">$1</code>')
    .replace(/\n/g, '<br>');
}

export default function AIChat() {
  const [messages, setMessages] = useState([
    { role: 'model', content: "👋 Hello! I'm **FlowAI**, your personal AI Financial Assistant powered by ExpenseFlow.\n\nI have access to your real transaction data and can help you:\n- 📊 Analyze your spending patterns\n- 💰 Create personalized budget plans\n- 🎯 Set and track financial goals\n- 📈 Generate monthly financial reports\n\nHow can I help you today?" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text) => {
    const msg = text || input.trim();
    if (!msg || loading) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: msg }]);
    setLoading(true);
    try {
      const res = await api.post('/ai/chat', { message: msg });
      setMessages(prev => [...prev, { role: 'model', content: res.data.data }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'model', content: "Sorry, I'm having trouble connecting right now. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([{ role: 'model', content: "Chat cleared! How can I help you with your finances today?" }]);
  };

  return (
    <AppLayout
      title="FlowAI Assistant"
      subtitle="Your intelligent financial advisor"
      actions={
        <button className="btn btn-secondary btn-sm" onClick={clearChat}>
          <Trash2 size={14} /> Clear Chat
        </button>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 180px)', background: 'var(--surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', overflow: 'hidden' }}>
        {/* Quick prompts */}
        <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {QUICK_PROMPTS.map((p, i) => (
            <button key={i} className="btn btn-secondary btn-sm" style={{ fontSize: 12 }} onClick={() => sendMessage(p)}>
              <Zap size={10} /> {p}
            </button>
          ))}
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {messages.map((msg, i) => <MessageBubble key={i} msg={msg} />)}
          {loading && (
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--purple))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Bot size={16} color="white" />
              </div>
              <div className="chat-bubble chat-bubble-ai" style={{ display: 'flex', gap: 6, alignItems: 'center', padding: '14px 18px' }}>
                <div className="typing-dot" />
                <div className="typing-dot" />
                <div className="typing-dot" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border)', background: 'var(--surface)', display: 'flex', gap: 12 }}>
          <input
            className="input"
            placeholder="Ask me about your finances..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
            disabled={loading}
            style={{ flex: 1 }}
          />
          <button className="btn btn-primary btn-icon" onClick={() => sendMessage()} disabled={loading || !input.trim()}>
            <Send size={18} />
          </button>
        </div>
      </div>
    </AppLayout>
  );
}
