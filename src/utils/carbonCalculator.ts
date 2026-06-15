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

export const MAX_EXPECTED_CO2_KG = 15000; // 15 tonnes CO2/year

export function calculateTransportCO2(transport: AssessmentData['transport']): number {
  if (transport.mode === 'walk_cycle' || transport.mode === 'wfh') {
    return 0;
  }

  if (transport.mode === 'car') {
    const dailyKm = Math.max(0, transport.dailyKm || 0);
    const annualKm = dailyKm * 365;
    let factor = 0.21; // petrol default
    if (transport.fuelType === 'diesel') factor = 0.17;
    else if (transport.fuelType === 'electric') factor = 0.05;
    else if (transport.fuelType === 'hybrid') factor = 0.10;
    return Math.round(annualKm * factor);
  }

  if (transport.mode === 'public') {
    const hoursPerWeek = Math.max(0, transport.publicHoursPerWeek || 0);
    const speed = 25; // average speed in km/h
    const annualKm = hoursPerWeek * speed * 52;
    
    let factor = 0.089; // bus default
    if (transport.publicMode === 'train') factor = 0.041;
    else if (transport.publicMode === 'mixed') factor = (0.089 + 0.041) / 2; // ~0.065
    
    return Math.round(annualKm * factor);
  }

  return 0;
}

export function calculateFoodCO2(food: AssessmentData['food']): number {
  let base = 2500; // meat_eater default
  if (food.dietType === 'vegan') base = 1000;
  else if (food.dietType === 'vegetarian') base = 1400;
  else if (food.dietType === 'flexitarian') base = 1900;
  else if (food.dietType === 'heavy_meat_eater') base = 3300;

  let wasteMultiplier = 0.0;
  if (food.wasteLevel === 'occasional') wasteMultiplier = 0.10;
  else if (food.wasteLevel === 'frequent') wasteMultiplier = 0.25;

  let localMultiplier = 0.0;
  if (food.localFoodRatio === 'under_25') localMultiplier = 0.10;
  else if (food.localFoodRatio === 'over_50') localMultiplier = -0.10;

  return Math.round(base * (1 + wasteMultiplier + localMultiplier));
}

export function calculateEnergyCO2(energy: AssessmentData['energy']): number {
  let kwh = Math.max(0, energy.monthlyValue || 0);
  if (energy.valueType === 'inr') {
    kwh = kwh / 7; // Convert INR to kWh at typical 7 INR/kWh rate
  }

  const annualKwh = kwh * 12;

  let factor = 0.82; // grid average (India)
  if (energy.source === 'solar') factor = 0.05;
  else if (energy.source === 'mixed') factor = 0.45;

  return Math.round(annualKwh * factor);
}

export function calculateShoppingCO2(shopping: AssessmentData['shopping']): number {
  const onlineCo2 = Math.max(0, shopping.onlineOrdersPerMonth || 0) * 12 * 4.5;
  const clothingCo2 = Math.max(0, shopping.clothingItemsPerMonth || 0) * 12 * 10;
  const electronicsCo2 = Math.max(0, shopping.electronicsPerYear || 0) * 70;
  return Math.round(onlineCo2 + clothingCo2 + electronicsCo2);
}

export function calculateTravelCO2(travel: AssessmentData['travel']): number {
  const shortCo2 = Math.max(0, travel.shortHaulFlights || 0) * 255;
  const longCo2 = Math.max(0, travel.longHaulFlights || 0) * 1620;
  const hotelCo2 = Math.max(0, travel.hotelNights || 0) * 15;
  return Math.round(shortCo2 + longCo2 + hotelCo2);
}

export function calculateScore(totalCO2Kg: number): number {
  const score = 1000 - (totalCO2Kg / MAX_EXPECTED_CO2_KG) * 1000;
  return Math.max(0, Math.round(score));
}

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

export function calculateAssessment(data: AssessmentData): CO2Breakdown & { score: number; category: string; color: string; badge: string } {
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
