// Talks to Jowie's Botpress bot directly, so its answers appear in this site's own chat window.
import config from '../data/chat.json';
const API = `https://webchat.botpress.cloud/${config.botpressClientId}`;
let who = null; try { who = JSON.parse(sessionStorage.getItem('jf-bot') || 'null'); } catch {}
const call = async (path, body) => {
  const r = await fetch(API + path, { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json', ...(who?.key ? { 'x-user-key': who.key } : {}) }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw Object.assign(new Error('botpress'), { status: r.status }); return r.json();
};
const open = async () => { who = null; const u = await call('/users', {}); who = { key: u.key }; const c = await call('/conversations', {}); who.conv = c.conversation.id; try { sessionStorage.setItem('jf-bot', JSON.stringify(who)); } catch {} };
let opening = null; const ready = () => (opening ??= open().finally(() => { opening = null; }));
export const warm = () => { if (!who?.conv) ready().catch(() => {}); };
export const reset = () => { who = null; try { sessionStorage.removeItem('jf-bot'); } catch {} };
const say = (text) => call('/messages', { conversationId: who.conv, payload: { type: 'text', text } });

// Sends one question and yields each reply as it arrives.
export async function* ask(text) {
  if (!who?.conv) await ready();
  let sent; try { sent = await say(text); } catch (e) { if (!e.status || e.status >= 500) throw e; await open(); sent = await say(text); }
  const mine = sent.message, seen = new Set([mine.id]), t0 = Date.now(); let lastNew = 0, wait = 900, fails = 0;
  while (Date.now() - t0 < 45000) {
    await new Promise((r) => setTimeout(r, wait)); wait = 1100;
    let list; try { list = (await call(`/conversations/${who.conv}/messages`)).messages; fails = 0; } catch (e) { if (++fails > 3) throw e; continue; }
    const fresh = list.filter((m) => !seen.has(m.id) && m.createdAt >= mine.createdAt && m.userId !== mine.userId).sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1));
    for (const m of fresh) { seen.add(m.id); lastNew = Date.now(); yield m.payload; }
    if (lastNew && Date.now() - lastNew > 2600) return;
  }
  if (!lastNew) throw new Error('timeout');
}
