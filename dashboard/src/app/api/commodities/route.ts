import { NextRequest, NextResponse } from 'next/server';
import { fetchWithTimeout, BACKEND_URL } from '@/lib/api';

export async function GET() {
  try {
    const url = `${BACKEND_URL}/api/commodities`;
    console.log(`[API Proxy] Commodities GET: ${url}`);

    // Use longer timeout for commodities data fetching (60 seconds)
    const response = await fetchWithTimeout(url, {
      headers: {
        'Accept': 'application/json',
      },
    }, 60000);

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[API Proxy] Commodities backend error (${response.status}): ${errorText}`);
      return NextResponse.json(
        { error: 'Backend error', status: response.status },
        { status: 502 }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error(`[API Proxy] Fatal error fetching commodities:`, error.message || error);
    return NextResponse.json(
      { error: 'Backend unavailable', details: error.message },
      { status: 503 }
    );
  }
}