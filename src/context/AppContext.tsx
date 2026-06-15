'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { mockAuth, mockDb, isFirebaseConfigured } from '@/lib/firebase';
import { AssessmentData, calculateAssessment, CO2Breakdown } from '@/utils/carbonCalculator';

export interface Assessment extends CO2Breakdown {
  userId: string;
  createdAt: string;
  score: number;
  category: string;
  color: string;
  badge: string;
  id?: string;
  inputs?: AssessmentData;
}

interface UserProfile {
  uid: string;
  name: string;
  email: string;
  photoURL: string;
  createdAt: string;
  level: number;
  xp: number;
  streak: number;
  longestStreak: number;
  lastActiveDate: string;
  totalCO2Saved: number;
  communityRank: number;
}

interface UserChallenge {
  id: string;
  title: string;
  description: string;
  category: string;
  estimatedCO2SavedKg: number;
  xpReward: number;
  difficulty: string;
  status: 'accepted' | 'in_progress' | 'completed' | 'failed';
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface SimulatorSliders {
  carDays: number;
  plantMeals: number;
  energyKwh: number;
  purchases: number;
}

interface AppContextType {
  user: UserProfile | null;
  assessment: Assessment | null;
  challenges: UserChallenge[];
  chatHistory: ChatMessage[];
  communityStats: {
    totalUsers: number;
    totalCO2SavedKg: number;
    totalChallengesCompleted: number;
  };
  isLoading: boolean;
  login: (email: string, name: string) => void;
  logout: () => void;
  submitAssessment: (data: AssessmentData) => Promise<Assessment | null>;
  acceptChallenge: (challengeId: string) => void;
  completeChallenge: (challengeId: string) => void;
  sendCoachMessage: (text: string) => Promise<void>;
  resetChallenges: () => Promise<void>;
  adoptSimulatorPlan: (savingsKg: number, sliders: SimulatorSliders) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [challenges, setChallenges] = useState<UserChallenge[]>([]);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [communityStats, setCommunityStats] = useState({
    totalUsers: 142,
    totalCO2SavedKg: 8520,
    totalChallengesCompleted: 341
  });
  const [isLoading, setIsLoading] = useState(true);

  // Initialize data on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Listen to mock auth state
    const unsubscribe = mockAuth.onAuthStateChanged((currentUser) => {
      setUser(currentUser);
      
      if (currentUser) {
        // Load user's assessment
        const assessments = mockDb.get('assessments') as Assessment[];
        const userAssessment = assessments.find((a) => a.userId === currentUser.uid);
        if (userAssessment) {
          setAssessment(userAssessment);
        } else {
          setAssessment(null);
        }

        // Load challenges
        let userChalls = mockDb.get(`challenges_${currentUser.uid}`) as UserChallenge[];
        if (!userChalls || userChalls.length === 0) {
          // Fallback to seeding default weekly challenges
          const defaults = mockDb.get('challenges') as UserChallenge[];
          userChalls = defaults.slice(0, 3).map((c) => ({
            ...c,
            status: 'accepted' as const
          }));
          mockDb.set(`challenges_${currentUser.uid}`, userChalls);
        }
        setChallenges(userChalls);

        // Load chat history
        const chat = mockDb.get(`chat_${currentUser.uid}`);
        if (chat && chat.length > 0) {
          setChatHistory(chat);
        } else {
          setChatHistory([
            {
              role: 'assistant',
              content: `Hi ${currentUser.name}! I am EcoPilot, your AI climate coach. Ask me anything about your carbon footprint!`,
              timestamp: new Date().toISOString()
            }
          ]);
        }
      } else {
        setAssessment(null);
        setChallenges([]);
        setChatHistory([]);
      }

      // Load community stats
      const stats = localStorage.getItem('ecopilot_community_stats');
      if (stats) {
        setCommunityStats(JSON.parse(stats));
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = (email: string, name: string) => {
    setIsLoading(true);
    const u = mockAuth.signInMock(email, name);
    setUser(u);
    setIsLoading(false);
  };

  const logout = () => {
    mockAuth.signOut();
    setUser(null);
  };

  const submitAssessment = async (data: AssessmentData) => {
    if (!user) return null;

    setIsLoading(true);
    // Call API or calculate locally
    const assessmentResult = calculateAssessment(data);

    // Save to Firestore mock
    const savedAssessment = mockDb.saveDoc('assessments', `assess_${user.uid}`, {
      userId: user.uid,
      createdAt: new Date().toISOString(),
      ...data,
      inputs: data,
      ...assessmentResult,
    });

    setAssessment(savedAssessment);

    // Find user's top emission category
    const breakdown = {
      transport: assessmentResult.transport,
      food: assessmentResult.food,
      energy: assessmentResult.energy,
      shopping: assessmentResult.shopping,
      travel: assessmentResult.travel,
    };
    const topCategory = Object.entries(breakdown).sort((a, b) => b[1] - a[1])[0][0];

    // Grant 100 XP for first assessment
    const updatedUser = {
      ...user,
      xp: user.xp + 100,
      totalCO2Saved: user.totalCO2Saved || 0,
    };

    // Calculate level based on XP
    updatedUser.level = Math.floor(updatedUser.xp / 200) + 1;

    const savedUser = mockDb.saveDoc('users', user.uid, updatedUser);
    setUser(savedUser as UserProfile);
    if (typeof window !== 'undefined') {
      localStorage.setItem('ecopilot_current_user', JSON.stringify(savedUser));
    }

    // Trigger Gemini API endpoint in background to pre-generate weekly challenges
    try {
      const res = await fetch('/api/challenges', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topCategory,
          name: user.name,
          streak: user.streak,
          level: user.level,
          xp: user.xp,
          totalCO2Kg: assessmentResult.total,
          score: assessmentResult.score,
          breakdown
        }),
      });
      const resData = await res.json();
      if (resData.success && resData.challenges) {
        const generated = (resData.challenges as any[]).map((c) => ({
          id: c.id || `challenge_${Date.now()}_${Math.random()}`,
          title: c.title,
          description: c.description,
          category: c.category,
          estimatedCO2SavedKg: c.estimatedCO2SavedKg,
          xpReward: c.xpReward,
          difficulty: c.difficulty,
          status: 'accepted' as const
        })) as UserChallenge[];
        setChallenges(generated);
        mockDb.set(`challenges_${user.uid}`, generated);
      }
    } catch (e) {
      console.warn('Could not auto-generate challenges from Gemini:', e);
    }

    setIsLoading(false);
    return savedAssessment;
  };

  const acceptChallenge = (challengeId: string) => {
    if (!user) return;
    const updated = challenges.map(c => 
      c.id === challengeId ? { ...c, status: 'in_progress' as const } : c
    );
    setChallenges(updated);
    mockDb.set(`challenges_${user.uid}`, updated);
  };

  const completeChallenge = (challengeId: string) => {
    if (!user) return;
    const challenge = challenges.find(c => c.id === challengeId);
    if (!challenge || challenge.status === 'completed') return;

    // Mark completed
    const updatedChallenges = challenges.map(c => 
      c.id === challengeId ? { ...c, status: 'completed' as const } : c
    );
    setChallenges(updatedChallenges);
    mockDb.set(`challenges_${user.uid}`, updatedChallenges);

    // Update user: add XP, increase streak, increment total CO2 saved
    const newXP = user.xp + challenge.xpReward;
    const newLevel = Math.floor(newXP / 200) + 1;
    const newStreak = user.streak + 1;
    const newLongest = Math.max(user.longestStreak || 0, newStreak);
    const newCO2Saved = (user.totalCO2Saved || 0) + challenge.estimatedCO2SavedKg;

    const updatedUser = {
      ...user,
      xp: newXP,
      level: newLevel,
      streak: newStreak,
      longestStreak: newLongest,
      totalCO2Saved: newCO2Saved,
      lastActiveDate: new Date().toISOString()
    };

    const savedUser = mockDb.saveDoc('users', user.uid, updatedUser);
    setUser(savedUser as UserProfile);
    if (typeof window !== 'undefined') {
      localStorage.setItem('ecopilot_current_user', JSON.stringify(savedUser));
    }

    // Update community stats
    const updatedStats = {
      ...communityStats,
      totalCO2SavedKg: communityStats.totalCO2SavedKg + challenge.estimatedCO2SavedKg,
      totalChallengesCompleted: communityStats.totalChallengesCompleted + 1
    };
    setCommunityStats(updatedStats);
    if (typeof window !== 'undefined') {
      localStorage.setItem('ecopilot_community_stats', JSON.stringify(updatedStats));
    }
  };

  const sendCoachMessage = async (text: string) => {
    if (!user) return;

    const userMsg: ChatMessage = {
      role: 'user',
      content: text,
      timestamp: new Date().toISOString()
    };

    const newHistory = [...chatHistory, userMsg];
    setChatHistory(newHistory);
    mockDb.set(`chat_${user.uid}`, newHistory);

    try {
      const breakdown = assessment ? {
        transport: assessment.transport,
        food: assessment.food,
        energy: assessment.energy,
        shopping: assessment.shopping,
        travel: assessment.travel
      } : { transport: 1200, food: 1500, energy: 1000, shopping: 200, travel: 500 };

      const topCategory = assessment ? Object.entries(breakdown).sort((a, b) => b[1] - a[1])[0][0] : 'food';

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: chatHistory.slice(-5), // last 5 messages for brevity
          userContext: {
            name: user.name,
            totalCO2Kg: assessment?.total || 3000,
            topCategory,
            streak: user.streak,
            level: user.level,
            score: assessment?.score || 600,
            xp: user.xp,
            activeChallengesCount: challenges.length,
            breakdown
          }
        })
      });

      const data = await res.json();
      if (data.success && data.reply) {
        const assistantMsg: ChatMessage = {
          role: 'assistant',
          content: data.reply,
          timestamp: new Date().toISOString()
        };
        const finalHistory = [...newHistory, assistantMsg];
        setChatHistory(finalHistory);
        mockDb.set(`chat_${user.uid}`, finalHistory);
      }
    } catch (err) {
      console.error('Error communicating with Coach API:', err);
    }
  };

  const resetChallenges = async () => {
    if (!user) return;
    setIsLoading(true);

    const breakdown = assessment ? {
      transport: assessment.transport,
      food: assessment.food,
      energy: assessment.energy,
      shopping: assessment.shopping,
      travel: assessment.travel
    } : { transport: 1000, food: 1500, energy: 1000, shopping: 0, travel: 0 };

    const topCategory = assessment ? Object.entries(breakdown).sort((a, b) => b[1] - a[1])[0][0] : 'food';

    try {
      const res = await fetch('/api/challenges', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topCategory,
          name: user.name,
          streak: user.streak,
          level: user.level,
          xp: user.xp,
          totalCO2Kg: assessment?.total || 3500,
          score: assessment?.score || 500,
          breakdown
        }),
      });
      const resData = await res.json();
      if (resData.success && resData.challenges) {
        const newChallenges = (resData.challenges as any[]).map((c) => ({
          id: c.id || `challenge_${Date.now()}_${Math.random()}`,
          title: c.title,
          description: c.description,
          category: c.category,
          estimatedCO2SavedKg: c.estimatedCO2SavedKg,
          xpReward: c.xpReward,
          difficulty: c.difficulty,
          status: 'accepted' as const
        })) as UserChallenge[];
        setChallenges(newChallenges);
        mockDb.set(`challenges_${user.uid}`, newChallenges);
      }
    } catch (e) {
      console.warn('Could not reset challenges from Gemini API:', e);
    }
    setIsLoading(false);
  };

  const adoptSimulatorPlan = (savingsKg: number, sliders: SimulatorSliders) => {
    if (!user) return;
    
    // Convert simulator selections into custom challenges
    const customChallenges: UserChallenge[] = [
      {
        id: `sim_chall_1_${Date.now()}`,
        title: 'Commit to Simulator Commute',
        description: `Limit car usage to ${sliders.carDays} days and increase public transport/cycling to ${7 - sliders.carDays} days.`,
        category: 'transport',
        estimatedCO2SavedKg: Math.round(savingsKg * 0.4 / 52), // Weekly savings
        xpReward: 160,
        difficulty: 'Medium',
        status: 'in_progress'
      },
      {
        id: `sim_chall_2_${Date.now()}`,
        title: 'Commit to Simulator Diet Plan',
        description: `Eat at least ${sliders.plantMeals} plant-based meals per week.`,
        category: 'food',
        estimatedCO2SavedKg: Math.round(savingsKg * 0.3 / 52),
        xpReward: 140,
        difficulty: 'Medium',
        status: 'in_progress'
      },
      {
        id: `sim_chall_3_${Date.now()}`,
        title: 'Optimize Energy to Simulator Target',
        description: `Reduce home power usage to target of ${sliders.energyKwh} kWh/month.`,
        category: 'energy',
        estimatedCO2SavedKg: Math.round(savingsKg * 0.3 / 52),
        xpReward: 100,
        difficulty: 'Easy',
        status: 'in_progress'
      }
    ];

    setChallenges(customChallenges);
    mockDb.set(`challenges_${user.uid}`, customChallenges);
  };

  return (
    <AppContext.Provider value={{
      user,
      assessment,
      challenges,
      chatHistory,
      communityStats,
      isLoading,
      login,
      logout,
      submitAssessment,
      acceptChallenge,
      completeChallenge,
      sendCoachMessage,
      resetChallenges,
      adoptSimulatorPlan
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
