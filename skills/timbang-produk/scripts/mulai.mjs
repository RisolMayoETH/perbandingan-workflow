#!/usr/bin/env node
// node scripts/mulai.mjs job/kipas --a "Kipas biasa" --b "C:/.../Affiliate-Inbox/kipas-3in1-123"
// --a dan --b menerima folder hasil ekstensi Affiliate Auto-Factory, atau nama produk biasa.
import fs from "node:fs";
import path from "node:path";
import { randomInt } from "node:crypto";
import { baca, opsi, paletSemua, pastikan, tulis, utama } from "./umum.mjs";
import { PERTANYAAN } from "./cek.mjs";

export function undi(pilihan, riwayat, acak = randomInt) {
  const hitung = x => riwayat.filter(y => y === x).length, baru = pilihan.filter(x => x !== riwayat.at(-1)), sedikit = Math.min(...baru.map(hitung)), kantong = baru.filter(x => hitung(x) === sedikit);
  return kantong[acak(kantong.length)];
}
utama(() => {
  if (!process.argv[1]?.endsWith("mulai.mjs")) return;
  const job = path.resolve(process.argv[2] ?? ""), slug = path.basename(job);
  pastikan(process.argv[2] && !process.argv[2].startsWith("--") && opsi("a") && opsi("b"), 'Pakai: node scripts/mulai.mjs job/nama --a "Kipas biasa" --b <folder produk> [--platform tiktok] [--palet id]');
  pastikan(/^[a-z0-9-]+$/.test(slug), "Nama folder kerja hanya boleh huruf kecil, angka, dan tanda hubung");
  pastikan(!fs.existsSync(path.join(job, "episode.json")), "Folder kerja sudah berisi episode. Pakai nama lain.");
  const produk = {}, sumber = [], bahan = {};
  for (const s of ["a", "b"]) {
    const v = opsi(s), f = path.join(v, "product.json"), asli = fs.existsSync(f);
    pastikan(asli || !(fs.existsSync(v) || /[\\/]/.test(v)), `--${s}: product.json tidak ditemukan di ${v}`);
    if (!asli) { produk[s] = { nama: v, foto: `foto/${s}-utama.png`, tertaut: false }; sumber.push({ id: s + 1, produk: s, jenis: "umum", isi: "ISI fakta umum yang bisa dicek", asal: "ISI dari mana" }); continue; }
    const p = baca(f); bahan[s] = p;
    produk[s] = { nama: "ISI nama pendek", foto: `foto/${s}-utama.png`, tertaut: true, judulAsli: p.title, tautan: p.sourceUrl, layar: p.keyColor ?? "green" };
    let n = 0;
    for (const [k, x] of Object.entries(p.specifications ?? {})) if (!/stok|dikirim|kategori/i.test(k)) sumber.push({ id: `${s}${++n}`, produk: s, jenis: "listing", isi: `${k}: ${x}`, asal: "Spesifikasi penjual" });
    tulis(path.join(job, `ref/${s}/deskripsi.txt`), `${p.title}\n${p.sourceUrl ?? ""}\n\n${p.description ?? ""}\n`);
    for (const g of p.downloadedPhotos ?? []) { const dari = path.join(v, g); if (fs.existsSync(dari)) { fs.mkdirSync(path.join(job, "ref", s), { recursive: true }); fs.copyFileSync(dari, path.join(job, "ref", s, path.basename(g))); } }
  }
  const log = path.join(job, "../riwayat-palet.json"), riwayat = fs.existsSync(log) ? baca(log) : [], palet = opsi("palet") ?? undi(Object.keys(paletSemua()), riwayat);
  pastikan(Object.hasOwn(paletSemua(), palet), "Palet tidak dikenal: " + palet);
  const platform = opsi("platform", "shopee"), mode = opsi("mode") ?? (bahan.a && bahan.b ? "dua-produk" : "biasa-vs-upgrade");
  const sisi = (s, i) => ({ ucap: "ISI", layar: "ISI", foto: `foto/${s}-${i}.png`, gambar: "ISI apa yang harus terlihat di foto ini", bukti: [] });
  tulis(path.join(job, "episode.json"), {
    slug, platform, mode, palet, produk, sumber,
    hook: { ucap: "ISI", layar: "ISI" },
    ronde: [1, 2, 3].map(i => ({ judul: "ISI", tanya: "ISI", a: sisi("a", i), b: sisi("b", i), hasil: { ucap: "ISI", layar: "ISI", menang: "ISI" } })),
    putusan: { a: { ucap: "ISI", layar: "ISI" }, b: { ucap: "ISI", layar: "ISI" } },
    cta: { ucap: `ISI di keranjang ${platform === "tiktok" ? "kuning" : "bawah"}.`, layar: "ISI" },
  });
  tulis(path.join(job, "nilai.json"), Object.fromEntries(Object.entries(PERTANYAAN).map(([k, tanya]) => [k, { tanya, nilai: "", alasan: "" }])));
  for (const d of ["mentah/a", "mentah/b", "foto", "audio"]) fs.mkdirSync(path.join(job, d), { recursive: true });
  tulis(log, [...riwayat, palet].slice(-100));
  console.log(`Folder kerja: ${job}\nMode: ${mode}\nPalet hasil undian: ${palet}\nBerikutnya: baca ref/, lalu isi episode.json (lihat referensi/naskah.md dan referensi/episode.md)`);
});
