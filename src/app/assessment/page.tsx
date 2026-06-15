'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { AssessmentData } from '@/utils/carbonCalculator';
import { 
  Car, 
  Bike, 
  Bus, 
  Home, 
  ShoppingBag, 
  Plane, 
  ChevronLeft, 
  ChevronRight, 
  Check,
  Zap,
  DollarSign,
  Coffee,
  Plus,
  Minus
} from 'lucide-react';
import styles from './assessment.module.css';

const COMMUTE_MODES = [
  { id: 'walk_cycle', label: 'Walk / Cycle', icon: Bike },
  { id: 'public', label: 'Public Transport', icon: Bus },
  { id: 'car', label: 'Private Car', icon: Car },
  { id: 'wfh', label: 'Work From Home', icon: Home }
] as const;

const DIET_TYPES = [
  { id: 'vegan', label: 'Vegan', desc: 'No animal products', em: '1.0 t CO₂/yr' },
  { id: 'vegetarian', label: 'Vegetarian', desc: 'No meat, includes dairy/eggs', em: '1.4 t CO₂/yr' },
  { id: 'flexitarian', label: 'Flexitarian', desc: 'Mostly plant-based, occasional meat', em: '1.9 t CO₂/yr' },
  { id: 'meat_eater', label: 'Meat Eater', desc: 'Standard poultry, fish, some red meat', em: '2.5 t CO₂/yr' },
  { id: 'heavy_meat_eater', label: 'Heavy Meat Eater', desc: 'Red meat or lamb almost daily', em: '3.3 t CO₂/yr' }
] as const;

const LOCAL_FOOD_RATIOS = [
  { id: 'under_25', label: 'Under 25% (Mostly imported)' },
  { id: '25_50', label: '25% to 50%' },
  { id: 'over_50', label: 'Over 50% (Farm-to-table focus)' }
] as const;

const ENERGY_SOURCES = [
  { id: 'grid', label: 'Standard Grid Power', desc: 'Fossil-fuel mix (coal/gas)', factor: '0.82 kg/kWh' },
  { id: 'mixed', label: 'Mixed Clean Grid', desc: 'Standard grid + partial rooftop solar', factor: '0.45 kg/kWh' },
  { id: 'solar', label: '100% Rooftop Solar', desc: 'Self-sufficient solar array', factor: '0.05 kg/kWh' }
] as const;

export default function AssessmentPage() {
  const { user, submitAssessment } = useApp();
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);

  // If not logged in, redirect to login
  useEffect(() => {
    if (!user) {
      router.push('/login');
    }
  }, [user, router]);

  // Form State
  const [transport, setTransport] = useState<AssessmentData['transport']>({
    mode: 'car',
    fuelType: 'petrol',
    dailyKm: 15,
    publicHoursPerWeek: 5,
    publicMode: 'bus'
  });

  const [food, setFood] = useState<AssessmentData['food']>({
    dietType: 'meat_eater',
    wasteLevel: 'occasional',
    localFoodRatio: '25_50'
  });

  const [energy, setEnergy] = useState<AssessmentData['energy']>({
    monthlyValue: 300,
    valueType: 'kwh',
    source: 'grid',
    homeSize: '2bhk'
  });

  const [shopping, setShopping] = useState<AssessmentData['shopping']>({
    onlineOrdersPerMonth: 4,
    clothingItemsPerMonth: 1,
    electronicsPerYear: 1
  });

  const [travel, setTravel] = useState<AssessmentData['travel']>({
    shortHaulFlights: 1,
    longHaulFlights: 0,
    hotelNights: 3
  });

  if (!user) return null;

  const handleNext = () => {
    if (currentStep < 5) {
      setCurrentStep(currentStep + 1);
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    const res = await submitAssessment({
      transport,
      food,
      energy,
      shopping,
      travel
    });
    if (res) {
      router.push('/results');
    }
  };

  const updateTransport = <K extends keyof AssessmentData['transport']>(field: K, value: AssessmentData['transport'][K]) => {
    setTransport((prev) => ({ ...prev, [field]: value }));
  };

  const updateFood = <K extends keyof AssessmentData['food']>(field: K, value: AssessmentData['food'][K]) => {
    setFood((prev) => ({ ...prev, [field]: value }));
  };

  const updateEnergy = <K extends keyof AssessmentData['energy']>(field: K, value: AssessmentData['energy'][K]) => {
    setEnergy((prev) => ({ ...prev, [field]: value }));
  };

  const updateShopping = <K extends keyof AssessmentData['shopping']>(field: K, value: AssessmentData['shopping'][K]) => {
    setShopping((prev) => ({ ...prev, [field]: value }));
  };

  const updateTravel = <K extends keyof AssessmentData['travel']>(field: K, value: AssessmentData['travel'][K]) => {
    setTravel((prev) => ({ ...prev, [field]: value }));
  };

  // Stepper helper
  const renderStepper = (value: number, min: number, max: number, onChange: (val: number) => void, label?: string) => (
    <div className={styles.stepper}>
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        className={styles.stepperBtn}
        aria-label={label ? `Decrease ${label}` : 'Decrease'}
      >
        <Minus size={16} />
      </button>
      <span className={styles.stepperValue} aria-live="polite" aria-atomic="true">{value}</span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        className={styles.stepperBtn}
        aria-label={label ? `Increase ${label}` : 'Increase'}
      >
        <Plus size={16} />
      </button>
    </div>
  );

  return (
    <div className={styles.assessment}>
      <div className={styles.container}>
        {/* Progress Bar */}
        <div className={styles.progressContainer}>
          <div className={styles.progressHeader}>
            <span className={styles.stepIndicator}>Step {currentStep} of 5</span>
            <span className={styles.stepTitle}>
              {currentStep === 1 && 'Transportation Emissions'}
              {currentStep === 2 && 'Diet & Food Sourcing'}
              {currentStep === 3 && 'Home Energy Footprint'}
              {currentStep === 4 && 'Shopping & Consumption'}
              {currentStep === 5 && 'Travel & Flights'}
            </span>
          </div>
          <div
            className={styles.progressBar}
            role="progressbar"
            aria-valuenow={currentStep}
            aria-valuemin={1}
            aria-valuemax={5}
            aria-label={`Assessment progress: step ${currentStep} of 5`}
          >
            <div
              className={styles.progressFill}
              style={{ width: `${(currentStep / 5) * 100}%` }}
            ></div>
          </div>
          <div className={styles.stepDots}>
            {[1, 2, 3, 4, 5].map((s) => (
              <div 
                key={s} 
                className={`${styles.dot} ${s < currentStep ? styles.dotCompleted : ''} ${s === currentStep ? styles.dotActive : ''}`}
              >
                {s < currentStep ? <Check size={10} /> : s}
              </div>
            ))}
          </div>
        </div>

        {/* Form Container */}
        <div className={`${styles.card} glass-card`}>
          
          {/* STEP 1: TRANSPORT */}
          {currentStep === 1 && (
            <div className={styles.formGroup}>
              <h3 className={styles.questionTitle}>How do you primarily commute?</h3>
              <div className={styles.buttonGroupGrid}>
                {COMMUTE_MODES.map((item) => {
                  const Icon = item.icon;
                  const active = transport.mode === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`${styles.selectionBtn} ${active ? styles.selectionBtnActive : ''}`}
                      onClick={() => updateTransport('mode', item.id)}
                    >
                      <Icon size={32} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {transport.mode === 'car' && (
                <div className={`${styles.subForm} animate-fade-in-up`}>
                  <div className={styles.inputField}>
                    <label>Fuel Type</label>
                    <select 
                      value={transport.fuelType} 
                      onChange={(e) => updateTransport('fuelType', e.target.value as any)}
                      className={styles.select}
                    >
                      <option value="petrol">Petrol</option>
                      <option value="diesel">Diesel</option>
                      <option value="hybrid">Hybrid</option>
                      <option value="electric">Electric</option>
                    </select>
                  </div>
                  <div className={styles.inputField}>
                    <label>Daily Commute Distance (km)</label>
                    <div className={styles.rangeWrapper}>
                      <input 
                        type="range" 
                        min="1" 
                        max="150" 
                        value={transport.dailyKm} 
                        onChange={(e) => updateTransport('dailyKm', parseInt(e.target.value))}
                        className={styles.rangeInput}
                      />
                      <span className={styles.rangeBadge}>{transport.dailyKm} km/day</span>
                    </div>
                  </div>
                </div>
              )}

              {transport.mode === 'public' && (
                <div className={`${styles.subForm} animate-fade-in-up`}>
                  <div className={styles.inputField}>
                    <label>Public Transport Mode</label>
                    <select 
                      value={transport.publicMode} 
                      onChange={(e) => updateTransport('publicMode', e.target.value as any)}
                      className={styles.select}
                    >
                      <option value="bus">Bus</option>
                      <option value="train">Train</option>
                      <option value="mixed">Mixed (Bus & Train)</option>
                    </select>
                  </div>
                  <div className={styles.inputField}>
                    <label>Usage Hours per Week</label>
                    <div className={styles.rangeWrapper}>
                      <input 
                        type="range" 
                        min="1" 
                        max="40" 
                        value={transport.publicHoursPerWeek} 
                        onChange={(e) => updateTransport('publicHoursPerWeek', parseInt(e.target.value))}
                        className={styles.rangeInput}
                      />
                      <span className={styles.rangeBadge}>{transport.publicHoursPerWeek} hrs/week</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 2: FOOD */}
          {currentStep === 2 && (
            <div className={styles.formGroup}>
              <h3 className={styles.questionTitle}>Which best describes your diet?</h3>
              <div className={styles.foodGrid}>
                {DIET_TYPES.map((item) => {
                  const active = food.dietType === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`${styles.dietCard} ${active ? styles.dietCardActive : ''}`}
                      onClick={() => updateFood('dietType', item.id)}
                    >
                      <div className={styles.dietCheck}>
                        {active && <Check size={12} />}
                      </div>
                      <div className={styles.dietInfo}>
                        <h4>{item.label}</h4>
                        <p>{item.desc}</p>
                      </div>
                      <span className={styles.dietEmission}>{item.em}</span>
                    </button>
                  );
                })}
              </div>

              <div className={styles.subGrid}>
                <div className={styles.inputField}>
                  <label>Food Waste Habits</label>
                  <select
                    value={food.wasteLevel}
                    onChange={(e) => updateFood('wasteLevel', e.target.value as any)}
                    className={styles.select}
                  >
                    <option value="none">Zero Waste (Compost / Meal Planning)</option>
                    <option value="occasional">Occasional Waste (Spoiled veggies / leftovers)</option>
                    <option value="frequent">Frequent Waste (Throw out expired/excess food)</option>
                  </select>
                </div>
                
                <div className={styles.inputField}>
                  <label>How much of your food is locally sourced?</label>
                  <div className={styles.radioGroup}>
                    {LOCAL_FOOD_RATIOS.map((item) => (
                      <label key={item.id} className={styles.radioLabel}>
                        <input 
                          type="radio" 
                          name="localRatio" 
                          checked={food.localFoodRatio === item.id}
                          onChange={() => updateFood('localFoodRatio', item.id)}
                        />
                        <span>{item.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: HOME ENERGY */}
          {currentStep === 3 && (
            <div className={styles.formGroup}>
              <h3 className={styles.questionTitle}>What is your home energy profile?</h3>
              
              <div className={styles.subGrid}>
                <div className={styles.inputField}>
                  <div className={styles.labelToggle}>
                    <label>Monthly Energy Bill</label>
                    <div className={styles.toggleContainer}>
                      <button 
                        type="button" 
                        className={`${styles.toggleBtn} ${energy.valueType === 'kwh' ? styles.toggleActive : ''}`}
                        onClick={() => updateEnergy('valueType', 'kwh')}
                      >
                        kWh
                      </button>
                      <button 
                        type="button" 
                        className={`${styles.toggleBtn} ${energy.valueType === 'inr' ? styles.toggleActive : ''}`}
                        onClick={() => updateEnergy('valueType', 'inr')}
                      >
                        INR
                      </button>
                    </div>
                  </div>
                  
                  <div className={styles.energyInputWrapper}>
                    {energy.valueType === 'inr' ? <DollarSign size={18} className={styles.inputIcon} /> : <Zap size={18} className={styles.inputIcon} />}
                    <input 
                      type="number"
                      value={energy.monthlyValue}
                      onChange={(e) => updateEnergy('monthlyValue', Math.max(0, parseInt(e.target.value) || 0))}
                      className={styles.textInput}
                    />
                  </div>
                  <p className={styles.helpText}>
                    {energy.valueType === 'inr' 
                      ? 'Converts to kWh automatically at ~7 INR/kWh.' 
                      : 'Grid electricity: ~0.82 kg CO₂/kWh.'}
                  </p>
                </div>

                <div className={styles.inputField}>
                  <label>Home Dimensions</label>
                  <select
                    value={energy.homeSize}
                    onChange={(e) => updateEnergy('homeSize', e.target.value as any)}
                    className={styles.select}
                  >
                    <option value="studio">Studio Apartment</option>
                    <option value="1bhk">1 BHK / Small House</option>
                    <option value="2bhk">2 BHK / Medium House</option>
                    <option value="larger">3+ BHK / Large Bungalow</option>
                  </select>
                </div>
              </div>

              <div className={styles.inputField} style={{ marginTop: '24px' }}>
                <label>Household Electricity Source</label>
                <div className={styles.energySourceGrid}>
                  {ENERGY_SOURCES.map((item) => {
                    const active = energy.source === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`${styles.energySourceCard} ${active ? styles.energySourceCardActive : ''}`}
                        onClick={() => updateEnergy('source', item.id)}
                      >
                        <h4>{item.label}</h4>
                        <p>{item.desc}</p>
                        <span className={styles.sourceFactor}>{item.factor}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: SHOPPING */}
          {currentStep === 4 && (
            <div className={styles.formGroup}>
              <h3 className={styles.questionTitle}>Retail and Shopping Frequency</h3>
              <p className={styles.subtext}>Enter your average purchasing frequency over a typical month or year.</p>
              
              <div className={styles.stepperContainer}>
                <div className={styles.stepperRow}>
                  <div>
                    <h4>Online Shopping Orders</h4>
                    <p>Includes courier delivery, transit vehicle fuel, and package waste (4.5 kg CO₂/order).</p>
                  </div>
                  {renderStepper(shopping.onlineOrdersPerMonth, 0, 50, (val) => updateShopping('onlineOrdersPerMonth', val), 'online orders per month')}
                  <span className={styles.stepperTotal}>/ month</span>
                </div>
                
                <div className={styles.stepperRow}>
                  <div>
                    <h4>New Clothing Items</h4>
                    <p>Includes textile manufacturing, chemical dyeing, and global shipping (10 kg CO₂/item).</p>
                  </div>
                  {renderStepper(shopping.clothingItemsPerMonth, 0, 30, (val) => updateShopping('clothingItemsPerMonth', val), 'clothing items per month')}
                  <span className={styles.stepperTotal}>/ month</span>
                </div>

                <div className={styles.stepperRow}>
                  <div>
                    <h4>Major Electronics Purchased</h4>
                    <p>Includes manufacturing minerals, batteries, processors, and logistics (70 kg CO₂/gadget).</p>
                  </div>
                  {renderStepper(shopping.electronicsPerYear, 0, 10, (val) => updateShopping('electronicsPerYear', val), 'electronics per year')}
                  <span className={styles.stepperTotal}>/ year</span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: TRAVEL */}
          {currentStep === 5 && (
            <div className={styles.formGroup}>
              <h3 className={styles.questionTitle}>Annual Flight & Lodging Profile</h3>
              <p className={styles.subtext}>Enter your average flight count and vacation nights over the last 12 months.</p>

              <div className={styles.stepperContainer}>
                <div className={styles.stepperRow}>
                  <div>
                    <h4>Short-Haul Flights (under 4 hours)</h4>
                    <p>Includes domestic or quick regional roundtrips (255 kg CO₂/flight).</p>
                  </div>
                  {renderStepper(travel.shortHaulFlights, 0, 30, (val) => updateTravel('shortHaulFlights', val), 'short-haul flights per year')}
                  <span className={styles.stepperTotal}>/ year</span>
                </div>

                <div className={styles.stepperRow}>
                  <div>
                    <h4>Long-Haul Flights (over 4 hours)</h4>
                    <p>Includes international long trips with high fuel loads (1,620 kg CO₂/flight).</p>
                  </div>
                  {renderStepper(travel.longHaulFlights, 0, 15, (val) => updateTravel('longHaulFlights', val), 'long-haul flights per year')}
                  <span className={styles.stepperTotal}>/ year</span>
                </div>

                <div className={styles.stepperRow}>
                  <div>
                    <h4>Hotel Lodging Stays</h4>
                    <p>Includes hotel HVAC running, pool heat, laundry services, and buffers (15 kg CO₂/night).</p>
                  </div>
                  {renderStepper(travel.hotelNights, 0, 100, (val) => updateTravel('hotelNights', val), 'hotel nights per year')}
                  <span className={styles.stepperTotal}>/ year</span>
                </div>
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className={styles.cardActions}>
            <button
              type="button"
              onClick={handleBack}
              disabled={currentStep === 1}
              className="btn-secondary"
            >
              <ChevronLeft size={16} /> Back
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="btn-primary"
            >
              {currentStep === 5 ? 'Calculate Carbon Score' : 'Next Step'} <ChevronRight size={16} />
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
