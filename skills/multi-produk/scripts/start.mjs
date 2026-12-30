#!/usr/bin/env node
// node scripts/start.mjs job/kipas --product "<folder ekstensi>" --product "<folder ekstensi>" [--product ...]
//   [--mode same-category|upgrade|variants|needs] [--platform tiktok] [--duration quick|standard|detailed]
// --product juga menerima nama jenis barang biasa ("Kipas berdiri biasa") sebagai pembanding generik yang tidak ditautkan.
import fs from "node:fs";
import path from "node:path";
import { check, config, main, opt, read, safeRel, slugify, write } from "./lib.mjs";
import { ANALYSIS, IDENTITY, MODES } from "./validate.mjs";
import { numbers } from "./text.mjs";
/** Spesifikasi penjual menjadi bukti terstruktur, belum diverifikasi. */
export function evidenceFromSpecs(specs, id) {
  let n = 0; return Object.entries(specs ?? {}).filter(([k, v]) => v && !/stok|dikirim|kategori/i.test(k)).map(([k, v]) => {
    const x = numbers(String(v)), one = x.length === 1 && x[0].unit && String(v).trim().toLowerCase().replace(/^±|^~/, "").startsWith(x[0].raw.split(" ")[0]);
    return { id: `${id}-${String(++n).padStart(2, "0")}`, productId: id, type: "listing", attribute: slugify(k).replaceAll("-", "_"), value: one ? x[0].value : String(v), unit: one ? x[0].unit : null, source: "Spesifikasi penjual", note: `${k}: ${v}`, verified: false };
  });
}
export const category = t => { const c = config("shots").categories; return Object.keys(c).map(k => [k, String(t).search(new RegExp(c[k].match, "i"))]).filter(x => x[1] >= 0 && x[0] !== "umum").sort((a, b) => a[1] - b[1])[0]?.[0] ?? "umum"; };
export function photoPlan(id, cat, over = {}) {
  const S = config("shots"), c = S.categories[cat] ?? S.categories.umum;
  return S.roles.map(r => ({ id: r.id, role: r.slug, file: `photos/${id}/${r.id}-${r.slug}.png`, purpose: r.purpose, view: r.view.replace(/\{(\w+)\}/g, (_, k) => over[k] ?? c[k]), refs: [], evidence: [] }));
}
export const productFrom = (id, p, cat) => ({
  id, name: p.name ?? "ISI nama pendek", fullName: p.title ?? p.name, kind: null, brand: p.brand ?? null, url: p.url ?? null, variant: p.variant || null, affiliate: !!p.affiliate, generic: !!p.generic,
  seller: { price: p.price || null, variants: p.variants ?? [], capturedAt: p.capturedAt ?? null }, refs: p.refs ?? [], specs: p.specs ?? {}, features: [], benefits: [], limitations: [], audience: [], category: cat, color: null,
  identity: Object.fromEntries(IDENTITY.map(k => [k, "ISI"])), chroma: { key: ["green", "magenta"].includes(p.key) ? p.key : "green", reason: "Awal, jalankan photos.py colors" }, photos: photoPlan(id, cat), footage: [],
});
main(import.meta.url, () => {
  const d = path.resolve(process.argv[2] ?? ""), src = process.argv.flatMap((x, i, a) => x === "--product" && a[i + 1] ? [a[i + 1]] : []);
  check(process.argv[2] && !process.argv[2].startsWith("--") && src.length >= 2 && src.length <= 4, "Pakai: node scripts/start.mjs job/nama --product <folder atau nama> --product <...> (2 sampai 4 produk)");
  const slug = path.basename(d); check(/^[a-z0-9-]+$/.test(slug), "Nama folder kerja hanya boleh huruf kecil, angka, dan tanda hubung"); check(!fs.existsSync(path.join(d, "episode.json")), "Folder kerja sudah berisi proyek. Pakai nama lain.");
  const M = opt("mode"), F = opt("platform", "shopee"), D = opt("duration"); check(!M || Object.hasOwn(MODES, M), "--mode: " + Object.keys(MODES).join(", ")); check(["shopee", "tiktok"].includes(F), "--platform: shopee atau tiktok"); check(!D || config("durations")[D], "--duration: " + Object.keys(config("durations")).join(", "));
  const products = [], evidence = [];
  src.forEach((s, i) => {
    const id = "product-" + "abcd"[i], f = path.join(s, "product.json");
    if (!fs.existsSync(f)) { check(!fs.existsSync(s) && !/[\\/]/.test(s), `product.json tidak ditemukan di ${s}`); products.push(productFrom(id, { name: s.slice(0, 22), title: s, generic: true }, category(s))); return; }
    const p = read(f), refs = []; check(typeof p.title === "string" && p.title.trim(), `${f} tidak punya judul produk. Ambil ulang datanya dengan ekstensi.`);
    for (const [k, g] of (p.downloadedPhotos ?? []).entries()) { if (!safeRel(g) || !/\.(jpe?g|png|webp)$/i.test(g)) { console.log(`Dilewati, bukan foto di dalam folder produk: ${g}`); continue; } const a = path.join(s, g); if (!fs.existsSync(a)) continue; const n = path.basename(g), r = `ref/${id}/${refs.includes(`ref/${id}/${n}`) ? `${k + 1}-${n}` : n}`; fs.mkdirSync(path.join(d, "ref", id), { recursive: true }); fs.copyFileSync(a, path.join(d, r)); refs.push(r); }
    write(path.join(d, "ref", id, "seller.txt"), [p.title, p.sourceUrl, "", ...Object.entries(p.specifications ?? {}).map(([k, v]) => `${k}: ${v}`), "", "Varian: " + (p.variants ?? []).join(", "), "", p.description ?? ""].join("\n"));
    products.push(productFrom(id, { title: p.title, brand: p.specifications?.Merek && !/tidak ada/i.test(p.specifications.Merek) ? p.specifications.Merek : null, url: p.sourceUrl, variant: p.variant, affiliate: true, price: p.priceText, variants: p.variants, capturedAt: p.capturedAt, refs, specs: p.specifications, key: p.keyColor }, category(p.title)));
    evidence.push(...evidenceFromSpecs(p.specifications, id));
  });
  const urls = products.map(p => p.url?.split("?")[0]).filter(Boolean), mode = opt("mode") ?? (products.some(p => p.generic) ? "upgrade" : urls.length > 1 && new Set(urls).size === 1 ? "variants" : "same-category");
  write(path.join(d, "episode.json"), { schemaVersion: 2, ...(products.length === 2 ? { format: "split" } : {}), slug, platform: opt("platform", "shopee"), mode, duration: opt("duration", products.length > 2 ? "detailed" : "standard"), story: null, question: "ISI", products, evidence, hooks: [], hook: 0, scenes: [], look: {} });
  write(path.join(d, "analysis.json"), { question: Object.values(ANALYSIS), products: Object.fromEntries(products.map(p => [p.id, Object.fromEntries(Object.keys(ANALYSIS).map(k => [k, "ISI"]))])) });
  for (const p of products) for (const x of ["raw", "photos", "matte"]) fs.mkdirSync(path.join(d, x, p.id), { recursive: true });
  console.log(`Folder kerja: ${d}\nMode: ${mode}, ${products.length} produk\n${products.map(p => `- ${p.id}: ${p.fullName}${p.generic ? " (generik, tidak ditautkan)" : `, ${p.refs.length} foto`}`).join("\n")}\nBerikutnya: isi analysis.json, lalu verifikasi bukti di episode.json`);
});
