#!/usr/bin/env node
// node scripts/package.mjs job/nama    ZIP untuk dirender di komputer lain, Muse, atau Google Colab.
// Memakai pemeriksaan yang sama dengan render final, jadi isi paket pasti sama dengan preview yang disetujui.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { check, episode, ff, HOME, jobDir, main, python, read, write } from "./lib.mjs";
import { manifest } from "./manifest.mjs";
import { validate } from "./validate.mjs";
main(import.meta.url, () => {
  const d = jobDir(), ep = episode(d), r = validate(d, "package", ep); check(!r.errors.length, "Belum lolos:\n- " + r.errors.join("\n- "));
  const m = manifest(d, ep, "video"), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "paket-")), root = path.join(tmp, ep.slug + "-render"), job = path.join(root, "job", ep.slug), zip = path.join(d, `${ep.slug}-render.zip`), put = (a, b) => { fs.mkdirSync(path.dirname(b), { recursive: true }); fs.copyFileSync(a, b); };
  try {
    for (const x of ["engine", "scripts", "config", "colab", "package.json", "requirements.txt"]) fs.cpSync(path.join(HOME, x), path.join(root, x), { recursive: true, filter: f => !/__pycache__/.test(f) });
    for (const f of ["episode.json", "analysis.json", "review.json", "approvals.json", "qc/photos.json", "qc/confirmed.json", "audio/voice.json", "preview/images.json", "preview/video.json", "preview/lembar.jpg", "preview/video.mp4", ...Object.keys(m.files)]) if (fs.existsSync(path.join(d, f))) put(path.join(d, f), path.join(job, f));
    // Bukti dan foto 01 ikut dibawa supaya pemeriksaan yang sama bisa dijalankan di tujuan.
    for (const p of ep.products) { const x = p.photos.find(y => y.id === "01"); if (x && fs.existsSync(path.join(d, x.file))) put(path.join(d, x.file), path.join(job, x.file)); } if (fs.existsSync(path.join(d, "ref"))) fs.cpSync(path.join(d, "ref"), path.join(job, "ref"), { recursive: true });
    write(path.join(root, "BACA-DULU.md"), `# ${ep.products.map(p => p.name).join(", ")}\n\nPreview sudah disetujui. Jangan mengubah isi folder \`job/\`: render akan menolak bila ada aset yang berbeda.\n\nPerlu Node 20+, FFmpeg, dan Google Chrome.\n\n\`\`\`sh\nnpm install\nnode scripts/render.mjs job/${ep.slug} --final\n\`\`\`\n\nHasil: \`job/${ep.slug}/${ep.slug}.mp4\` (1080x1920, 30 fps, sekitar ${r.seconds.toFixed(1)} detik). Versi berukuran kecil: tambahkan \`--light\`.\n\nUntuk Google Colab, buka \`colab/render.ipynb\`.\n\nSidik jari persetujuan: \`${m.id}\`\n`);
    const py = python(); fs.rmSync(zip, { force: true }); ff(py, ["-m", "zipfile", "-c", zip, root]); console.log(`${zip} (${(fs.statSync(zip).size / 1e6).toFixed(1)} MB)\nSidik jari ${m.id}`);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
});
