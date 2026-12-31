# jowieflores.tech

Jowie Flores' portfolio. Every change on the `main` branch goes live on Vercel by itself, usually within a minute.

## Edit the site from GitHub

Open the file, press the pencil, change it, press **Commit changes**.

| To change | Edit |
| --- | --- |
| Testimonials | `src/data/testimonials.json` |
| Projects | `src/data/projects.json` |
| AI UGC reels | `src/data/reels.json` |
| Services and timing | `src/data/services.json` |
| Questions and answers | `src/data/faq.json` |
| Contact links, bio, tools | `src/data/profile.json` |
| Skills in "Pack your own box" | `src/data/skills.json` |

Kahon, the AI assistant, the search data, the sitemap and `llms.txt` all read the same files, so one edit updates everything.

### Add a testimonial

The section stays hidden until the file has at least one entry. Use real quotes, with the client's permission.

```json
[
  { "quote": "What the client said.", "name": "Client name", "role": "Job title, company" }
]
```

### Add a project

1. Upload a screenshot to `public/shots` (WebP or JPG, about 1280 pixels wide).
2. Copy a block in `src/data/projects.json` and change it. `field` must be `ai-automation`, `ai-ugc` or `web-systems-games`. Leave `url` empty if there is no live site. Add `"featured": true` and a `"color"` to show it on the homepage.

### Add a reel

1. Upload a short silent clip and a still to `public/ugc` with the same name, for example `newreel.mp4` and `newreel.webp`. Keep the clip under 500 KB.
2. Share the full video on Google Drive as "Anyone with the link", and copy the ID from its link.
3. Copy a block in `src/data/reels.json` and change it.

## Kahon, the AI assistant

`api/chat.js` uses Vercel AI Gateway with the project's own identity, so there is no key to store. If the model cannot be reached, built-in answers in `src/scripts/answers.js` take over. To change the model, set `CHAT_MODELS` in Vercel's environment variables.

## Run it on a computer

```
npm install
npm run dev
```
