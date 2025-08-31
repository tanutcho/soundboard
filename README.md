# Soundboard Web App

A responsive, customizable web soundboard application with keyboard shortcuts, built with Next.js and deployed on Cloudflare Workers.

## Features

- **Responsive Design**: Works seamlessly on mobile and desktop devices
- **Drag & Drop**: Rearrange sound buttons with intuitive drag and drop
- **Keyboard Shortcuts**: Trigger sounds with keyboard keys (1-9, A-Z)
- **Customizable**: Add, edit, and delete sounds with custom labels and colors
- **URL or File Upload**: Support for both sound file uploads and URLs
- **Global Configuration**: Shared configuration saved in Cloudflare KV
- **No Authentication**: Simple, public soundboard for everyone

## Local Development

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Deployment to Cloudflare Workers

### Prerequisites

1. Create a Cloudflare account
2. Install and authenticate Wrangler CLI:
```bash
npx wrangler login
```

### Setup KV Namespace

1. Create a KV namespace for production:
```bash
npx wrangler kv:namespace create "SOUNDBOARD_KV"
```

2. Create a KV namespace for preview:
```bash
npx wrangler kv:namespace create "SOUNDBOARD_KV" --preview
```

3. Update `wrangler.toml` with your KV namespace IDs from the output above

### Deploy

1. Build the application:
```bash
npm run build
```

2. Deploy to Cloudflare Workers:
```bash
npm run deploy
```

### Custom Domain (Optional)

1. Add your domain to Cloudflare
2. Update the `zone_name` in `wrangler.toml` with your domain
3. Deploy again

## Usage

### Adding Sounds

1. Click the "Add Sound" button
2. Enter a label for the sound
3. Either:
   - Upload an audio file (MP3, WAV, etc.)
   - OR provide a URL to an audio file
4. Choose a color for the button
5. Optionally set a keyboard shortcut (single key)
6. Click "Add Sound"

### Editing Sounds

- Double-click any sound button to edit its properties
- Click the trash icon (appears on hover) to delete a sound

### Keyboard Shortcuts

- Press the assigned key to play the corresponding sound
- Keys are shown on each button and in the shortcuts panel at the bottom

### Rearranging Sounds

- Click and hold the grip icon (appears on hover) to drag buttons
- Drop to rearrange the order

### Grid Layout

- Use the grid selector to change between 2-6 columns
- Layout automatically adapts to screen size

## Configuration

The soundboard configuration is stored globally in Cloudflare KV, meaning all users share the same soundboard setup. Changes made by any user are visible to everyone.

## Technical Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **UI Components**: Shadcn UI, Tailwind CSS
- **Drag & Drop**: @dnd-kit
- **Deployment**: Cloudflare Workers
- **Storage**: Cloudflare KV
- **Icons**: Lucide React

## License

MIT