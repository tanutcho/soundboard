import { NextRequest, NextResponse } from 'next/server';

// For local development, we'll use in-memory storage
// In production with Cloudflare Workers, this will be replaced with KV storage
let configStore: any = null;

export async function GET(request: NextRequest) {
  try {
    // In Cloudflare Workers, we'll use KV storage
    if (process.env.NODE_ENV === 'production' && (global as any).SOUNDBOARD_KV) {
      const config = await (global as any).SOUNDBOARD_KV.get('config', 'json');
      return NextResponse.json(config || { buttons: [], gridColumns: 4 });
    }
    
    // For local development
    return NextResponse.json(configStore || { buttons: [], gridColumns: 4 });
  } catch (error) {
    console.error('Error fetching config:', error);
    return NextResponse.json({ buttons: [], gridColumns: 4 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const config = await request.json();
    
    // In Cloudflare Workers, we'll use KV storage
    if (process.env.NODE_ENV === 'production' && (global as any).SOUNDBOARD_KV) {
      await (global as any).SOUNDBOARD_KV.put('config', JSON.stringify(config));
    } else {
      // For local development
      configStore = config;
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error saving config:', error);
    return NextResponse.json({ success: false, error: 'Failed to save configuration' }, { status: 500 });
  }
}