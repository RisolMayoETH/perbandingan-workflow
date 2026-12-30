"""Dipanggil oleh suara.mjs: teks suara laju nada keluar.mp3 kata.json"""
import asyncio, inspect, json, sys
import edge_tts

async def main(teks, suara, laju, nada, mp3, kata):
    lain = {"boundary": "WordBoundary"} if "boundary" in inspect.signature(edge_tts.Communicate.__init__).parameters else {}
    hasil = []
    with open(mp3, "wb") as f:
        async for x in edge_tts.Communicate(teks, suara, rate=laju, pitch=nada, **lain).stream():
            if x["type"] == "audio":
                f.write(x["data"])
            elif x["type"] == "WordBoundary":
                a = x["offset"] / 1e7
                hasil.append({"teks": x["text"], "mulai": a, "akhir": a + x["duration"] / 1e7})
    with open(kata, "w", encoding="utf-8") as f:
        json.dump(hasil, f, ensure_ascii=False)

asyncio.run(main(*sys.argv[1:7]))
