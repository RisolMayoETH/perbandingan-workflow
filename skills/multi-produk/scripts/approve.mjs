#!/usr/bin/env node
// node scripts/approve.mjs job/nama images --note "ucapan persetujuan dari pengguna"
// node scripts/approve.mjs job/nama video --note "..."
import fs from "node:fs";
import path from "node:path";
import { check, episode, jobDir, main, opt, read, shaFile, write } from "./lib.mjs";
import { reviewProblems } from "./review.mjs";
import { approvalsFile, differences, manifest } from "./manifest.mjs";
main(import.meta.url, () => {
  const d = jobDir(), kind = process.argv[3], note = opt("note"), ep = episode(d); check(["images", "video"].includes(kind), "Pilih images atau video"); check(note?.trim().length >= 2, "Tulis ucapan persetujuan pengguna di --note. Jangan menyetujui atas nama pengguna.");
  const pf = path.join(d, `preview/${kind}.json`); check(fs.existsSync(pf), `Preview ${kind} belum dibuat`); const p = read(pf), now = manifest(d, ep, kind);
  check(!p.wireframe, "Preview kerangka tanpa foto tidak bisa disetujui untuk produksi"); check(p.manifest.id === now.id, "Isi berubah sejak preview dibuat: " + differences(p.manifest, now).join(", ") + ". Buat preview baru dulu.");
  const file = path.join(d, "preview", kind === "images" ? "lembar.jpg" : "video.mp4"); check(fs.existsSync(file) && shaFile(file) === p.sha, `Berkas ${path.basename(file)} bukan hasil render terakhir. Buat preview lagi.`);
  if (kind === "video") { const v = read(path.join(d, "audio/voice.json")); check(v.syncChecked, "Waktu kata memakai perkiraan. Cek subtitle di preview, lalu jalankan voice.mjs --sync-checked"); }
  // Review lima peran selesai sebelum pengguna diminta menyetujui, supaya persetujuannya tidak hangus karena revisi.
  if (kind === "video") { const r = reviewProblems(d, "preview"); check(!r.length, "Selesaikan review preview dulu:\n- " + r.join("\n- ")); }
  const f = approvalsFile(d), all = fs.existsSync(f) ? read(f) : {}; all[kind] = { note, approvedAt: new Date().toISOString(), manifest: now }; write(f, all); console.log(`Preview ${kind} disetujui (${now.id})`);
});
