import {
  calculateTransportCO2,
  calculateFoodCO2,
  calculateEnergyCO2,
  calculateShoppingCO2,
  calculateTravelCO2,
  calculateScore,
  calculateAssessment,
  getCategoryAndColor,
  AssessmentData
} from '../utils/carbonCalculator';

describe('Carbon Calculator Engine', () => {

  describe('calculateTransportCO2', () => {
    test('Walk/Cycle and WFH should return 0', () => {
      expect(calculateTransportCO2({ mode: 'walk_cycle' })).toBe(0);
      expect(calculateTransportCO2({ mode: 'wfh' })).toBe(0);
    });

    test('Car (Petrol) daily 20km = 20 * 365 * 0.21 = 1533', () => {
      expect(calculateTransportCO2({ mode: 'car', fuelType: 'petrol', dailyKm: 20 })).toBe(1533);
    });

    test('Car (Electric) daily 50km = 50 * 365 * 0.05 = 913', () => {
      expect(calculateTransportCO2({ mode: 'car', fuelType: 'electric', dailyKm: 50 })).toBe(913);
    });

    test('Car (Diesel) daily 10km = 10 * 365 * 0.17 = 621', () => {
      expect(calculateTransportCO2({ mode: 'car', fuelType: 'diesel', dailyKm: 10 })).toBe(621);
    });

    test('Car (Hybrid) daily 10km = 10 * 365 * 0.10 = 365', () => {
      expect(calculateTransportCO2({ mode: 'car', fuelType: 'hybrid', dailyKm: 10 })).toBe(365);
    });

    test('Public Transport (Bus) 10 hrs/week = 10 * 25 * 52 * 0.089 = 1157', () => {
      expect(calculateTransportCO2({ mode: 'public', publicMode: 'bus', publicHoursPerWeek: 10 })).toBe(1157);
    });

    test('Public Transport (Train) 10 hrs/week = 10 * 25 * 52 * 0.041 = 533', () => {
      expect(calculateTransportCO2({ mode: 'public', publicMode: 'train', publicHoursPerWeek: 10 })).toBe(533);
    });

    test('Car with negative dailyKm should clamp to 0', () => {
      expect(calculateTransportCO2({ mode: 'car', fuelType: 'petrol', dailyKm: -10 })).toBe(0);
    });

    test('Public transport with negative hours should clamp to 0', () => {
      expect(calculateTransportCO2({ mode: 'public', publicMode: 'bus', publicHoursPerWeek: -5 })).toBe(0);
    });

    test('Car with undefined dailyKm defaults to 0', () => {
      expect(calculateTransportCO2({ mode: 'car', fuelType: 'petrol' })).toBe(0);
    });
  });

  describe('calculateFoodCO2', () => {
    test('Vegan, no waste, over 50% local = 1000 * (1 + 0 - 0.1) = 900', () => {
      expect(calculateFoodCO2({ dietType: 'vegan', wasteLevel: 'none', localFoodRatio: 'over_50' })).toBe(900);
    });

    test('Heavy Meat Eater, frequent waste, under 25% local = 3300 * 1.35 = 4455', () => {
      expect(calculateFoodCO2({ dietType: 'heavy_meat_eater', wasteLevel: 'frequent', localFoodRatio: 'under_25' })).toBe(4455);
    });

    test('Vegetarian, occasional waste, 25-50% local = 1400 * 1.1 = 1540', () => {
      expect(calculateFoodCO2({ dietType: 'vegetarian', wasteLevel: 'occasional', localFoodRatio: '25_50' })).toBe(1540);
    });

    test('Flexitarian, no waste, 25-50% local = 1900', () => {
      expect(calculateFoodCO2({ dietType: 'flexitarian', wasteLevel: 'none', localFoodRatio: '25_50' })).toBe(1900);
    });
  });

  describe('calculateEnergyCO2', () => {
    test('Grid electricity 300 kWh = 300 * 12 * 0.82 = 2952', () => {
      expect(calculateEnergyCO2({ monthlyValue: 300, valueType: 'kwh', source: 'grid', homeSize: '2bhk' })).toBe(2952);
    });

    test('Grid electricity 2100 INR = 2100 / 7 = 300 kWh = 300 * 12 * 0.82 = 2952', () => {
      expect(calculateEnergyCO2({ monthlyValue: 2100, valueType: 'inr', source: 'grid', homeSize: '2bhk' })).toBe(2952);
    });

    test('Solar electricity 500 kWh = 500 * 12 * 0.05 = 300', () => {
      expect(calculateEnergyCO2({ monthlyValue: 500, valueType: 'kwh', source: 'solar', homeSize: 'larger' })).toBe(300);
    });

    test('Mixed energy 200 kWh = 200 * 12 * 0.45 = 1080', () => {
      expect(calculateEnergyCO2({ monthlyValue: 200, valueType: 'kwh', source: 'mixed', homeSize: '1bhk' })).toBe(1080);
    });

    test('Negative monthly value clamps to 0', () => {
      expect(calculateEnergyCO2({ monthlyValue: -100, valueType: 'kwh', source: 'grid', homeSize: 'studio' })).toBe(0);
    });
  });

  describe('calculateShoppingCO2', () => {
    test('4 orders/month, 2 clothes/month, 1 electronics/year = 216 + 240 + 70 = 526', () => {
      expect(calculateShoppingCO2({ onlineOrdersPerMonth: 4, clothingItemsPerMonth: 2, electronicsPerYear: 1 })).toBe(526);
    });

    test('Zero shopping should return 0', () => {
      expect(calculateShoppingCO2({ onlineOrdersPerMonth: 0, clothingItemsPerMonth: 0, electronicsPerYear: 0 })).toBe(0);
    });

    test('Negative values should clamp to 0', () => {
      expect(calculateShoppingCO2({ onlineOrdersPerMonth: -2, clothingItemsPerMonth: -1, electronicsPerYear: -3 })).toBe(0);
    });
  });

  describe('calculateTravelCO2', () => {
    test('2 short-haul, 1 long-haul, 5 hotel nights = 510 + 1620 + 75 = 2205', () => {
      expect(calculateTravelCO2({ shortHaulFlights: 2, longHaulFlights: 1, hotelNights: 5 })).toBe(2205);
    });

    test('Zero travel should return 0', () => {
      expect(calculateTravelCO2({ shortHaulFlights: 0, longHaulFlights: 0, hotelNights: 0 })).toBe(0);
    });

    test('Negative values should clamp to 0', () => {
      expect(calculateTravelCO2({ shortHaulFlights: -1, longHaulFlights: -2, hotelNights: -5 })).toBe(0);
    });
  });

  describe('calculateScore', () => {
    test('Score boundaries', () => {
      expect(calculateScore(0)).toBe(1000);
      expect(calculateScore(15000)).toBe(0);
      expect(calculateScore(20000)).toBe(0); // caps at 0
      expect(calculateScore(7500)).toBe(500); // 50%
    });

    test('Typical footprint 3000 kg = 800 score', () => {
      expect(calculateScore(3000)).toBe(800);
    });
  });

  describe('getCategoryAndColor', () => {
    test('Score >= 800 returns Eco Pioneer', () => {
      const result = getCategoryAndColor(800);
      expect(result.category).toBe('Eco Pioneer');
      expect(result.color).toBe('#22C55E');
      expect(result.badge).toBe('🌿');
    });

    test('Score >= 600 returns Climate Conscious', () => {
      const result = getCategoryAndColor(650);
      expect(result.category).toBe('Climate Conscious');
      expect(result.color).toBe('#14B8A6');
    });

    test('Score >= 400 returns Average Emitter', () => {
      const result = getCategoryAndColor(500);
      expect(result.category).toBe('Average Emitter');
      expect(result.color).toBe('#F59E0B');
    });

    test('Score >= 200 returns High Emitter', () => {
      const result = getCategoryAndColor(300);
      expect(result.category).toBe('High Emitter');
      expect(result.color).toBe('#EF4444');
    });

    test('Score < 200 returns Climate Critical', () => {
      const result = getCategoryAndColor(100);
      expect(result.category).toBe('Climate Critical');
      expect(result.badge).toBe('🚨');
    });

    test('Score boundary: exactly 600 = Climate Conscious', () => {
      expect(getCategoryAndColor(600).category).toBe('Climate Conscious');
    });

    test('Score boundary: exactly 400 = Average Emitter', () => {
      expect(getCategoryAndColor(400).category).toBe('Average Emitter');
    });

    test('Score boundary: exactly 200 = High Emitter', () => {
      expect(getCategoryAndColor(200).category).toBe('High Emitter');
    });
  });

  describe('calculateAssessment (full integration)', () => {
    test('Best-case scenario: vegan, solar, walk, no shopping/travel', () => {
      const data: AssessmentData = {
        transport: { mode: 'walk_cycle' },
        food: { dietType: 'vegan', wasteLevel: 'none', localFoodRatio: 'over_50' }, // 900
        energy: { monthlyValue: 100, valueType: 'kwh', source: 'solar', homeSize: 'studio' }, // 100 * 12 * 0.05 = 60
        shopping: { onlineOrdersPerMonth: 0, clothingItemsPerMonth: 0, electronicsPerYear: 0 }, // 0
        travel: { shortHaulFlights: 0, longHaulFlights: 0, hotelNights: 0 }, // 0
      };

      const result = calculateAssessment(data);
      expect(result.total).toBe(960);
      expect(result.score).toBe(936);
      expect(result.category).toBe('Eco Pioneer');
    });

    test('High-emission scenario returns low score and correct category', () => {
      const data: AssessmentData = {
        transport: { mode: 'car', fuelType: 'petrol', dailyKm: 50 }, // 50 * 365 * 0.21 = 3833
        food: { dietType: 'heavy_meat_eater', wasteLevel: 'frequent', localFoodRatio: 'under_25' }, // 4455
        energy: { monthlyValue: 800, valueType: 'kwh', source: 'grid', homeSize: 'larger' }, // 800 * 12 * 0.82 = 7872
        shopping: { onlineOrdersPerMonth: 10, clothingItemsPerMonth: 5, electronicsPerYear: 3 }, // 540 + 600 + 210 = 1350 -- wait let me calc: 10*12*4.5=540; 5*12*10=600; 3*70=210 total=1350
        travel: { shortHaulFlights: 4, longHaulFlights: 2, hotelNights: 20 }, // 1020 + 3240 + 300 = 4560
      };

      const result = calculateAssessment(data);
      expect(result.total).toBeGreaterThan(10000);
      expect(result.score).toBeLessThan(400);
    });
  });
});
