import { NextRequest, NextResponse } from 'next/server';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp4', 'audio/x-m4a'];

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('audio') as File;
    
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: 'File too large. Max size is 10MB' }, { status: 400 });
    }

    // Validate file type
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json({ 
        error: 'Invalid file type. Only audio files are allowed.' 
      }, { status: 400 });
    }

    // In production with Cloudflare Workers R2
    if (process.env.NODE_ENV === 'production' && (global as any).SOUNDBOARD_R2) {
      const fileId = `${Date.now()}-${file.name}`;
      const arrayBuffer = await file.arrayBuffer();
      
      await (global as any).SOUNDBOARD_R2.put(fileId, arrayBuffer, {
        httpMetadata: {
          contentType: file.type,
          cacheControl: 'public, max-age=31536000', // 1 year cache
        },
      });

      // Return the R2 URL
      const url = `/api/audio/${fileId}`;
      return NextResponse.json({ url, fileId });
    }
    
    // For local development, create a temporary URL
    const tempUrl = URL.createObjectURL(file);
    return NextResponse.json({ url: tempUrl, fileId: `local-${Date.now()}-${file.name}` });
    
  } catch (error) {
    console.error('Error uploading file:', error);
    return NextResponse.json({ error: 'Failed to upload file' }, { status: 500 });
  }
}