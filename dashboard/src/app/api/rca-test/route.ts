import { NextResponse } from 'next/server';

export async function GET() {
  const backendUrl = process.env.NEXT_PUBLIC_API_URL || process.env.BACKEND_URL || 
    (process.env.NODE_ENV === 'production'
      ? 'https://shivam039-dev-fortress-engine.hf.space'
      : 'http://localhost:8000');
  
  const testUrl = `${backendUrl}/api/health`;
  
  try {
    console.log(`[RCA Test] Attempting to reach: ${testUrl}`);
    
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    
    const startTime = Date.now();
    const response = await fetch(testUrl, {
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Vercel-RCA-Test/1.0',
      },
    });
    clearTimeout(timeout);
    const elapsed = Date.now() - startTime;
    
    console.log(`[RCA Test] Response: ${response.status} in ${elapsed}ms`);
    
    if (!response.ok) {
      const errortext = await response.text();
      return NextResponse.json({
        success: false,
        message: `Backend returned HTTP ${response.status}`,
        status: response.status,
        response_time_ms: elapsed,
        error_body: errortext.substring(0, 500),
      }, { status: 502 });
    }
    
    const data = await response.json();
    return NextResponse.json({
      success: true,
      message: 'Backend is reachable',
      status: response.status,
      response_time_ms: elapsed,
      backend_response: data,
      backend_url: testUrl,
    });
  } catch (error: any) {
    console.error(`[RCA Test] Error:`, error);
    
    return NextResponse.json({
      success: false,
      message: 'Failed to reach backend',
      error_message: error.message,
      error_name: error.name,
      backend_url: testUrl,
      node_env: process.env.NODE_ENV,
      env_vars: {
        NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'NOT SET',
        BACKEND_URL: process.env.BACKEND_URL || 'NOT SET',
      },
    }, { status: 503 });
  }
}
