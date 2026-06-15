/**
 * @fileoverview Carbon footprint calculation engine for EcoPilot AI.
 * All emission factors are sourced from publicly available lifecycle-assessment
 * literature and aligned with IPCC 2021 data where applicable.
 */

// ─── Emission Factor Constants ───────────────────────────────────────────────

/** kg CO₂ per km for a petrol car */
const FACTOR_CAR_PETROL = 0.21;
/** kg CO₂ per km for a diesel car */
const FACTOR_CAR_DIESEL = 0.17;
/** kg CO₂ per km for an electric car (grid-average, India) */
const FACTOR_CAR_ELECTRIC = 0.05;
/** kg CO₂ per km for a hybrid car */
const FACTOR_CAR_HYBRID = 0.10;

/** Average speed assumed for public transport calculations (km/h) */
const PUBLIC_TRANSPORT_SPEED_KMH = 25;
/** Weeks in a year */
const WEEKS_PER_YEAR = 52;
/** kg CO₂ per km for bus travel */
const FACTOR_BUS = 0.089;
/** kg CO₂ per km for train travel */
const FACTOR_TRAIN = 0.041;
/** kg CO₂ per km for mixed public transport */
const FACTOR_MIXED_PUBLIC = (FACTOR_BUS + FACTOR_TRAIN) / 2;

/** Baseline annual food emissions in kg CO₂ by diet type */
const DIET_BASE_KG: Record<string, number> = {
  vegan: 1000,
  vegetarian: 1400,
  flexitarian: 1900,
  meat_eater: 2500,
  heavy_meat_eater: 3300,
};

/** INR to kWh conversion rate (typical India residential tariff) */
const INR_PER_KWH = 7;
/** kg CO₂ per kWh — India grid average */
const FACTOR_GRID_KWH = 0.82;
/** kg CO₂ per kWh — 100% solar */
const FACTOR_SOLAR_KWH = 0.05;
/** kg CO₂ per kWh — mixed grid + solar */
const FACTOR_MIXED_ENERGY_KWH = 0.45;
/** Months in a year */
const MONTHS_PER_YEAR = 12;

/** kg CO₂ per online parcel delivery order */
const FACTOR_ONLINE_ORDER_KG = 4.5;
/** kg CO₂ per new clothing item purchased */
const FACTOR_CLOTHING_ITEM_KG = 10;
/** kg CO₂ per electronics device (avg.) */
const FACTOR_ELECTRONICS_KG = 70;

/** kg CO₂ per short-haul flight (round-trip < 4 hrs) */
const FACTOR_SHORT_HAUL_FLIGHT_KG = 255;
/** kg CO₂ per long-haul flight (round-trip > 4 hrs) */
const FACTOR_LONG_HAUL_FLIGHT_KG = 1620;
/** kg CO₂ per hotel night */
const FACTOR_HOTEL_NIGHT_KG = 15;

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AssessmentData {
  transport: {
    mode: 'walk_cycle' | 'public' | 'car' | 'wfh';
    fuelType?: 'petrol' | 'diesel' | 'electric' | 'hybrid';
    dailyKm?: number;
    publicHoursPerWeek?: number;
    publicMode?: 'bus' | 'train' | 'mixed';
  };
  food: {
    dietType: 'vegan' | 'vegetarian' | 'flexitarian' | 'meat_eater' | 'heavy_meat_eater';
    wasteLevel: 'none' | 'occasional' | 'frequent';
    localFoodRatio: 'under_25' | '25_50' | 'over_50';
  };
  energy: {
    monthlyValue: number; // in kWh or INR
    valueType: 'kwh' | 'inr';
    source: 'grid' | 'solar' | 'mixed';
    homeSize: 'studio' | '1bhk' | '2bhk' | 'larger';
  };
  shopping: {
    onlineOrdersPerMonth: number;
    clothingItemsPerMonth: number;
    electronicsPerYear: number;
  };
  travel: {
    shortHaulFlights: number; // under 4 hrs
    longHaulFlights: number;  // over 4 hrs
    hotelNights: number;
  };
}

export interface CO2Breakdown {
  transport: number;
  food: number;
  energy: number;
  shopping: number;
  travel: number;
  total: number;
}

export interface AssessmentResult extends CO2Breakdown {
  score: number;
  category: string;
  color: string;
  badge: string;
}

/** Maximum realistic annual CO₂ emission for scoring (15 tonnes) */
export const MAX_EXPECTED_CO2_KG = 15_000;

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Clamps a value to be non-negative. */
function clampPositive(value: number): number {
  return Math.max(0, value);
}

// ─── Calculator Functions ─────────────────────────────────────────────────────

/**
 * Calculates annual transport CO₂ emissions in kg.
 *
 * @param transport - Transport section of the user's assessment data.
 * @returns Annual CO₂ emissions in kg (always non-negative, rounded).
 */
export function calculateTransportCO2(transport: AssessmentData['transport']): number {
  if (transport.mode === 'walk_cycle' || transport.mode === 'wfh') {
    return 0;
  }

  if (transport.mode === 'car') {
    const dailyKm = clampPositive(transport.dailyKm ?? 0);
    const annualKm = dailyKm * 365;

    const factors: Record<string, number> = {
      petrol: FACTOR_CAR_PETROL,
      diesel: FACTOR_CAR_DIESEL,
      electric: FACTOR_CAR_ELECTRIC,
      hybrid: FACTOR_CAR_HYBRID,
    };
    const factor = factors[transport.fuelType ?? 'petrol'] ?? FACTOR_CAR_PETROL;
    return Math.round(annualKm * factor);
  }

  if (transport.mode === 'public') {
    const hoursPerWeek = clampPositive(transport.publicHoursPerWeek ?? 0);
    const annualKm = hoursPerWeek * PUBLIC_TRANSPORT_SPEED_KMH * WEEKS_PER_YEAR;

    const factors: Record<string, number> = {
      bus: FACTOR_BUS,
      train: FACTOR_TRAIN,
      mixed: FACTOR_MIXED_PUBLIC,
    };
    const factor = factors[transport.publicMode ?? 'bus'] ?? FACTOR_BUS;
    return Math.round(annualKm * factor);
  }

  return 0;
}

/**
 * Calculates annual food CO₂ emissions in kg, adjusted for waste and local-food ratio.
 *
 * @param food - Food section of the user's assessment data.
 * @returns Annual CO₂ emissions in kg (rounded).
 */
export function calculateFoodCO2(food: AssessmentData['food']): number {
  const base = DIET_BASE_KG[food.dietType] ?? DIET_BASE_KG.meat_eater;

  const wasteMultipliers: Record<string, number> = {
    none: 0.0,
    occasional: 0.10,
    frequent: 0.25,
  };
  const wasteMultiplier = wasteMultipliers[food.wasteLevel] ?? 0;

  const localMultipliers: Record<string, number> = {
    under_25: 0.10,
    '25_50': 0.0,
    over_50: -0.10,
  };
  const localMultiplier = localMultipliers[food.localFoodRatio] ?? 0;

  return Math.round(base * (1 + wasteMultiplier + localMultiplier));
}

/**
 * Calculates annual home energy CO₂ emissions in kg.
 * Accepts either kWh or INR monthly values, converting INR at a standard rate.
 *
 * @param energy - Energy section of the user's assessment data.
 * @returns Annual CO₂ emissions in kg (non-negative, rounded).
 */
export function calculateEnergyCO2(energy: AssessmentData['energy']): number {
  let kwh = clampPositive(energy.monthlyValue ?? 0);
  if (energy.valueType === 'inr') {
    kwh = kwh / INR_PER_KWH;
  }

  const annualKwh = kwh * MONTHS_PER_YEAR;

  const factors: Record<string, number> = {
    grid: FACTOR_GRID_KWH,
    solar: FACTOR_SOLAR_KWH,
    mixed: FACTOR_MIXED_ENERGY_KWH,
  };
  const factor = factors[energy.source] ?? FACTOR_GRID_KWH;

  return Math.round(annualKwh * factor);
}

/**
 * Calculates annual shopping CO₂ emissions in kg.
 *
 * @param shopping - Shopping section of the user's assessment data.
 * @returns Annual CO₂ emissions in kg (non-negative, rounded).
 */
export function calculateShoppingCO2(shopping: AssessmentData['shopping']): number {
  const onlineCo2 = clampPositive(shopping.onlineOrdersPerMonth ?? 0) * MONTHS_PER_YEAR * FACTOR_ONLINE_ORDER_KG;
  const clothingCo2 = clampPositive(shopping.clothingItemsPerMonth ?? 0) * MONTHS_PER_YEAR * FACTOR_CLOTHING_ITEM_KG;
  const electronicsCo2 = clampPositive(shopping.electronicsPerYear ?? 0) * FACTOR_ELECTRONICS_KG;
  return Math.round(onlineCo2 + clothingCo2 + electronicsCo2);
}

/**
 * Calculates annual air-travel and lodging CO₂ emissions in kg.
 *
 * @param travel - Travel section of the user's assessment data.
 * @returns Annual CO₂ emissions in kg (non-negative, rounded).
 */
export function calculateTravelCO2(travel: AssessmentData['travel']): number {
  const shortCo2 = clampPositive(travel.shortHaulFlights ?? 0) * FACTOR_SHORT_HAUL_FLIGHT_KG;
  const longCo2 = clampPositive(travel.longHaulFlights ?? 0) * FACTOR_LONG_HAUL_FLIGHT_KG;
  const hotelCo2 = clampPositive(travel.hotelNights ?? 0) * FACTOR_HOTEL_NIGHT_KG;
  return Math.round(shortCo2 + longCo2 + hotelCo2);
}

/**
 * Converts a total annual CO₂ footprint (kg) to a 0–1000 EcoPilot score.
 * Higher scores represent lower emissions.
 *
 * @param totalCO2Kg - Total annual CO₂ emissions in kg.
 * @returns Score between 0 and 1000 (inclusive).
 */
export function calculateScore(totalCO2Kg: number): number {
  const score = 1000 - (totalCO2Kg / MAX_EXPECTED_CO2_KG) * 1000;
  return Math.max(0, Math.round(score));
}

/**
 * Maps an EcoPilot score to a human-readable category with colour and badge emoji.
 *
 * @param score - EcoPilot score (0–1000).
 * @returns Object containing `category` label, hex `color`, and `badge` emoji.
 */
export function getCategoryAndColor(score: number): { category: string; color: string; badge: string } {
  if (score >= 800) {
    return { category: 'Eco Pioneer', color: '#22C55E', badge: '🌿' };
  } else if (score >= 600) {
    return { category: 'Climate Conscious', color: '#14B8A6', badge: '🌱' };
  } else if (score >= 400) {
    return { category: 'Average Emitter', color: '#F59E0B', badge: '⚡' };
  } else if (score >= 200) {
    return { category: 'High Emitter', color: '#EF4444', badge: '🔥' };
  } else {
    return { category: 'Climate Critical', color: '#EF4444', badge: '🚨' };
  }
}

/**
 * Runs a full carbon footprint assessment across all lifestyle categories.
 *
 * @param data - Complete user assessment data.
 * @returns A breakdown of CO₂ by category, total, score, and category label.
 */
export function calculateAssessment(data: AssessmentData): AssessmentResult {
  const transport = calculateTransportCO2(data.transport);
  const food = calculateFoodCO2(data.food);
  const energy = calculateEnergyCO2(data.energy);
  const shopping = calculateShoppingCO2(data.shopping);
  const travel = calculateTravelCO2(data.travel);

  const total = transport + food + energy + shopping + travel;
  const score = calculateScore(total);
  const categoryInfo = getCategoryAndColor(score);

  return {
    transport,
    food,
    energy,
    shopping,
    travel,
    total,
    score,
    ...categoryInfo,
  };
}
