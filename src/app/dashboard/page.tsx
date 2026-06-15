'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { 
  Zap, 
  Flame, 
  Award, 
  TrendingUp, 
  CheckCircle2, 
  Compass, 
  Leaf, 
  ArrowRight,
  ShieldCheck,
  Calendar
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import styles from './dashboard.module.css';

export default function DashboardPage() {
  const { user, assessment, challenges, completeChallenge } = useApp();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [insight, setInsight] = useState('Loading daily eco-insight...');

  // Check mounted state to prevent hydration errors with Recharts
  useEffect(() => {
    setMounted(true);
  }, []);

  // Redirect if not logged in
  useEffect(() => {
    if (mounted && !user) {
      router.push('/login');
    }
  }, [user, router, mounted]);

  // Generate a random daily eco insight on mount
  useEffect(() => {
    const insights = [
      "Replacing just one beef meal with chicken or beans weekly reduces your food emissions by 150 kg CO₂ annually.",
      "Vampire power: Unplugging idle microwave, TV, and charger units saves about 80 kWh ($55 value) of coal power yearly.",
      "Maintaining correct tire inflation improves fuel economy by 3%, avoiding 45 kg of carbon emissions per year.",
      "Washing clothes on cold (30°C) instead of hot uses 75% less electricity and preserves garment fibers.",
      "Avoid single-item online orders. Consolidating shopping deliveries saves packaging and transport delivery carbon."
    ];
    // Seed using user's streak or day to keep it stable per day
    const index = user ? (user.streak % insights.length) : 0;
    setInsight(insights[index]);
  }, [user]);

  if (!mounted || !user) return null;

  // If no assessment, redirect to welcome wizard
  if (!assessment) {
    return (
      <div className={styles.noAssessment}>
        <div className="glass-card" style={{ maxWidth: '500px', textAlign: 'center', padding: '40px' }}>
          <Leaf size={48} className={styles.pulseLeaf} />
          <h2 style={{ marginTop: '16px' }}>Welcome to EcoPilot AI!</h2>
          <p style={{ margin: '12px 0 24px 0', color: 'var(--text-secondary)' }}>
            To build your personal climate operating system and unlock your dashboard metrics, please complete your first footprint calculation.
          </p>
          <button onClick={() => router.push('/assessment')} className="btn-primary">
            Start Footprint Wizard <ArrowRight size={16} />
          </button>
        </div>
      </div>
    );
  }

  // 1. KPI cards data
  const kpiData = [
    { title: 'Carbon Score', value: `${assessment.score}/1000`, sub: assessment.category, icon: Zap, color: assessment.color },
    { title: 'Active Streak', value: `${user.streak} Days`, sub: `Longest: ${user.longestStreak || user.streak} days`, icon: Flame, color: '#F59E0B' },
    { title: 'Points Earned', value: `${user.xp} XP`, sub: `Level ${user.level}`, icon: Award, color: '#14B8A6' },
    { title: 'Global Rank', value: `#${user.communityRank}`, sub: 'Top 8% this month', icon: TrendingUp, color: '#A855F7' }
  ];

  // 2. Mock 30-day Trend Chart data
  // Show a score curve that rises slightly as streak/XP grows
  const trendData = Array.from({ length: 10 }).map((_, index) => {
    const baseScore = assessment.score - 40;
    const increment = Math.min(40, Math.floor((user.xp / 100) * 8) + index * 4);
    return {
      name: `Day ${index * 3 + 1}`,
      Score: Math.min(1000, baseScore + increment)
    };
  });

  // 3. Donut chart breakdown data
  const breakdownData = [
    { name: 'Transport', value: assessment.transport, color: '#14B8A6' },
    { name: 'Food', value: assessment.food, color: '#F59E0B' },
    { name: 'Energy', value: assessment.energy, color: '#22C55E' },
    { name: 'Shopping', value: assessment.shopping, color: '#A855F7' },
    { name: 'Travel', value: assessment.travel, color: '#EF4444' }
  ].filter(item => item.value > 0);

  // 4. Badges (Achievements)
  const badges = [
    { name: 'First Assessment', desc: 'Calculated annual footprint', unlocked: true, date: 'Unlocked', icon: ShieldCheck },
    { name: 'Streak Starter', desc: 'Reached a 3-day active streak', unlocked: user.streak >= 3, date: user.streak >= 3 ? 'Unlocked' : 'Locked', icon: Flame },
    { name: 'Carbon Cutter', desc: 'Saved first 50 kg of CO₂', unlocked: user.totalCO2Saved >= 50, date: user.totalCO2Saved >= 50 ? 'Unlocked' : 'Locked', icon: Leaf },
    { name: 'AI Apprentice', desc: 'Chatted with AI Climate Coach', unlocked: user.xp > 0, date: user.xp > 0 ? 'Unlocked' : 'Locked', icon: Compass },
    { name: 'Eco Pioneer', desc: 'Attained score of 800+', unlocked: assessment.score >= 800, date: assessment.score >= 800 ? 'Unlocked' : 'Locked', icon: Award }
  ];

  return (
    <div className={styles.dashboard}>
      <div className={styles.container}>
        
        <div className={styles.dashboardHeader}>
          <div>
            <h2 className={styles.welcomeTitle}>Welcome Back, {user.name}!</h2>
            <p className={styles.welcomeSub}>Here is your personal climate operating status today.</p>
          </div>
          <button onClick={() => router.push('/assessment')} className="btn-secondary" style={{ padding: '10px 20px', gap: '8px', fontSize: '14px' }}>
            <Leaf size={14} style={{ color: 'var(--primary-green)' }} /> Recalculate Footprint
          </button>
        </div>

        {/* ROW 1: KPI CARDS */}
        <div className={styles.kpiGrid}>
          {kpiData.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div key={kpi.title} className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                <div 
                  className={styles.kpiIconBox} 
                  style={{ backgroundColor: `${kpi.color}15`, color: kpi.color }}
                >
                  <Icon size={24} />
                </div>
                <div>
                  <p className={styles.kpiTitle}>{kpi.title}</p>
                  <h3 className={styles.kpiValue} style={{ color: kpi.title === 'Carbon Score' ? kpi.color : 'var(--text-primary)' }}>
                    {kpi.value}
                  </h3>
                  <span className={styles.kpiSub}>{kpi.sub}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* ROW 2: TREND CHART & AI INSIGHT */}
        <div className={styles.rowTwo}>
          {/* Trend Chart */}
          <div className={`${styles.trendCard} glass-card`}>
            <div className={styles.cardHeader}>
              <div>
                <h4>30-Day Improvement Trend</h4>
                <p>Track your score progress over time</p>
              </div>
              <Calendar size={18} className={styles.headerIcon} />
            </div>
            
            <div className={styles.chartWrapper}>
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="scoreGlow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--primary-green)" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="var(--primary-green)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" stroke="#6B7280" fontSize={11} tickLine={false} />
                  <YAxis domain={[0, 1000]} stroke="#6B7280" fontSize={11} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#111827', 
                      borderColor: 'rgba(255, 255, 255, 0.08)',
                      borderRadius: '8px',
                      color: '#F9FAFB'
                    }} 
                  />
                  <Area 
                    type="monotone" 
                    dataKey="Score" 
                    stroke="var(--primary-green)" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#scoreGlow)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* AI Insight Card */}
          <div className={`${styles.insightCard} glass-card`}>
            <div className={styles.aiBadge}>
              <Compass size={14} /> <span>Gemini Daily Tip</span>
            </div>
            <h4>Insight of the Day</h4>
            <blockquote className={styles.quote}>
              "{insight}"
            </blockquote>
            <p className={styles.insightFooter}>
              Streak active: <strong>{user.streak} days</strong>. Take action today to increase your score!
            </p>
            <button onClick={() => router.push('/coach')} className="btn-secondary" style={{ marginTop: 'auto', width: '100%', fontSize: '13px' }}>
              Ask Coach for Details
            </button>
          </div>
        </div>

        {/* ROW 3: DONUT & ACTIVE CHALLENGES */}
        <div className={styles.rowThree}>
          {/* Emissions breakdown Donut */}
          <div className={`${styles.donutCard} glass-card`}>
            <h4>Emissions Breakdown</h4>
            <div className={styles.chartWrapper} style={{ height: '200px', position: 'relative', display: 'flex', justifyContent: 'center' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={breakdownData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {breakdownData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: any) => [`${Number(value || 0).toLocaleString()} kg`, 'Emissions']}
                    contentStyle={{ 
                      backgroundColor: '#111827', 
                      borderColor: 'rgba(255, 255, 255, 0.08)',
                      color: '#F9FAFB'
                    }} 
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className={styles.donutCenterText}>
                <h4>{(assessment.total / 1000).toFixed(1)}t</h4>
                <p>CO₂ Total</p>
              </div>
            </div>

            {/* Donut Legend */}
            <div className={styles.legendGrid}>
              {breakdownData.map((item) => (
                <div key={item.name} className={styles.legendItem}>
                  <div className={styles.legendDot} style={{ backgroundColor: item.color }}></div>
                  <span className={styles.legendName}>{item.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Active Challenges list */}
          <div className={`${styles.challengesCard} glass-card`}>
            <div className={styles.cardHeader}>
              <div>
                <h4>Weekly Active Challenges</h4>
                <p>Complete these tasks to increase your streak and earn points</p>
              </div>
              <button onClick={() => router.push('/challenges')} className={styles.viewAllBtn}>
                View All
              </button>
            </div>

            <div className={styles.challengesList}>
              {challenges.slice(0, 3).map((chall) => (
                <div key={chall.id} className={styles.challengeItem}>
                  <div className={styles.challDetails}>
                    <div className={styles.challMeta}>
                      <span className={styles.challCategory}>{chall.category.toUpperCase()}</span>
                      <span 
                        className={styles.difficultyTag}
                        style={{
                          backgroundColor: 
                            chall.difficulty === 'Easy' ? 'rgba(34,197,94,0.15)' : 
                            chall.difficulty === 'Medium' ? 'rgba(245,158,11,0.15)' : 'rgba(239,68,68,0.15)',
                          color: 
                            chall.difficulty === 'Easy' ? 'var(--primary-green)' : 
                            chall.difficulty === 'Medium' ? 'var(--warning)' : 'var(--error)'
                        }}
                      >
                        {chall.difficulty}
                      </span>
                    </div>
                    <h5 className={styles.challTitle}>{chall.title}</h5>
                    <p className={styles.challDesc}>{chall.description}</p>
                    
                    <div className={styles.challFoot}>
                      <span className={styles.challSavings}>🌳 Saves {chall.estimatedCO2SavedKg} kg CO₂</span>
                      <span className={styles.challXp}>⭐ +{chall.xpReward} XP</span>
                    </div>
                  </div>

                  <div className={styles.challAction}>
                    {chall.status === 'completed' ? (
                      <div className={styles.completedState}>
                        <CheckCircle2 size={20} className={styles.checkIcon} />
                        <span>Done</span>
                      </div>
                    ) : (
                      <button 
                        onClick={() => completeChallenge(chall.id)}
                        className={styles.completeBtn}
                      >
                        Log Completion
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ROW 4: ACHIEVEMENTS STRIP */}
        <div className={`${styles.achievementsStrip} glass-card`}>
          <h4>Achievements & Badge Vault</h4>
          <div className={styles.badgesList}>
            {badges.map((badge) => {
              const Icon = badge.icon as any;
              return (
                <div 
                  key={badge.name} 
                  className={`${styles.badgeCard} ${badge.unlocked ? styles.badgeUnlocked : styles.badgeLocked}`}
                >
                  <div className={styles.badgeIconWrapper}>
                    <Icon size={24} />
                  </div>
                  <div className={styles.badgeText}>
                    <h5>{badge.name}</h5>
                    <p>{badge.desc}</p>
                    <span className={styles.badgeUnlockDate}>{badge.date}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
