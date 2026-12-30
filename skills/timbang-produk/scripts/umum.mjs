import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
export const RUMAH = fileURLToPath(new URL("../", import.meta.url));
export const baca = f => JSON.parse(fs.readFileSync(f, "utf8").replace(/^\uFEFF/, ""));
export const tulis = (f, isi) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof isi === "string" ? isi : JSON.stringify(isi, null, 2) + "\n"); };
export const pastikan = (x, pesan) => { if (!x) throw Error(pesan); };
export const paletSemua = () => baca(path.join(RUMAH, "config/palet.json"));
export const opsi = (nama, bawaan) => { const i = process.argv.indexOf("--" + nama); return i < 0 ? bawaan : process.argv[i + 1]; };
export const ada = nama => process.argv.includes("--" + nama);
export const folderKerja = () => {
  const a = process.argv[2];
  pastikan(a && !a.startsWith("--"), "Sebutkan folder kerja, misalnya: node scripts/" + path.basename(process.argv[1]) + " job/kipas");
  const d = path.resolve(a);
  pastikan(fs.existsSync(path.join(d, "episode.json")), "episode.json tidak ada di " + d);
  return d;
};
export const suaraJob = job => { const f = path.join(job, "audio/suara.json"); return fs.existsSync(f) ? baca(f) : null; };
export const ff = (alat, arg, o = {}) => {
  try { return execFileSync(alat, arg, { maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "pipe"], ...o }); }
  catch (e) { throw Error(e.code === "ENOENT" ? `${alat} belum terpasang` : `${alat}: ${String(e.stderr ?? e.message).trim().split("\n")[0].slice(0, 300)}`); }
};
export const durasi = f => Number(ff("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString().trim());
export const python = () => ["python3", "python", "py"].find(p => spawnSync(p, ["--version"]).status === 0);
export const utama = async f => { try { await f(); } catch (e) { console.error("GAGAL: " + e.message); process.exitCode = 1; } };
