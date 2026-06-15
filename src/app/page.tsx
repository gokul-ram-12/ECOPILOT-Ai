'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { 
  Leaf, 
  ArrowRight, 
  ShieldAlert, 
  BarChart3, 
  Zap, 
  CheckCircle2, 
  Compass, 
  Sliders, 
  MessageSquare,
  Users,
  Award
} from 'lucide-react';
import styles from './page.module.css';

export default function LandingPage() {
  const { user, communityStats } = useApp();
  const router = useRouter();

  const handleCTA = () => {
    if (user) {
      router.push('/dashboard');
    } else {
      router.push('/login?tab=signup');
    }
  };

  return (
    <div className={styles.landing}>
      {/* HERO SECTION */}
      <section className={styles.heroSection}>
        <div className={styles.heroContainer}>
          <div className={styles.heroContent}>
            <div className={styles.badge}>
              <Leaf size={16} /> AI-Powered Carbon Tracker
            </div>
            <h1 className={styles.h1}>
              Your Personal <br />
              <span className={styles.gradientText}>Climate Operating System</span>
            </h1>
            <p className={styles.heroSubtext}>
              EcoPilot AI transforms carbon awareness from a one-time calculation into a continuous, AI-powered behavior change journey. Analyze, simulate, and reduce your footprint with a daily gamified climate coach.
            </p>
            <div className={styles.ctaGroup}>
              <Link href="/assessment" className="btn-primary" style={{ padding: '16px 32px', fontSize: '18px' }}>
                Calculate My Footprint <ArrowRight size={20} />
              </Link>
              <button onClick={handleCTA} className="btn-secondary" style={{ padding: '16px 32px', fontSize: '18px' }}>
                Join the Platform
              </button>
            </div>
          </div>
          
          <div className={styles.heroVisual}>
            <div className={`${styles.gaugePreview} glass-card animate-glow`}>
              <div className={styles.gaugeHeader}>
                <Leaf className={styles.leafGlow} />
                <span>Emissions Status</span>
              </div>
              <div className={styles.gaugeCircle}>
                <svg width="200" height="200" viewBox="0 0 200 200">
                  <circle cx="100" cy="100" r="80" className={styles.gaugeTrack} />
                  <circle cx="100" cy="100" r="80" className={styles.gaugeFill} />
                </svg>
                <div className={styles.gaugeValue}>
                  <h2>420</h2>
                  <p>Score (0-1000)</p>
                </div>
              </div>
              <div className={styles.gaugeFooter}>
                <span className={styles.badgeConscious}>🌱 Climate Conscious</span>
                <p>Top category: <strong>Transport</strong></p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PROBLEM SECTION */}
      <section className={styles.problemSection}>
        <div className={styles.sectionHeader}>
          <h2>The Climate Crisis Is Personal</h2>
          <p>Awareness is the first step, but action is what saves our future.</p>
        </div>
        <div className={styles.statsGrid}>
          <div className="glass-card">
            <h3 className={styles.statNumber}>15.2 t</h3>
            <p className={styles.statLabel}>Average Personal Emissions (US)</p>
            <span className={styles.statSub}>Over 7x the sustainable limit.</span>
          </div>
          <div className="glass-card">
            <h3 className={styles.statNumber}>80%</h3>
            <p className={styles.statLabel}>Dropoff on Carbon Tools</p>
            <span className={styles.statSub}>Users calculate once and never return.</span>
          </div>
          <div className="glass-card">
            <h3 className={styles.statNumber}>2.1 B</h3>
            <p className={styles.statLabel}>Concerned Individuals</p>
            <span className={styles.statSub}>Active citizens waiting for an actionable tool.</span>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className={styles.howItWorks}>
        <div className={styles.sectionHeader}>
          <h2>How It Works</h2>
          <p>Four simple steps to transform your climate impact.</p>
        </div>
        <div className={styles.stepsFlow}>
          <div className={styles.stepCard}>
            <div className={styles.stepNum}>01</div>
            <h4>Assess</h4>
            <p>Complete a 5-step guided lifestyle wizard across Transport, Food, Energy, and Shopping.</p>
          </div>
          <div className={styles.stepCard}>
            <div className={styles.stepNum}>02</div>
            <h4>Analyze</h4>
            <p>Gemini 2.5 Flash details your emissions breakdown and outputs budget-aware reduction tips.</p>
          </div>
          <div className={styles.stepCard}>
            <div className={styles.stepNum}>03</div>
            <h4>Act</h4>
            <p>Receive weekly gamified challenges tailored to your profile. Complete tasks and gain XP.</p>
          </div>
          <div className={styles.stepCard}>
            <div className={styles.stepNum}>04</div>
            <h4>Track</h4>
            <p>Use our interactive simulator to project emissions changes over 1, 5, and 10 years.</p>
          </div>
        </div>
      </section>

      {/* FEATURES GRID */}
      <section className={styles.featuresSection}>
        <div className={styles.sectionHeader}>
          <h2>Engineered for Action</h2>
          <p>Everything you need in a single platform, powered by generative AI.</p>
        </div>
        <div className={styles.featuresGrid}>
          <div className="glass-card">
            <Compass className={styles.featIcon} size={32} />
            <h3>Guided Assessment</h3>
            <p>5-step intuitive wizard to catalog and calculate your carbon footprint using regional average factors.</p>
          </div>
          <div className="glass-card">
            <Zap className={styles.featIcon} size={32} />
            <h3>AI Climate Report</h3>
            <p>Instant personalized report streaming from Gemini 2.5 Flash showing custom actionable opportunities.</p>
          </div>
          <div className="glass-card">
            <BarChart3 className={styles.featIcon} size={32} />
            <h3>Live Dashboard</h3>
            <p>Sleek dark interface containing KPI cards, 30-day improvements, and active mission listings.</p>
          </div>
          <div className="glass-card">
            <Award className={styles.featIcon} size={32} />
            <h3>Gamified Streak Missions</h3>
            <p>Accept weekly challenges, log completions, earn badges, and build sustainable habits.</p>
          </div>
          <div className="glass-card">
            <Sliders className={styles.featIcon} size={32} />
            <h3>Interactive Simulator</h3>
            <p>Move sliders and see live calculations of avoided flights, trees planted, and multi-year projection charts.</p>
          </div>
          <div className="glass-card">
            <MessageSquare className={styles.featIcon} size={32} />
            <h3>AI Climate Coach</h3>
            <p>A context-aware, persistent conversational partner available 24/7 to solve your sustainability questions.</p>
          </div>
        </div>
      </section>

      {/* AI COACH DEMO */}
      <section className={styles.coachDemoSection}>
        <div className={styles.heroContainer}>
          <div className={styles.heroContent}>
            <h2>Talk to Your Climate Coach</h2>
            <p style={{ margin: '16px 0 24px 0', color: 'var(--text-secondary)' }}>
              Got questions about solar panel setup? Want to know the CO₂ impact of a domestic flight vs driving? Ask EcoPilot Coach. It remembers your current score and helps you discover next actions.
            </p>
            <div className={styles.bullets}>
              <div className={styles.bulletItem}>
                <CheckCircle2 className={styles.checkIcon} />
                <span>Answers natural language questions instantly</span>
              </div>
              <div className={styles.bulletItem}>
                <CheckCircle2 className={styles.checkIcon} />
                <span>Refers to your active goals and streaks</span>
              </div>
              <div className={styles.bulletItem}>
                <CheckCircle2 className={styles.checkIcon} />
                <span>Adapts tone from beginner to eco-enthusiast</span>
              </div>
            </div>
          </div>
          <div className={styles.heroVisual}>
            <div className="glass-card" style={{ width: '100%', padding: '20px' }}>
              <div className={styles.chatHeader}>
                <div className={styles.greenDot}></div>
                <span>EcoPilot Coach (Gemini Powered)</span>
              </div>
              <div className={styles.chatArea}>
                <div className={styles.chatBubbleUser}>
                  How can I reduce my transportation emissions? I drive 30 km daily.
                </div>
                <div className={styles.chatBubbleCoach}>
                  Hi Priya! Since your transport emissions contribute 1,533 kg of CO₂ annually, here are a few targeted tips:
                  <br /><br />
                  1. <strong>Carpooling</strong>: Sharing your ride just 2 days a week cuts transport emissions by ~28%.
                  <br />
                  2. <strong>Smooth Driving</strong>: Avoiding rapid acceleration saves up to 15% fuel.
                  <br />
                  3. <strong>Tire Pressure</strong>: Underinflated tires increase fuel drag.
                </div>
              </div>
              <div className={styles.chatInputMock}>
                <span>Ask about your energy usage...</span>
                <button className={styles.sendMock}>Send</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* COMMUNITY COUNTER */}
      <section className={styles.communityStatsSection}>
        <div className="glass-card" style={{ textAlign: 'center', background: 'linear-gradient(135deg, rgba(34,197,94,0.05) 0%, rgba(20,184,166,0.05) 100%)' }}>
          <Users size={48} className={styles.leafIcon} style={{ margin: '0 auto 16px auto' }} />
          <h2>The Collective Power of EcoPilot</h2>
          <p style={{ margin: '8px 0 24px 0', color: 'var(--text-secondary)' }}>Real-time aggregated impact of all active climate operators.</p>
          <div className={styles.counterRow}>
            <div>
              <h3>{communityStats.totalUsers.toLocaleString()}</h3>
              <p>Active Users</p>
            </div>
            <div>
              <h3>{(communityStats.totalCO2SavedKg / 1000).toFixed(1)} t</h3>
              <p>Total CO₂ Saved</p>
            </div>
            <div>
              <h3>{communityStats.totalChallengesCompleted.toLocaleString()}</h3>
              <p>Missions Accomplished</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className={styles.ctaBanner}>
        <div className={styles.ctaGlow}></div>
        <h2>Ready to take the pilot seat?</h2>
        <p>Join thousands of users tracking and optimizing their footprints daily.</p>
        <button onClick={handleCTA} className="btn-primary" style={{ padding: '16px 32px', fontSize: '18px', marginTop: '24px' }}>
          Get Started Now <ArrowRight size={20} />
        </button>
      </section>

      {/* FOOTER */}
      <footer className={styles.footer}>
        <div className={styles.footerContainer}>
          <div className={styles.footerBrand}>
            <div className={styles.logo}>
              <Leaf className={styles.leafIcon} size={24} />
              <span className={styles.logoText} style={{ fontSize: '18px' }}>EcoPilot <span className={styles.aiTag}>AI</span></span>
            </div>
            <p>Your Personal Climate Operating System</p>
          </div>
          <div className={styles.footerLinks}>
            <div>
              <h4>Stack</h4>
              <p>Next.js 14 · Firebase · Gemini 2.5</p>
            </div>
            <div>
              <h4>Compliance</h4>
              <p>WCAG 2.1 AA Compliant</p>
            </div>
          </div>
        </div>
        <div className={styles.footerCopyright}>
          © 2026 EcoPilot AI. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
