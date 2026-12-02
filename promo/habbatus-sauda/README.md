# Habbatus Sauda: TikTok promo (9:16)

A 26-second 1080×1920 promo for MEXBLU Habbatus Sauda 400mg (60 capsules), made for a TikTok Shop affiliate in Malaysia. All on-screen text is in Malay.

| Tool | What it does here |
| --- | --- |
| Remotion | Composition, scenes, frame-accurate rendering |
| GSAP | Per-scene timelines (kinetic type, slams, shakes), seeked to the Remotion frame (`src/lib/useGsapTimeline.ts`) |
| motion | Physical springs for the bottle (`src/lib/springs.ts`), `mix`/`wrap` for the black-seed particle field |
| Lottie (`@remotion/lottie` + lottie-web) | Hand-built check badge and burst animations (`src/lib/lottie.ts`) |
| FFmpeg | Final TikTok encode and cover frame (`scripts/encode.sh`) |

## Scenes

| Time | Scene | On screen |
| --- | --- | --- |
| 0–3.5s | Hook | "Amalan harian ramai orang Malaysia · HABBATUS SAUDA · kini dalam bentuk kapsul" |
| 3.3–8.2s | Reveal | Bottle springs in, 400mg / 60 kapsul chips |
| 8–13.7s | Trust | KKM MAL number, Halal, 400mg Nigella sativa, mengandungi Thymoquinone |
| 13.5–17.7s | Proof | Counter to 2,000,000 unit terjual, 96.4% ulasan positif |
| 17.5–22.6s | Price | RM39.00 struck → RM30.50, -22%, penghantaran percuma |
| 22.5–26s | CTA | "Tekan BEG KUNING" |

## Compliance

The listing's disease claims (asthma, cough, GERD, allergies…), immunity/stress claims and customer testimonials are deliberately left out: they are restricted by Malaysia's Medicines (Advertisement and Sale) Act 1956 and TikTok's health-claims policy. Every on-screen fact lives in `src/config.ts`; keep additions to that list factual. If the seller provides a Medicine Advertisements Board approval number, set `kkliu` there and it shows in the end card.

## Run

```bash
npm install
npm run studio          # preview
npm run render          # out/raw.mp4 (pass --browser-executable if Remotion can't download Chrome)
npm run encode          # out/habbatus-sauda-tiktok.mp4 + out/cover.jpg
```

Product images in `public/` were cropped from the seller's TikTok Shop listing and cut out with rembg. Fonts (Anton, Poppins) are bundled under the SIL Open Font License.
