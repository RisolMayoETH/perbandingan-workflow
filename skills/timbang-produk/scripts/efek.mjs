// Membuat bunyi dan musik latar sendiri, jadi tidak ada masalah hak cipta.
import fs from "node:fs";
import path from "node:path";
const SR = 48000;
let benih = 7; const acak = () => (benih = (benih * 16807) % 2147483647) / 1073741823.5 - 1;
function wav(f, x) {
  const p = Math.max(...x.reduce((m, v) => [Math.max(m[0], Math.abs(v))], [1e-6])), b = Buffer.alloc(44 + x.length * 2);
  b.write("RIFF", 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(x.length * 2, 40);
  x.forEach((v, i) => b.writeInt16LE(Math.round(v / p * 29000), 44 + i * 2)); fs.writeFileSync(f, b);
}
const buat = (d, f) => { const out = new Float64Array(Math.round(d * SR)); for (let i = 0; i < out.length; i++) out[i] = f(i / SR, i); return out; };
const sin = (f, t) => Math.sin(2 * Math.PI * f * t);
export function buatEfek(dir) {
  if (fs.existsSync(path.join(dir, "musik.wav"))) return;
  fs.mkdirSync(dir, { recursive: true }); benih = 7;
  wav(path.join(dir, "jatuh.wav"), buat(.35, t => Math.sin(2 * Math.PI * (70 * t + 5 * (1 - Math.exp(-22 * t)))) * Math.exp(-13 * t) + acak() * .25 * Math.exp(-70 * t)));
  wav(path.join(dir, "bobot.wav"), buat(.75, t => Math.sin(2 * Math.PI * (52 * t + 6 * (1 - Math.exp(-18 * t)))) * Math.exp(-8 * t) + (sin(612, t) + .6 * sin(1013, t)) * .16 * Math.exp(-9 * t) + acak() * .3 * Math.exp(-60 * t)));
  let lp = 0; wav(path.join(dir, "geser.wav"), buat(.42, t => { const k = .04 + .3 * Math.sin(Math.PI * Math.min(1, t / .42)); lp += (acak() - lp) * k; return lp * Math.sin(Math.PI * t / .42) ** 2; }));
  wav(path.join(dir, "tik.wav"), buat(.12, t => (sin(1150, t) + .4 * sin(1725, t)) * Math.exp(-46 * t)));
  wav(path.join(dir, "cling.wav"), buat(1.1, t => [784, 988, 1318].reduce((s, f, i) => s + (t > i * .07 ? (sin(f, t - i * .07) + .25 * sin(f * 2.01, t - i * .07)) * Math.exp(-5 * (t - i * .07)) : 0), 0)));
  // Musik: marimba lembut 104 BPM, 8 birama, akor C - Am - F - G lalu C - Em - F - G.
  const bpm = 104, ket = 60 / bpm, lama = ket * 32, x = new Float64Array(Math.round(lama * SR));
  const not = m => 440 * 2 ** ((m - 69) / 12);
  const pukul = (t0, f, v, d, h = .3) => { const n = Math.round(d * 1.6 * SR), o = Math.round(t0 * SR); for (let i = 0; i < n; i++) { const t = i / SR; x[(o + i) % x.length] += v * Math.exp(-t / d * 4) * Math.min(1, t * 400) * (sin(f, t) + h * sin(f * 3.93, t) * Math.exp(-t * 22)); } };
  const akor = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62], [60, 64, 67], [52, 55, 59], [53, 57, 60], [55, 59, 62]];
  const pola = [[0, 0], [.75, 1], [1.5, 2], [2, 1], [2.75, 2], [3.5, 1]], lagu = [[0, 76], [1.5, 79], [3, 76], [4.5, 72], [8, 77], [9.5, 76], [11, 74], [16, 76], [17.5, 79], [19, 83], [20.5, 79], [24, 77], [25.5, 76], [27, 74], [28.5, 71]];
  akor.forEach((a, i) => { pukul(i * 4 * ket, not(a[0] - 24), .5, .9, .05); pukul((i * 4 + 2.5) * ket, not(a[0] - 12), .26, .5, .05); pola.forEach(([b, n]) => pukul((i * 4 + b) * ket, not(a[n] + 12), .2, .42)); });
  lagu.forEach(([b, m]) => pukul(b * ket, not(m), .24, .7));
  for (let b = 0; b < 32; b++) { const o = Math.round((b + .5) * ket * SR); for (let i = 0; i < 2600; i++) x[(o + i) % x.length] += acak() * .035 * Math.exp(-i / 700); }
  wav(path.join(dir, "musik.wav"), x);
}
