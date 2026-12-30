"""Dipanggil voice.mjs: teks suara laju nada keluar.mp3 kata.json"""
import asyncio, inspect, json, sys
import edge_tts


async def main(text, voice, rate, pitch, mp3, out):
    extra = {"boundary": "WordBoundary"} if "boundary" in inspect.signature(edge_tts.Communicate.__init__).parameters else {}
    words = []
    with open(mp3, "wb") as f:
        async for x in edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, **extra).stream():
            if x["type"] == "audio":
                f.write(x["data"])
            elif x["type"] == "WordBoundary":
                a = x["offset"] / 1e7
                words.append({"text": x["text"], "start": a, "end": a + x["duration"] / 1e7})
    with open(out, "w", encoding="utf-8") as f:
        json.dump(words, f, ensure_ascii=False)


asyncio.run(main(*sys.argv[1:7]))
