# Deployment Guide for Cloudflare Workers with R2 Storage

## Prerequisites
1. Cloudflare account (free tier works)
2. Wrangler CLI installed

## Step-by-Step Deployment

### 1. Login to Cloudflare
```bash
npx wrangler login
```

### 2. Create KV Namespaces
Create production KV namespace for configuration:
```bash
npx wrangler kv:namespace create "SOUNDBOARD_KV"
```

Create preview KV namespace:
```bash
npx wrangler kv:namespace create "SOUNDBOARD_KV" --preview
```

### 3. Create R2 Buckets
Create production R2 bucket for audio files:
```bash
npx wrangler r2 bucket create soundboard-audio
```

Create preview R2 bucket:
```bash
npx wrangler r2 bucket create soundboard-audio-preview
```

### 4. Update wrangler.toml
Replace the placeholder IDs in `wrangler.toml` with the actual IDs from the output above:
- Replace `your-kv-namespace-id` with the production namespace ID
- Replace `your-preview-kv-namespace-id` with the preview namespace ID
- Replace `yourdomain.com` with your actual domain (if using custom domain)

The R2 bucket names should match what you created in step 3.

### 5. Deploy to Cloudflare
```bash
npm run deploy
```

### 6. Test Your Deployment
- Visit: `https://soundboard-app.<your-subdomain>.workers.dev`
- Or your custom domain if configured
- Try uploading audio files to test R2 storage

## Local Development
```bash
npm run dev
```
Visit: http://localhost:3000

**Note**: File uploads won't work in local development - they require R2 which is only available in production. You can still test with external URLs.

## Preview Deployment
```bash
npm run preview
```

## Storage Details

### KV Storage (Free Tier: 100,000 reads/day, 1,000 writes/day)
- Stores soundboard configuration (button layout, labels, colors, key bindings)
- Small JSON objects only

### R2 Storage (Free Tier: 10GB storage, 10 million requests/month)
- Stores actual audio files (MP3, WAV, OGG, M4A)
- Max file size: 10MB per audio file
- Files cached for 1 year for optimal performance

## Important Notes
- The soundboard configuration is shared globally - all users see the same sounds
- Audio files are now stored in R2 with automatic CDN distribution
- File uploads are validated (size, type) both client and server-side
- For production use, consider adding:
  - Authentication for admin features
  - Rate limiting for uploads
  - File deletion/cleanup functionality
  - Usage analytics

## Costs
- Free tier covers most small-scale usage
- R2 storage: $0.015/GB/month beyond free tier
- R2 requests: $0.36-4.50 per million requests beyond free tier