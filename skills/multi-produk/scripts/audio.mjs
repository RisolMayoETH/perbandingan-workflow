// Bunyi, musik, dan pencampuran. Semua dibuat sendiri, jadi tidak ada masalah hak cipta.
import fs from "node:fs";
import path from "node:path";
import { config, ff } from "./lib.mjs";
import { sounds } from "../engine/timeline.js";
const SR = 48000; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 1073741823.5 - 1, sin = (f, t) => Math.sin(2 * Math.PI * f * t);
function wav(f, x) { let p = 1e-6; for (const v of x) p = Math.max(p, Math.abs(v)); const b = Buffer.alloc(44 + x.length * 2); b.write("RIFF", 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(x.length * 2, 40); x.forEach((v, i) => b.writeInt16LE(Math.round(v / p * 29000), 44 + i * 2)); fs.writeFileSync(f, b); }
const make = (d, f) => { const o = new Float64Array(Math.round(d * SR)); for (let i = 0; i < o.length; i++) o[i] = f(i / SR); return o; };
const TUNE = {
  calm: { bpm: 84, chords: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], lead: [[0, 76], [3, 72], [8, 69], [11, 72]], tone: .12, shaker: .012 },
  warm: { bpm: 96, chords: [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]], lead: [[0, 76], [1.5, 79], [4.5, 72], [8, 77], [11, 74]], tone: .24, shaker: .025 },
  bright: { bpm: 110, chords: [[62, 66, 69], [59, 62, 66], [55, 59, 62], [57, 61, 64]], lead: [[0, 78], [1, 81], [2.5, 78], [4, 74], [8, 79], [9.5, 78], [12, 76]], tone: .3, shaker: .04 },
};
export function makeSounds(dir, mood = "warm") {
  fs.mkdirSync(dir, { recursive: true }); const put = (n, x) => { const f = path.join(dir, n + ".wav"); if (!fs.existsSync(f)) wav(f, x()); }; seed = 7;
  const sweep = (d, a, b) => () => { let l = 0; return make(d, t => { l += (rnd() - l) * (a + b * Math.sin(Math.PI * t / d)); return l * Math.sin(Math.PI * t / d) ** 2; }); };
  put("whoosh", sweep(.34, .05, .3)); put("swap", sweep(.46, .03, .22)); put("reveal", () => make(.7, t => (sin(294, t) + .5 * sin(588, t)) * Math.exp(-7 * t) * Math.min(1, t * 60)));
  put("tick", () => make(.11, t => (sin(1180, t) + .4 * sin(1770, t)) * Math.exp(-48 * t))); put("pop", () => make(.16, t => Math.sin(2 * Math.PI * (360 * t + 9 * (1 - Math.exp(-30 * t)))) * Math.exp(-26 * t)));
  put("chime", () => make(1.1, t => [784, 988, 1318].reduce((s, f, i) => s + (t > i * .07 ? sin(f, t - i * .07) * Math.exp(-5 * (t - i * .07)) : 0), 0)));
  put("music-" + mood, () => { const M = TUNE[mood], beat = 60 / M.bpm, x = new Float64Array(Math.round(beat * 32 * SR)), hz = m => 440 * 2 ** ((m - 69) / 12), hit = (b, m, v, d, h) => { const o = Math.round(b * beat * SR), n = Math.round(d * 1.7 * SR), f = hz(m); for (let i = 0; i < n; i++) { const t = i / SR; x[(o + i) % x.length] += v * Math.exp(-t / d * 4) * Math.min(1, t * 350) * (sin(f, t) + h * sin(f * 3.93, t) * Math.exp(-t * 22)); } };
    for (let bar = 0; bar < 8; bar++) { const c = M.chords[bar % 4]; hit(bar * 4, c[0] - 24, .5, 1, .04); hit(bar * 4 + 2.5, c[0] - 12, .24, .6, .04); [[0, 0], [.75, 1], [1.5, 2], [2, 1], [2.75, 2], [3.5, 1]].forEach(([b, k]) => hit(bar * 4 + b, c[k] + 12, .19, .45, M.tone)); }
    for (const o of [0, 16]) M.lead.forEach(([b, m]) => hit(o + b, m, .2, .8, M.tone)); for (let b = 0; b < 32; b++) { const o = Math.round((b + .5) * beat * SR); for (let i = 0; i < 2600; i++) x[(o + i) % x.length] += rnd() * M.shaker * Math.exp(-i / 700); } return x; });
}
const LEVEL = { whoosh: .2, swap: .24, reveal: .3, tick: .16, pop: .16, chime: .26 };
/** Narator selalu paling depan: musik turun otomatis saat ada ucapan. */
export function mix(dir, ep, tl, outFile, cache) {
  const mood = config("styles")[ep.look.style].music; makeSounds(cache, mood);
  const music = ["mp3", "wav", "m4a"].map(x => path.join(dir, "audio/music." + x)).find(f => fs.existsSync(f)) ?? path.join(cache, `music-${mood}.wav`), a = ["-y", "-v", "error"], f = [], vo = [], fx = []; let n = 0;
  const add = (file, t, v, list, tag) => { a.push("-i", file); f.push(`[${n}:a]aresample=48000,aformat=channel_layouts=stereo,volume=${v},adelay=${Math.round(t * 1000)}:all=1[${tag}${n}]`); list.push(`[${tag}${n}]`); n++; };
  tl.scenes.forEach(s => { const g = path.join(dir, "audio", s.id + ".mp3"); if (s.words.length && fs.existsSync(g)) add(g, s.start, 1, vo, "v"); }); sounds(ep, tl).forEach(s => add(path.join(cache, s.name + ".wav"), s.t, LEVEL[s.name], fx, "s"));
  a.push("-stream_loop", "-1", "-i", music); f.push(`[${n}:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.3,atrim=0:${tl.total},afade=t=in:d=0.4,afade=t=out:st=${tl.total - .9}:d=0.9[m]`, `${fx.join("")}amix=inputs=${fx.length}:normalize=0[fx]`);
  if (vo.length) f.push(`${vo.join("")}amix=inputs=${vo.length}:normalize=0,apad=whole_dur=${tl.total},asplit[vo][k]`, "[m][k]sidechaincompress=threshold=0.03:ratio=8:attack=15:release=260[md]", "[vo][fx][md]amix=inputs=3:normalize=0[x]"); else f.push("[fx][m]amix=inputs=2:normalize=0[x]");
  f.push(`[x]loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000,apad,atrim=0:${tl.total}[out]`); ff("ffmpeg", [...a, "-filter_complex", f.join(";"), "-map", "[out]", "-t", String(tl.total), "-c:a", "pcm_s16le", outFile]);
}
