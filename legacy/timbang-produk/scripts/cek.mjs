#!/usr/bin/env node
// node scripts/cek.mjs job/nama          Periksa naskah, bukti, keadilan, dan berkas.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ada, baca, folderKerja, paletSemua, suaraJob, utama } from "./umum.mjs";
import { baris, bersih, susun } from "../mesin/waktu.js";

export const PERTANYAAN = {
  alasan_tonton: "Kenapa orang mau menonton ini?", tonton_habis: "Apa yang membuat mereka menonton sampai habis?",
  tiga_detik: "Apakah 3 detik pertama langsung menahan jempol?", beda: "Apa bedanya dari video perbandingan lain?",
  relevan: "Apakah masalahnya dialami penontonnya?", penasaran: "Apa yang membuat mereka penasaran?",
  membosankan: "Apakah semua bagian yang membosankan sudah dibuang?", akhir_tertebak: "Apakah hasilnya tidak mudah ditebak dari awal?",
  akhir_puas: "Apakah kesimpulannya memuaskan?", mudah_paham: "Apakah mudah dipahami tanpa berpikir keras?",
  visual: "Apakah gambarnya membantu menjelaskan, bukan sekadar hiasan?", manfaat: "Apa yang didapat penonton walau tidak membeli?",
  aksi: "Apa alasan mereka menyimpan, membagikan, atau berkomentar?", ikuti: "Apa alasan mereka mengikuti akun ini?",
  tonton_sendiri: "Apakah kamu sendiri mau menontonnya?", ingat: "Apa yang masih diingat setelah 24 jam?",
};
const ANGKA = { dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9, sepuluh: 10, sebelas: 11 };
export const angka = teks => [...String(teks).toLowerCase().matchAll(/\d+(?:[.,]\d+)?|[a-z]+/g)].map(([x]) => /\d/.test(x) ? Number(x.replace(",", ".")) : ANGKA[x]).filter(x => x !== undefined);
const BERLEBIHAN = /\b(terbaik|termurah|paling murah|nomor (?:1|satu)|dijamin|pasti awet|satu-satunya|anti rusak|seumur hidup)\b/i;
const MERENDAHKAN = /\b(jelek|sampah|murahan|abal-abal|rongsok(?:an)?|penipu|bodoh)\b/i;
const PAKSA = /\b(beli sekarang|checkout|buruan|jangan sampai kehabisan|stok terbatas)\b/i;
const KLISE = /^(halo|hai|hallo|guys|gais|jujur|stop scroll|ini (?:adalah )?\w+ (?:biasa|angin)|sini aku jelas)/i;

export function periksa(job, ep, { final = false } = {}) {
  const salah = [], ingat = [], S = x => salah.push(x), I = x => ingat.push(x);
  const teks = (v, nama, maks) => {
    if (typeof v !== "string" || !v.trim()) return S(`${nama} kosong`), "";
    if (/\bISI\b/.test(v)) S(`${nama} masih berisi penanda ISI`);
    if (bersih(v).length > maks) S(`${nama} terlalu panjang (${bersih(v).length}/${maks} huruf): "${bersih(v)}"`);
    return v;
  };
  try {
    if (!/^[a-z0-9-]+$/.test(ep.slug ?? "")) S("slug hanya boleh huruf kecil, angka, dan tanda hubung");
    if (!["shopee", "tiktok"].includes(ep.platform)) S("platform harus shopee atau tiktok");
    if (!["biasa-vs-upgrade", "dua-produk", "varian"].includes(ep.mode)) S("mode harus biasa-vs-upgrade, dua-produk, atau varian");
    if (!Object.hasOwn(paletSemua(), ep.palet ?? "")) S("palet tidak dikenal. Undi dengan scripts/mulai.mjs atau pilih dari config/palet.json");
    if (ep.contoh) I("Masih bertanda contoh. Hapus \"contoh\" setelah semua data asli.");
    const berkas = (f, nama) => {
      if (typeof f !== "string" || path.isAbsolute(f) || f.split(/[\\/]/).includes("..") || !/\.(png|jpe?g|webp)$/i.test(f)) return S(`${nama}: jalur foto tidak sah`);
      if (!fs.existsSync(path.join(job, f))) S(`${nama}: foto belum ada (${f})`);
    };
    const nama = {};
    for (const s of ["a", "b"]) {
      nama[s] = teks(ep.produk[s].nama, `produk.${s}.nama`, 18); berkas(ep.produk[s].foto, `produk.${s}`);
      const u = ep.produk[s].ukuran; if (u !== undefined && !(u >= .4 && u <= 1)) S(`produk.${s}.ukuran harus 0.4 sampai 1`);
    }
    if (!ep.produk.a.tertaut && !ep.produk.b.tertaut) S("Minimal satu produk harus tertaut ke keranjang");
    if (ep.mode === "dua-produk" && !(ep.produk.a.tertaut && ep.produk.b.tertaut)) I("Mode dua-produk biasanya menautkan keduanya");
    // Sumber
    const sumber = new Map();
    for (const x of ep.sumber ?? []) {
      if (sumber.has(x.id)) S("ID sumber ganda: " + x.id);
      sumber.set(x.id, x);
      if (!["listing", "foto", "rekaman", "ulasan", "umum"].includes(x.jenis)) S(`Sumber ${x.id}: jenis harus listing, foto, rekaman, ulasan, atau umum. Gambar AI bukan bukti.`);
      if (!x.isi?.trim() || !x.asal?.trim()) S(`Sumber ${x.id}: isi dan asal wajib ada`);
      if (x.jenis === "umum" && !(ep.mode === "biasa-vs-upgrade" && x.produk === "a")) S(`Sumber ${x.id}: "umum" hanya untuk produk biasa tanpa merek`);
    }
    teks(ep.hook.ucap, "hook.ucap", 70); teks(ep.hook.layar, "hook.layar", 46);
    if (KLISE.test(bersih(ep.hook.ucap))) S("Hook masih klise. Mulai dari dilema pembeli, bukan perkenalan.");
    // Ronde
    const n = ep.ronde?.length ?? 0; if (n < 2 || n > 4) S("Pakai 2 sampai 4 ronde");
    const lepasNama = t => [nama.a, nama.b].filter(Boolean).concat(...[nama.a, nama.b].filter(Boolean).map(x => x.split(" ").slice(1).join(" ")).filter(x => /\d/.test(x))).reduce((x, y) => x.replaceAll(new RegExp(y.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), " "), bersih(t));
    (ep.ronde ?? []).forEach((r, i) => {
      const N = "Ronde " + (i + 1); teks(r.judul, N + " judul", 28); if (r.tanya !== undefined) teks(r.tanya, N + " tanya", 45);
      for (const s of ["a", "b"]) {
        const x = r[s]; teks(x.ucap, `${N}.${s} ucap`, 78); teks(x.layar, `${N}.${s} layar`, 28); if (x.foto) berkas(x.foto, `${N}.${s}`);
        if (x.titik && !(Array.isArray(x.titik) && x.titik.length === 2 && x.titik.every(v => v >= 0 && v <= 1))) S(`${N}.${s}: titik harus [x, y] antara 0 dan 1`);
        if (!x.bukti?.length) S(`${N}.${s}: belum ada bukti`);
        const src = (x.bukti ?? []).map(id => { const y = sumber.get(id); if (!y) S(`${N}.${s}: sumber ${id} tidak ada`); else if (y.produk !== s) S(`${N}.${s}: sumber ${id} milik produk ${y.produk}`); return y?.isi ?? ""; }).join(" ");
        const punya = angka(src), lisan = lepasNama(x.ucap) + " " + lepasNama(x.layar);
        for (const a of new Set(angka(lisan))) if (!punya.includes(a)) S(`${N}.${s}: angka ${a} tidak ada di sumbernya`);
        if (r.tampilan === "angka") { if (!(x.nilai > 0)) S(`${N}.${s}: tampilan angka butuh "nilai"`); else if (!punya.includes(x.nilai)) S(`${N}.${s}: nilai ${x.nilai} tidak ada di sumbernya`); }
        const lebih = lisan.match(BERLEBIHAN); if (lebih && !src.toLowerCase().includes(lebih[0].toLowerCase())) S(`${N}.${s}: "${lebih[0]}" tidak didukung sumber`);
      }
      if (!["a", "b", "seri"].includes(r.hasil.menang)) S(`${N}: hasil.menang harus a, b, atau seri`);
      if (r.hasil.bobot !== undefined && ![1, 2].includes(r.hasil.bobot)) S(`${N}: bobot 1 atau 2`);
      teks(r.hasil.ucap, N + " hasil ucap", 60); teks(r.hasil.layar, N + " hasil layar", 34);
    });
    const menang = (ep.ronde ?? []).map(r => r.hasil.menang);
    for (const s of ["a", "b"]) if (menang.length && menang.every(x => x === s)) S(`Semua ronde dimenangkan ${nama[s]}. Itu iklan, bukan perbandingan. Cari satu hal yang memang lebih baik di produk lain.`);
    if (menang.every(x => x === "seri")) S("Semua ronde seri. Penonton tidak mendapat jawaban.");
    if (menang.length > 1 && !menang.includes("a") && !menang.includes("b")) S("Tidak ada pemenang ronde");
    if (!menang.some((x, i) => i && x !== menang[i - 1])) I("Hasil tidak pernah berbalik. Susun ulang supaya ada kejutan.");
    for (const s of ["a", "b"]) { teks(ep.putusan[s].ucap, `putusan.${s} ucap`, 78); teks(ep.putusan[s].layar, `putusan.${s} layar`, 32); if (ep.putusan[s].foto) berkas(ep.putusan[s].foto, "putusan." + s); }
    teks(ep.cta.ucap, "cta.ucap", 60); teks(ep.cta.layar, "cta.layar", 40);
    const semua = baris(ep).map(b => bersih(b.ucap)).join(" ") + " " + [ep.hook.layar, ep.cta.layar, ...ep.ronde.flatMap(r => [r.judul, r.a.layar, r.b.layar, r.hasil.layar]), ep.putusan.a.layar, ep.putusan.b.layar].join(" ");
    if (MERENDAHKAN.test(semua)) S(`Kata merendahkan: "${semua.match(MERENDAHKAN)[0]}"`);
    if (PAKSA.test(semua)) S(`Ajakan memaksa: "${semua.match(PAKSA)[0]}"`);
    if (/\brp\s?\d|\d+\s?(ribu|rb|k)\b|diskon|gratis ongkir/i.test(semua)) I("Ada harga atau promo. Itu cepat berubah, pastikan masih berlaku saat tayang.");
    if (ep.platform === "shopee" && /keranjang kuning/i.test(semua)) S("Shopee memakai \"keranjang bawah\"");
    if (ep.platform === "tiktok" && /keranjang bawah/i.test(semua)) S("TikTok memakai \"keranjang kuning\"");
    if (!/keranjang/i.test(ep.cta.ucap)) I("CTA belum menyebut keranjang");
    const suara = suaraJob(job), wk = susun(ep, suara ?? {});
    if (wk.total > 45) S(`Terlalu panjang: ${wk.total.toFixed(1)} detik. Maksimal 45, idealnya 28 sampai 40.`);
    else if (wk.total > 40) I(`Durasi ${wk.total.toFixed(1)} detik. Idealnya 28 sampai 40.`);
    if (wk.total < 20) S(`Terlalu pendek: ${wk.total.toFixed(1)} detik`);
    if (suara) for (const b of baris(ep)) {
      if (!suara[b.id] || !fs.existsSync(path.join(job, "audio", b.id + ".mp3"))) (final ? S : I)(`Suara ${b.id} belum ada`);
      else if (suara[b.id].teks !== b.ucap) (final ? S : I)(`Suara ${b.id} dibuat dari naskah lama. Jalankan suara.mjs lagi`);
    }
    // Penilaian isi
    const f = path.join(job, "nilai.json"), lapor = final ? S : I;
    if (!fs.existsSync(f)) lapor("nilai.json belum diisi");
    else { const v = baca(f); for (const [k, tanya] of Object.entries(PERTANYAAN)) if (v[k]?.nilai !== "kuat" || !(v[k]?.alasan?.trim().length >= 10)) lapor(`Belum kuat: ${tanya}`); }
    return { salah, ingat, durasi: wk.total, menang };
  } catch (e) { S("episode.json tidak lengkap: " + e.message); return { salah, ingat, menang: [] }; }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === fs.realpathSync(process.argv[1])) utama(() => {
  const job = folderKerja(), r = periksa(job, baca(path.join(job, "episode.json")), { final: ada("final") });
  if (r.durasi) console.log(`Durasi ${r.durasi.toFixed(1)} detik, hasil ronde: ${r.menang.join(", ")}`);
  r.ingat.forEach(x => console.log("INGAT  " + x)); r.salah.forEach(x => console.log("SALAH  " + x));
  console.log(r.salah.length ? `${r.salah.length} hal harus diperbaiki` : "LOLOS");
  if (r.salah.length) process.exitCode = 1;
});
