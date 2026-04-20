import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Sparkles, Loader2, Bot, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { db, functions } from '../config/firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';

const AIChat = () => {
  const { currentUser } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: "Hi there! 👋 I'm your HEPS nutrition assistant. Ask me anything about your child's diet, growth, or nutrition!"
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [childContext, setChildContext] = useState(null);
  const messagesEndRef = useRef(null);

  // Load first child for context
  useEffect(() => {
    if (!currentUser) return;
    const q = query(
      collection(db, 'children'),
      where('caregiverId', '==', currentUser.uid)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const child = snapshot.docs[0].data();
        setChildContext({
          age: child.age,
          weight: child.weight,
          allergies: child.allergies,
          diet: child.diet
        });
      }
    });
    return unsubscribe;
  }, [currentUser]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setLoading(true);

    try {
      const chatFn = httpsCallable(functions, 'chatAssistant');
      const response = await chatFn({ message: userMessage, childContext });

      if (response.data.success && response.data.reply) {
        setMessages(prev => [...prev, { role: 'assistant', text: response.data.reply }]);
      } else {
        setMessages(prev => [...prev, {
          role: 'assistant',
          text: "I'm sorry, I couldn't process that right now. Please try again!"
        }]);
      }
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        text: "Oops! Something went wrong. Make sure the backend is running and try again. 🔄"
      }]);
    } finally {
      setLoading(false);
    }
  };

  // Quick suggestion chips
  const suggestions = [
    "Is my child getting enough protein?",
    "What are iron-rich foods for kids?",
    "How much water should my child drink?",
    "Healthy snack ideas for toddlers"
  ];

  return (
    <>
      {/* Floating Action Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: 'fixed',
          bottom: '2rem',
          right: '2rem',
          width: 60,
          height: 60,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #8b5cf6, #a855f7)',
          color: 'white',
          border: 'none',
          cursor: 'pointer',
          boxShadow: '0 8px 32px rgba(139, 92, 246, 0.4)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          transition: 'all 0.3s ease',
          transform: isOpen ? 'scale(0.9) rotate(90deg)' : 'scale(1)',
        }}
        onMouseEnter={(e) => e.target.style.transform = isOpen ? 'scale(0.95) rotate(90deg)' : 'scale(1.1)'}
        onMouseLeave={(e) => e.target.style.transform = isOpen ? 'scale(0.9) rotate(90deg)' : 'scale(1)'}
      >
        {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
      </button>

      {/* Chat Panel */}
      {isOpen && (
        <div style={{
          position: 'fixed',
          bottom: '6rem',
          right: '2rem',
          width: 380,
          maxHeight: '70vh',
          background: 'white',
          borderRadius: '24px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.15), 0 0 0 1px rgba(0,0,0,0.05)',
          zIndex: 9998,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          animation: 'slideUp 0.3s ease-out'
        }}>
          {/* Header */}
          <div style={{
            padding: '1.25rem 1.5rem',
            background: 'linear-gradient(135deg, #8b5cf6, #a855f7)',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem'
          }}>
            <div style={{
              width: 40, height: 40, borderRadius: '12px',
              background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <Sparkles size={20} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>HEPS AI Assistant</h3>
              <p style={{ margin: 0, fontSize: '0.75rem', opacity: 0.85 }}>Powered by Gemini AI ✨</p>
            </div>
          </div>

          {/* Messages */}
          <div style={{
            flex: 1,
            overflowY: 'auto',
            padding: '1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem',
            maxHeight: '40vh',
            background: '#fafafa'
          }}>
            {messages.map((msg, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  gap: '0.5rem',
                  alignItems: 'flex-start',
                  flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
                }}
              >
                <div style={{
                  width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                  background: msg.role === 'user' ? 'var(--color-pink-light, #fce7f3)' : 'linear-gradient(135deg, #8b5cf6, #a855f7)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {msg.role === 'user'
                    ? <User size={14} color="var(--color-pink-deep, #be185d)" />
                    : <Bot size={14} color="white" />
                  }
                </div>
                <div style={{
                  maxWidth: '75%',
                  padding: '0.65rem 1rem',
                  borderRadius: msg.role === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                  background: msg.role === 'user'
                    ? 'linear-gradient(135deg, var(--color-primary, #8b5cf6), #a855f7)'
                    : 'white',
                  color: msg.role === 'user' ? 'white' : '#374151',
                  fontSize: '0.875rem',
                  lineHeight: '1.5',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                }}>
                  {msg.text}
                </div>
              </div>
            ))}

            {loading && (
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <div style={{
                  width: 28, height: 28, borderRadius: '50%',
                  background: 'linear-gradient(135deg, #8b5cf6, #a855f7)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Bot size={14} color="white" />
                </div>
                <div style={{
                  padding: '0.65rem 1rem', borderRadius: '16px 16px 16px 4px',
                  background: 'white', boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                  display: 'flex', gap: '0.3rem', alignItems: 'center',
                }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#8b5cf6', animation: 'bounce 1.4s infinite ease-in-out', animationDelay: '0s' }} />
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#8b5cf6', animation: 'bounce 1.4s infinite ease-in-out', animationDelay: '0.2s' }} />
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#8b5cf6', animation: 'bounce 1.4s infinite ease-in-out', animationDelay: '0.4s' }} />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggestion chips (only show if few messages) */}
          {messages.length <= 2 && (
            <div style={{
              padding: '0.5rem 1rem',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.4rem',
              borderTop: '1px solid #f3f4f6'
            }}>
              {suggestions.map((s, i) => (
                <button
                  key={i}
                  onClick={() => { setInput(s); }}
                  style={{
                    padding: '0.3rem 0.7rem',
                    borderRadius: '999px',
                    border: '1px solid #e5e7eb',
                    background: 'white',
                    fontSize: '0.72rem',
                    color: '#6b7280',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    whiteSpace: 'nowrap'
                  }}
                  onMouseEnter={(e) => { e.target.style.background = '#f3e8ff'; e.target.style.borderColor = '#a855f7'; e.target.style.color = '#7c3aed'; }}
                  onMouseLeave={(e) => { e.target.style.background = 'white'; e.target.style.borderColor = '#e5e7eb'; e.target.style.color = '#6b7280'; }}
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <form onSubmit={handleSend} style={{
            padding: '0.75rem 1rem',
            borderTop: '1px solid #f3f4f6',
            display: 'flex',
            gap: '0.5rem',
            background: 'white',
          }}>
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask about nutrition..."
              disabled={loading}
              style={{
                flex: 1,
                padding: '0.6rem 1rem',
                borderRadius: '999px',
                border: '1px solid #e5e7eb',
                outline: 'none',
                fontSize: '0.875rem',
                backgroundColor: '#f9fafb',
                transition: 'border-color 0.2s',
              }}
              onFocus={(e) => e.target.style.borderColor = '#a855f7'}
              onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              style={{
                width: 40, height: 40,
                borderRadius: '50%',
                background: input.trim() ? 'linear-gradient(135deg, #8b5cf6, #a855f7)' : '#e5e7eb',
                border: 'none',
                cursor: input.trim() ? 'pointer' : 'default',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'white',
                transition: 'all 0.2s',
              }}
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}

      {/* Animations */}
      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px) scale(0.95); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes bounce {
          0%, 80%, 100% { transform: scale(0); }
          40% { transform: scale(1); }
        }
      `}</style>
    </>
  );
};

export default AIChat;
