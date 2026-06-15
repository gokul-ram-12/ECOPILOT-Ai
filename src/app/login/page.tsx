'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { Leaf, Mail, User as UserIcon, ArrowRight, Zap, CheckCircle2 } from 'lucide-react';
import styles from './login.module.css';

function LoginContent() {
  const { user, login } = useApp();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [activeTab, setActiveTab] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  // Handle URL tabs (e.g. /login?tab=signup)
  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab === 'signup') {
      setActiveTab('signup');
    }
  }, [searchParams]);

  // Redirect if logged in
  useEffect(() => {
    if (user) {
      // If user has assessment, go to dashboard, else go to assessment
      const hasAssessment = localStorage.getItem('ecopilot_assessments');
      const parsed = hasAssessment ? JSON.parse(hasAssessment) : [];
      const hasUserAssessment = (parsed as { userId: string }[]).some((a) => a.userId === user.uid);
      
      if (hasUserAssessment) {
        router.push('/dashboard');
      } else {
        router.push('/assessment');
      }
    }
  }, [user, router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Email is required');
      return;
    }
    if (activeTab === 'signup' && !name) {
      setError('Name is required');
      return;
    }

    login(email, name);
  };

  const handlePersonaSelect = (emailStr: string, nameStr: string) => {
    login(emailStr, nameStr);
  };

  const personas = [
    {
      name: 'Priya Patel',
      role: 'Priya (21) — Student Persona',
      context: 'College student, limited budget, uses public transport.',
      email: 'priya@edu.in',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Priya',
      focus: 'Budget-aware, simple guidance, public transit tips.'
    },
    {
      name: 'Rahul Sharma',
      role: 'Rahul (34) — Busy Professional',
      context: 'Tech leader, owns petrol car, travels frequently.',
      email: 'rahul@tech.com',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Rahul',
      focus: 'Dashboard statistics, impact charts, energy savings.'
    },
    {
      name: 'Meera Nair',
      role: 'Meera (28) — Eco Enthusiast',
      context: 'Already conscious, vegetarian, tracks food waste.',
      email: 'meera@earth.org',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Meera',
      focus: 'Deep insights, carbon calculator, community rankings.'
    }
  ];

  return (
    <div className={styles.loginPage}>
      <div className={styles.loginContainer}>
        {/* Left column: Persona select */}
        <div className={styles.personaPanel}>
          <h2>Select a Persona for Instant Demo</h2>
          <p className={styles.subtext}>
            Skip configuration by logging in as one of our predefined user profiles to explore filled dashboards, assessments, and historical trends:
          </p>
          <div className={styles.personasList}>
            {personas.map((p) => (
              <div 
                key={p.email} 
                className={`${styles.personaCard} glass-card`}
                onClick={() => handlePersonaSelect(p.email, p.name)}
              >
                <img src={p.avatar} alt={p.name} className={styles.personaAvatar} />
                <div className={styles.personaDetails}>
                  <h4>{p.role}</h4>
                  <p className={styles.personaContext}>{p.context}</p>
                  <div className={styles.personaFocus}>
                    <Zap size={12} className={styles.zapIcon} /> {p.focus}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right column: Form login */}
        <div className={`${styles.formPanel} glass-card`}>
          <div className={styles.brand}>
            <Leaf className={styles.leafIcon} size={32} />
            <h2>EcoPilot AI</h2>
            <p>Your Personal Climate Operating System</p>
          </div>

          <div className={styles.tabHeader}>
            <button 
              type="button"
              className={`${styles.tabBtn} ${activeTab === 'login' ? styles.activeTab : ''}`}
              onClick={() => { setActiveTab('login'); setError(''); }}
            >
              Sign In
            </button>
            <button 
              type="button"
              className={`${styles.tabBtn} ${activeTab === 'signup' ? styles.activeTab : ''}`}
              onClick={() => { setActiveTab('signup'); setError(''); }}
            >
              Create Account
            </button>
          </div>

          {error && <div className={styles.errorMsg}>{error}</div>}

          <form onSubmit={handleSubmit} className={styles.form}>
            {activeTab === 'signup' && (
              <div className={styles.inputGroup}>
                <label htmlFor="name">Full Name</label>
                <div className={styles.inputWrapper}>
                  <UserIcon className={styles.inputIcon} size={18} />
                  <input 
                    type="text" 
                    id="name" 
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              </div>
            )}

            <div className={styles.inputGroup}>
              <label htmlFor="email">Email Address</label>
              <div className={styles.inputWrapper}>
                <Mail className={styles.inputIcon} size={18} />
                <input 
                  type="email" 
                  id="email" 
                  placeholder="name@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '12px' }}>
              {activeTab === 'login' ? 'Sign In' : 'Create Account'} <ArrowRight size={18} />
            </button>
          </form>

          <div className={styles.footerNote}>
            <CheckCircle2 size={14} className={styles.successIcon} />
            <span>Secure passwordless demo authentication enabled</span>
          </div>
        </div>
      </div>
    </div>
  );
}

import { Suspense } from 'react';

export default function LoginPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9CA3AF' }}>Loading EcoPilot Authentication...</div>}>
      <LoginContent />
    </Suspense>
  );
}
