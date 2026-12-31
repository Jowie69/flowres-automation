// Built-in answers. Kahon uses these when the AI model cannot be reached, so visitors always get a reply.
import faq from '../data/faq.json';
import services from '../data/services.json';
import profile from '../data/profile.json';

const s = Object.fromEntries(services.map((x) => [x.slug, x]));
const rules = [
  [/\b(book|call|calendly|schedule|appointment|meet|consult)/i, () => 'You can book a free 30-minute call with Jowie here. Pick any open time and Calendly sends the invite. [[book]] [[whatsapp]]'],
  [/\b(price|cost|rate|how much|budget|charge|quote|magkano|fee)/i, () => `${faq[1][1]} [[book]] [[whatsapp]]`],
  [/\b(how long|timeline|deadline|turnaround|when can|gaano|days|weeks)/i, () => `${faq[2][1]} [[book]]`],
  [/\b(ugc|reel|video|tiktok|shorts|influencer|presenter|edit)/i, () => `${s['ai-ugc'].answer} ${s['ai-ugc'].time} [[ugc]] [[book]]`],
  [/\b(game|play)/i, () => 'Jowie builds browser games, code and artwork included. There is one you can play on this site right now. [[game]] [[book]]'],
  [/\b(website|wordpress|web|landing|shop|store|system|dashboard|hris|payroll|hotel|app)\b/i, () => `${s['web-systems-games'].answer} ${s['web-systems-games'].time} [[web]] [[book]]`],
  [/\b(automat|n8n|zapier|make\.com|agent|chatbot|crm|gohighlevel|ghl|voice|scrap|rag|lead)/i, () => `${s['ai-automation'].answer} ${s['ai-automation'].time} [[automation]] [[book]]`],
  [/\b(portfolio|work|project|sample|example|client|experience)/i, () => 'Jowie\'s recent work includes a WordPress site for Epiere Aesthetics Academy in the UK, AI reels for Epiere Skin, the Thirdy\'s Hospitality Group site, a public market management system and an HR and payroll system. [[work]] [[book]]'],
  [/\b(contact|email|phone|whatsapp|messenger|reach|number)/i, () => `You can reach Jowie on WhatsApp at ${profile.phoneDisplay} or by email at ${profile.email}. [[whatsapp]] [[email]] [[messenger]]`],
  [/\b(where|location|country|timezone|based|remote)/i, () => `Jowie is based in ${profile.location} and works with clients in the United States, United Kingdom, Australia, Canada and Southeast Asia. [[book]]`],
  [/\b(tool|stack|tech)/i, () => `${faq[6][1]} For web work he uses WordPress, Next.js, Astro, Supabase and PostgreSQL. [[work]]`],
  [/\b(who|about|jowie|build|do|services?|help|offer|kaya)/i, () => `${faq[0][1]} Which one are you thinking about? [[automation]] [[ugc]] [[web]]`],
];
export const localAnswer = (q) => (rules.find(([r]) => r.test(q))?.[1] ?? (() => 'I don\'t have that detail. Jowie can answer it directly, and he is easy to reach. [[whatsapp]] [[email]] [[book]]'))();
