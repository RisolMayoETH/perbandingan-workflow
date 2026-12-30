import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
export const HOME = fileURLToPath(new URL("../", import.meta.url));
export const ENGINE_VERSION = JSON.parse(fs.readFileSync(path.join(HOME, "package.json"), "utf8")).version;
export const read = f => { const t = fs.readFileSync(f, "utf8").replace(/^\uFEFF/, ""); try { return JSON.parse(t); } catch (e) { throw Error(`${path.basename(f)} rusak atau tidak lengkap: ${e.message}`); } };
export const config = n => read(path.join(HOME, "config", n + ".json"));
export const write = (f, x) => { fs.mkdirSync(path.dirname(f), { recursive: true }); const t = f + ".tmp" + process.pid; fs.writeFileSync(t, typeof x === "string" ? x : JSON.stringify(x, null, 2) + "\n"); fs.renameSync(t, f); };
export const check = (x, m) => { if (!x) throw Error(m); };
export const opt = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 || i + 1 >= process.argv.length ? d : process.argv[i + 1]; };
export const has = n => process.argv.includes("--" + n);
export const sha = x => createHash("sha256").update(x).digest("hex");
export const shaFile = f => sha(fs.readFileSync(f));
export const canonical = x => Array.isArray(x) ? "[" + x.map(canonical).join(",") + "]" : x && typeof x === "object" ? "{" + Object.keys(x).sort().filter(k => x[k] !== undefined).map(k => JSON.stringify(k) + ":" + canonical(x[k])).join(",") + "}" : JSON.stringify(x);
export const slugify = t => String(t ?? "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48);
export function jobDir(arg = process.argv[2]) {
  check(arg && !arg.startsWith("--"), `Sebutkan folder kerja, misalnya: node scripts/${path.basename(process.argv[1])} job/kipas`);
  const d = path.resolve(arg); check(fs.existsSync(path.join(d, "episode.json")), "episode.json tidak ada di " + d); return d;
}
export const episode = d => { const e = read(path.join(d, "episode.json")); check(e.schemaVersion === 2, "Ini proyek versi lama. Pindahkan dengan: node scripts/migrate.mjs <folder lama> <folder baru>"); return e; };
// Jalur aset harus tetap di dalam folder kerja.
export const safeRel = f => typeof f === "string" && !!f && !path.isAbsolute(f) && !/^[a-z]:/i.test(f) && !f.split(/[\\/]/).includes("..");
export const ff = (tool, args, o = {}) => {
  try { return execFileSync(tool, args, { maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "pipe"], ...o }); }
  catch (e) { throw Error(e.code === "ENOENT" ? `${tool} belum terpasang` : `${tool}: ${String(e.stderr ?? e.message).trim().split("\n").slice(0, 2).join(" ").slice(0, 400)}`); }
};
export const duration = f => Number(ff("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString().trim());
export const python = () => { const p = ["python3", "python", "py"].find(p => spawnSync(p, ["--version"]).status === 0); check(p, "Python 3 belum terpasang"); return p; };
export const isMain = url => !!process.argv[1] && fs.existsSync(process.argv[1]) && fileURLToPath(url) === fs.realpathSync(process.argv[1]);
export const main = async (url, f) => { if (!isMain(url)) return; try { await f(); } catch (e) { console.error("GAGAL: " + e.message); process.exitCode = 1; } };
