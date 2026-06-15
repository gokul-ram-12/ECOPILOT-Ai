'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { 
  Send, 
  Bot, 
  User as UserIcon, 
  MessageSquare,
  Sparkles,
  ArrowRight,
  Zap,
  Flame,
  AlertCircle
} from 'lucide-react';
import styles from './coach.module.css';

export default function CoachPage() {
  const { user, assessment, chatHistory, sendCoachMessage } = useApp();
  const router = useRouter();
  
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Redirect if not logged in
  useEffect(() => {
    if (!user) {
      router.push('/login');
    }
  }, [user, router]);

  // Scroll to bottom when chat history updates or typing state changes
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isTyping]);

  if (!user) return null;

  if (!assessment) {
    return (
      <div className={styles.noAssessment}>
        <div className="glass-card" style={{ maxWidth: '500px', textAlign: 'center', padding: '40px' }}>
          <AlertCircle size={48} className={styles.warningIcon} />
          <h2 style={{ marginTop: '16px' }}>Assess Your Footprint First</h2>
          <p style={{ margin: '12px 0 24px 0', color: 'var(--text-secondary)' }}>
            To unlock the personalized AI Climate Coach, complete your baseline carbon assessment.
          </p>
          <button onClick={() => router.push('/assessment')} className="btn-primary">
            Start Footprint Wizard
          </button>
        </div>
      </div>
    );
  }

  const handleSend = async (text: string) => {
    if (!text.trim() || isTyping) return;
    
    setInput('');
    setIsTyping(true);
    try {
      await sendCoachMessage(text);
    } catch (err) {
      console.error(err);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSend(input);
  };

  // Preloaded suggested question chips
  const suggestedQuestions = [
    { label: 'How can I cut food waste?', val: 'How can I reduce my food waste emissions?' },
    { label: 'Explain my score', val: 'Can you explain my current score and how I rank?' },
    { label: 'Best transport tips', val: 'What are the highest impact ways to reduce my transport footprint?' },
    { label: 'What is mixed energy?', val: 'What is mixed clean grid energy compared to standard grid?' }
  ];

  const breakdown = {
    transport: assessment.transport,
    food: assessment.food,
    energy: assessment.energy,
    shopping: assessment.shopping,
    travel: assessment.travel
  };
  const topCategory = Object.entries(breakdown).sort((a: any, b: any) => b[1] - a[1])[0][0];

  return (
    <div className={styles.coachPage}>
      <div className={styles.chatContainer}>
        
        {/* Chat Header */}
        <header className={styles.chatHeader}>
          <div className={styles.coachBrand}>
            <div className={styles.avatarWrapper}>
              <Bot size={24} className={styles.botIcon} />
              <div className={styles.onlineIndicator}></div>
            </div>
            <div>
              <h3>EcoPilot AI Coach</h3>
              <p>Powered by Gemini 2.5 Flash</p>
            </div>
          </div>
          
          {/* User contextual stats header bar */}
          <div className={styles.contextBar}>
            <div className={styles.contextItem}>
              <Zap size={14} style={{ color: assessment.color }} />
              <span>Score: <strong>{assessment.score}</strong></span>
            </div>
            <div className={styles.contextItem}>
              <Flame size={14} style={{ color: '#F59E0B' }} />
              <span>Streak: <strong>{user.streak}d</strong></span>
            </div>
            <div className={styles.contextItem}>
              <Sparkles size={14} style={{ color: 'var(--secondary-teal)' }} />
              <span>Top: <strong>{topCategory.toUpperCase()}</strong></span>
            </div>
          </div>
        </header>

        {/* Message board area */}
        <div className={styles.messagesBoard}>
          {chatHistory.map((msg, index) => {
            const isUser = msg.role === 'user';
            return (
              <div 
                key={index} 
                className={`${styles.messageRow} ${isUser ? styles.userRow : styles.coachRow}`}
              >
                {!isUser && (
                  <div className={styles.avatarBot}>
                    <Bot size={18} />
                  </div>
                )}
                
                <div className={isUser ? styles.bubbleUser : styles.bubbleCoach}>
                  {msg.content.split('\n').map((line, i) => (
                    <p key={i} style={{ marginBottom: line.trim() === '' ? '12px' : '4px' }}>
                      {line}
                    </p>
                  ))}
                  <span className={styles.timestamp}>
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                {isUser && (
                  <img src={user.photoURL} alt={user.name} className={styles.avatarUser} />
                )}
              </div>
            );
          })}

          {/* Typing indicator bubble */}
          {isTyping && (
            <div className={`${styles.messageRow} ${styles.coachRow}`}>
              <div className={styles.avatarBot}>
                <Bot size={18} />
              </div>
              <div className={styles.bubbleCoach} style={{ padding: '12px 20px' }}>
                <div className={styles.typingIndicator}>
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Footer actions area */}
        <footer className={styles.chatFooter}>
          {/* Prompt chips */}
          <div className={styles.chipsRow}>
            {suggestedQuestions.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => handleSend(chip.val)}
                disabled={isTyping}
                className={styles.chip}
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Form input */}
          <form onSubmit={handleSubmit} className={styles.inputForm}>
            <input
              type="text"
              placeholder="Ask your climate coach a question..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isTyping}
              className={styles.chatInput}
            />
            <button 
              type="submit" 
              disabled={!input.trim() || isTyping}
              className={styles.sendBtn}
            >
              <Send size={18} />
            </button>
          </form>
          
          <div className={styles.brandingFooter}>
            <Sparkles size={11} />
            <span>AI responses are tailored to your live carbon assessment profile</span>
          </div>
        </footer>

      </div>
    </div>
  );
}
