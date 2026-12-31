import p from '../data/profile.json';
import services from '../data/services.json';
const site = 'https://www.jowieflores.tech';
export const GET = () => new Response(`# ${p.name}

> ${p.name} is a freelancer based in ${p.location} who builds AI automations, AI UGC videos, WordPress and custom-coded websites, business systems and games for clients in ${p.serves.join(', ')}.

Quotes are fixed and given after a free 30-minute call. To hire or contact him: ${p.calendly}, WhatsApp ${p.phoneDisplay}, or ${p.email}.

## Services

${services.map((s) => `- [${s.title}](${site}/${s.slug}): ${s.answer}`).join('\n')}

## Work

- [All projects](${site}/work): Websites, systems, automations and AI reels, with links to live sites

## Profiles

- [LinkedIn](${p.linkedin})
- [Upwork](${p.upwork})
- [OnlineJobs.ph](${p.onlinejobs})
- [Facebook](${p.facebook})
- [GitHub](${p.github})

## Optional

- [Full profile, projects and questions](${site}/llms-full.txt)
`);
