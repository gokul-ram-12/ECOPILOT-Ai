'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { mockDb } from '@/lib/firebase';
import { Users, Trophy, Award, Sparkles, Activity } from 'lucide-react';
import styles from './community.module.css';

export default function CommunityPage() {
  const { user, assessment, communityStats } = useApp();
  const router = useRouter();

  // Redirect if not logged in
  useEffect(() => {
    if (!user) {
      router.push('/login');
    }
  }, [user, router]);

  if (!user) return null;

  // Retrieve all users from database to construct dynamic leaderboard
  const allDbUsers = mockDb.get('users');
  
  // Make sure current logged-in user is updated with latest session XP
  const activeUserInListIndex = allDbUsers.findIndex((u: { uid: string }) => u.uid === user.uid);
  if (activeUserInListIndex >= 0) {
    allDbUsers[activeUserInListIndex] = { ...allDbUsers[activeUserInListIndex], ...user };
  } else {
    allDbUsers.push(user);
  }

  // Sort by XP descending to build leaderboard rankings
  const leaderboard = [...allDbUsers]
    .sort((a, b) => b.xp - a.xp)
    .map((u, index) => ({
      ...u,
      rank: index + 1
    }));

  // Update current user rank based on sorting
  const myLeaderboardRank = leaderboard.find(u => u.uid === user.uid)?.rank || user.communityRank;

  // Recent community activities
  const recentActivities = [
    { name: 'Rahul Sharma', action: 'completed Air-dry laundry challenge', time: '12 mins ago', icon: '⚡' },
    { name: 'Meera Nair', action: 'unlocked Eco Pioneer badge', time: '1 hr ago', icon: '🌿' },
    { name: 'Priya Patel', action: 'completed Go meat-free 4 days challenge', time: '3 hrs ago', icon: '🥗' },
    { name: 'Arjun Das', action: 'shifted 4 commute days to cycle', time: '5 hrs ago', icon: '🚲' }
  ];

  return (
    <div className={styles.communityPage}>
      <div className={styles.container}>
        
        {/* Page Header */}
        <div className={styles.pageHeader}>
          <h2>Global Eco Community</h2>
          <p>Compete, collaborate, and watch your collective climate footprint shrink in real-time.</p>
        </div>

        {/* Global Impact Banner */}
        <div className={`${styles.statsBanner} glass-card`}>
          <Users size={32} className={styles.bannerIcon} />
          <div className={styles.bannerTitle}>
            <h4>EcoPilot Aggregate Impact</h4>
            <p>Aggregated metrics across all registered global climate operators</p>
          </div>
          
          <div className={styles.statsRow}>
            <div className={styles.statCol}>
              <h3>{communityStats.totalUsers.toLocaleString()}</h3>
              <p>Active Pilots</p>
            </div>
            
            <div className={styles.statCol}>
              <h3>{(communityStats.totalCO2SavedKg / 1000).toFixed(1)} t</h3>
              <p>Total CO₂ Prevented</p>
            </div>

            <div className={styles.statCol}>
              <h3>{communityStats.totalChallengesCompleted.toLocaleString()}</h3>
              <p>Missions Completed</p>
            </div>
          </div>
        </div>

        {/* 2-column layout */}
        <div className={styles.layoutGrid}>
          
          {/* Left Column: Leaderboard Table */}
          <div className={`${styles.leaderboardCard} glass-card`}>
            <div className={styles.cardHeader}>
              <Trophy className={styles.trophyIcon} size={20} />
              <h4>Leaderboard (Top Operators)</h4>
            </div>

            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>User</th>
                    <th>Level</th>
                    <th>XP Points</th>
                    <th>CO₂ Saved</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.slice(0, 15).map((player) => {
                    const isMe = player.uid === user.uid;
                    return (
                      <tr 
                        key={player.uid} 
                        className={`${styles.row} ${isMe ? styles.myRow : ''}`}
                      >
                        <td className={styles.rankCol}>
                          {player.rank === 1 && '🥇'}
                          {player.rank === 2 && '🥈'}
                          {player.rank === 3 && '🥉'}
                          {player.rank > 3 && `#${player.rank}`}
                        </td>
                        <td className={styles.userCol}>
                          <img src={player.photoURL} alt={player.name} className={styles.avatar} />
                          <div className={styles.userInfo}>
                            <span className={styles.userName}>
                              {player.name} {isMe && <span className={styles.meTag}>(You)</span>}
                            </span>
                            <span className={styles.userEmail}>{player.email}</span>
                          </div>
                        </td>
                        <td>
                          <span className={styles.levelBadge}>Lvl {player.level}</span>
                        </td>
                        <td className={styles.xpCol}>{player.xp} XP</td>
                        <td className={styles.co2Col}>{player.totalCO2Saved} kg</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right Column: User Rank & Achievements wall */}
          <div className={styles.sidePanel}>
            
            {/* My Rank KPI Card */}
            <div className={`${styles.myRankCard} glass-card`}>
              <h4>Your Placement</h4>
              <div className={styles.rankRow}>
                <div className={styles.rankNum}>
                  <h2>#{myLeaderboardRank}</h2>
                  <p>Community Rank</p>
                </div>
                <div className={styles.rankPercent}>
                  <h3>{Math.max(1, Math.round((myLeaderboardRank / leaderboard.length) * 100))}%</h3>
                  <p>Percentile Rank</p>
                </div>
              </div>
              <div className={styles.rankFooter}>
                <Sparkles size={12} className={styles.sparkIcon} />
                <span>Earn <strong>120 XP</strong> to surpass the next pilot!</span>
              </div>
            </div>

            {/* Recent activity wall */}
            <div className={`${styles.activityCard} glass-card`}>
              <div className={styles.cardHeader}>
                <Activity size={16} className={styles.activityIcon} />
                <h4>Recent Community Badges</h4>
              </div>
              
              <div className={styles.activitiesList}>
                {recentActivities.map((act, i) => (
                  <div key={i} className={styles.activityItem}>
                    <div className={styles.activityDot}>{act.icon}</div>
                    <div className={styles.activityDetails}>
                      <p>
                        <strong>{act.name}</strong> {act.action}
                      </p>
                      <span>{act.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
