import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ fileId: string }> }
) {
  try {
    const { fileId } = await params;

    // In production with Cloudflare Workers R2
    if (process.env.NODE_ENV === 'production' && (global as any).SOUNDBOARD_R2) {
      const object = await (global as any).SOUNDBOARD_R2.get(fileId);
      
      if (!object) {
        return new NextResponse('File not found', { status: 404 });
      }

      return new NextResponse(object.body, {
        headers: {
          'Content-Type': object.httpMetadata?.contentType || 'audio/mpeg',
          'Cache-Control': 'public, max-age=31536000', // 1 year cache
        },
      });
    }
    
    // For local development, return a placeholder response
    return new NextResponse('Local development - file serving not available', { 
      status: 404 
    });
    
  } catch (error) {
    console.error('Error serving audio file:', error);
    return new NextResponse('Internal server error', { status: 500 });
  }
}