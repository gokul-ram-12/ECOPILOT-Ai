import { NextResponse } from 'next/server';
import { askGeminiReport } from '@/lib/gemini';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, totalCO2Kg, score, breakdown, topCategory, streak, level, xp } = body;

    if (totalCO2Kg === undefined || score === undefined || !breakdown || !topCategory) {
      return NextResponse.json({ error: 'Missing calculation summary' }, { status: 400 });
    }

    const report = await askGeminiReport({
      name: name || 'EcoPilot User',
      totalCO2Kg,
      score,
      breakdown,
      topCategory,
      streak: streak || 1,
      level: level || 1,
      xp: xp || 0,
      activeChallengesCount: 0
    });

    return NextResponse.json({
      success: true,
      report
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    console.error('API Generate Report Error:', error);
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
