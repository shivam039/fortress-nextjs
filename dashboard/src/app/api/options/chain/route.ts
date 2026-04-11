import { NextResponse } from 'next/server';
import { fetchWithRetry, BACKEND_URL } from '@/lib/api';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const symbol = searchParams.get('symbol');
  const expiry = searchParams.get('expiry');

  if (!symbol || !expiry) {
    return NextResponse.json({ error: 'Missing symbol or expiry' }, { status: 400 });
  }

  try {
    const response = await fetchWithRetry(`${BACKEND_URL}/api/options/chain?symbol=${encodeURIComponent(symbol)}&expiry=${encodeURIComponent(expiry)}`);
    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error('[API Options Chain] Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
