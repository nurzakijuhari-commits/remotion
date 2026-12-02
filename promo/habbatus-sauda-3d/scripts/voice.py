"""Generate the Malay voiceover with edge-tts, one clip per line.

Writes public/<dir>/<id>.mp3 and src/<json> (duration + word timings
per line), which the compositions use to size scenes and time captions.
Run: python3 scripts/voice.py [promo|journey] [voice]
(set HTTPS_PROXY if your network needs one)
"""
import asyncio, json, os, subprocess, sys
import edge_tts

SET = sys.argv[1] if len(sys.argv) > 1 else "promo"
VOICE = sys.argv[2] if len(sys.argv) > 2 else "ms-MY-OsmanNeural"
RATE = os.environ.get("RATE") or ("+8%" if SET == "promo" else "+10%")

# Compliance: facts only (contents, MAL/Halal, units sold, price).
# No disease, immunity or "body effect" claims (Medicines (Advertisement and Sale) Act 1956).
PROMO = [
    ("hook", "Pernah tengok macam mana sebiji habbatus sauda jadi kapsul?"),
    ("seeds", "Semuanya bermula dengan biji Nigella sativa, atau jintan hitam."),
    ("capsule", "Biji ini diproses dan diisi ke dalam kapsul. Empat ratus miligram setiap satu."),
    ("bottle", "Enam puluh kapsul, dalam satu botol MEXBLU."),
    ("trust", "Ada nombor MAL KKM dan logo Halal. Lebih dua juta unit dah terjual."),
    ("price", "Harga sekarang cuma tiga puluh ringgit lima puluh sen."),
    ("cta", "Tekan beg kuning, dapatkan sekarang!"),
]

# Educational "journey" video. No disease names or effect claims for the
# product; the research line is about the compound and says what kind of
# studies they are (laboratory and animal).
JOURNEY = [
    ("mouth", "Apa sebenarnya jadi pada habbatus sauda, selepas anda menelannya?"),
    ("esophagus", "Ia bergerak menuruni esofagus, terus ke perut."),
    ("stomach", "Di dalam perut, ia dihadam, dan kandungannya dibebaskan."),
    ("villi", "Di usus kecil, berjuta vili menyerap nutrien, termasuk sebatian daripada biji ini."),
    ("blood", "Kemudian, ia dibawa oleh aliran darah, seperti nutrien lain."),
    ("research", "Sebatian utamanya, thymoquinone. Kajian makmal dan haiwan menunjukkan ia ada sifat antioksidan dan anti-radang. Kajian pada manusia masih diteruskan."),
    ("lifestyle", "Sebab itu, ramai mengamalkannya setiap hari, bersama gaya hidup sihat."),
    ("product", "Kapsul empat ratus miligram, berdaftar KKM dan Halal. Link di beg kuning."),
]

LINES, DIR, JSON = (PROMO, "voice", "voice.json") if SET == "promo" else (JOURNEY, "voice-journey", "voice-journey.json")

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)


async def one(key, text):
    proxy = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
    com = edge_tts.Communicate(text, VOICE, rate=RATE, boundary="WordBoundary", proxy=proxy)
    audio, words = bytearray(), []
    async for chunk in com.stream():
        if chunk["type"] == "audio":
            audio += chunk["data"]
        elif chunk["type"] == "WordBoundary":
            words.append({
                "text": chunk["text"],
                "start": chunk["offset"] / 1e7,
                "end": (chunk["offset"] + chunk["duration"]) / 1e7,
            })
    os.makedirs(os.path.join(ROOT, "public", DIR), exist_ok=True)
    path = os.path.join(ROOT, "public", DIR, f"{key}.mp3")
    with open(path, "wb") as f:
        f.write(audio)
    dur = float(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path
    ]).decode().strip())
    return {"id": key, "text": text, "duration": dur, "words": words}


async def main():
    out = [await one(k, t) for k, t in LINES]
    with open(os.path.join(ROOT, "src", JSON), "w") as f:
        json.dump(out, f, indent=1, ensure_ascii=False)
    for l in out:
        print(f'{l["id"]:8} {l["duration"]:.2f}s  {len(l["words"])} words')


asyncio.run(main())
