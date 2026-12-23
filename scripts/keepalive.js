// Runs the same check as /api/keepalive straight from GitHub Actions, so it still works
// if Vercel is down. Tries three times, then exits 1 so the workflow raises an alert.
const handler = require('../api/keepalive.js');
const wait = Number(process.env.KEEPALIVE_WAIT_MS || 20000);
const once = async () => {
  let body = '';
  const res = { statusCode: 0, setHeader() {}, end(b) { body = b; } };
  await handler({}, res);
  return { ok: res.statusCode === 200, body };
};
(async () => {
  for (let i = 1; i <= 3; i++) {
    const { ok, body } = await once();
    console.log(`Try ${i}: ${body}`);
    if (ok) return;
    if (i < 3) await new Promise((r) => setTimeout(r, wait));
  }
  process.exit(1);
})();
