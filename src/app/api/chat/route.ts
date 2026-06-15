import { NextResponse } from 'next/server';
import { askGeminiCoachChat } from '@/lib/gemini';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { message, history, userContext } = body;

    if (!message || !userContext) {
      return NextResponse.json({ error: 'Missing message or userContext parameters' }, { status: 400 });
    }

    const reply = await askGeminiCoachChat(message, userContext, history || []);

    return NextResponse.json({
      success: true,
      reply
    });
  } catch (error: any) {
    console.error('API Chat Error:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
