import {
  calculateTransportCO2,
  calculateFoodCO2,
  calculateEnergyCO2,
  calculateShoppingCO2,
  calculateTravelCO2,
  calculateScore,
  calculateAssessment,
  AssessmentData
} from '../utils/carbonCalculator';

describe('Carbon Calculator Engine', () => {
  
  test('Transport CO2 calculations', () => {
    // Walk/Cycle and WFH should be 0
    expect(calculateTransportCO2({ mode: 'walk_cycle' })).toBe(0);
    expect(calculateTransportCO2({ mode: 'wfh' })).toBe(0);

    // Car (Petrol) daily 20km = 20 * 365 * 0.21 = 1533
    expect(calculateTransportCO2({ mode: 'car', fuelType: 'petrol', dailyKm: 20 })).toBe(1533);
    
    // Car (Electric) daily 50km = 50 * 365 * 0.05 = 913
    expect(calculateTransportCO2({ mode: 'car', fuelType: 'electric', dailyKm: 50 })).toBe(913);

    // Public Transport (Bus) 10 hrs/week = 10 * 25 * 52 * 0.089 = 1157
    expect(calculateTransportCO2({ mode: 'public', publicMode: 'bus', publicHoursPerWeek: 10 })).toBe(1157);
  });

  test('Food CO2 calculations', () => {
    // Vegan, no waste, over 50% local = 1000 * (1 + 0 - 0.1) = 900
    expect(calculateFoodCO2({ dietType: 'vegan', wasteLevel: 'none', localFoodRatio: 'over_50' })).toBe(900);

    // Heavy Meat Eater, frequent waste, under 25% local = 3300 * (1 + 0.25 + 0.10) = 3300 * 1.35 = 4455
    expect(calculateFoodCO2({ dietType: 'heavy_meat_eater', wasteLevel: 'frequent', localFoodRatio: 'under_25' })).toBe(4455);
  });

  test('Home Energy CO2 calculations', () => {
    // Grid electricity 300 kWh = 300 * 12 * 0.82 = 2952
    expect(calculateEnergyCO2({ monthlyValue: 300, valueType: 'kwh', source: 'grid', homeSize: '2bhk' })).toBe(2952);

    // Grid electricity 2100 INR = 2100 / 7 = 300 kWh = 300 * 12 * 0.82 = 2952
    expect(calculateEnergyCO2({ monthlyValue: 2100, valueType: 'inr', source: 'grid', homeSize: '2bhk' })).toBe(2952);

    // Solar electricity 500 kWh = 500 * 12 * 0.05 = 300
    expect(calculateEnergyCO2({ monthlyValue: 500, valueType: 'kwh', source: 'solar', homeSize: 'larger' })).toBe(300);
  });

  test('Shopping and Travel CO2 calculations', () => {
    // Shopping: 4 orders/month, 2 clothes/month, 1 electronics/year
    // (4 * 12 * 4.5) + (2 * 12 * 10) + (1 * 70) = 216 + 240 + 70 = 526
    expect(calculateShoppingCO2({ onlineOrdersPerMonth: 4, clothingItemsPerMonth: 2, electronicsPerYear: 1 })).toBe(526);

    // Travel: 2 short-haul, 1 long-haul, 5 hotel nights
    // (2 * 255) + (1 * 1620) + (5 * 15) = 510 + 1620 + 75 = 2205
    expect(calculateTravelCO2({ shortHaulFlights: 2, longHaulFlights: 1, hotelNights: 5 })).toBe(2205);
  });

  test('Score boundaries', () => {
    expect(calculateScore(0)).toBe(1000);
    expect(calculateScore(15000)).toBe(0);
    expect(calculateScore(20000)).toBe(0); // caps at 0
    expect(calculateScore(7500)).toBe(500); // 50%
  });

  test('Full assessment calculation', () => {
    const data: AssessmentData = {
      transport: { mode: 'walk_cycle' },
      food: { dietType: 'vegan', wasteLevel: 'none', localFoodRatio: 'over_50' }, // 900
      energy: { monthlyValue: 100, valueType: 'kwh', source: 'solar', homeSize: 'studio' }, // 100 * 12 * 0.05 = 60
      shopping: { onlineOrdersPerMonth: 0, clothingItemsPerMonth: 0, electronicsPerYear: 0 }, // 0
      travel: { shortHaulFlights: 0, longHaulFlights: 0, hotelNights: 0 } // 0
    };
    
    const result = calculateAssessment(data);
    expect(result.total).toBe(960);
    expect(result.score).toBe(936); // 1000 - (960 / 15000) * 1000 = 1000 - 64 = 936
    expect(result.category).toBe('Eco Pioneer');
  });

});
