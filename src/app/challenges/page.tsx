'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { 
  Trophy, 
  Clock, 
  CheckCircle2, 
  Zap, 
  Flame, 
  Compass, 
  RefreshCw,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import styles from './challenges.module.css';

export default function ChallengesPage() {
  const { user, assessment, challenges, acceptChallenge, completeChallenge, resetChallenges, isLoading } = useApp();
  const router = useRouter();
  
  const [countdown, setCountdown] = useState({ days: 6, hours: 9, minutes: 22, seconds: 15 });
  const [refreshLoading, setRefreshLoading] = useState(false);

  // Redirect if not logged in
  useEffect(() => {
    if (!user) {
      router.push('/login');
    }
  }, [user, router]);

  // Simulate weekly midnight countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        } else if (prev.days > 0) {
          return { ...prev, days: prev.days - 1, hours: 23, minutes: 59, seconds: 59 };
        }
        return { days: 6, hours: 23, minutes: 59, seconds: 59 }; // reset
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleRefresh = async () => {
    try {
      setRefreshLoading(true);
      await resetChallenges();
    } catch (e) {
      console.error(e);
    } finally {
      setRefreshLoading(false);
    }
  };

  if (!user) return null;

  if (!assessment) {
    return (
      <div className={styles.noAssessment}>
        <div className="glass-card" style={{ maxWidth: '500px', textAlign: 'center', padding: '40px' }}>
          <AlertCircle size={48} className={styles.warningIcon} />
          <h2 style={{ marginTop: '16px' }}>Assess Your Footprint First</h2>
          <p style={{ margin: '12px 0 24px 0', color: 'var(--text-secondary)' }}>
            To generate weekly missions tailored to your lifestyle, complete your carbon calculation.
          </p>
          <button onClick={() => router.push('/assessment')} className="btn-primary">
            Start Footprint Wizard
          </button>
        </div>
      </div>
    );
  }

  // Group challenges by status
  const activeChallenges = challenges.filter(c => c.status !== 'completed');
  const completedChallenges = challenges.filter(c => c.status === 'completed');

  return (
    <div className={styles.challengesPage}>
      <div className={styles.container}>
        
        {/* Header */}
        <div className={styles.pageHeader}>
          <div>
            <h2>Weekly Climate Missions</h2>
            <p>Earn XP points and lower your carbon score by completing challenges.</p>
          </div>
          
          {/* Countdown timer */}
          <div className={`${styles.timerCard} glass-card`}>
            <Clock className={styles.clockIcon} size={20} />
            <div className={styles.timerContent}>
              <p>Missions Reset In</p>
              <div className={styles.timerDigits}>
                <span>{countdown.days}d</span>
                <span>{countdown.hours}h</span>
                <span>{countdown.minutes}m</span>
                <span>{countdown.seconds}s</span>
              </div>
            </div>
          </div>
        </div>

        {/* Info Banner */}
        <div className={`${styles.infoBanner} glass-card`}>
          <Flame size={20} className={styles.streakIcon} />
          <div>
            <strong>Current Active Streak: {user.streak} Days</strong>
            <p>Make sure to complete at least one challenge before Sunday midnight to prevent your streak from resetting!</p>
          </div>
          
          <button 
            onClick={handleRefresh} 
            disabled={refreshLoading || isLoading} 
            className="btn-secondary"
            style={{ marginLeft: 'auto', gap: '8px', fontSize: '13px' }}
          >
            <RefreshCw size={14} className={refreshLoading ? styles.spinIcon : ''} />
            <span>Regenerate via Gemini</span>
          </button>
        </div>

        {/* ACTIVE MISSIONS SECTION */}
        <div className={styles.section}>
          <h3>Active Missions ({activeChallenges.length})</h3>
          
          {activeChallenges.length === 0 ? (
            <div className={`${styles.emptyCard} glass-card`}>
              <CheckCircle2 size={32} className={styles.successIcon} />
              <h4>All weekly challenges completed!</h4>
              <p>Great job! You have maximized your XP gains for the week. Click "Regenerate" above to request more from Gemini.</p>
            </div>
          ) : (
            <div className={styles.grid}>
              {activeChallenges.map((chall) => (
                <div key={chall.id} className={`${styles.challCard} glass-card`}>
                  <div className={styles.challHeader}>
                    <span className={styles.categoryBadge}>{chall.category.toUpperCase()}</span>
                    <span 
                      className={styles.difficultyBadge}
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
                  
                  <h4 className={styles.challTitle}>{chall.title}</h4>
                  <p className={styles.challDesc}>{chall.description}</p>
                  
                  <div className={styles.challStats}>
                    <div className={styles.statCol}>
                      <span>Estimated Saving</span>
                      <strong>🌱 {chall.estimatedCO2SavedKg} kg CO₂</strong>
                    </div>
                    <div className={styles.statCol}>
                      <span>Reward</span>
                      <strong>⭐ +{chall.xpReward} XP</strong>
                    </div>
                  </div>

                  {chall.status === 'accepted' ? (
                    <button 
                      onClick={() => acceptChallenge(chall.id)}
                      className="btn-secondary"
                      style={{ width: '100%', marginTop: '16px' }}
                    >
                      Accept Challenge
                    </button>
                  ) : (
                    <div className={styles.activeActions}>
                      <div className={styles.progressBarWrapper}>
                        <div className={styles.progressLabel}>
                          <span>Task Progress</span>
                          <span>In Progress</span>
                        </div>
                        <div className={styles.progressTrack}>
                          <div className={styles.progressFill} style={{ width: '50%' }}></div>
                        </div>
                      </div>
                      <button 
                        onClick={() => completeChallenge(chall.id)}
                        className="btn-primary"
                        style={{ width: '100%', marginTop: '12px' }}
                      >
                        Complete Mission
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* COMPLETED MISSIONS SECTION */}
        {completedChallenges.length > 0 && (
          <div className={styles.section} style={{ marginTop: '48px' }}>
            <h3>Completed Missions ({completedChallenges.length})</h3>
            <div className={styles.grid}>
              {completedChallenges.map((chall) => (
                <div key={chall.id} className={`${styles.challCard} ${styles.completedChallCard} glass-card`}>
                  <div className={styles.challHeader}>
                    <span className={styles.categoryBadge}>{chall.category.toUpperCase()}</span>
                    <span className={styles.difficultyBadge}>{chall.difficulty}</span>
                  </div>
                  
                  <h4 className={styles.challTitle}>{chall.title}</h4>
                  <p className={styles.challDesc}>{chall.description}</p>
                  
                  <div className={styles.challStats}>
                    <div className={styles.statCol}>
                      <span>Saved</span>
                      <strong>🌱 {chall.estimatedCO2SavedKg} kg CO₂</strong>
                    </div>
                    <div className={styles.statCol}>
                      <span>Earned</span>
                      <strong>⭐ +{chall.xpReward} XP</strong>
                    </div>
                  </div>

                  <div className={styles.completedBadge}>
                    <CheckCircle2 size={16} /> Completed ✓
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
