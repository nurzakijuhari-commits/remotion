# Habbatus Sauda: 3D TikTok promo (9:16)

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
