# Habbatus Sauda: 3D TikTok videos (9:16)

Two compositions live here: `HabbatusSauda3D` (a 35s promo) and `HabbatusSaudaJourney` (a 46s educational video, see below).

A ~35-second 1080×1920 promo for MEXBLU Habbatus Sauda 400mg (60 capsules), made for a TikTok Shop affiliate in Malaysia. Its style comes from a viral "3D macro journey" reference: a macro hook, a camera fly-through, cuts every few seconds and a continuous voiceover. The story is **seed to capsule to bottle**, not "what it does in the body", so it carries no medical claims.

| Tool | What it does here |
| --- | --- |
| three.js + react-three-fiber (`@remotion/three`) | All 3D: procedural black seeds (instanced), a two-piece capsule, the real bottle photo wrapped on a curved surface, glowing dust, studio reflections |
| Remotion | Timeline, captions, overlays, audio mixing, frame-accurate rendering |
| edge-tts | Malay voiceover (`ms-MY-OsmanNeural`) with word timings (`scripts/voice.py` → `public/voice/*.mp3`, `src/voice.json`) |
| FFmpeg | Synthesised music bed and SFX (`scripts/sfx.sh`), final TikTok encode and loudness normalisation (`scripts/encode.sh`) |

## Scenes

Each scene is as long as its voice line (see `timeline` in `src/config.ts`).

| Scene | 3D | Voiceover |
| --- | --- | --- |
| Hook | A seed tumbles in slow motion onto a mound of seeds, with a dust burst on impact | "Pernah tengok macam mana sebiji habbatus sauda jadi kapsul?" |
| Seeds | Fly-through down a tunnel of tumbling seeds | "Semuanya bermula dengan biji Nigella sativa, atau jintan hitam." |
| Capsule | Seeds pour into an open capsule, the cap snaps shut, hero turn | "Biji ini diproses dan diisi ke dalam kapsul. Empat ratus miligram setiap satu." |
| Bottle | Capsules rain down and the bottle springs in | "Enam puluh kapsul, dalam satu botol MEXBLU." |
| Trust | Bottle orbit with a ring of capsules; MAL, Halal and units-sold chips | "Ada nombor MAL KKM dan logo Halal. Lebih dua juta unit dah terjual." |
| Price | RM39.00 struck through, RM30.50 slam, -22% | "Harga sekarang cuma tiga puluh ringgit lima puluh sen." |
| CTA | Seed vortex, yellow bag, arrow toward the product link | "Tekan beg kuning, dapatkan sekarang!" |

Captions are generated from the edge-tts word timings. Spoken numbers are shown as digits through `captionMerges` in `src/config.ts`.

## Compliance

The script and on-screen text only state facts: contents (400mg Nigella sativa, 60 capsules), the MAL number, Halal, units sold and price. Disease, immunity and "effect on the body" claims are deliberately left out. They are restricted by Malaysia's Medicines (Advertisement and Sale) Act 1956 and by TikTok's health-claims policy. If the seller provides a Medicine Advertisements Board (KKLIU) approval number, set `kkliu` in `src/config.ts` and it shows on the end card.

## Journey (educational, `HabbatusSaudaJourney`)

This video follows a seed through digestion in stylised 3D: swallowing, the esophagus, the stomach (a seed splits open), the villi of the small intestine and a blood vessel. It then introduces the main studied compound, thymoquinone, as a 3D molecule, shows a hologram figure for "daily practice" and ends on a soft product card. The voice is edge-tts `ms-MY-YasminNeural` at +20%.

It is based on Zaki's 16-panel storyboard, with these compliance changes:

- Panels 9 to 15 were dropped (immunity, brain, heart, asthma, blood sugar, kidney/detox, anti-cancer). Asthma, diabetes and cancer are named in the Act's Schedule, and the others are effect claims that need KKLIU approval.
- The research line is about the compound, and it says which kind of studies they are: "Kajian makmal dan haiwan menunjukkan ia ada sifat antioksidan dan anti-radang. Kajian pada manusia masih diteruskan." The sources shown on screen are PubMed reviews [33743334](https://pubmed.ncbi.nlm.nih.gov/33743334/) and [26117430](https://pubmed.ncbi.nlm.nih.gov/26117430/).
- No product appears in the research scene. In the hologram, no organ lights up.
- The end card carries a disclaimer.

```bash
RATE=+20% python3 scripts/voice.py journey ms-MY-YasminNeural
npm run render:journey && npm run encode:journey
```

## Run

```bash
npm install
pip install edge-tts
python3 scripts/voice.py   # only after changing the script lines
bash scripts/sfx.sh 37     # only to regenerate music/SFX
npm run studio             # preview
npm run render             # out/raw.mp4 (add --browser-executable=... if Remotion can't download Chrome)
npm run encode             # out/habbatus-sauda-3d-tiktok.mp4 + out/cover.jpg
```

`--gl=swangle` renders WebGL in software, so this works on machines without a GPU. On a machine with a GPU, `--gl=angle` is faster. Product images in `public/` were cropped from the seller's listing. Fonts (Anton, Poppins) are bundled under the SIL Open Font License.
