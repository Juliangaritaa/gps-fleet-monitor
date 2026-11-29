import { createApp } from './app.ts';

const app = createApp();
const port = Number(Deno.env.get('PORT')) || 8000;

console.log(`GPS Fleet Monitor API running on http://localhost:${port}`);
Deno.serve({ port }, app.fetch);