# AgRadar

Aethermind 2026 · Category 2.1 Agriculture / Agritech · SDG target 2.4 (secondary 2.3)

AgRadar checks a crop photo in Bangla and turns every check into a live outbreak radar.
Nearby farmers get warned before a disease reaches their field. The same data shows buyers
where healthy supply will be, and gives lenders a crop record that the farmer chooses to share.

## Round 1 status

This repo holds only the **static frontend mockup** for Round 1, as the rulebook requires.
There is no backend, database, API or AI code yet. All numbers, maps, farmers and disease
results in the mockup are **sample data** typed into `script.js`. They are not real reports.

Pages:

- `index.html` + `home.js`: overview. The hero plays a 7-day sample outbreak on the map, and "How it works" shows each step in the farmer app.
- `farmer.html` + `farmer.js`: farmer app in Bangla. Home alerts, photo scan with sample results, sending a report to the radar, 7-day radar playback, next-season plan, buyer prices and a loan request with consent. On a phone it fills the screen.
- `dashboard.html` + `dashboard.js`: buyer view (crop and time filters, sortable table, supply map, supply request form), lender view (search, crop records shared with consent) and dealer view (fertiliser and pesticide dealers: area demand forecast).
- `script.js`: sample data, the map drawing and small helpers shared by all pages. `style.css`: all styles.

Every button works on sample data inside the browser. Nothing is saved or sent anywhere.

Run it: open `index.html` in a browser. No build step.

## Planned build (Dec 11-20)

- Farmer app: Next.js PWA in Bangla, SMS alerts
- API: Python FastAPI
- Disease model: PyTorch, EfficientNet fine-tuned on public rice leaf disease images, with a confidence score; unsure photos go to an agronomist
- Outbreak radar: PostgreSQL + PostGIS, DBSCAN clustering of geotagged reports
- Risk score: distance to hotspot + weather (humidity, rain, temperature)
- Supply estimate: crop stage and health per area
- Stretch: Sentinel-2 NDVI layer

## AI use disclosure

As required by rulebook section 7.2, this is every place AI was used in our Round 1 submission:
the idea draft, the mockup in this repo, the pitch deck (slides) and the pitch video.

### 0. Idea

- **ChatGPT (OpenAI)**: used to brainstorm and draft our first idea document. We then narrowed and changed the idea ourselves, with review help from Claude Code.

### 1. Frontend mockup (this repo)

- **Claude Code (Anthropic, Claude models)**: AI coding assistant. It wrote most of the HTML, CSS and JavaScript of this mockup, working from our idea, design decisions and feedback.
- **Sample data**: the numbers, farmer names, upazila figures and advice text in `script.js` and the HTML pages were drafted with Claude Code. They are made-up sample data, not real reports or real people.
- **Bangla text** in the farmer app was drafted with Claude Code and checked by the team.
- **This README** was drafted with Claude Code.
- **No AI-generated images.** Every photo is a real photograph (credits below). The map and charts are drawn with plain SVG in `script.js`.
- **No AI runs in the mockup.** The disease results shown are fixed sample results. No AI model, backend or API is called.

### 2. Pitch deck (slides)

- **Claude Code**: drafted the slide text and built the layout (an HTML page printed to PDF with Chromium).
- **AI-assisted web search** (through Claude Code): used to find the statistics. Each number has its source written on the slide.
- **Unit economics**: the figures are our own assumptions, drafted with Claude Code, and each is labelled "assumption" on the slide.
- **No AI-generated images.** The title photo is a real photograph from Wikimedia Commons, and the product pictures are screenshots of this mockup.

### 3. Pitch video

- **ElevenLabs** (AI text-to-speech): the Bangla narration voice is AI-generated. The video's end card says "Voice: AI-generated (ElevenLabs)".
- **Claude Code**: drafted the Bangla narration script, which the team approved, and wrote the scripts that build the video.
- **No AI-generated pictures or video clips.** The visuals are animated pages made from screenshots of this mockup and real Wikimedia Commons photos, recorded frame by frame.
- **Tried but not in the final video**: test voice samples from Microsoft neural voices (through the open-source `edge-tts` tool) and Google Gemini TTS.

### Other tools and outside resources

- **Google Fonts**: Sora and Hind Siliguri, loaded from fonts.googleapis.com.
- **Playwright, Chromium and FFmpeg** (open source): used to take screenshots, print the deck to PDF, and render and assemble the video.
- **ImageMagick** (open source): used to resize and crop the photos.
- No outside APIs are called by the mockup.

Photos (all real photographs from Wikimedia Commons, none AI-generated; each keeps its own licence):

| File | Original | Author | Licence |
|---|---|---|---|
| `img/hero.jpg` | A Farmer walking in paddy field.jpg | Samdani.srabon | CC BY-SA 4.0 |
| `img/harvest.jpg` | Paddy Harvest 01.jpg | Zaheed Sarwer Khan | CC BY 4.0 |
| `img/road.jpg` | Farmers life in Bangladesh.jpg | Shameem Reza | CC BY-SA 4.0 |
| `img/leaf_blast.jpg` | Rice blast Magnaporthe grisea.jpg | see file page | Public domain |
| `img/leaf_blight.jpg` | Bacterial blight of rice.jpeg | Donald Groth, Louisiana State University | CC BY 3.0 US |
| `img/leaf_brown.jpg` | Cochliobolus miyabeanus.jpg | Donald Groth, Louisiana State University | CC BY 3.0 US |

The photos were resized and cropped. The MIT licence below covers our code, not these photos.

## License

MIT, see `LICENSE`.
# AetherMindBracu
