import { NextResponse } from 'next/server';
import { fetchWithRetry, BACKEND_URL } from '@/lib/api';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const symbol = searchParams.get('symbol') || '^NSEI';

  try {
    const response = await fetchWithRetry(`${BACKEND_URL}/api/options/expiries?symbol=${encodeURIComponent(symbol)}`);
    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error('[API Options Expiries] Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
