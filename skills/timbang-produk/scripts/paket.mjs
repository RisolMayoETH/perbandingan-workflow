#!/usr/bin/env node
// node scripts/paket.mjs job/nama --disetujui    ZIP siap render di komputer lain, Colab, atau Muse.
import fs from "node:fs";
import path from "node:path";
import { ada, baca, ff, folderKerja, pastikan, python, RUMAH, suaraJob, tulis, utama } from "./umum.mjs";
import { periksa } from "./cek.mjs";
utama(() => {
  const job = folderKerja(), ep = baca(path.join(job, "episode.json")), r = periksa(job, ep, { final: true });
  pastikan(!r.salah.length, "Belum lolos:\n- " + r.salah.join("\n- "));
  pastikan(ada("disetujui"), "Kirim pratinjau ke pengguna dulu. Setelah disetujui, tambahkan --disetujui.");
  pastikan(suaraJob(job), "Suara belum dibuat"); pastikan(fs.existsSync(path.join(job, "pratinjau/sidik.txt")), "Pratinjau belum dibuat");
  const nama = ep.slug + "-paket", out = path.join(job, nama), zip = path.join(job, nama + ".zip");
  pastikan(!fs.existsSync(zip) && !fs.existsSync(out), "Paket lama masih ada di folder kerja. Pindahkan dulu.");
  for (const d of ["mesin", "scripts", "config", "package.json", "requirements.txt"]) fs.cpSync(path.join(RUMAH, d), path.join(out, d), { recursive: true });
  for (const d of ["episode.json", "nilai.json", "foto", "pratinjau"]) fs.cpSync(path.join(job, d), path.join(out, "job", ep.slug, d), { recursive: true });
  fs.cpSync(path.join(job, "audio"), path.join(out, "job", ep.slug, "audio"), { recursive: true, filter: f => !/[\\/]audio[\\/](mentah|efek)/.test(f) });
  tulis(path.join(out, "CATATAN-RENDER.md"), `# Render: ${ep.produk.a.nama} vs ${ep.produk.b.nama}\n\nNaskah, gambar, suara, dan pratinjau sudah disetujui. Jangan mengubah isi, warna, atau urutan.\n\nPerlu Node 20+, FFmpeg, dan Google Chrome. Dari folder ini:\n\n\`\`\`sh\nnpm install\nnode scripts/render.mjs job/${ep.slug} --final --disetujui\n\`\`\`\n\nHasil: \`job/${ep.slug}/video.mp4\`, 1080x1920, 30 fps, sekitar ${r.durasi.toFixed(1)} detik.\nBandingkan beberapa frame dengan \`job/${ep.slug}/pratinjau/lembar.jpg\`. Harus sama.\n`);
  const py = python(); pastikan(py, "Python diperlukan untuk membuat ZIP. Foldernya sudah jadi: " + out);
  ff(py, ["-m", "zipfile", "-c", zip, out]); fs.rmSync(out, { recursive: true, force: true });
  console.log("Paket: " + zip);
});
