import { NextResponse } from 'next/server';
import { askGeminiCoachChat } from '@/lib/gemini';

/** Maximum allowed length for a coach message in characters */
const MAX_MESSAGE_LENGTH = 2000;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { message, history, userContext } = body;

    if (!message || !userContext) {
      return NextResponse.json(
        { error: 'Missing message or userContext parameters' },
        { status: 400 }
      );
    }

    if (typeof message !== 'string' || message.length > MAX_MESSAGE_LENGTH) {
      return NextResponse.json(
        { error: `Message must be a string under ${MAX_MESSAGE_LENGTH} characters` },
        { status: 400 }
      );
    }

    const reply = await askGeminiCoachChat(message, userContext, history || []);

    return NextResponse.json({
      success: true,
      reply,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    console.error('API Chat Error:', error);
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
