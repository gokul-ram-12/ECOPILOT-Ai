import { NextResponse } from 'next/server';
import { calculateAssessment } from '@/utils/carbonCalculator';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { transport, food, energy, shopping, travel } = body;

    if (!transport || !food || !energy || !shopping || !travel) {
      return NextResponse.json({ error: 'Missing lifestyle inputs' }, { status: 400 });
    }

    const assessmentResult = calculateAssessment({
      transport,
      food,
      energy,
      shopping,
      travel
    });

    return NextResponse.json({
      success: true,
      assessment: assessmentResult
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    console.error('API Assessment Error:', error);
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
