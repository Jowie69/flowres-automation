// Built-in answers. Kahon uses these when the AI model cannot be reached, so visitors always get a useful reply.
// It works out which services and which practical questions a message is about, and answers those together.
import faq from '../data/faq.json';
import services from '../data/services.json';
import profile from '../data/profile.json';

const s = Object.fromEntries(services.map((x) => [x.slug, x]));
const topics = [
  ['automation', /automat|n8n|zapier|\bmake\.com|agent|chat ?bot|answers? (my )?(messages|calls)|\bcrm\b|gohighlevel|\bghl\b|voice|receptionist|scrap|\brag\b|\bleads?\b|workflow|follow.?up/i,
    'He builds AI agents and automations in n8n, Make, Zapier and GoHighLevel that reply to messages, book appointments and keep your CRM up to date.', s['ai-automation'].time],
  ['ugc', /\bugc\b|\breels?\b|video|tiktok|shorts|influencer|presenter|\bads?\b|animation|animate/i,
    'He scripts, generates, voices and edits AI reels, explainers and AI presenters, in portrait and landscape.', s['ai-ugc'].time],
  ['game', /\bgames?\b/i, 'He builds browser games, artwork included. You can play one on this site.', ''],
  ['web', /web ?site|word ?press|\bweb\b|landing|online (shop|store)|e-?commerce|shopify|system|dashboard|hris|payroll|hotel|\bapps?\b|portal/i,
    'He builds WordPress and custom-coded websites, online stores, and business systems such as booking, HR and payroll, hotel and market management.', s['web-systems-games'].time],
];
const practical = [
  ['price', /price|pricing|cost|\brates?\b|how much|budget|charge|quote|magkano|\bfees?\b/i, () => 'You get a fixed quote before any work starts. It depends on the scope, so the quickest way to a number is a free 30-minute call or a short message.', ['book', 'whatsapp']],
  ['time', /how long|timeline|deadline|turnaround|how (soon|fast)|gaano katagal|\bdays\b|\bweeks?\b/i, (t) => t.map((x) => x[3]).filter(Boolean).join(' ') || faq[2][1], ['book']],
  ['call', /\bcall\b|calendly|schedule a|meeting|consult|talk to (him|jowie)|book (a|with|jowie)/i, () => 'You can pick a time for a free 30-minute call here, and Calendly sends the invite.', ['book', 'whatsapp']],
  ['contact', /contact|e-?mail|phone|whats ?app|messenger|reach (him|jowie|you)|number/i, () => `You can reach Jowie on WhatsApp at ${profile.phoneDisplay} or at ${profile.email}.`, ['whatsapp', 'email', 'messenger']],
  ['work', /portfolio|sample|example|past work|previous|experience|clients?\b|show me|proof/i, () => "Recent work includes a WordPress site for Epiere Aesthetics Academy in the UK, AI reels for Epiere Skin, the Thirdy's Hospitality Group website, a public market management system and an HR and payroll system.", ['work', 'book']],
  ['where', /where|location|country|time ?zone|based|remote|philippines/i, () => `Jowie is based in ${profile.location} and works with clients in the United States, United Kingdom, Australia, Canada and Southeast Asia.`, ['book']],
  ['tools', /\btools?\b|tech stack|technolog|software do/i, () => `${faq[6][1]} For web work he uses WordPress, Next.js, Astro, Supabase and PostgreSQL.`, ['work']],
  ['ai', /are you (an? )?(ai|bot|human|real|jowie)|who are you/i, () => "I'm Kahon, an AI assistant for this site, not Jowie himself. He reads and answers every brief personally.", ['whatsapp', 'book']],
];
export const localAnswer = (q) => {
  const t = topics.filter(([, r]) => r.test(q)).slice(0, 2), p = practical.filter(([, r]) => r.test(q)).slice(0, 2);
  if (!t.length && !p.length) return /\b(what|who|help|hi|hello|hey|build|do|services?|offer|kaya|jowie)\b/i.test(q) ? `${faq[0][1]} What are you planning? [[automation]] [[ugc]] [[web]]` : "I don't have that detail. Jowie can answer it directly, and he is easy to reach. [[whatsapp]] [[email]] [[book]]";
  const says = t.map((x) => x[2]); if (t.length) says[0] = says[0].replace(/^He /, 'Yes, Jowie can help. He ');
  if (says[1]) says[1] = says[1].replace(/^He /, 'He also ');
  const lines = [...says, ...p.map((x) => x[2](t))], keys = [...new Set([...p.flatMap((x) => x[3]), ...t.map((x) => x[0]), 'book'])];
  return `${lines.join(' ')} ${keys.slice(0, 3).map((k) => `[[${k}]]`).join(' ')}`;
};
