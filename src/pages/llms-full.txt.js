import p from '../data/profile.json';
import services from '../data/services.json';
import projects from '../data/projects.json';
import faq from '../data/faq.json';
import skills from '../data/skills.json';
const site = 'https://www.jowieflores.tech';
export const GET = () => new Response(`# ${p.name}: full profile

${p.bio.join('\n\n')}

- Full name: ${p.fullName}
- Based in: ${p.location}
- Works with clients in: ${p.serves.join(', ')}
- Award: ${p.award}
- Booking: ${p.calendly}
- WhatsApp: ${p.phoneDisplay}
- Email: ${p.email}

## Skills

${skills.map(([n, , t]) => `- ${n} (${t})`).join('\n')}

## Tools

${p.tools.join(', ')}

## Services

${services.map((s) => `### ${s.title}\n\n${s.answer}\n\n${s.includes.map(([a, b]) => `- ${a}: ${b}`).join('\n')}\n\n${s.time}\n\nPage: ${site}/${s.slug}`).join('\n\n')}

## Projects

${projects.map((x) => `### ${x.name}\n\n${x.type}${x.place ? `, ${x.place}` : ''}. ${x.summary}${x.url ? `\n\nLink: ${x.url.startsWith('http') ? x.url : site + x.url}` : ''}`).join('\n\n')}

## Questions and answers

${faq.map(([q, a]) => `### ${q}\n\n${a}`).join('\n\n')}
`);
