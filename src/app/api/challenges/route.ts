import { NextResponse } from 'next/server';
import { askGeminiChallenges } from '@/lib/gemini';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, totalCO2Kg, score, breakdown, topCategory, streak, level, xp } = body;

    if (!topCategory) {
      return NextResponse.json({ error: 'Missing topCategory for challenges matching' }, { status: 400 });
    }

    const challenges = await askGeminiChallenges({
      name: name || 'EcoPilot User',
      totalCO2Kg: totalCO2Kg || 2500,
      score: score || 500,
      breakdown: breakdown || { transport: 1000, food: 1000, energy: 500, shopping: 0, travel: 0 },
      topCategory,
      streak: streak || 1,
      level: level || 1,
      xp: xp || 0,
      activeChallengesCount: 0
    });

    return NextResponse.json({
      success: true,
      challenges
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    console.error('API Challenges Error:', error);
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
