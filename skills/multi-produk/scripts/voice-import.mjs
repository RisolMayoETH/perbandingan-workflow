#!/usr/bin/env node
// node scripts/voice-import.mjs job/nama suara.mp3 kata.json [--voice Bimo]
// Memasang satu berkas suara berisi semua adegan berurutan, misalnya dari konektor atau situs ElevenLabs.
// kata.json: [{"text","start","end"}] atau {"words":[...]}. Arahan seperti [short pause] dilewati otomatis.
import fs from "node:fs";
import path from "node:path";
import { check, duration, episode, ff, jobDir, main, opt, read, sha, shaFile, write } from "./lib.mjs";
import { approvalProblems } from "./manifest.mjs";
import { numbers } from "./text.mjs";
import { spoken } from "../engine/timeline.js";
const bare = x => x.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
/** Pasangkan kata naskah dengan kata terucap. "40" cocok dengan "empat puluh". */
export function align(scenes, words) {
  const W = []; let tag = false; for (const w of words) { if (w.type && w.type !== "word") continue; if (/^\[/.test(w.text)) tag = true; const skip = tag; if (/\]$/.test(w.text)) tag = false; if (!skip && bare(w.text)) W.push(w); }
  let i = 0; const out = scenes.map(s => spoken(s.say).split(" ").filter(x => bare(x)).map(t => {
    const a = i; if (/^\d+$/.test(bare(t)) && bare(W[i]?.text ?? "") !== bare(t)) { let ok = 0; for (let n = 1; !ok && n <= 5 && i + n <= W.length; n++) { const v = numbers(W.slice(i, i + n).map(x => bare(x.text)).join(" ")); if (v.length === 1 && v[0].value === Number(bare(t))) ok = n; } check(ok, `adegan ${s.id}: angka "${t}" tidak cocok dengan suara di "${W[i]?.text}"`); i += ok; }
    else { check(W[i] && bare(W[i].text) === bare(t), `adegan ${s.id}: naskah "${t}", suara "${W[i]?.text ?? "habis"}". Naskah dan suara harus sama.`); i++; }
    return { text: t, start: W[a].start, end: W[i - 1].end };
  })); check(i === W.length, `Suara punya kata tambahan mulai dari "${W[i]?.text}"`); return out;
}
main(import.meta.url, () => {
  const d = jobDir(), ep = episode(d), [, , , mp3, json] = process.argv; check(mp3 && json && fs.existsSync(mp3) && fs.existsSync(json), "Pakai: node scripts/voice-import.mjs job/nama suara.mp3 kata.json"); const wait = approvalProblems(d, ep, "images"); check(!wait.length || process.argv.includes("--test"), wait.join(" "));
  const raw = read(json), S = ep.scenes.filter(s => s.say), L = align(S, Array.isArray(raw) ? raw : raw.words ?? []), total = duration(mp3), voice = opt("voice", "impor"), voiceKey = sha(shaFile(mp3) + voice).slice(0, 16), A = path.join(d, "audio"), tmp = path.join(A, ".baru"), lines = {}; fs.mkdirSync(tmp, { recursive: true }); check(L.at(-1).at(-1).end <= total + .4, "Waktu kata melebihi panjang suara. Berkasnya tertukar?");
  S.forEach((s, i) => { const w = L[i], from = Math.max(i ? (L[i - 1].at(-1).end + w[0].start) / 2 : 0, w[0].start - .05), to = Math.min(i < S.length - 1 ? (w.at(-1).end + L[i + 1][0].start) / 2 : total, w.at(-1).end + .14), f = path.join(tmp, s.id + ".mp3"); ff("ffmpeg", ["-y", "-v", "error", "-ss", String(from), "-t", String(to - from), "-i", mp3, "-af", "afade=t=in:d=0.012,areverse,afade=t=in:d=0.02,areverse,loudnorm=I=-16:TP=-1.5:LRA=8,aresample=48000", "-ac", "1", "-b:a", "160k", f]); const real = duration(f); lines[s.id] = { text: s.say, voiceKey, duration: real, timing: "word", words: w.map(x => ({ text: x.text, start: Math.max(0, x.start - from), end: Math.min(real, x.end - from) })), cps: spoken(s.say).length / real, sha: shaFile(f) }; });
  for (const s of S) fs.renameSync(path.join(tmp, s.id + ".mp3"), path.join(A, s.id + ".mp3")); fs.rmSync(tmp, { recursive: true, force: true }); write(path.join(A, "voice.json"), { voiceKey, engine: "import", voice, model: null, profile: null, lines, complete: true, syncChecked: true, createdAt: new Date().toISOString() });
  console.log(`Suara terpasang untuk ${S.length} adegan. Berikutnya: node scripts/render.mjs ${process.argv[2]} --video`);
});
