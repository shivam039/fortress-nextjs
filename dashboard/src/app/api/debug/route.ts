import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || process.env.BACKEND_URL || 
      (process.env.NODE_ENV === 'production'
        ? 'https://shivam039-dev-fortress-engine.hf.space'
        : 'http://localhost:8000');
    
    return NextResponse.json({
      environment: {
        NODE_ENV: process.env.NODE_ENV,
        NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'NOT SET',
        BACKEND_URL: process.env.BACKEND_URL || 'NOT SET',
      },
      resolved_backend_url: backendUrl,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
