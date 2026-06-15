import { POST as assessmentPost } from '../app/api/assessment/route';
import { POST as challengesPost } from '../app/api/challenges/route';
import { POST as chatPost } from '../app/api/chat/route';
import { POST as generateReportPost } from '../app/api/generate-report/route';

// Mock the Gemini functions
jest.mock('../lib/gemini', () => ({
  askGeminiChallenges: jest.fn().mockResolvedValue([
    { title: 'Test Challenge', description: 'Desc', category: 'food', estimatedCO2SavedKg: 10, xpReward: 100, difficulty: 'Easy' }
  ]),
  askGeminiCoachChat: jest.fn().mockResolvedValue('Hello from Gemini Coach'),
  askGeminiReport: jest.fn().mockResolvedValue({
    summary: 'Mock report',
    topSources: ['Source 1'],
    recommendations: ['Rec 1'],
    motivationalClose: 'Close'
  })
}));

// Suppress console.error in tests
let consoleErrorSpy: jest.SpyInstance;
beforeAll(() => {
  consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
});
afterAll(() => {
  consoleErrorSpy.mockRestore();
});

describe('API Route Handlers', () => {
  
  test('/api/assessment - valid input', async () => {
    const payload = {
      transport: { mode: 'walk_cycle' },
      food: { dietType: 'vegan', wasteLevel: 'none', localFoodRatio: 'over_50' },
      energy: { monthlyValue: 100, valueType: 'kwh', source: 'solar', homeSize: 'studio' },
      shopping: { onlineOrdersPerMonth: 0, clothingItemsPerMonth: 0, electronicsPerYear: 0 },
      travel: { shortHaulFlights: 0, longHaulFlights: 0, hotelNights: 0 }
    };
    
    const req = new Request('http://localhost/api/assessment', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    
    const res = await assessmentPost(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.assessment.total).toBe(960);
  });

  test('/api/assessment - missing fields', async () => {
    const payload = { transport: { mode: 'walk_cycle' } };
    const req = new Request('http://localhost/api/assessment', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    
    const res = await assessmentPost(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe('Missing lifestyle inputs');
  });

  test('/api/challenges - valid input', async () => {
    const payload = {
      topCategory: 'food',
      name: 'Priya',
      totalCO2Kg: 2000,
      score: 800,
      breakdown: { transport: 100, food: 1000, energy: 500, shopping: 200, travel: 200 },
      streak: 5,
      level: 3,
      xp: 450
    };
    
    const req = new Request('http://localhost/api/challenges', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    
    const res = await challengesPost(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.challenges).toBeDefined();
  });

  test('/api/challenges - missing topCategory', async () => {
    const payload = {};
    const req = new Request('http://localhost/api/challenges', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    
    const res = await challengesPost(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe('Missing topCategory for challenges matching');
  });

  test('/api/chat - valid input', async () => {
    const payload = {
      message: 'Hello',
      userContext: {
        name: 'Priya',
        totalCO2Kg: 2000,
        topCategory: 'food',
        streak: 5,
        level: 3,
        score: 800,
        xp: 450,
        activeChallengesCount: 1,
        breakdown: { transport: 100, food: 1000, energy: 500, shopping: 200, travel: 200 }
      },
      history: []
    };
    
    const req = new Request('http://localhost/api/chat', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    
    const res = await chatPost(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.reply).toBe('Hello from Gemini Coach');
  });

  test('/api/chat - missing parameters', async () => {
    const payload = { message: 'Hello' };
    const req = new Request('http://localhost/api/chat', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    
    const res = await chatPost(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe('Missing message or userContext parameters');
  });

  test('/api/generate-report - valid input', async () => {
    const payload = {
      totalCO2Kg: 2000,
      score: 800,
      breakdown: { transport: 100, food: 1000, energy: 500, shopping: 200, travel: 200 },
      topCategory: 'food',
      name: 'Priya'
    };
    
    const req = new Request('http://localhost/api/generate-report', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    
    const res = await generateReportPost(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.report.summary).toBe('Mock report');
  });

  test('/api/generate-report - missing parameters', async () => {
    const payload = { totalCO2Kg: 2000 };
    const req = new Request('http://localhost/api/generate-report', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    
    const res = await generateReportPost(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe('Missing calculation summary');
  });
});
