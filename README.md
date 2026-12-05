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

- `index.html`: overview (problem, how it works, architecture, SDG, plan)
- `farmer.html`: farmer app in Bangla (home alerts, photo scan, outbreak radar, next-season plan)
- `dashboard.html`: buyer view (supply forecast and map), lender view (consented crop records) and সার ও কীটনাশকের ডিলার view (fertiliser and pesticide dealers: area demand forecast)

Run it: open `index.html` in a browser. No build step.

## Planned build (Dec 11-20)

- Farmer app: Next.js PWA in Bangla, SMS alerts
- API: Python FastAPI
- Disease model: PyTorch, EfficientNet fine-tuned on public rice leaf disease images, with a confidence score; unsure photos go to an agronomist
- Outbreak radar: PostgreSQL + PostGIS, DBSCAN clustering of geotagged reports
- Risk score: distance to hotspot + weather (humidity, rain, temperature)
- Supply estimate: crop stage and health per area
- Stretch: Sentinel-2 NDVI layer

## Tools and outside resources used

As required by rulebook section 7.2:

- **Claude Code (Anthropic)**: AI assistant used to help write the HTML, CSS and JavaScript of this mockup and to draft the pitch text.
- **Google Fonts**: Sora and Hind Siliguri, loaded from fonts.googleapis.com.
- **Microsoft neural voice (bn-BD, Pradeep) through the open-source `edge-tts` tool**: AI-generated Bangla narration of the Round 1 pitch video. The video carries an "AI-generated voice" credit.
- **Playwright and FFmpeg** (open source): used to render and assemble the pitch video from our own mockup screens.
- No outside APIs are called by the mockup. The map and charts are drawn with plain SVG in `script.js`.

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
