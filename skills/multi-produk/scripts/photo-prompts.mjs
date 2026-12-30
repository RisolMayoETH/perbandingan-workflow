#!/usr/bin/env node
// node scripts/photo-prompts.mjs job/nama    8 prompt terpisah untuk setiap produk, di prompts/.
import path from "node:path";
import { check, config, episode, jobDir, main, write } from "./lib.mjs";
import { IDENTITY } from "./validate.mjs";
// Blok wajib, disalin apa adanya dari my-affiliate-skill.
export const QC = "PRODUCT QUALITY CONTROL: clean, flawless product edges; no black marks, no black patches, no dark artifacts, and no unwanted objects underneath the product; no black outlines and no unnatural dark areas; a soft, subtle, realistic contact shadow directly beneath the product; the entire bottom surface of the product clearly visible; clean studio product photography; preserve the original design, shape, color, and details exactly; the product must not look like it is floating; no excessive dark shadows.";
const SCREEN = { green: ["chroma-key green", "#00FF00", "green"], magenta: ["chroma-key magenta", "#FF00FF", "magenta"], matte: ["light neutral gray", "#D9D9D9", "gray"] };
const EN = { shape: "Shape", proportion: "Proportions", color: "Color", material: "Material", texture: "Texture", logo: "Logo and printed text", componentCount: "Component count", buttons: "Button positions", joints: "Joints and connections", dimensions: "Verified dimensions", signature: "Signature details", configurations: "Available configurations" };
const unseen = v => !v || /^(ISI|tidak terlihat|tidak ada|unknown)/i.test(v.trim());
export function buildPrompts(ep) {
  const shots = config("shots");
  return ep.products.flatMap(p => (p.photos ?? []).map(x => {
    const r = shots.roles.find(y => y.id === x.id) ?? shots.roles[0], [sn, hex, tint] = SCREEN[p.chroma?.key] ?? SCREEN.green, master = `photos/${p.id}/01-master-hero.png`, own = x.refs?.length ? x.refs : (p.refs ?? []).slice(0, 3), refs = p.generic ? (x.id === "01" ? [] : [master]) : x.id === "01" ? own : [...own, master];
    const scenes = (ep.scenes ?? []).filter(s => s.shots?.some(y => y.product === p.id && y.photo === x.id)).map(s => s.id), keep = IDENTITY.filter(k => !unseen(p.identity?.[k])).map(k => `${EN[k]}: ${p.identity[k]}`), unknown = IDENTITY.filter(k => unseen(p.identity?.[k])).map(k => EN[k].toLowerCase());
    const negative = ["cartoon", "illustration", "vector art", "3D render look", "clay", "low-poly", "collage", "grid", "split panels", "multiple angles", "text overlay", "price badge", "watermark", "added logo", "hands", "people", "faces", "animals", "props", "table", "room", `${tint} tint on product`, "black outline", "floating product", "cropped product", "redesigned parts", "extra parts", "missing parts"];
    const prompt = [
      "Create ONE photorealistic commercial product photograph, vertical 3:4, high resolution. A single image of a single view. Not a collage, grid or split panel.",
      p.generic ? `Subject: an ordinary, unbranded, good-condition example of this product type: ${p.fullName}. No logo and no brand name. Do not make it look old, dirty or cheap.` : `Subject (reference label, do not print it): ${p.fullName}${p.variant ? `, variant ${p.variant}` : ""}. The attached original seller photographs are the only authority for the product.`,
      `View: ${x.view}.`,
      ...(ep.format === "split" ? [`Pairing: this photo is shown side by side with the same view of another product. The front of the product must point toward the ${p.id === ep.products[0].id ? "LEFT" : "RIGHT"} edge of the frame (for a straight front, rear or top view, keep it centered and symmetrical). Same camera height and distance as the paired photo.`] : []),
      ...(x.focus ? [`Feature to make clearly visible: ${x.focus}.`] : []),
      `Camera: ${r.lens} look, ${r.angle}. Lighting: ${r.light}, color-neutral.`,
      ...(keep.length ? [`Identity lock, keep exactly: ${keep.join("; ")}.`] : []),
      ...(p.generic ? [] : [`STRICT 1:1 FIDELITY to the original photographs: same shape, proportions, part count, material texture, hardware, logo placement and true color. ZERO redesign, ZERO added parts, ZERO ${tint} color cast.`, `If a detail is not visible in the originals${unknown.length ? ` (not documented: ${unknown.join(", ")})` : ""}, do not invent it. Use the closest documented angle instead.`]),
      ...(x.id === "01" ? [] : ["The approved photo 01 guides scale and color only. Use the lighting described above. If it conflicts with the originals, follow the originals.", "This view should be clearly different from the other photos in the set, unless that would require inventing an undocumented side. Accuracy comes first."]),
      `Background: 100% solid flat ${sn} ${hex}, uniform edge to edge, zero gradient, zero vignetting, zero dark corners. The only exception is the soft contact shadow directly beneath the product.`,
      "Show the complete, uncropped product with about 15 to 20% empty background on all four sides, resting naturally on the ground plane.",
      QC, `Avoid: ${negative.join(", ")}.`,
    ].join("\n");
    const checklist = ["Bentuk, proporsi, dan jumlah bagian sama dengan foto asli", "Warna dan bahan sama, tidak ada pantulan warna layar", "Logo dan tulisan sama persis, atau tidak ada bila memang tidak ada", `Layar ${p.chroma?.key === "matte" ? "abu-abu" : tint === "green" ? "hijau" : "magenta"} rata tanpa gradasi`, "Produk utuh, ada jarak di keempat sisi", "Bayangan lembut, tidak ada bercak hitam", `Tujuan foto tercapai: ${x.purpose}`, "Tidak ada tangan, orang, teks, atau benda tambahan"];
    const risk = shots.categories[p.category]?.risk ?? []; if (risk.length) checklist.push(`Perhatikan khusus: ${risk.join(", ")}`);
    return { productId: p.id, photoId: x.id, output: `raw/${p.id}/${path.basename(x.file)}`, cutout: x.file, purpose: x.purpose, scenes, references: refs, composition: x.view, angle: r.angle, focalLength: r.lens, lighting: r.light, mustKeep: keep, evidence: x.evidence ?? [], chroma: { key: p.chroma?.key, hex }, negativePrompt: negative.join(", "), prompt, checklist };
  }));
}
export function render(ep, list) {
  return Object.fromEntries(ep.products.map(p => {
    const mine = list.filter(x => x.productId === p.id), L = [`# ${p.name} · ${mine.length} foto`, "", `${p.fullName}`, "", `Layar potong: **${p.chroma.key} ${mine[0]?.chroma.hex}**. ${p.chroma.reason ?? ""}`, "",
      "1. Buat foto **01** dulu dengan melampirkan foto asli. Bandingkan dengan foto asli sebelum lanjut.", "2. Untuk foto 02 sampai 08, lampirkan **foto asli yang tertulis** dan foto 01 yang sudah lolos. Bila bertentangan, foto asli yang benar.", "3. Satu prompt untuk satu gambar. Simpan dengan nama yang tertulis.", `4. Setelah selesai: \`python scripts/photos.py key job/${ep.slug}\` lalu \`python scripts/photos.py qc job/${ep.slug}\`.`, ...(p.chroma.key === "matte" ? ["5. Produk ini punya warna hijau dan magenta. Buat juga matte: minta gambar yang sama dengan produk putih polos di latar hitam, simpan di `matte/` dengan nama yang sama."] : []), ""];
    for (const x of mine) L.push(`## ${x.photoId} · ${ep.products.find(q => q.id === p.id).photos.find(y => y.id === x.photoId).role}`, "", `| | |`, `|---|---|`, `| ID produk | \`${x.productId}\` |`, `| ID foto | \`${x.photoId}\` |`, `| Simpan sebagai | \`${x.output}\` |`, `| Tujuan | ${x.purpose} |`, `| Dipakai di adegan | ${x.scenes.join(", ") || "cadangan"} |`, `| Lampirkan | ${x.references.map(r => `\`${r}\``).join(", ") || "tidak ada (produk generik)"} |`, `| Komposisi | ${x.composition} |`, `| Sudut kamera | ${x.angle} |`, `| Lensa | ${x.focalLength} |`, `| Cahaya | ${x.lighting} |`, `| Wajib dipertahankan | ${x.mustKeep.join("; ") || "lihat foto asli"} |`, `| Layar | ${x.chroma.key} ${x.chroma.hex} |`, "", "```text", x.prompt, "```", "", "Negative prompt (bila alatnya punya kolom terpisah):", "", "```text", x.negativePrompt, "```", "", ...x.checklist.map(c => `- [ ] ${c}`), "");
    return [p.id, L.join("\n")];
  }));
}
main(import.meta.url, () => {
  const d = jobDir(), ep = episode(d); for (const p of ep.products) check(p.photos?.length, `${p.id} belum punya daftar foto`);
  const miss = ep.products.filter(p => !p.generic && IDENTITY.every(k => unseen(p.identity?.[k]))).map(p => p.id); check(!miss.length, `Isi identitas produk dulu: ${miss.join(", ")}`);
  const list = buildPrompts(ep), md = render(ep, list); for (const [k, v] of Object.entries(md)) write(path.join(d, "prompts", k + ".md"), v); write(path.join(d, "prompts/prompts.json"), list);
  console.log(`${list.length} prompt untuk ${ep.products.length} produk ada di ${path.join(d, "prompts")}`);
});
