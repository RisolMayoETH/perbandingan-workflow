#!/usr/bin/env node
// node scripts/suara.mjs job/nama            ElevenLabs (butuh ELEVENLABS_API_KEY)
// node scripts/suara.mjs job/nama --edge     Edge TTS gratis (pip install edge-tts)
// node scripts/suara.mjs job/nama --berkas   Pakai rekaman sendiri: audio/mentah/<id>.mp3 atau .wav
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { ada, baca, durasi, ff, folderKerja, opsi, pastikan, python, RUMAH, suaraJob, tulis, utama } from "./umum.mjs";
import { baris, bersih } from "../mesin/waktu.js";

// Susun huruf bertanda waktu menjadi kata. Arahan suara seperti [berbisik] tidak ikut tampil.
export function kataDariHuruf(al) {
  const out = []; let w = null, tag = false;
  al.characters.forEach((c, i) => {
    if (c === "[") { tag = true; w = null; return; } if (c === "]") { tag = false; return; } if (tag) return;
    if (/\s/.test(c)) { w = null; return; }
    if (!w) out.push(w = { teks: "", mulai: al.character_start_times_seconds[i], akhir: 0 });
    w.teks += c; w.akhir = al.character_end_times_seconds[i];
  });
  return out;
}
utama(async () => {
  if (!process.argv[1]?.endsWith("suara.mjs")) return;
  const job = folderKerja(), ep = baca(path.join(job, "episode.json")), cfg = baca(path.join(RUMAH, "config/suara.json"));
  const mesin = ada("edge") ? "edge" : ada("berkas") ? "berkas" : "elevenlabs", c = cfg[mesin] ?? {}, lama = suaraJob(job) ?? {}, baru = {};
  const suara = opsi("suara", process.env.ELEVENLABS_VOICE && mesin === "elevenlabs" ? process.env.ELEVENLABS_VOICE : c.suara), model = opsi("model", c.model), cepat = Number(opsi("percepat", c.percepat ?? 1));
  pastikan(cepat >= .8 && cepat <= 1.3, "percepat harus 0.8 sampai 1.3");
  const kunci = process.env.ELEVENLABS_API_KEY;
  if (mesin === "elevenlabs") pastikan(kunci, "ELEVENLABS_API_KEY belum diisi. Pakai --edge untuk suara gratis, atau --berkas untuk rekaman sendiri.");
  const dir = path.join(job, "audio"), mentah = path.join(dir, "mentah"); fs.mkdirSync(mentah, { recursive: true });
  for (const b of baris(ep)) {
    const cap = createHash("sha256").update(JSON.stringify([mesin, suara, model, cepat, c.setelan, c.laju, c.nada, b.ucap])).digest("hex").slice(0, 16), jadi = path.join(dir, b.id + ".mp3");
    if (mesin !== "berkas" && lama[b.id]?.cap === cap && fs.existsSync(jadi)) { baru[b.id] = lama[b.id]; continue; }
    let sumber = path.join(mentah, b.id + ".mp3"), kata = null;
    if (mesin === "elevenlabs") {
      const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(suara)}/with-timestamps`, { method: "POST", headers: { "xi-api-key": kunci, "content-type": "application/json" }, body: JSON.stringify({ text: b.ucap, model_id: model, voice_settings: c.setelan }) });
      if (!r.ok) throw Error(`ElevenLabs menolak ${b.id} (${r.status}): ${(await r.text()).slice(0, 300)}`);
      const d = await r.json(); fs.writeFileSync(sumber, Buffer.from(d.audio_base64, "base64")); if (d.alignment) kata = kataDariHuruf(d.alignment);
    } else if (mesin === "edge") {
      const j = path.join(mentah, b.id + ".json");
      ff(python() ?? "python", [path.join(RUMAH, "scripts/suara_edge.py"), bersih(b.ucap), suara, c.laju, c.nada, sumber, j], { stdio: ["ignore", "ignore", "inherit"] }); kata = baca(j);
      const asli = bersih(b.ucap).split(" "); if (kata.length === asli.length) kata.forEach((k, i) => { k.teks = asli[i]; }); else kata = null;
    } else { if (!fs.existsSync(sumber)) sumber = path.join(mentah, b.id + ".wav"); pastikan(fs.existsSync(sumber), `Rekaman ${b.id} tidak ada di audio/mentah`); }
    // Buang hening di awal dan akhir supaya temponya rapat.
    const penuh = durasi(sumber), a = kata?.length ? Math.max(0, kata[0].mulai - .04) : 0, z = kata?.length ? Math.min(penuh, kata.at(-1).akhir + .14) : penuh;
    ff("ffmpeg", ["-y", "-v", "error", "-ss", String(a), "-t", String(z - a), "-i", sumber, "-af", `atempo=${cepat},loudnorm=I=-16:TP=-1.5:LRA=8,aresample=48000`, "-ac", "1", "-b:a", "160k", jadi]);
    baru[b.id] = { cap, teks: b.ucap, durasi: durasi(jadi), kata: kata?.map(k => ({ teks: k.teks, mulai: (k.mulai - a) / cepat, akhir: (k.akhir - a) / cepat })) };
    tulis(path.join(dir, "suara.json"), { ...lama, ...baru });
    console.log(`${b.id}  ${baru[b.id].durasi.toFixed(2)} detik`);
  }
  tulis(path.join(dir, "suara.json"), baru);
  console.log(`Suara selesai, ${Object.values(baru).reduce((n, x) => n + x.durasi, 0).toFixed(1)} detik ucapan. Buat pratinjau lagi karena waktunya berubah.`);
});
