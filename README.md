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
| Skills in "Build your own package" | `src/data/skills.json` |
| Ready-made messages for clients | `src/data/messages.json` |
| Chat greeting, suggested questions, Botpress bot | `src/data/chat.json` |

The search data, the sitemap and `llms.txt` all read the same files, so one edit updates everything.

### Add a testimonial

The section stays hidden until the file has at least one entry. Use real quotes, with the client's permission.

```json
[
  { "quote": "What the client said.", "name": "Client name", "role": "Job title, company" }
]
```

### Add a project

1. Upload a screenshot to `public/shots` (WebP or JPG, about 1280 pixels wide).
2. Copy a block in `src/data/projects.json` and change it. `field` must be `ai-automation`, `ai-ugc` or `web-systems-games`. Leave `url` empty if there is no live site. To show it on the homepage, add its `slug` to the `groups` list near the top of `src/pages/index.astro`.

### Add a reel

1. Upload a short silent clip and a still to `public/ugc` with the same name, for example `newreel.mp4` and `newreel.webp`. Keep the clip under 500 KB.
2. Share the full video on Google Drive as "Anyone with the link", and copy the ID from its link.
3. Copy a block in `src/data/reels.json` and change it.

## The AI assistant

The hero search bar, the suggested questions and the robot all open the same chat. `src/scripts/botpress.js` sends each question to the Botpress bot named in `src/data/chat.json` and shows the reply. Edit what the bot knows in Botpress Studio and press **Publish** there; this site needs no change. If Botpress cannot be reached, built-in answers in `src/scripts/answers.js` take over.

## Messages and the instant auto-reply

Every "Message me" button opens the same window (`src/components/Compose.astro`). A sent message goes to `api/lead.js`, then to the script **Website leads auto-reply** in the jowieflores.freelancer@gmail.com Google account. That script adds a row to the Google Sheet **Website leads**, emails Jowie, and emails the client straight away. A copy of the script is in `google-apps-script/Code.gs`.

To change the auto-reply wording: open the Website leads sheet, Extensions > Apps Script, edit `reply_`, then Deploy > Manage deployments > pencil > New version > Deploy. Keep the same deployment, so its address in `api/lead.js` stays valid. It sends at most 60 auto-replies a day, and one per person every 6 hours.

## Preview my business, and personal links

`src/scripts/preview.js` draws a sketch for any business name. To send a prospect a page that opens with their business already on it, add their name to the address: `https://www.jowieflores.tech/?for=Luna+Dental+Studio`.

## Design files

- `src/scripts/glass.js`: the wall of glass tiles. The pictures behind it are in `public/wall` (a wide one and an `-m` one for phones).
- `src/scripts/robot.js`: the 3D robot. `public/robot.webp` is shown until it loads.
- `src/styles/global.css`: colours and type are the variables at the top.

## Run it on a computer

```
npm install
npm run dev
```
