// Set up process.env BEFORE importing the module to test the SDK init path
process.env.GEMINI_API_KEY = 'test_key';

// Mock Google Generative AI
const mockGenerateContent = jest.fn();
const mockGetGenerativeModel = jest.fn(() => ({
  generateContent: mockGenerateContent,
}));

jest.mock('@google/generative-ai', () => {
  return {
    GoogleGenerativeAI: jest.fn().mockImplementation(() => {
      return {
        getGenerativeModel: mockGetGenerativeModel,
      };
    }),
  };
});

import { askGeminiReport, askGeminiChallenges, askGeminiCoachChat } from '../lib/gemini';

describe('Gemini GenAI Engine and Mock Fallbacks', () => {
  const userContext = {
    name: 'Test User',
    totalCO2Kg: 3000,
    topCategory: 'food',
    activeChallengesCount: 1,
    streak: 3,
    level: 2,
    score: 650,
    xp: 250,
    breakdown: {
      transport: 1000,
      food: 1500,
      energy: 300,
      shopping: 100,
      travel: 100,
    },
  };

  let consoleErrorSpy: jest.SpyInstance;

  beforeAll(() => {
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterAll(() => {
    consoleErrorSpy.mockRestore();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('askGeminiReport calls API and parses output successfully', async () => {
    const mockReportData = {
      summary: 'You are doing ok but food is high.',
      topSources: ['Food - 50%'],
      recommendations: ['Eat less meat'],
      motivationalClose: 'Let\'s go!',
    };

    mockGenerateContent.mockResolvedValueOnce({
      response: {
        text: () => JSON.stringify(mockReportData),
      },
    });

    const report = await askGeminiReport(userContext);
    expect(mockGetGenerativeModel).toHaveBeenCalledWith({ model: 'gemini-2.5-flash' });
    expect(report).toEqual(mockReportData);
  });

  test('askGeminiReport falls back to mock generator on API error', async () => {
    mockGenerateContent.mockRejectedValueOnce(new Error('API quota exceeded'));

    const report = await askGeminiReport(userContext);
    expect(report.summary).toContain('Test User');
    expect(report.summary).toContain('3,000 kg');
    expect(report.topSources.length).toBe(3);
    expect(report.recommendations.length).toBe(5);
  });

  test('askGeminiChallenges calls API and parses output successfully', async () => {
    const mockChallenges = [
      {
        title: 'Meat-free days',
        description: '3 days vegan',
        category: 'food',
        estimatedCO2SavedKg: 10,
        xpReward: 100,
        difficulty: 'Medium',
      },
    ];

    mockGenerateContent.mockResolvedValueOnce({
      response: {
        text: () => JSON.stringify(mockChallenges),
      },
    });

    const result = await askGeminiChallenges(userContext);
    expect(result).toEqual(mockChallenges);
  });

  test('askGeminiChallenges falls back to mock generator on API error', async () => {
    mockGenerateContent.mockRejectedValueOnce(new Error('API failure'));

    const result = await askGeminiChallenges(userContext);
    expect(result.length).toBe(3);
    expect(result[0].category).toBe('food'); // topCategory
  });

  test('askGeminiCoachChat calls API successfully', async () => {
    mockGenerateContent.mockResolvedValueOnce({
      response: {
        text: () => 'To reduce food footprint, buy local.',
      },
    });

    const reply = await askGeminiCoachChat('How to reduce food waste?', userContext, []);
    expect(reply).toBe('To reduce food footprint, buy local.');
  });

  test('askGeminiCoachChat falls back on API error / mock responses', async () => {
    mockGenerateContent.mockRejectedValueOnce(new Error('Chat failed'));

    // Test specific keywords in mock reply
    const replyFood = await askGeminiCoachChat('reduce food', userContext, []);
    expect(replyFood).toContain('diet emissions are 1500 kg');

    const replyStreak = await askGeminiCoachChat('my streak', userContext, []);
    expect(replyStreak).toContain('3-day eco-streak');

    const replyProfile = await askGeminiCoachChat('my score', userContext, []);
    expect(replyProfile).toContain('650/1000');

    const replyDefault = await askGeminiCoachChat('hello', userContext, []);
    expect(replyDefault).toContain('personal climate coach');
  });
});
