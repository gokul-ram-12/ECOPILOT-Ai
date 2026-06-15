'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp, Assessment } from '@/context/AppContext';
import { 
  Sliders, 
  Leaf, 
  ArrowRight, 
  HelpCircle,
  Plane,
  Car,
  Compass
} from 'lucide-react';
import styles from './simulator.module.css';

export default function SimulatorPage() {
  const { user, assessment, adoptSimulatorPlan } = useApp();
  const router = useRouter();

  // Preload original baseline values from assessment or set default
  const getBaseline = () => {
    if (!assessment) {
      return {
        carDays: 5,
        meatMeals: 14,
        energyKwh: 300,
        purchases: 6,
        dailyKm: 20,
        energySourceFactor: 0.82
      };
    }
    
    // Deduce commute days
    const isCarUser = assessment.transport > 0;
    const dailyKm = 20;
    
    // Deduce meat meals based on diet
    let meatMeals = 14;
    const diet = localStorage.getItem(`ecopilot_assessments`);
    if (diet) {
      try {
        const parsed = JSON.parse(diet) as Assessment[];
        const userA = parsed.find((a) => a.userId === user?.uid);
        if (userA) {
          const foodInput = userA.inputs?.food || (userA.food as any);
          if (foodInput && typeof foodInput === 'object') {
            if (foodInput.dietType === 'heavy_meat_eater') meatMeals = 18;
            else if (foodInput.dietType === 'vegan') meatMeals = 0;
            else if (foodInput.dietType === 'vegetarian') meatMeals = 0;
            else if (foodInput.dietType === 'flexitarian') meatMeals = 6;
          }
        }
      } catch(e) {}
    }

    // Deduce energy kWh
    let energyKwh = 300;
    const items = localStorage.getItem(`ecopilot_assessments`);
    if (items) {
      try {
        const parsed = JSON.parse(items) as Assessment[];
        const userA = parsed.find((a) => a.userId === user?.uid);
        if (userA) {
          const energyInput = userA.inputs?.energy || (userA.energy as any);
          if (energyInput && typeof energyInput === 'object') {
            energyKwh = energyInput.monthlyValue;
            if (energyInput.valueType === 'inr') {
              energyKwh = Math.round(energyKwh / 7);
            }
          }
        }
      } catch(e) {}
    }

    // Deduce shopping orders
    let purchases = 6;
    const shop = localStorage.getItem(`ecopilot_assessments`);
    if (shop) {
      try {
        const parsed = JSON.parse(shop) as Assessment[];
        const userA = parsed.find((a) => a.userId === user?.uid);
        if (userA) {
          const shoppingInput = userA.inputs?.shopping || (userA.shopping as any);
          if (shoppingInput && typeof shoppingInput === 'object') {
            purchases = shoppingInput.onlineOrdersPerMonth;
          }
        }
      } catch(e) {}
    }

    let energySourceFactor = 0.82;
    if (assessment.energy > 0) {
      const e = localStorage.getItem(`ecopilot_assessments`);
      try {
        const parsed = JSON.parse(e || '') as Assessment[];
        const userA = parsed.find((a) => a.userId === user?.uid);
        if (userA) {
          const energyInput = userA.inputs?.energy || (userA.energy as any);
          if (energyInput && typeof energyInput === 'object') {
            if (energyInput.source === 'solar') energySourceFactor = 0.05;
            else if (energyInput.source === 'mixed') energySourceFactor = 0.45;
          }
        }
      } catch(e) {}
    }

    return {
      carDays: isCarUser ? 5 : 0,
      meatMeals,
      energyKwh,
      purchases,
      dailyKm,
      energySourceFactor
    };
  };

  const baseline = getBaseline();

  // Target Slider State
  const [carDays, setCarDays] = useState(baseline.carDays);
  const [meatMeals, setMeatMeals] = useState(baseline.meatMeals);
  const [energyKwh, setEnergyKwh] = useState(baseline.energyKwh);
  const [purchases, setPurchases] = useState(baseline.purchases);
  const [savings, setSavings] = useState(0);

  // Recalculate savings whenever sliders change
  useEffect(() => {
    // 1. Transport savings: Shifting car days to public transit / walk
    // Average saving per day shifted = dailyKm * 52 weeks * (carFactor - publicFactor)
    const carDiff = Math.max(0, baseline.carDays - carDays);
    const transportSavings = carDiff * baseline.dailyKm * 52 * (0.21 - 0.065); // Petrol 0.21 vs mixed transit ~0.065

    // 2. Food savings: Shifting meat meals to plant-based
    // Average saving per meat meal replaced = 1.5 kg CO2
    const meatDiff = Math.max(0, baseline.meatMeals - meatMeals);
    const foodSavings = meatDiff * 52 * 1.5;

    // 3. Energy savings: Conserving kWh
    const energyDiff = Math.max(0, baseline.energyKwh - energyKwh);
    const energySavings = energyDiff * 12 * baseline.energySourceFactor;

    // 4. Shopping savings: Reducing monthly purchases
    const purchasesDiff = Math.max(0, baseline.purchases - purchases);
    const shoppingSavings = purchasesDiff * 12 * 4.5; // packaging + delivery 4.5kg

    setSavings(Math.round(transportSavings + foodSavings + energySavings + shoppingSavings));
  }, [carDays, meatMeals, energyKwh, purchases, baseline]);

  // Redirect if not logged in
  useEffect(() => {
    if (!user) {
      router.push('/login');
    }
  }, [user, router]);

  if (!user) return null;

  if (!assessment) {
    return (
      <div className={styles.noAssessment}>
        <div className="glass-card" style={{ maxWidth: '500px', textAlign: 'center', padding: '40px' }}>
          <Sliders size={48} className={styles.pulseSliders} />
          <h2 style={{ marginTop: '16px' }}>Calculate Emissions First</h2>
          <p style={{ margin: '12px 0 24px 0', color: 'var(--text-secondary)' }}>
            To run a future emission simulation, we need your baseline assessment results.
          </p>
          <button onClick={() => router.push('/assessment')} className="btn-primary">
            Start Wizard
          </button>
        </div>
      </div>
    );
  }

  // Calculate equivalents
  const treesPlanted = Math.round(savings / 22); // 1 mature tree absorbs ~22kg CO2/year
  const flightsAvoided = (savings / 255).toFixed(1); // 1 short-haul flight ~255kg
  const kmAvoided = Math.round(savings / 0.21); // 1 km in petrol car ~0.21kg

  const handleAdopt = () => {
    adoptSimulatorPlan(savings, { carDays, plantMeals: 21 - meatMeals, energyKwh, purchases });
    router.push('/dashboard');
  };

  return (
    <div className={styles.simulatorPage}>
      <div className={styles.container}>
        
        <div className={styles.pageHeader}>
          <h2>Future Impact Simulator</h2>
          <p>Adjust your weekly and monthly goals to see your future carbon footprint projection.</p>
        </div>

        <div className={styles.splitLayout}>
          
          {/* Left panel: Sliders */}
          <div className={`${styles.slidersPanel} glass-card`}>
            <h3>Adjust Lifestyle Habits</h3>
            <p className={styles.panelSub}>Compare your current baseline against target improvements:</p>

            <div className={styles.sliderGroup}>
              <div className={styles.sliderHeader}>
                <div className={styles.sliderLabel}>
                  <Car size={16} />
                  <span>Car Commute Days</span>
                </div>
                <span className={styles.sliderBadge}>
                  {carDays} days/week (Baseline: {baseline.carDays})
                </span>
              </div>
              <input 
                type="range"
                min="0"
                max={baseline.carDays}
                value={carDays}
                onChange={(e) => setCarDays(parseInt(e.target.value))}
                className={styles.sliderInput}
              />
              <div className={styles.sliderFooter}>
                <span>More Public Transit / Cycle</span>
                <span>Private Car Commute</span>
              </div>
            </div>

            <div className={styles.sliderGroup}>
              <div className={styles.sliderHeader}>
                <div className={styles.sliderLabel}>
                  <Leaf size={16} />
                  <span>Meat Meals per Week</span>
                </div>
                <span className={styles.sliderBadge}>
                  {meatMeals} meals/week (Baseline: {baseline.meatMeals})
                </span>
              </div>
              <input 
                type="range"
                min="0"
                max={baseline.meatMeals}
                value={meatMeals}
                onChange={(e) => setMeatMeals(parseInt(e.target.value))}
                className={styles.sliderInput}
              />
              <div className={styles.sliderFooter}>
                <span>Plant-Based Focus</span>
                <span>Meat Consumption</span>
              </div>
            </div>

            <div className={styles.sliderGroup}>
              <div className={styles.sliderHeader}>
                <div className={styles.sliderLabel}>
                  <Sliders size={16} />
                  <span>Monthly Electricity Target</span>
                </div>
                <span className={styles.sliderBadge}>
                  {energyKwh} kWh/month (Baseline: {baseline.energyKwh})
                </span>
              </div>
              <input 
                type="range"
                min={Math.round(baseline.energyKwh * 0.5)}
                max={baseline.energyKwh}
                value={energyKwh}
                onChange={(e) => setEnergyKwh(parseInt(e.target.value))}
                className={styles.sliderInput}
              />
              <div className={styles.sliderFooter}>
                <span>50% Conservation Max</span>
                <span>Baseline Power Draw</span>
              </div>
            </div>

            <div className={styles.sliderGroup}>
              <div className={styles.sliderHeader}>
                <div className={styles.sliderLabel}>
                  <Sliders size={16} />
                  <span>Online Orders Target</span>
                </div>
                <span className={styles.sliderBadge}>
                  {purchases} orders/month (Baseline: {baseline.purchases})
                </span>
              </div>
              <input 
                type="range"
                min="0"
                max={baseline.purchases}
                value={purchases}
                onChange={(e) => setPurchases(parseInt(e.target.value))}
                className={styles.sliderInput}
              />
              <div className={styles.sliderFooter}>
                <span>Consolidated / Local</span>
                <span>Baseline Deliveries</span>
              </div>
            </div>

          </div>

          {/* Right panel: Impact */}
          <div className={`${styles.impactPanel} glass-card`}>
            <h3>Your Climate Impact Plan</h3>
            
            <div className={styles.savingsBox}>
              <span className={styles.savingsLabel}>Estimated Annual Carbon Reduction</span>
              <h2 className={styles.savingsValue}>{savings.toLocaleString()} kg CO₂</h2>
              <span className={styles.savingsSub}>Which reduces your footprint by {((savings / assessment.total) * 100).toFixed(0)}%!</span>
            </div>

            <div className={styles.equivalentsSection}>
              <h4>Environmental Equivalents</h4>
              <div className={styles.equivGrid}>
                <div className={styles.equivCard}>
                  <span className={styles.equivIcon}>🌳</span>
                  <div>
                    <h5>{treesPlanted} Trees</h5>
                    <p>Equivalent carbon absorbed by mature trees annually</p>
                  </div>
                </div>
                
                <div className={styles.equivCard}>
                  <span className={styles.equivIcon}>✈️</span>
                  <div>
                    <h5>{flightsAvoided} Flights</h5>
                    <p>Short-haul roundtrips avoided in emissions output</p>
                  </div>
                </div>

                <div className={styles.equivCard}>
                  <span className={styles.equivIcon}>🚗</span>
                  <div>
                    <h5>{kmAvoided.toLocaleString()} km</h5>
                    <p>Commuting mileage avoided in standard petrol vehicle</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Projection Cards */}
            <div className={styles.projectionsSection}>
              <h4>Cumulative Savings Over Time</h4>
              <div className={styles.projGrid}>
                <div className={styles.projCard}>
                  <span>1 Year</span>
                  <strong>{(savings / 1000).toFixed(1)} t</strong>
                  <p>CO₂ Saved</p>
                </div>
                
                <div className={styles.projCard}>
                  <span>5 Years</span>
                  <strong>{((savings * 5) / 1000).toFixed(1)} t</strong>
                  <p>CO₂ Saved</p>
                </div>

                <div className={styles.projCard}>
                  <span>10 Years</span>
                  <strong>{((savings * 10) / 1000).toFixed(1)} t</strong>
                  <p>CO₂ Saved</p>
                </div>
              </div>
            </div>

            <button onClick={handleAdopt} className="btn-primary" style={{ width: '100%', marginTop: 'auto', padding: '14px' }}>
              Adopt This Plan <ArrowRight size={18} />
            </button>

          </div>

        </div>

      </div>
    </div>
  );
}
