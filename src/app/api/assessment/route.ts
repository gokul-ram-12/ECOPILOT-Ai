import { NextResponse } from 'next/server';
import { calculateAssessment } from '@/utils/carbonCalculator';
import type { AssessmentData } from '@/utils/carbonCalculator';

/** Valid transport mode values */
const VALID_TRANSPORT_MODES = ['walk_cycle', 'public', 'car', 'wfh'] as const;

/**
 * Validates that the request body contains a structurally valid AssessmentData payload.
 * Returns an error string if validation fails, or null if the payload is valid.
 */
function validateAssessmentBody(body: Record<string, unknown>): string | null {
  const { transport, food, energy, shopping, travel } = body;

  if (!transport || !food || !energy || !shopping || !travel) {
    return 'Missing lifestyle inputs';
  }

  const t = transport as Record<string, unknown>;
  if (!VALID_TRANSPORT_MODES.includes(t.mode as typeof VALID_TRANSPORT_MODES[number])) {
    return 'Invalid transport mode';
  }

  return null;
}

export async function POST(request: Request) {
  try {
    const body = await request.json() as Record<string, unknown>;

    const validationError = validateAssessmentBody(body);
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    const { transport, food, energy, shopping, travel } = body as unknown as AssessmentData;

    const assessmentResult = calculateAssessment({
      transport,
      food,
      energy,
      shopping,
      travel,
    });

    return NextResponse.json({
      success: true,
      assessment: assessmentResult,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    console.error('API Assessment Error:', error);
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
