/**
 * @fileoverview Gemini AI integration layer for EcoPilot.
 * Provides climate report generation, weekly challenge matching, and coach chat.
 * All functions degrade gracefully to deterministic mock generators when the
 * Gemini API key is absent or when the API returns an error.
 */

import { GoogleGenerativeAI } from '@google/generative-ai';

// ─── Public Interfaces ────────────────────────────────────────────────────────

export interface ClimateReport {
  summary: string;
  topSources: string[];
  recommendations: string[];
  motivationalClose?: string;
}

export interface GeminiChallenge {
  id?: string;
  title: string;
  description: string;
  category: string;
  estimatedCO2SavedKg: number;
  xpReward: number;
  difficulty: string;
}

export interface UserContext {
  name: string;
  totalCO2Kg: number;
  topCategory: string;
  activeChallengesCount: number;
  streak: number;
  level: number;
  score: number;
  xp: number;
  breakdown: {
    transport: number;
    food: number;
    energy: number;
    shopping: number;
    travel: number;
  };
}

// ─── Gemini Client Initialisation ─────────────────────────────────────────────

const apiKey = process.env.GEMINI_API_KEY ?? process.env.NEXT_PUBLIC_GEMINI_API_KEY;
let ai: GoogleGenerativeAI | null = null;

if (apiKey) {
  try {
    ai = new GoogleGenerativeAI(apiKey);
  } catch (err) {
    console.error('Failed to initialize Gemini SDK client', err);
  }
}

// ─── Category Label Map ───────────────────────────────────────────────────────

const CATEGORY_LABELS: Record<string, string> = {
  transport: 'Transport & Daily Commuting',
  food: 'Diet & Food Consumption',
  energy: 'Home Energy Usage',
  shopping: 'Retail Purchases & Shopping Habits',
  travel: 'Flight Travel & Leisure Trips',
};

// ─── Mock Fallback Generators ─────────────────────────────────────────────────

function generateMockReport(data: UserContext): ClimateReport {
  const categories = Object.entries(data.breakdown).sort(([, a], [, b]) => b - a);

  const [topCategory, topVal] = categories[0];
  const [secondCategory, secondVal] = categories[1];
  const [thirdCategory, thirdVal] = categories[2];

  const summary = `Hi ${data.name || 'EcoPilot User'}, your annual carbon footprint is estimated at ${data.totalCO2Kg.toLocaleString()} kg of CO₂. This places you in the "${data.score >= 600 ? 'Climate Conscious' : 'Average Emitter'}" bracket, which is a great starting point for optimizations!`;

  const topSources = [
    `Your primary emission source is ${CATEGORY_LABELS[topCategory]} representing ${((topVal / data.totalCO2Kg) * 100).toFixed(0)}% of your footprint.`,
    `Next is ${CATEGORY_LABELS[secondCategory]}, making up ${((secondVal / data.totalCO2Kg) * 100).toFixed(0)}% of your total emissions.`,
    `Your third largest emitter is ${CATEGORY_LABELS[thirdCategory]}, contributing ${((thirdVal / data.totalCO2Kg) * 100).toFixed(0)}%.`,
  ];

  const actionPool: Record<string, Array<{ action: string; savings: number }>> = {
    transport: [
      { action: 'Switch 3 commute days to public transit or cycling', savings: 350 },
      { action: 'Maintain optimal tire pressure and drive smoothly', savings: 120 },
      { action: 'Carpool with colleagues once a week', savings: 180 },
    ],
    food: [
      { action: 'Replace red meat with plant-based alternatives 3 days/week', savings: 420 },
      { action: 'Reduce food waste to zero by meal planning', savings: 150 },
      { action: 'Source 50% of your groceries locally', savings: 110 },
    ],
    energy: [
      { action: 'Switch off standby power for electronics and use LED bulbs', savings: 190 },
      { action: 'Adjust air conditioning thermostat up by 2°C', savings: 280 },
      { action: 'Install a low-flow aerator on hot water taps', savings: 90 },
    ],
    shopping: [
      { action: 'Consolidate online deliveries to reduce shipping trips', savings: 80 },
      { action: 'Buy secondhand clothes or borrow/rent for special events', savings: 130 },
      { action: 'Delay upgrading electronics by one extra year', savings: 240 },
    ],
    travel: [
      { action: 'Substitute one short-haul flight with train travel', savings: 255 },
      { action: 'Choose eco-certified green hotels during vacations', savings: 75 },
      { action: 'Avoid layover flights by booking direct routes', savings: 380 },
    ],
  };

  const selectedActions = [
    ...(actionPool[topCategory] ?? []),
    ...(actionPool[secondCategory] ?? []),
    ...(actionPool[thirdCategory] ?? []),
  ];

  const recommendations = selectedActions
    .slice(0, 5)
    .map((item, index) => `${index + 1}. ${item.action} — Saves ~${item.savings} kg CO₂/year`);

  const motivationalClose = `Small habits compound over time. By reducing just 10% in your top category, you can save over ${Math.round(topVal * 0.1)} kg of CO₂ this year. Let's tackle your first mission today!`;

  return { summary, topSources, recommendations, motivationalClose };
}

function generateMockChallenges(data: UserContext): GeminiChallenge[] {
  const topCategory = data.topCategory || 'transport';

  const pool: GeminiChallenge[] = [
    {
      id: 'mc_1',
      title: 'Ditch the Car',
      description: 'Use public transport, walk, or cycle for all commutes this week.',
      category: 'transport',
      estimatedCO2SavedKg: 15,
      xpReward: 200,
      difficulty: 'Hard',
    },
    {
      id: 'mc_2',
      title: 'Green Grid Day',
      description: 'Unplug all unused appliances and charge devices using solar power/power bank.',
      category: 'energy',
      estimatedCO2SavedKg: 5,
      xpReward: 90,
      difficulty: 'Easy',
    },
    {
      id: 'mc_3',
      title: 'Plant-Based 3-Day Sprint',
      description: 'Eat 100% vegan or vegetarian meals for 3 consecutive days.',
      category: 'food',
      estimatedCO2SavedKg: 10,
      xpReward: 140,
      difficulty: 'Medium',
    },
    {
      id: 'mc_4',
      title: 'No Plastic Packaging Shopping',
      description: 'Avoid online shopping and buy groceries using your own bags to eliminate transport wrapper waste.',
      category: 'shopping',
      estimatedCO2SavedKg: 6,
      xpReward: 100,
      difficulty: 'Easy',
    },
    {
      id: 'mc_5',
      title: 'Cold Wash Laundry Only',
      description: 'Wash all clothes on a cold cycle and hang them outside to dry.',
      category: 'energy',
      estimatedCO2SavedKg: 8,
      xpReward: 120,
      difficulty: 'Medium',
    },
  ];

  const matched = pool.filter((c) => c.category === topCategory);
  const others = pool.filter((c) => c.category !== topCategory);

  return [...matched, ...others].slice(0, 3).map((c, i) => ({
    ...c,
    id: `challenge_${Date.now()}_${i}`,
  }));
}

function generateMockCoachReply(message: string, context: UserContext): string {
  const msg = message.toLowerCase();

  if (msg.includes('reduce') || msg.includes('lower') || msg.includes('cut')) {
    if (msg.includes('transport') || msg.includes('car') || msg.includes('travel')) {
      return `To reduce your transport emissions (which stand at ${context.breakdown.transport} kg CO₂), I suggest starting with trip chaining: grouping errands together to reduce mileage. Carpooling, maintaining your vehicle, or substituting short drives with cycling can save up to 15-30% of transport CO₂ instantly.`;
    }
    if (msg.includes('food') || msg.includes('eat') || msg.includes('diet')) {
      return `Your diet emissions are ${context.breakdown.food} kg CO₂. The single highest impact action is replacing beef or lamb with chicken, fish, or beans. Even going vegetarian for 2-3 days a week cuts food-related greenhouse gases by 25%. Additionally, planning meals prevents food waste, which is a major methane source in landfills!`;
    }
    if (msg.includes('energy') || msg.includes('electricity') || msg.includes('solar')) {
      return `To optimize your home energy footprint (${context.breakdown.energy} kg CO₂), check your heating and cooling settings. Lowering your water heater to 49°C (120°F) and air conditioning settings by 1-2°C yields massive savings. Switching to LED bulbs and power strips to kill "vampire power" draws also helps.`;
    }
    const topVal = context.breakdown[context.topCategory as keyof typeof context.breakdown];
    return `Looking at your profile, your highest emissions come from ${context.topCategory.toUpperCase()} (${topVal} kg CO₂). I recommend taking look at your weekly challenges page and accepting the matches there. Reducing this by just 10% will save a significant amount of CO₂!`;
  }

  if (msg.includes('score') || msg.includes('my profile') || msg.includes('assess')) {
    const classification =
      context.score >= 800
        ? 'Eco Pioneer'
        : context.score >= 600
        ? 'Climate Conscious'
        : 'Average Emitter';
    return `Your current EcoPilot score is ${context.score}/1000, which classifies you as a "${classification}". Your total annual output is ${context.totalCO2Kg} kg CO₂. You are doing great on ${context.breakdown.travel < 1000 ? 'Travel' : 'local habits'} but have room to improve on ${context.topCategory}.`;
  }

  if (msg.includes('streak') || msg.includes('xp') || msg.includes('points')) {
    return `You're currently on a ${context.streak}-day eco-streak with a total level of ${context.level} (${context.xp} XP). Completing a weekly challenge grants you up to 150-200 XP and prevents your streak from resetting on Sunday midnight. Keep up the active streak!`;
  }

  return `Hello ${context.name || 'there'}! I am EcoPilot, your personal climate coach. I see that your annual carbon footprint is ${context.totalCO2Kg} kg, with ${context.topCategory} being your highest emitter. You can ask me tips on reducing food waste, saving electricity, optimizing commutes, or how our challenges work!`;
}

// ─── Gemini API Functions ─────────────────────────────────────────────────────

/**
 * Generates a personalised climate report for the user via the Gemini API.
 * Falls back to a deterministic mock report if the API is unavailable.
 *
 * @param data - User context for report personalisation.
 * @returns A structured {@link ClimateReport}.
 */
export async function askGeminiReport(data: UserContext): Promise<ClimateReport> {
  if (!ai) return generateMockReport(data);

  try {
    const model = ai.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const prompt = `
      System: You are EcoPilot, an expert climate coach. Analyze this user's carbon assessment and generate a warm, actionable, personalized climate report. Respond in clean markdown.
      
      User Assessment Data:
      - Name: ${data.name}
      - Total CO2 footprint: ${data.totalCO2Kg} kg/year
      - Score (0-1000): ${data.score}
      - Transport: ${data.breakdown.transport} kg CO2
      - Food: ${data.breakdown.food} kg CO2
      - Home Energy: ${data.breakdown.energy} kg CO2
      - Shopping: ${data.breakdown.shopping} kg CO2
      - Travel: ${data.breakdown.travel} kg CO2
      
      Output Format (Strictly structured JSON):
      {
        "summary": "Personal Summary (2 sentences max)",
        "topSources": [
          "Source 1 details (with why it matters)",
          "Source 2 details",
          "Source 3 details"
        ],
        "recommendations": [
          "1. Action 1 - Description (estimated CO2 savings in kg)",
          "2. Action 2 - Description...",
          "3. Action 3",
          "4. Action 4",
          "5. Action 5"
        ],
        "motivationalClose": "Motivational Closing (1 sentence)"
      }
      Do NOT include any extra markdown formatting or triple backticks. Just return raw JSON.
    `;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text().trim();
    const cleanJson = responseText.replace(/^```json/, '').replace(/```$/, '').trim();
    return JSON.parse(cleanJson) as ClimateReport;
  } catch (error) {
    console.error('Error in Gemini Report generation, falling back to mock:', error);
    return generateMockReport(data);
  }
}

/**
 * Generates personalised weekly sustainability challenges via the Gemini API.
 * Falls back to category-matched mock challenges if the API is unavailable.
 *
 * @param data - User context for challenge personalisation.
 * @returns An array of up to 3 {@link GeminiChallenge} objects.
 */
export async function askGeminiChallenges(data: UserContext): Promise<GeminiChallenge[]> {
  if (!ai) return generateMockChallenges(data);

  try {
    const model = ai.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const prompt = `
      System: You are EcoPilot's challenge engine. Generate 3 weekly sustainability challenges for this user. Challenges must be practical, budget-friendly, and achievable within 7 days.
      
      User Profile:
      - Top Category: ${data.topCategory}
      - Annual CO2 Footprint: ${data.totalCO2Kg} kg
      - Active Streak: ${data.streak}
      
      Output Format (Strictly structured JSON array of 3 objects):
      [
        {
          "title": "Short title",
          "description": "Clear instruction for the week",
          "category": "transport | food | energy | shopping | travel",
          "estimatedCO2SavedKg": 10,
          "xpReward": 120,
          "difficulty": "Easy | Medium | Hard"
        },
        ...
      ]
      Do NOT include any extra markdown formatting. Just return raw JSON.
    `;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text().trim();
    const cleanJson = responseText.replace(/^```json/, '').replace(/```$/, '').trim();
    return JSON.parse(cleanJson) as GeminiChallenge[];
  } catch (error) {
    console.error('Error in Gemini Challenges generation, falling back to mock:', error);
    return generateMockChallenges(data);
  }
}

/**
 * Sends a user message to the EcoPilot AI coach and returns its reply.
 * Falls back to keyword-based mock replies if the API is unavailable.
 *
 * @param message - The user's current message.
 * @param context - User context for personalised responses.
 * @param history - Prior conversation turns (last N messages recommended).
 * @returns The coach's text reply.
 */
export async function askGeminiCoachChat(
  message: string,
  context: UserContext,
  history: Array<{ role: 'user' | 'assistant'; content: string }>
): Promise<string> {
  if (!ai) return generateMockCoachReply(message, context);

  try {
    const model = ai.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const formattedHistory = history
      .map((h) => `${h.role === 'user' ? 'User' : 'Coach'}: ${h.content}`)
      .join('\n');

    const prompt = `
      System: You are EcoPilot, a friendly and knowledgeable personal climate coach. You know this user personally from their data. Be warm, practical, and never preachy. Keep responses under 150 words unless the user asks for depth.
      
      User Context:
      - Name: ${context.name}
      - Total CO2 footprint: ${context.totalCO2Kg} kg
      - Score: ${context.score}/1000
      - Top Category: ${context.topCategory}
      - Streak: ${context.streak} days
      - Level: ${context.level}
      
      Chat History:
      ${formattedHistory}
      
      User Message: ${message}
      
      EcoPilot response (warm, conversational, actionable):
    `;

    const result = await model.generateContent(prompt);
    return result.response.text().trim();
  } catch (error) {
    console.error('Error in Gemini Coach Chat, falling back to mock:', error);
    return generateMockCoachReply(message, context);
  }
}
