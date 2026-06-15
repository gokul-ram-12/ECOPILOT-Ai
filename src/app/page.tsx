'use client';

import React, { useState, useEffect, useRef } from 'react';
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
  Award,
  TrendingDown,
  Car,
  Utensils,
  Lightbulb,
  ShoppingBag,
  Sparkles,
  Globe,
  LineChart,
  Check,
  Activity,
  Info,
  Lock,
  Database,
  Cpu
} from 'lucide-react';
import styles from './page.module.css';

export default function LandingPage() {
  const { user, communityStats } = useApp();
  const router = useRouter();

  // Climate Cockpit State
  const [activeCategory, setActiveCategory] = useState<'transport' | 'food' | 'energy' | 'shopping'>('transport');

  // Interactive Simulator State
  const [flightsAvoided, setFlightsAvoided] = useState<number>(1);
  const [meatFreeDays, setMeatFreeDays] = useState<number>(3);
  const [treesPlanted, setTreesPlanted] = useState<number>(5);

  // Simulator Formulas
  const savedCO2 = (flightsAvoided * 450) + ((meatFreeDays / 7) * 800) + (treesPlanted * 22);
  const baseEmissions = 2.8;
  const newFootprint = Math.max(0.1, baseEmissions - (savedCO2 / 1000));
  const equivalentTrees = Math.round(savedCO2 / 22);

  // Animated Chat State
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'user' | 'coach'; text: string }>>([
    { sender: 'user', text: 'How can I reduce my transportation emissions? I drive 30 km daily.' },
    { sender: 'coach', text: 'Hi Priya! Since your transport emissions contribute 1,533 kg of CO₂ annually, here are a few targeted tips:\n\n1. **Carpooling**: Sharing your ride just 2 days a week cuts transport emissions by ~28%.\n2. **Smooth Driving**: Avoiding rapid acceleration saves up to 15% fuel.\n3. **Tire Pressure**: Underinflated tires increase fuel drag.' }
  ]);
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const typingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const presetResponses: Record<string, string> = {
    'transport': "Hi Priya! Since your transport emissions contribute 1,533 kg of CO₂ annually, here are a few targeted tips:\n\n1. **Carpooling**: Sharing your ride just 2 days a week cuts transport emissions by ~28%.\n2. **Smooth Driving**: Avoiding rapid acceleration saves up to 15% fuel.\n3. **Tire Pressure**: Underinflated tires increase fuel drag.",
    'solar': "Switching to residential solar panels saves an average of **2.5 to 3.5 tons of CO₂** annually for a standard home. This is equivalent to planting over 100 trees every year and covers almost all of your electricity footprint!",
    'burger': "Beef has an exceptionally high carbon footprint: **approx. 6-8 kg CO₂** per single burger patty (due to methane from cattle and feed land use). Replacing it with chicken saves 80% of those emissions, and a plant-based patty saves over 90%!"
  };

  const handleSelectPrompt = (type: 'transport' | 'solar' | 'burger', questionText: string) => {
    if (isTyping) return;
    
    if (typingIntervalRef.current) clearInterval(typingIntervalRef.current);
    
    // Add user message
    setChatMessages(prev => [...prev, { sender: 'user', text: questionText }]);
    setIsTyping(true);
    
    setTimeout(() => {
      const fullResponse = presetResponses[type];
      let currentLength = 0;
      
      setChatMessages(prev => [...prev, { sender: 'coach', text: '' }]);
      
      typingIntervalRef.current = setInterval(() => {
        currentLength += 3;
        if (currentLength >= fullResponse.length) {
          if (typingIntervalRef.current) clearInterval(typingIntervalRef.current);
          setChatMessages(prev => {
            const updated = [...prev];
            updated[updated.length - 1] = { sender: 'coach', text: fullResponse };
            return updated;
          });
          setIsTyping(false);
        } else {
          setChatMessages(prev => {
            const updated = [...prev];
            updated[updated.length - 1] = { sender: 'coach', text: fullResponse.slice(0, currentLength) };
            return updated;
          });
        }
      }, 20);
    }, 800);
  };

  useEffect(() => {
    return () => {
      if (typingIntervalRef.current) clearInterval(typingIntervalRef.current);
    };
  }, []);

  const handleCTA = () => {
    if (user) {
      router.push('/dashboard');
    } else {
      router.push('/login?tab=signup');
    }
  };

  // Cockpit category data
  const cockpitCategories = {
    transport: {
      label: 'Transport',
      val: '1,533 kg/yr',
      status: 'High',
      badgeClass: styles.badgeAlert,
      impact: '43%',
      tip: 'Commuting by petrol car is your largest emissions source. Substituting just 2 trips/week with public transit will cut this by 180kg CO₂ annually.',
      icon: <Car size={16} />
    },
    food: {
      label: 'Diet',
      val: '920 kg/yr',
      status: 'Good',
      badgeClass: styles.badgeSuccess,
      impact: '25%',
      tip: 'Great job! Your low-meat habits prevent significant methane output. Going dairy-free for breakfast could save another 45kg CO₂/yr.',
      icon: <Utensils size={16} />
    },
    energy: {
      label: 'Energy',
      val: '1,030 kg/yr',
      status: 'Moderate',
      badgeClass: styles.badgeWarning,
      impact: '28%',
      tip: 'Typical usage for local household averages. Wash clothes in cold water and shut down standby devices to reduce usage by 8%.',
      icon: <Lightbulb size={16} />
    },
    shopping: {
      label: 'Shopping',
      val: '290 kg/yr',
      status: 'Good',
      badgeClass: styles.badgeSuccess,
      impact: '8%',
      tip: 'Minimal footprint. Maintain this by purchasing package-free items and avoiding online shipping express packaging.',
      icon: <ShoppingBag size={16} />
    }
  };

  return (
    <div className={styles.landing}>
      {/* HERO SECTION */}
      <section className={styles.heroSection}>
        <div className={styles.heroContainer}>
          <div className={styles.heroContent}>
            <div className={styles.badge}>
              <Leaf size={16} /> AI-Powered Personal Climate OS
            </div>
            <h1 className={styles.h1}>
              Your Personal <br />
              <span className={styles.gradientText}>Climate Operating System</span>
            </h1>
            <p className={styles.heroSubtext}>
              EcoPilot AI transforms carbon awareness from a one-time calculation into a continuous, AI-guided behavior change journey. Analyze, simulate, and reduce your footprint with a gamified personal climate coach.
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
          
          {/* Priority 1: Interactive Climate Cockpit */}
          <div className={styles.heroVisual}>
            <div className={`${styles.cockpitCard} glass-card animate-glow`}>
              <div className={styles.cockpitHeader}>
                <div className={styles.cockpitLiveIndicator}>
                  <div className={styles.redBlinkDot}></div>
                  <span>LIVE COCKPIT</span>
                </div>
                <span>Score: <strong style={{ color: '#fff' }}>420/1000</strong></span>
              </div>

              {/* Cockpit Category Tabs */}
              <div className={styles.cockpitCategoryTabs}>
                {(Object.keys(cockpitCategories) as Array<keyof typeof cockpitCategories>).map((catKey) => {
                  const cat = cockpitCategories[catKey];
                  return (
                    <button
                      key={catKey}
                      onClick={() => setActiveCategory(catKey)}
                      className={`${styles.cockpitTabBtn} ${activeCategory === catKey ? styles.cockpitTabBtnActive : ''}`}
                    >
                      {cat.icon}
                      <span>{cat.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Active Category Display */}
              <div className={styles.cockpitDetailsArea}>
                <div className={styles.cockpitMetaRow}>
                  <div>
                    <span className={styles.cockpitMetaLabel}>Emissions (Annual)</span>
                    <h3 className={styles.cockpitMetaVal}>{cockpitCategories[activeCategory].val}</h3>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span className={styles.cockpitMetaLabel}>Status</span>
                    <div>
                      <span className={`${styles.statusBadge} ${cockpitCategories[activeCategory].badgeClass}`}>
                        {cockpitCategories[activeCategory].status}
                      </span>
                    </div>
                  </div>
                </div>

                <div className={styles.cockpitImpactRow}>
                  <span>Impact Breakdown: <strong>{cockpitCategories[activeCategory].impact} of total</strong></span>
                  <div className={styles.progressBarBg}>
                    <div 
                      className={styles.progressBarFill} 
                      style={{ 
                        width: cockpitCategories[activeCategory].impact,
                        backgroundColor: activeCategory === 'transport' ? 'var(--error)' : activeCategory === 'energy' ? 'var(--warning)' : 'var(--success)'
                      }}
                    ></div>
                  </div>
                </div>

                <div className={styles.cockpitTipArea}>
                  <Info size={14} className={styles.tipIcon} />
                  <p>{cockpitCategories[activeCategory].tip}</p>
                </div>
              </div>

              <div className={styles.cockpitFooter}>
                <div className={styles.badgeConscious}>🌿 Climate Conscious Grade</div>
                <div className={styles.projectedReductionLabel}>
                  Projected Reduction: <span style={{ color: 'var(--success)', fontWeight: 800 }}>-32%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Priority 4: Product Preview (Dashboard mockup) */}
      <section className={styles.previewSection}>
        <div className={styles.sectionHeader}>
          <div className={styles.badge}><Activity size={16} /> Console Preview</div>
          <h2>Unified Climate Command Center</h2>
          <p>Get a bird's-eye view of your carbon footprint, active streaks, and custom AI recommendations in a sleek console.</p>
        </div>
        
        <div className={`${styles.dashboardMockup} glass-card animate-glow`}>
          {/* Mini Navigation */}
          <div className={styles.mockNav}>
            <div className={styles.mockLogo}>
              <Leaf size={16} className={styles.leafGlow} />
              <span>EcoPilot Console</span>
            </div>
            <div className={styles.mockUserMeta}>
              <div className={styles.mockAvatar}>P</div>
              <span>Priya Patel (Lvl 3)</span>
            </div>
          </div>
          
          {/* Grid of Mock Cards */}
          <div className={styles.mockGrid}>
            {/* 1. Score KPI */}
            <div className={`${styles.mockCard} glass-card`}>
              <div className={styles.mockCardHeader}>
                <span>Carbon Credit Score</span>
                <Leaf size={14} className={styles.leafGlow} />
              </div>
              <div className={styles.mockScoreDisplay}>
                <span className={styles.mockScoreVal}>680</span>
                <span className={styles.mockScoreMax}>/1000</span>
              </div>
              <div className={styles.mockProgressBg}>
                <div className={styles.mockProgressFill} style={{ width: '68%' }}></div>
              </div>
              <div className={styles.mockCardSub}>🌿 +15 XP earned today</div>
            </div>
            
            {/* 2. Emissions Chart Mock */}
            <div className={`${styles.mockCard} glass-card`}>
              <div className={styles.mockCardHeader}>
                <span>Weekly Reduction Trend</span>
                <LineChart size={14} />
              </div>
              <div className={styles.mockChartArea}>
                <div className={styles.chartBarGroup}>
                  <div className={styles.chartBar} style={{ height: '80%' }}><span className={styles.barLabel}>Mon</span></div>
                  <div className={styles.chartBar} style={{ height: '70%' }}><span className={styles.barLabel}>Tue</span></div>
                  <div className={styles.chartBar} style={{ height: '55%' }}><span className={styles.barLabel}>Wed</span></div>
                  <div className={styles.chartBar} style={{ height: '40%' }}><span className={styles.barLabel}>Thu</span></div>
                  <div className={styles.chartBarActive} style={{ height: '32%' }}><span className={styles.barLabel}>Fri</span></div>
                </div>
              </div>
              <div className={styles.mockCardSub} style={{ color: 'var(--success)' }}>
                <TrendingDown size={12} style={{ display: 'inline', marginRight: '4px' }} />
                Saved 14.2 kg CO₂ this week
              </div>
            </div>
            
            {/* 3. AI Insights Preview */}
            <div className={`${styles.mockCard} glass-card`}>
              <div className={styles.mockCardHeader}>
                <span>Gemini AI Actionable Insights</span>
                <Sparkles size={14} className={styles.leafGlow} />
              </div>
              <div className={styles.mockInsightsList}>
                <div className={styles.mockInsightItem}>
                  <div className={styles.insightIcon}><Car size={14} /></div>
                  <div className={styles.insightText}>
                    <strong>Transportation Alert:</strong> Commutes are 12% above average. Consider switching 2 days to public transit.
                  </div>
                </div>
                <div className={styles.mockInsightItem}>
                  <div className={styles.insightIcon}><Utensils size={14} /></div>
                  <div className={styles.insightText}>
                    <strong>Food Success:</strong> Meat-free streak is 5 days. Saved 18 kg CO₂.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PROBLEM SECTION */}
      <section className={styles.problemSection}>
        <div className={styles.sectionHeader}>
          <h2>The Climate Crisis Is Personal</h2>
          <p>Awareness is the first step, but continuous action is what saves our future.</p>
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

      {/* Priority 2: Simulator Must Be Front-And-Center */}
      <section className={styles.simulatorSection}>
        <div className={styles.sectionHeader}>
          <div className={styles.badge}><Sliders size={16} /> Live Simulation</div>
          <h2>Simulate Your Climate Impact</h2>
          <p>Directly tweak lifestyle actions to instantly preview emissions savings and real-world offsets.</p>
        </div>
        
        <div className={styles.simulatorContainer}>
          {/* Left Column: Sliders */}
          <div className={`${styles.simulatorSliders} glass-card`}>
            <h3>Simulate Daily Actions</h3>
            
            <div className={styles.sliderGroup}>
              <div className={styles.sliderHeader}>
                <span>✈️ Flights Avoided / Year</span>
                <span className={styles.sliderVal}>{flightsAvoided} flights</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="5" 
                value={flightsAvoided} 
                onChange={(e) => setFlightsAvoided(parseInt(e.target.value))} 
                className={styles.simRangeInput}
              />
            </div>

            <div className={styles.sliderGroup}>
              <div className={styles.sliderHeader}>
                <span>🥗 Meat-Free Days / Week</span>
                <span className={styles.sliderVal}>{meatFreeDays} days</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="7" 
                value={meatFreeDays} 
                onChange={(e) => setMeatFreeDays(parseInt(e.target.value))} 
                className={styles.simRangeInput}
              />
            </div>

            <div className={styles.sliderGroup}>
              <div className={styles.sliderHeader}>
                <span>🌳 Trees Planted</span>
                <span className={styles.sliderVal}>{treesPlanted} trees</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="100" 
                value={treesPlanted} 
                onChange={(e) => setTreesPlanted(parseInt(e.target.value))} 
                className={styles.simRangeInput}
              />
            </div>
          </div>
          
          {/* Right Column: Dynamic Output */}
          <div className={`${styles.simulatorOutputs} glass-card`}>
            <div className={styles.simGaugeHeader}>
              <h4>Simulated Footprint</h4>
              <span className={styles.activeDot}></span>
            </div>
            
            <div className={styles.simStatsGrid}>
              <div className={styles.simStatCard}>
                <span className={styles.simStatVal}>{newFootprint.toFixed(1)} t/yr</span>
                <span className={styles.simStatLabel}>Footprint</span>
              </div>
              <div className={styles.simStatCard}>
                <span className={styles.simStatVal} style={{ color: 'var(--success)' }}>{savedCO2.toFixed(0)} kg</span>
                <span className={styles.simStatLabel}>Saved CO₂</span>
              </div>
            </div>
            
            <div className={styles.simTreesCard}>
              <div className={styles.treesIcon}>🌳</div>
              <div>
                <h5>Equivalent to planting {equivalentTrees} trees</h5>
                <p>Each tree absorbs approximately 22 kg of CO₂ annually from the atmosphere.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Priority 7: Personalized Insights Showcase */}
      <section className={styles.insightsSection}>
        <div className={styles.sectionHeader}>
          <div className={styles.badge}><Sparkles size={16} /> Targeted Action</div>
          <h2>Personalized Insights Showcase</h2>
          <p>How EcoPilot AI breaks down and optimizes your footprint with Gemini-powered recommendations.</p>
        </div>
        
        <div className={styles.insightsGrid}>
          <div className={`${styles.insightCard} glass-card`}>
            <span className={styles.insightLabel}>Primary Emission Source</span>
            <h4>Transportation (43%)</h4>
            <p>Your largest daily contributor is gasoline commuting, totaling 1,533 kg of CO₂ per year.</p>
          </div>
          
          <div className={`${styles.insightCard} glass-card`}>
            <span className={styles.insightLabel}>Potential Reduction</span>
            <h4 style={{ color: 'var(--success)' }}>-180 kg CO₂ / Year</h4>
            <p>Achievable through simple, budget-friendly lifestyle tweaks generated by the AI engine.</p>
          </div>
          
          <div className={`${styles.insightCard} glass-card`}>
            <span className={styles.insightLabel}>Recommended Action</span>
            <h4>Replace 2 car trips/week</h4>
            <p>Substituting two weekly drives with public transit or bicycling yields instant, verifiable savings.</p>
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

      {/* Priority 5: Competitive Angle */}
      <section className={styles.compareSection}>
        <div className={styles.sectionHeader}>
          <div className={styles.badge}><Globe size={16} /> Market Comparison</div>
          <h2>Why Choose EcoPilot AI?</h2>
          <p>How EcoPilot compares to traditional, static carbon footprint tools.</p>
        </div>
        
        <div className={styles.compareContainer}>
          <table className={styles.compareTable}>
            <thead>
              <tr>
                <th>Feature</th>
                <th>Traditional Calculators</th>
                <th className={styles.activeCol}>EcoPilot AI</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className={styles.featureName}>Assessment Frequency</td>
                <td>One-time static calculation</td>
                <td className={styles.activeCol}>Continuous progress tracking</td>
              </tr>
              <tr>
                <td className={styles.featureName}>Personalization</td>
                <td>Generic general guidelines</td>
                <td className={styles.activeCol}>Gemini-tailored, budget-aware advice</td>
              </tr>
              <tr>
                <td className={styles.featureName}>User Engagement</td>
                <td>High drop-off rate (calculate & exit)</td>
                <td className={styles.activeCol}>Weekly streaks, level-ups, and gamification</td>
              </tr>
              <tr>
                <td className={styles.featureName}>Simulations</td>
                <td>Static score generation</td>
                <td className={styles.activeCol}>Real-time interactive impact sliders</td>
              </tr>
              <tr>
                <td className={styles.featureName}>24/7 AI Assistance</td>
                <td>None</td>
                <td className={styles.activeCol}>Context-aware, persistent conversational coach</td>
              </tr>
            </tbody>
          </table>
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

      {/* Priority 3: Interactive/Animated AI Coach Demo */}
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
                {chatMessages.map((msg, index) => (
                  <div 
                    key={index} 
                    className={msg.sender === 'user' ? styles.chatBubbleUser : styles.chatBubbleCoach}
                    style={{ whiteSpace: 'pre-line' }}
                  >
                    {msg.text}
                  </div>
                ))}
                
                {isTyping && (
                  <div className={styles.chatBubbleCoach}>
                    <div className={styles.typingIndicator}>
                      <span></span><span></span><span></span>
                    </div>
                  </div>
                )}
              </div>
              
              <div className={styles.chatPromptSelect}>
                <p>Try asking Gemini:</p>
                <div className={styles.promptBtnGrid}>
                  <button 
                    disabled={isTyping} 
                    onClick={() => handleSelectPrompt('transport', 'How can I reduce my transportation emissions? I drive 30 km daily.')}
                    className={styles.chatPromptBtn}
                  >
                    🚗 Commuting 30km/day
                  </button>
                  <button 
                    disabled={isTyping} 
                    onClick={() => handleSelectPrompt('solar', 'How much carbon does switching to solar save?')}
                    className={styles.chatPromptBtn}
                  >
                    ⚡ Switch to Solar
                  </button>
                  <button 
                    disabled={isTyping} 
                    onClick={() => handleSelectPrompt('burger', 'What is the climate impact of a beef burger?')}
                    className={styles.chatPromptBtn}
                  >
                    🍔 Beef Burger Impact
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Future Impact Forecast Section */}
      <section className={styles.forecastSection}>
        <div className={styles.sectionHeader}>
          <div className={styles.badge}><LineChart size={16} /> Projections</div>
          <h2>Future Impact Forecast</h2>
          <p>See how small everyday actions scale over time to create a massive difference for the planet.</p>
        </div>
        
        <div className={styles.forecastContainer}>
          <div className={`${styles.forecastGrid} glass-card`}>
            <div className={styles.forecastCard}>
              <h4>Without EcoPilot</h4>
              <span className={styles.forecastYears}>5-Year Accumulation</span>
              <div className={styles.forecastPathRed}>
                <div className={styles.forecastPathBar} style={{ height: '100%' }}>
                  <span>15.5 tons</span>
                </div>
              </div>
              <p className={styles.forecastSub}>Continuing with default personal averages.</p>
            </div>

            <div className={styles.forecastCard}>
              <h4>With EcoPilot Actions</h4>
              <span className={styles.forecastYears} style={{ color: 'var(--primary-green)' }}>5-Year Accumulation</span>
              <div className={styles.forecastPathGreen}>
                <div className={styles.forecastPathBar} style={{ height: '60%' }}>
                  <span>9.2 tons</span>
                </div>
              </div>
              <p className={styles.forecastSub}>Implementing tailored challenges and tracking streaks.</p>
            </div>
            
            <div className={styles.forecastSavingsCard}>
              <h3>Total Avoided Carbon</h3>
              <div className={styles.savingsBig}>6.3 Tons CO₂</div>
              <p>Equal to taking 1.3 passenger vehicles off the road for an entire year.</p>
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

      {/* Priority 6: Google Ecosystem Visibility Section */}
      <section className={styles.googleSection}>
        <div className={styles.sectionHeader}>
          <div className={styles.badge}><Cpu size={16} /> Stack Map</div>
          <h2>Powered by Google Technologies</h2>
          <p>Leveraging state-of-the-art developer tools for secure, real-time climate intelligence.</p>
        </div>
        
        <div className={styles.googleGrid}>
          <div className={`${styles.googleCard} glass-card`}>
            <Sparkles size={32} className={styles.googleIcon} />
            <h3>Gemini 2.5 Flash</h3>
            <p>Generates tailored analysis, streams personalized reports, and powers the persistent 24/7 chat coach.</p>
          </div>
          
          <div className={`${styles.googleCard} glass-card`}>
            <Lock size={32} className={styles.googleIcon} />
            <h3>Firebase Authentication</h3>
            <p>Secures user logins, managing anonymous and Google provider sign-ins with client-side simplicity.</p>
          </div>
          
          <div className={`${styles.googleCard} glass-card`}>
            <Database size={32} className={styles.googleIcon} />
            <h3>Cloud Firestore</h3>
            <p>Powers real-time user profile, assessment, challenges, and chat synchronization across devices.</p>
          </div>
          
          <div className={`${styles.googleCard} glass-card`}>
            <Activity size={32} className={styles.googleIcon} />
            <h3>Google Analytics</h3>
            <p>Tracks user engagement metrics and features utilization to drive interface optimization.</p>
          </div>
        </div>
        
        <div className={styles.hostingNote}>
          <p>Hosted on <span style={{ color: '#fff', fontWeight: 600 }}>Vercel</span> for serverless edge deployment with low-latency delivery.</p>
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
              <p>Next.js 14 · Vercel · Firebase · Gemini 2.5</p>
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
