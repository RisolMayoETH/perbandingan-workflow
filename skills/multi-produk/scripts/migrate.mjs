#!/usr/bin/env node
// node scripts/migrate.mjs <folder proyek v1> job/nama-baru
// Memindahkan data dari timbang-produk v1. Skor, ronde, pemenang, dan maskot tidak dibawa.
import fs from "node:fs";
import path from "node:path";
import { check, main, read, slugify, write } from "./lib.mjs";
import { ANALYSIS } from "./validate.mjs";
import { numbers } from "./text.mjs";
import { category, productFrom } from "./start.mjs";
export function migrate(old, slug) {
  const ids = { a: "product-a", b: "product-b" }, products = ["a", "b"].map(k => { const p = old.produk[k], t = p.judulAsli ?? p.nama; return { ...productFrom(ids[k], { name: p.nama, title: t, url: p.tautan, affiliate: !!p.tertaut, generic: !p.tertaut && !p.judulAsli, key: p.layar }, category(t)), ...(p.ukuran ? { size: p.ukuran } : {}) }; });
  const TYPE = { listing: "listing", foto: "photo", rekaman: "footage", ulasan: "review", umum: "general" };
  const evidence = (old.sumber ?? []).map(x => { const n = numbers(x.isi).find(y => y.unit); return { id: slugify(x.id), productId: ids[x.produk], type: TYPE[x.jenis] ?? x.jenis, attribute: "ISI atribut, contoh blade_count", value: n ? n.value : x.isi, unit: n ? n.unit : null, source: x.asal, note: x.isi, verified: false }; });
  // Kalimat lama disimpan sebagai catatan. Naskahnya ditulis ulang karena strukturnya bukan pertandingan lagi.
  const notes = [old.hook?.ucap, ...(old.ronde ?? []).flatMap(r => [r.tanya, r.a?.ucap, r.b?.ucap]), old.putusan?.a?.ucap, old.putusan?.b?.ucap, old.cta?.ucap].filter(Boolean);
  return { schemaVersion: 2, ...(old.contoh ? { simulation: true } : {}), slug, platform: old.platform ?? "shopee", mode: { "biasa-vs-upgrade": "upgrade", "dua-produk": "same-category", varian: "variants" }[old.mode] ?? "same-category", duration: "standard", story: null, question: "ISI", products, evidence, hooks: [], hook: 0, scenes: [], look: {}, migratedFrom: { version: 1, notes } };
}
main(import.meta.url, () => {
  const [a, b] = process.argv.slice(2); check(a && b && fs.existsSync(path.join(a, "episode.json")), "Pakai: node scripts/migrate.mjs <folder v1> job/nama-baru"); const d = path.resolve(b), old = read(path.join(a, "episode.json")); check(old.produk?.a && old.ronde, "Ini bukan proyek v1"); check(!fs.existsSync(path.join(d, "episode.json")), "Folder tujuan sudah berisi proyek");
  check(/^[a-z0-9-]+$/.test(path.basename(d)), "Nama folder kerja hanya boleh huruf kecil, angka, dan tanda hubung"); const ep = migrate(old, path.basename(d)); for (const k of ["a", "b"]) { const s = path.join(a, "ref", k), t = path.join(d, "ref", "product-" + k); if (!fs.existsSync(s)) continue; fs.cpSync(s, t, { recursive: true }); if (fs.existsSync(path.join(t, "deskripsi.txt"))) fs.renameSync(path.join(t, "deskripsi.txt"), path.join(t, "seller.txt")); ep.products.find(p => p.id === "product-" + k).refs = fs.readdirSync(t).filter(f => /\.(jpe?g|png|webp)$/i.test(f)).map(f => `ref/product-${k}/${f}`); }
  write(path.join(d, "episode.json"), ep); write(path.join(d, "analysis.json"), { question: "ISI", products: Object.fromEntries(ep.products.map(p => [p.id, Object.fromEntries(Object.keys(ANALYSIS).map(k => [k, "ISI"]))])) }); for (const p of ep.products) for (const x of ["raw", "photos", "matte"]) fs.mkdirSync(path.join(d, x, p.id), { recursive: true });
  console.log(`Dipindahkan ke ${d}\nDibawa: produk, tautan, foto referensi, dan ${ep.evidence.length} sumber (belum diverifikasi).\nTidak dibawa: ronde, skor, pemenang, maskot, dan foto hasil lama.\nBerikutnya: isi analysis.json, lengkapi bukti, lalu pilih format cerita dengan outline.mjs.`);
});
