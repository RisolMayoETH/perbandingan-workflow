import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { episode, ff, HOME, python, read, write } from "../scripts/lib.mjs";
import { scriptHash } from "../scripts/review.mjs";
export const EX = n => path.join(HOME, "examples", n), names = fs.readdirSync(path.join(HOME, "examples")).filter(x => fs.existsSync(path.join(HOME, "examples", x, "episode.json")));
export const ep = (n = "kipas-biasa-vs-3in1") => read(path.join(EX(n), "episode.json"));
export const run = (...a) => spawnSync(process.execPath, a, { cwd: HOME, encoding: "utf8", maxBuffer: 1 << 27 });
export const py = (...a) => spawnSync(python(), a, { cwd: HOME, encoding: "utf8", maxBuffer: 1 << 27 });
export const temp = t => { const d = fs.mkdtempSync(path.join(os.tmpdir(), "multi uji ")); t.after(() => fs.rmSync(d, { recursive: true, force: true })); return d; };
export function job(t, name = "kipas-biasa-vs-3in1", change = () => {}) { const d = path.join(temp(t), name); fs.cpSync(EX(name), d, { recursive: true }); const e = ep(name); change(e); write(path.join(d, "episode.json"), e); return d; }
export function review(d, stage) { const f = path.join(d, "review.json"), a = fs.existsSync(f) ? read(f) : {}; run("scripts/review.mjs", d, "--stage", stage); const r = read(f)[stage]; for (const x of Object.values(r.reviewers)) { x.score = 8; x.findings = [{ severity: "medium", where: "adegan buka", issue: `Judul terlalu mirip ucapan menurut ${x.role}`, fix: "Singkatkan judul", resolution: "Judul disingkatkan" }]; } for (const k of Object.keys(r.answers)) r.answers[k] = `Jawaban uji yang cukup panjang untuk ${k}`; for (const c of r.claims ?? []) { c.kind = "situasi"; c.basis = "Kebiasaan penonton, bukan klaim produk"; } r.scriptHash = scriptHash(episode(d)); write(f, { ...a, [stage]: r }); }
/** Siapkan aset uji sampai lolos tahap assets. */
export function assets(d) {
  const must = r => { if (r.status) throw Error(r.stdout + r.stderr); return r; }; must(py("tests/fixture.py", d)); must(py("scripts/photos.py", "key", d)); py("scripts/photos.py", "qc", d);
  for (const p of episode(d).products) for (const x of p.photos) must(run("scripts/confirm-photo.mjs", d, p.id, x.id, "--reviewed")); review(d, "script");
}
export function voice(d) { for (const s of episode(d).scenes) if (s.say) { fs.mkdirSync(path.join(d, "audio/source"), { recursive: true }); const n = s.say.length / 16; ff("ffmpeg", ["-y", "-v", "error", "-f", "lavfi", "-i", `sine=f=190:d=${n.toFixed(2)}`, "-af", "volume=0.4", path.join(d, "audio/source", s.id + ".wav")]); } const r = run("scripts/voice.mjs", d, "--files"); if (r.status) throw Error(r.stdout + r.stderr); }
