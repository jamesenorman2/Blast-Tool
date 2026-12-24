// GET /api/keepalive  (called daily by the Vercel cron in vercel.json)
// Calls public.keepalive() (a tiny SECURITY DEFINER function running `select now()`) on each Supabase project so the free-tier projects are never
// paused for inactivity (Supabase pauses after 7 days with no activity). Anon keys are public.
// Returns 502 if any project fails, so Vercel's cron log shows the failure.
const PROJECTS = [
  { name: 'blast-tool', url: 'https://rabgawsevqkcdpbxzgak.supabase.co', 
    key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJhYmdhd3NldnFrY2RwYnh6Z2FrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ5MTEwNTksImV4cCI6MjExMDQ4NzA1OX0._KgqB_MBSIZIrvHxAg6eJ5Bx5pmNvz4zshOZeeNJQVc' },
  { name: 'task-bubbles', url: 'https://ynhyylnsbvmdasyyalcg.supabase.co', 
    key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InluaHl5bG5zYnZtZGFzeXlhbGNnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTIzNDg0NjYsImV4cCI6MjEwNzkyNDQ2Nn0.q6WOyDDV_atjALv-U56o8v683n4Jslq_cFrFLUFY3uo' },
];

export default async function keepalive(req, res) {
  const results = await Promise.all(PROJECTS.map(async (p) => {
    try {
      const r = await fetch(`${p.url}/rest/v1/rpc/keepalive`, {
        method: 'POST',
        headers: { apikey: p.key, Authorization: 'Bearer ' + p.key, 'Content-Type': 'application/json' },
        body: '{}',
      });
      return { project: p.name, ok: r.ok, status: r.status };
    } catch (e) {
      return { project: p.name, ok: false, error: String(e) };
    }
  }));
  const ok = results.every((x) => x.ok);
  res.statusCode = ok ? 200 : 502;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify({ ok, results, at: new Date().toISOString() }));
}
