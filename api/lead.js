// Takes a message from the website and hands it to the "Website leads auto-reply" script in Jowie's Google account,
// which logs it in a sheet, emails Jowie, and emails the client straight away. See google-apps-script/Code.gs.
const SCRIPT = 'https://script.google.com/macros/s/AKfycbxKTdibzM_v96uHmHsFsxQgxbfWnN6V_DeIc8slIKlGPMUHXwTaguGEjhgB6h42VOOK/exec';
const hits = new Map();
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  const origin = req.headers.origin || '';
  if (origin && !/^https:\/\/((www\.)?jowieflores\.tech|flowres-automat[a-z0-9-]*\.vercel\.app)$/.test(origin)) return res.status(403).json({ ok: false });
  let b = req.body; if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } } b = b || {};
  const s = (v, n) => String(v ?? '').trim().slice(0, n), email = s(b.email, 120), message = s(b.message, 3000);
  if (b.website) return res.status(200).json({ ok: true });
  if (!/^[^\s@<>",;]+@[^\s@<>",;]+\.[a-z]{2,}$/i.test(email) || message.length < 3) return res.status(400).json({ ok: false, error: 'invalid' });
  const ip = s(req.headers['x-forwarded-for'], 200).split(',')[0], now = Date.now(), mine = (hits.get(ip) || []).filter((t) => now - t < 6e5);
  if (mine.length >= 6) return res.status(429).json({ ok: false, error: 'slow' });
  hits.set(ip, [...mine, now]); if (hits.size > 5000) hits.clear();
  if (!SCRIPT) return res.status(503).json({ ok: false, error: 'offline' });
  try {
    const r = await fetch(SCRIPT, { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify({ email, message, name: s(b.name, 60), topic: s(b.topic, 60), via: s(b.via, 20), page: s(b.page, 200) }), signal: AbortSignal.timeout(20000) });
    const j = await r.json(); return res.status(j.ok ? 200 : 502).json(j);
  } catch { return res.status(502).json({ ok: false, error: 'unreachable' }); }
}
