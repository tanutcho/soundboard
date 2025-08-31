export async function onRequest(context) {
  // This function handles all requests to the Cloudflare Worker
  const { request, env } = context;
  const url = new URL(request.url);
  
  // Handle API routes
  if (url.pathname.startsWith('/api/config')) {
    if (request.method === 'GET') {
      try {
        const config = await env.SOUNDBOARD_KV.get('config');
        return new Response(config || JSON.stringify({ buttons: [], gridColumns: 4 }), {
          headers: { 'Content-Type': 'application/json' },
        });
      } catch (error) {
        return new Response(JSON.stringify({ buttons: [], gridColumns: 4 }), {
          headers: { 'Content-Type': 'application/json' },
        });
      }
    }
    
    if (request.method === 'POST') {
      try {
        const config = await request.json();
        await env.SOUNDBOARD_KV.put('config', JSON.stringify(config));
        return new Response(JSON.stringify({ success: true }), {
          headers: { 'Content-Type': 'application/json' },
        });
      } catch (error) {
        return new Response(JSON.stringify({ success: false, error: 'Failed to save' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    }
  }

  // Handle file upload
  if (url.pathname.startsWith('/api/upload') && request.method === 'POST') {
    try {
      const formData = await request.formData();
      const file = formData.get('audio');
      
      if (!file || !(file instanceof File)) {
        return new Response(JSON.stringify({ error: 'No file provided' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      // Validate file size (10MB)
      if (file.size > 10 * 1024 * 1024) {
        return new Response(JSON.stringify({ error: 'File too large. Max size is 10MB' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      const fileId = `${Date.now()}-${file.name}`;
      const arrayBuffer = await file.arrayBuffer();
      
      await env.SOUNDBOARD_R2.put(fileId, arrayBuffer, {
        httpMetadata: {
          contentType: file.type,
          cacheControl: 'public, max-age=31536000',
        },
      });

      const audioUrl = `/api/audio/${fileId}`;
      return new Response(JSON.stringify({ url: audioUrl, fileId }), {
        headers: { 'Content-Type': 'application/json' },
      });
    } catch (error) {
      return new Response(JSON.stringify({ error: 'Upload failed' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  }

  // Handle audio file serving
  if (url.pathname.startsWith('/api/audio/')) {
    const fileId = url.pathname.split('/').pop();
    
    try {
      const object = await env.SOUNDBOARD_R2.get(fileId);
      
      if (!object) {
        return new Response('File not found', { status: 404 });
      }

      return new Response(object.body, {
        headers: {
          'Content-Type': object.httpMetadata?.contentType || 'audio/mpeg',
          'Cache-Control': 'public, max-age=31536000',
        },
      });
    } catch (error) {
      return new Response('Internal server error', { status: 500 });
    }
  }
  
  // For all other requests, return the Next.js app
  return env.ASSETS.fetch(request);
}