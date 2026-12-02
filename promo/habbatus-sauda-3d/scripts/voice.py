"""Generate the Malay voiceover with edge-tts, one clip per line.

Writes public/voice/<id>.mp3 and src/voice.json (duration + word timings
per line), which the composition uses to size scenes and time captions.
Run: python3 scripts/voice.py   (set HTTPS_PROXY if your network needs one)
"""
import asyncio, json, os, subprocess
import edge_tts

VOICE = "ms-MY-OsmanNeural"
RATE = "+8%"

# Compliance: facts only (contents, MAL/Halal, units sold, price).
# No disease, immunity or "body effect" claims (Medicines (Advertisement and Sale) Act 1956).
LINES = [
    ("hook", "Pernah tengok macam mana sebiji habbatus sauda jadi kapsul?"),
    ("seeds", "Semuanya bermula dengan biji Nigella sativa, atau jintan hitam."),
    ("capsule", "Biji ini diproses dan diisi ke dalam kapsul. Empat ratus miligram setiap satu."),
    ("bottle", "Enam puluh kapsul, dalam satu botol MEXBLU."),
    ("trust", "Ada nombor MAL KKM dan logo Halal. Lebih dua juta unit dah terjual."),
    ("price", "Harga sekarang cuma tiga puluh ringgit lima puluh sen."),
    ("cta", "Tekan beg kuning, dapatkan sekarang!"),
]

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
    path = os.path.join(ROOT, "public", "voice", f"{key}.mp3")
    with open(path, "wb") as f:
        f.write(audio)
    dur = float(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path
    ]).decode().strip())
    return {"id": key, "text": text, "duration": dur, "words": words}


async def main():
    out = [await one(k, t) for k, t in LINES]
    with open(os.path.join(ROOT, "src", "voice.json"), "w") as f:
        json.dump(out, f, indent=1, ensure_ascii=False)
    for l in out:
        print(f'{l["id"]:8} {l["duration"]:.2f}s  {len(l["words"])} words')


asyncio.run(main())
