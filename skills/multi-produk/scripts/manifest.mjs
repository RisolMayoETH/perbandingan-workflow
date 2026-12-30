#!/usr/bin/env node
// Sidik jari semua yang memengaruhi hasil. Preview yang disetujui harus sama persis dengan yang dirender.
import fs from "node:fs";
import path from "node:path";
import { canonical, config, ENGINE_VERSION, episode, HOME, isMain, jobDir, main, read, sha, shaFile } from "./lib.mjs";
import { timeline } from "../engine/timeline.js";
export const RENDER = { width: 1080, height: 1920, fps: 30, codec: "h264", audio: "aac", loudness: -14 };
const walk = (d, r = "") => fs.readdirSync(path.join(d, r), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d, path.join(r, e.name)) : [path.join(r, e.name).split(path.sep).join("/")]).sort();
const strip = ({ analysis, hooks, hookReason, ...e }) => ({ ...e, products: e.products.map(({ seller, specs, features, benefits, limitations, audience, identity, photos, refs, ...p }) => ({ ...p, photos: photos?.map(({ id, file }) => ({ id, file })) })) });
export function manifest(dir, ep, kind) {
  const files = {}, qcF = path.join(dir, "qc/photos.json"), qc = fs.existsSync(qcF) ? read(qcF) : {}, shadows = {}, add = f => { const g = path.join(dir, f); files[f] = fs.existsSync(g) ? shaFile(g) : "missing"; }, vf = path.join(dir, "audio/voice.json"), voice = kind === "video" && fs.existsSync(vf) ? read(vf) : null;
  for (const s of ep.scenes) for (const x of s.shots ?? []) { const p = ep.products.find(y => y.id === x.product), f = x.footage ? p?.footage?.find(y => y.id === x.footage)?.file : p?.photos?.find(y => y.id === x.photo)?.file; if (f) { add(f); if (!x.footage) shadows[f] = qc[f]?.shadow !== false; } }
  const tl = timeline(ep, voice?.lines);
  const m = { kind, engineVersion: ENGINE_VERSION, episode: sha(canonical(strip(ep))), style: ep.look?.style ?? null, palette: ep.look?.palette ?? null, colors: sha(canonical(config("palettes")[ep.look?.palette] ?? null)), template: sha(canonical(walk(path.join(HOME, "engine")).map(f => [f, shaFile(path.join(HOME, "engine", f))]))), render: RENDER, shadows, settings: sha(canonical([config("styles")[ep.look?.style] ?? null, ...["render.mjs", "audio.mjs"].map(f => shaFile(path.join(HOME, "scripts", f)))])), files };
  if (kind === "video") { for (const s of ep.scenes) if (s.say) add(`audio/${s.id}.mp3`); for (const x of ["mp3", "wav", "m4a"]) if (fs.existsSync(path.join(dir, "audio/music." + x))) add("audio/music." + x); m.timestamps = sha(canonical(voice?.lines ? Object.fromEntries(Object.entries(voice.lines).map(([k, v]) => [k, v.words])) : null)); m.subtitles = sha(canonical(tl.scenes.map(s => s.chunks.map(c => [c.start.toFixed(3), c.end.toFixed(3), c.words.map(w => w.text)])))); }
  return { ...m, id: sha(canonical(m)).slice(0, 20) };
}
export const approvalsFile = d => path.join(d, "approvals.json");
export function differences(a, b) {
  const LABEL = { episode: "data episode", style: "style", palette: "palet", colors: "isi palet", template: "mesin atau template", render: "pengaturan render", engineVersion: "versi mesin", timestamps: "waktu kata", subtitles: "subtitle", settings: "setelan render atau musik bawaan", shadows: "bayangan foto" };
  return [...Object.keys(LABEL).filter(k => canonical(a?.[k] ?? null) !== canonical(b?.[k] ?? null)).map(k => LABEL[k]), ...[...new Set([...Object.keys(a?.files ?? {}), ...Object.keys(b?.files ?? {})])].filter(f => a?.files?.[f] !== b?.files?.[f])];
}
export function approvalProblems(dir, ep, kind) {
  const f = approvalsFile(dir), a = fs.existsSync(f) ? read(f)[kind] : null, n = kind === "images" ? "Preview gambar" : "Preview video";
  if (!a) return [`${n} belum disetujui pengguna`];
  // Persetujuan tidak bisa dipakai bila ada aset yang berubah sesudahnya.
  const now = manifest(dir, ep, kind); return a.manifest.id === now.id ? [] : [`${n} kedaluwarsa, berubah: ${differences(a.manifest, now).join(", ")}. Buat preview baru dan minta persetujuan lagi.`];
}
main(import.meta.url, () => { const d = jobDir(), k = process.argv.includes("--video") ? "video" : "images"; console.log(JSON.stringify(manifest(d, episode(d), k), null, 2)); });
