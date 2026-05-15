# Roast Arena

Roast Arena is a full-stack AI-powered multiplayer-style web app where users enter any topic or matchup, choose two AI personalities, and watch a live roast battle unfold in a futuristic gaming arena.

## Stack

- Next.js 15 App Router
- TypeScript
- Tailwind CSS
- shadcn/ui-style local components
- Framer Motion
- Next.js API routes
- Groq API with `llama-3.3-70b-versatile`
- Local storage for battle history and favorites

## Features

- Animated cyberpunk landing page with particle effects, glass panels, neon gradients, and responsive layout
- Battle setup with custom topics, categories, personas, intensity, and round count
- Personas including Toxic Gamer, Anime Villain, Shakespeare, Corporate HR, Indian Uncle, Hacker, Pirate, Motivational Speaker, Startup Founder, and Reddit Moderator
- Streaming turn-based roast battles through `/api/battle`
- Mock streaming fallback when `GROQ_API_KEY` is not configured, so local demos still run
- Live dialogue bubbles, typing indicators, score bars, crowd reactions, chaos trigger, and sound event hooks
- Results screen with winner, funniest line, audience favorite, damage meter, chaos rating, meme score, and viral-risk meters
- Share-card image export with `html2canvas`
- Copyable share links
- Local battle history, replay, favorites, and recently viewed battles
- Error states for empty prompts, invalid inputs, API failures, and network failures

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

The app runs without a Groq key using mock battle lines. To use real AI generation, create `.env.local`:

```bash
GROQ_API_KEY=your_groq_api_key_here
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Groq Setup

1. Create a Groq API key from the Groq console.
2. Add it to `.env.local` as `GROQ_API_KEY`.
3. Restart the dev server.

The app calls Groq from the server-only API route at `app/api/battle/route.ts`, so the API key is never exposed to the browser.

## Vercel Deployment

1. Push this folder to GitHub.
2. Import the repository in Vercel.
3. Add the environment variables:
   - `GROQ_API_KEY`
   - `NEXT_PUBLIC_APP_URL`, set to your deployed Vercel URL
4. Deploy.

No separate backend or custom Vercel configuration is required.

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run typecheck
```

## Sound Hook Events

The UI dispatches browser events that can be connected to a sound pack:

```ts
window.addEventListener("roast-arena:sound", (event) => {
  // event.detail.name is "hit", "crowd", "boo", or "win"
});
```

## Safety Notes

The Groq prompt asks the model to keep roasts witty, meme-aware, and non-hateful. It specifically avoids slurs, protected-class insults, threats, sexual harassment, and demeaning real-person abuse.
