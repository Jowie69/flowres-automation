import services from '../data/services.json';
import projects from '../data/projects.json';
const site = 'https://www.jowieflores.tech';
export const GET = () => {
  const day = new Date().toISOString().slice(0, 10);
  const img = (x) => `<image:image><image:loc>${site}${x}</image:loc></image:image>`;
  const pages = [['/', ['/jowie-flores.webp', '/og/home.jpg']], ...services.map((s) => [`/${s.slug}`, projects.filter((p) => p.field === s.slug && p.image).map((p) => p.image)]), ['/work', projects.filter((p) => p.image).map((p) => p.image)]];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${pages.map(([u, im]) => `<url><loc>${site}${u}</loc><lastmod>${day}</lastmod>${im.map(img).join('')}</url>`).join('\n')}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml' } });
};
