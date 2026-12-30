#!/usr/bin/env node
// node scripts/voice.mjs job/nama             ElevenLabs (ELEVENLABS_API_KEY)
// node scripts/voice.mjs job/nama --edge      Edge TTS gratis
// node scripts/voice.mjs job/nama --files     Rekaman sendiri: audio/source/<id adegan>.wav atau .mp3
// Pilihan: --profile warm|calm|crisp|energetic|warm_feminine, --voice ID, --model ID, --fresh, --sync-checked
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { check, config, duration, episode, ff, has, HOME, jobDir, main, opt, python, read, sha, shaFile, write } from "./lib.mjs";
import { spoken } from "../engine/timeline.js";
import { approvalProblems, manifest } from "./manifest.mjs";
/** Huruf bertanda waktu menjadi kata. Arahan dalam kurung siku tidak ikut tampil. */
export function wordsFromChars(a) {
  const out = []; let w = null, tag = false;
  a.characters.forEach((c, i) => { if (c === "[") { tag = true; w = null; return; } if (c === "]") { tag = false; return; } if (tag) return; if (/\s/.test(c)) { w = null; return; } if (!w) out.push(w = { text: "", start: a.character_start_times_seconds[i], end: 0 }); w.text += c; w.end = a.character_end_times_seconds[i]; }); return out;
}
/** Tanpa penanda waktu: kata dibagi mengikuti bagian yang benar-benar bersuara, bukan rata sepanjang berkas. */
export function wordsFromSpeech(text, spans) {
  const w = spoken(text).split(" "), weight = x => x.replace(/[^\p{L}\p{N}]/gu, "").length + 1.2, total = w.reduce((n, x) => n + weight(x), 0), voiced = spans.reduce((n, [a, b]) => n + b - a, 0); let done = 0;
  const at = v => { let left = v; for (const [a, b] of spans) { if (left <= b - a + 1e-9) return a + left; left -= b - a; } return spans.at(-1)[1]; };
  return w.map(x => { const s = done / total * voiced; done += weight(x); return { text: x, start: at(s + 1e-6), end: at(done / total * voiced) }; });
}
export function speechSpans(file) {
  const d = duration(file), r = spawnSync("ffmpeg", ["-hide_banner", "-i", file, "-af", "silencedetect=n=-38dB:d=0.12", "-f", "null", "-"], { encoding: "utf8" }).stderr, off = [...r.matchAll(/silence_start: (-?[\d.]+)/g)].map(m => Math.max(0, +m[1])), on = [...r.matchAll(/silence_end: ([\d.]+)/g)].map(m => +m[1]), out = []; let t = 0;
  off.forEach((s, i) => { if (s - t > .04) out.push([t, s]); t = on[i] ?? d; }); if (d - t > .04) out.push([t, d]); return out.length ? out : [[0, d]];
}
main(import.meta.url, async () => {
  const d = jobDir(), ep = episode(d), A = path.join(d, "audio"), vf = path.join(A, "voice.json"), old = fs.existsSync(vf) ? read(vf) : null;
  if (has("sync-checked")) { check(old?.complete, "Suara belum selesai"); const pf = path.join(d, "preview/video.json"); check(fs.existsSync(pf) && read(pf).manifest.id === manifest(d, ep, "video").id, "Buat dan tonton preview video dulu: node scripts/render.mjs <folder> --video"); old.syncChecked = true; write(vf, old); console.log("Pemeriksaan sinkronisasi dicatat"); return; }
  const wait = approvalProblems(d, ep, "images"); check(!wait.length || has("test"), wait.join(" ") + " Suara dibuat setelah gambar disetujui supaya tidak boros."); 
  const engine = has("edge") ? "edge" : has("files") ? "files" : "elevenlabs", C = config("voice"), name = opt("profile", config("styles")[ep.look?.style]?.voice ?? "warm"), P = C.profiles[name]; check(P, "Profil suara: " + Object.keys(C.profiles).join(", "));
  const voice = engine === "files" ? "rekaman" : opt("voice", engine === "elevenlabs" ? process.env.ELEVENLABS_VOICE ?? C.elevenlabs.voice : C.edge.voice), model = engine === "elevenlabs" ? opt("model", C.elevenlabs.model) : null, key = process.env.ELEVENLABS_API_KEY; check(engine !== "elevenlabs" || key, "ELEVENLABS_API_KEY belum diisi. Pakai --edge untuk suara gratis, atau --files untuk rekaman sendiri.");
  const voiceKey = sha(JSON.stringify([engine, voice, model, name, P])).slice(0, 16), work = path.join(A, ".baru"), wf = path.join(work, "voice.json");
  // Hasil baru dikumpulkan terpisah. Suara lama tetap utuh sampai semua baris baru selesai, jadi keduanya tidak pernah tercampur.
  if (has("fresh") && fs.existsSync(work)) fs.rmSync(work, { recursive: true, force: true }); let part = fs.existsSync(wf) ? read(wf) : null; if (part && part.voiceKey !== voiceKey) { console.log("Sisa pembuatan suara sebelumnya memakai setelan lain, jadi tidak dipakai."); fs.rmSync(work, { recursive: true, force: true }); part = null; }
  fs.mkdirSync(work, { recursive: true }); part ??= { voiceKey, engine, voice, model, profile: name, fresh: has("fresh"), lines: {} }; const lines = ep.scenes.filter(s => s.say); check(lines.length, "Belum ada ucapan");
  for (const s of lines) {
    const target = path.join(work, s.id + ".mp3"), have = part.lines[s.id]; if (engine !== "files" && have?.text === s.say && fs.existsSync(target)) continue;
    const prev = old?.complete && old.voiceKey === voiceKey ? old.lines[s.id] : null, pf = path.join(A, s.id + ".mp3"); if (engine !== "files" && !part.fresh && prev?.text === s.say && fs.existsSync(pf) && shaFile(pf) === prev.sha) { fs.copyFileSync(pf, target); part.lines[s.id] = prev; write(wf, part); console.log(`${s.id}: tidak berubah`); continue; }
    let src = path.join(work, s.id + ".raw.mp3"), words = null;
    if (engine === "elevenlabs") { const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voice)}/with-timestamps`, { method: "POST", headers: { "xi-api-key": key, "content-type": "application/json" }, body: JSON.stringify({ text: s.say, model_id: model, voice_settings: { stability: P.stability, similarity_boost: P.similarity_boost, ...(/v[34]/.test(model) ? {} : { speed: P.speed }) } }) }); if (!r.ok) throw Error(`ElevenLabs berhenti di ${s.id} (${r.status}): ${(await r.text()).slice(0, 240)}. Suara lama tidak diubah. Jalankan lagi untuk melanjutkan.`); const j = await r.json(); fs.writeFileSync(src, Buffer.from(j.audio_base64, "base64")); if (j.alignment) words = wordsFromChars(j.alignment); }
    else if (engine === "edge") { const j = path.join(work, s.id + ".json"); ff(python(), [path.join(HOME, "scripts/voice_edge.py"), spoken(s.say), voice, P.rate, P.pitch, src, j]); words = read(j); const w = spoken(s.say).split(" "); if (words.length === w.length) words.forEach((x, i) => { x.text = w[i]; }); else words = null; }
    else { src = ["wav", "mp3", "m4a"].map(x => path.join(A, "source", s.id + "." + x)).find(f => fs.existsSync(f)); check(src, `Rekaman audio/source/${s.id}.wav belum ada`); }
    const spans = speechSpans(src), full = duration(src), from = Math.max(0, (words?.[0]?.start ?? spans[0][0]) - .05), to = Math.min(full, (words?.at(-1)?.end ?? spans.at(-1)[1]) + .14);
    ff("ffmpeg", ["-y", "-v", "error", "-ss", String(from), "-t", String(to - from), "-i", src, "-af", "loudnorm=I=-16:TP=-1.5:LRA=8,aresample=48000", "-ac", "1", "-b:a", "160k", target]);
    const real = duration(target), timing = words ? "word" : "estimated"; words ??= wordsFromSpeech(s.say, spans); words = words.map(x => ({ text: x.text, start: Math.max(0, x.start - from), end: Math.min(real, x.end - from) })); const cps = spoken(s.say).length / real; check(cps < 40 && cps > 3, `${s.id}: panjang suara ${real.toFixed(1)} detik tidak cocok dengan teksnya. Periksa rekamannya.`);
    part.lines[s.id] = { text: s.say, voiceKey, duration: real, timing, words, cps, sha: shaFile(target) }; write(wf, part); console.log(`${s.id}: ${real.toFixed(2)} detik${timing === "word" ? "" : ", waktu kata diperkirakan dari jeda suara"}`);
  }
  for (const s of lines) fs.renameSync(path.join(work, s.id + ".mp3"), path.join(A, s.id + ".mp3")); for (const f of Object.keys(old?.lines ?? {})) if (!lines.some(s => s.id === f)) fs.rmSync(path.join(A, f + ".mp3"), { force: true });
  part.lines = Object.fromEntries(lines.map(s => [s.id, part.lines[s.id]])); const est = Object.values(part.lines).some(x => x.timing === "estimated"); delete part.fresh; write(vf, { ...part, complete: true, syncChecked: !est, createdAt: new Date().toISOString() }); fs.rmSync(work, { recursive: true, force: true });
  console.log(`Suara lengkap, ${Object.values(part.lines).reduce((n, x) => n + x.duration, 0).toFixed(1)} detik ucapan (${engine}, ${voice}).${est ? "\nWaktu kata memakai perkiraan. Tonton preview video, lalu jalankan voice.mjs --sync-checked bila subtitle sudah pas." : ""}`);
});
