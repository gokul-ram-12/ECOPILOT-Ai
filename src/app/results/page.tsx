'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { 
  Zap, 
  Leaf, 
  ArrowRight, 
  Share2, 
  Activity, 
  CheckCircle2, 
  RefreshCw,
  Compass
} from 'lucide-react';
import styles from './results.module.css';

export default function ResultsPage() {
  const { user, assessment } = useApp();
  const router = useRouter();
  
  const [report, setReport] = useState<any>(null);
  const [reportLoading, setReportLoading] = useState(true);
  const [animatedScore, setAnimatedScore] = useState(0);
  const [displayedSummary, setDisplayedSummary] = useState('');
  const [displayedActions, setDisplayedActions] = useState<string[]>([]);
  
  const summaryTimerRef = useRef<any>(null);
  const actionTimerRef = useRef<any>(null);
  
  // Redirect if no assessment exists
  useEffect(() => {
    if (!user) {
      router.push('/login');
    } else if (!assessment) {
      router.push('/assessment');
    }
  }, [user, assessment, router]);

  // Score Count-Up Animation
  useEffect(() => {
    if (!assessment) return;
    const duration = 1500; // 1.5 seconds
    const target = assessment.score;
    const stepTime = Math.max(Math.floor(duration / target), 15);
    
    let current = 0;
    const timer = setInterval(() => {
      current += Math.max(Math.ceil(target / 60), 1);
      if (current >= target) {
        setAnimatedScore(target);
        clearInterval(timer);
      } else {
        setAnimatedScore(current);
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [assessment]);

  // Load and Stream Gemini Report
  useEffect(() => {
    const fetchReport = async () => {
      if (!user || !assessment) return;
      try {
        setReportLoading(true);
        const breakdown = {
          transport: assessment.transport,
          food: assessment.food,
          energy: assessment.energy,
          shopping: assessment.shopping,
          travel: assessment.travel
        };
        const topCategory = Object.entries(breakdown).sort((a, b) => b[1] - a[1])[0][0];

        const res = await fetch('/api/generate-report', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: user.name,
            totalCO2Kg: assessment.total,
            score: assessment.score,
            breakdown,
            topCategory,
            streak: user.streak,
            level: user.level
          })
        });

        const data = await res.json();
        if (data.success && data.report) {
          setReport(data.report);
          streamText(data.report);
        }
      } catch (err) {
        console.error('Failed to load AI climate report:', err);
      } finally {
        setReportLoading(false);
      }
    };

    fetchReport();

    return () => {
      if (summaryTimerRef.current) clearInterval(summaryTimerRef.current);
      if (actionTimerRef.current) clearInterval(actionTimerRef.current);
    };
  }, [user, assessment]);

  const streamText = (reportData: { summary: string; recommendations: string[]; topSources?: string[] }) => {
    // Clear any previous running timers
    if (summaryTimerRef.current) clearInterval(summaryTimerRef.current);
    if (actionTimerRef.current) clearInterval(actionTimerRef.current);

    setDisplayedSummary('');
    setDisplayedActions([]);

    // Stream Summary
    const summaryText = reportData.summary || '';
    let summaryIndex = 0;
    summaryTimerRef.current = setInterval(() => {
      setDisplayedSummary((prev) => prev + (summaryText[summaryIndex] || ''));
      summaryIndex++;
      if (summaryIndex >= summaryText.length) {
        if (summaryTimerRef.current) clearInterval(summaryTimerRef.current);
        
        // After summary finishes, display actions one by one
        const actions = reportData.recommendations || [];
        let actionIndex = 0;
        actionTimerRef.current = setInterval(() => {
          if (actionIndex < actions.length) {
            setDisplayedActions((prev) => [...prev, actions[actionIndex]]);
            actionIndex++;
          } else {
            if (actionTimerRef.current) clearInterval(actionTimerRef.current);
          }
        }, 300);
      }
    }, 15);
  };

  if (!user || !assessment) return null;

  const breakdown = [
    { name: 'Transport', value: assessment.transport, color: '#14B8A6' },
    { name: 'Food', value: assessment.food, color: '#F59E0B' },
    { name: 'Home Energy', value: assessment.energy, color: '#22C55E' },
    { name: 'Shopping', value: assessment.shopping, color: '#A855F7' },
    { name: 'Travel / Flights', value: assessment.travel, color: '#EF4444' }
  ];

  // Calculate India/Global averages comparison
  // Avg Indian emission is ~1,900 kg CO2. Global average is ~4,700 kg CO2.
  const avgComparison = Math.round(((assessment.total - 1900) / 1900) * 100);
  const comparisonText = avgComparison > 0 
    ? `Your footprint is ${avgComparison}% higher than the Indian national average (1,900 kg CO₂/year).`
    : `Your footprint is ${Math.abs(avgComparison)}% lower than the Indian national average (1,900 kg CO₂/year).`;

  // Circular gauge calculations
  const strokeDashoffset = 502 - (animatedScore / 1000) * 502;

  return (
    <div className={styles.results}>
      <div className={styles.container}>
        
        <div className={styles.header}>
          <h2>Assessment Complete!</h2>
          <p>We've calculated your climate footprint and generated your climate score.</p>
        </div>

        <div className={styles.grid}>
          
          {/* Left panel: Score Circle & Category comparisons */}
          <div className={styles.visualPanel}>
            <div className={`${styles.scoreCard} glass-card`}>
              <h3>Your Climate Score</h3>
              <div className={styles.circleContainer}>
                <svg width="220" height="220" viewBox="0 0 220 220">
                  <circle cx="110" cy="110" r="80" className={styles.track} />
                  <circle 
                    cx="110" 
                    cy="110" 
                    r="80" 
                    className={styles.fill} 
                    style={{
                      strokeDashoffset,
                      stroke: assessment.color
                    }}
                  />
                </svg>
                <div className={styles.scoreText}>
                  <span className={styles.scoreNumber}>{animatedScore}</span>
                  <span className={styles.scoreTotal}>/ 1000</span>
                </div>
              </div>
              
              <div className={styles.categoryBadge} style={{ background: `${assessment.color}20`, color: assessment.color }}>
                {assessment.badge} {assessment.category}
              </div>

              <div className={styles.totalFootprint}>
                <p>Annual Footprint</p>
                <h4>{(assessment.total / 1000).toFixed(2)} tonnes CO₂</h4>
              </div>
            </div>

            <div className={`${styles.comparisonCard} glass-card`}>
              <Activity className={styles.iconTeal} />
              <h4>Comparison vs Averages</h4>
              <p className={styles.comparisonDesc}>{comparisonText}</p>
              <div className={styles.comparisonBarWrapper}>
                <div className={styles.compRow}>
                  <span>You</span>
                  <div className={styles.compBarOuter}>
                    <div 
                      className={styles.compBarInner} 
                      style={{ 
                        width: `${Math.min(100, (assessment.total / 10000) * 100)}%`,
                        background: assessment.color 
                      }}
                    ></div>
                  </div>
                  <span>{(assessment.total / 1000).toFixed(1)} t</span>
                </div>
                
                <div className={styles.compRow}>
                  <span>India Avg</span>
                  <div className={styles.compBarOuter}>
                    <div className={styles.compBarInner} style={{ width: '19%', background: '#9CA3AF' }}></div>
                  </div>
                  <span>1.9 t</span>
                </div>

                <div className={styles.compRow}>
                  <span>Global Avg</span>
                  <div className={styles.compBarOuter}>
                    <div className={styles.compBarInner} style={{ width: '47%', background: '#9CA3AF' }}></div>
                  </div>
                  <span>4.7 t</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right panel: Category breakdown & AI report */}
          <div className={styles.detailsPanel}>
            <div className={`${styles.breakdownCard} glass-card`}>
              <h4>Category Breakdown</h4>
              <div className={styles.breakdownList}>
                {breakdown.map((item) => {
                  const percent = assessment.total > 0 ? (item.value / assessment.total) * 100 : 0;
                  return (
                    <div key={item.name} className={styles.breakdownRow}>
                      <div className={styles.rowLabel}>
                        <span>{item.name}</span>
                        <span>{item.value.toLocaleString()} kg CO₂</span>
                      </div>
                      <div className={styles.barOuter}>
                        <div 
                          className={styles.barInner} 
                          style={{ 
                            width: `${percent}%`, 
                            backgroundColor: item.color 
                          }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* AI climate report card */}
            <div className={`${styles.aiReportCard} glass-card`}>
              <div className={styles.aiHeader}>
                <div className={styles.aiLogo}>
                  <Compass size={18} className={styles.aiIcon} />
                  <span>Gemini Climate Report</span>
                </div>
                {reportLoading && <RefreshCw className={styles.spinIcon} size={16} />}
              </div>

              {reportLoading && !report ? (
                <div className={styles.skeleton}>
                  <div className={styles.skeletonLine} style={{ width: '90%' }}></div>
                  <div className={styles.skeletonLine} style={{ width: '75%' }}></div>
                  <div className={styles.skeletonLine} style={{ width: '85%' }}></div>
                  <div className={styles.skeletonLine} style={{ width: '40%' }}></div>
                </div>
              ) : (
                <div className={styles.reportContent}>
                  <p className={styles.summaryText}>{displayedSummary}</p>
                  
                  {displayedActions.length > 0 && (
                    <div className={styles.recommendationsList}>
                      <h5>Top AI Reduction Actions</h5>
                      {displayedActions.map((action, i) => (
                        <div key={i} className={`${styles.actionItem} animate-fade-in-up`}>
                          <CheckCircle2 size={16} className={styles.actionIcon} />
                          <span>{action}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {displayedActions.length === report?.recommendations?.length && report?.motivationalClose && (
                    <p className={styles.closingText}>
                      <em>{report.motivationalClose}</em>
                    </p>
                  )}
                </div>
              )}
            </div>

          </div>

        </div>

        {/* CTA Banner */}
        <div className={styles.ctaWrapper}>
          <button 
            onClick={() => router.push('/dashboard')} 
            className="btn-primary" 
            style={{ padding: '16px 36px', fontSize: '18px' }}
          >
            Go to My Dashboard <ArrowRight size={20} />
          </button>
        </div>

      </div>
    </div>
  );
}
