#!/usr/bin/env node
// node scripts/prompt-foto.mjs job/nama    Menulis PROMPT_FOTO.md dari episode.json.
import path from "node:path";
import { baca, folderKerja, tulis, utama } from "./umum.mjs";
export function promptFoto(ep) {
  const out = [`# Prompt foto: ${ep.produk.a.nama} vs ${ep.produk.b.nama}`, "",
    "Buat satu per satu di Muse atau Gemini. Untuk setiap produk, buat **utama** dulu, periksa, lalu lampirkan hasilnya sebagai acuan bersama foto asli dari `ref/`.",
    "Kedua produk harus difoto dengan kamera dan cahaya yang sama. Kalau yang satu tampak lebih mewah hanya karena cahayanya, perbandingannya tidak jujur.",
    "Simpan ke `mentah/a/` dan `mentah/b/` dengan nama yang tertulis, lalu potong latarnya:", "",
    "```sh", ...["a", "b"].map(s => `python scripts/potong-latar.py job/${ep.slug}/mentah/${s} job/${ep.slug}/foto --key-color auto`), "```", ""];
  for (const s of ["a", "b"]) {
    const p = ep.produk[s], umum = !p.judulAsli, layar = p.layar === "magenta" ? ["magenta", "#FF00FF"] : ["green", "#00FF00"], foto = new Map([[p.foto, "the complete product, front three-quarter view"]]);
    for (const x of [...ep.ronde.map(r => r[s]), ep.putusan[s]]) if (x.foto && !foto.has(x.foto)) foto.set(x.foto, x.gambar || x.layar);
    out.push(`## ${s.toUpperCase()} · ${p.nama}`, "");
    if (umum) out.push("Produk ini mewakili jenis biasa. Jangan memakai merek siapa pun.", "");
    for (const [f, isi] of foto) out.push(`### mentah/${s}/${path.basename(f)}`, "", "```text",
      "One vertical 3:4 commercial studio photograph of a single subject. Not a collage, not a grid.",
      umum ? `Subject: an ordinary, generic, unbranded example of "${p.nama}" as commonly sold in Indonesia. No logo, no brand name, clean and in good condition. Do not make it look old, dirty or cheap.`
        : `Subject: the EXACT product in the attached seller photos ("${p.judulAsli}"). Keep identical shape, proportions, part count, material, color and genuine logo. Zero redesign, zero added parts. If a part is not visible in the references, do not invent it.`,
      `Show: ${isi}.`,
      "Camera: 50mm look, eye level slightly above the product, same distance and angle for every product in this set.",
      "Light: one large neutral softbox from front-left, gentle fill from the right, natural colors, soft contact shadow directly beneath.",
      `Background: solid flat chroma-key ${layar[0]} ${layar[1]}, uniform edge to edge, no gradient, no ${layar[0]} tint on the product.`,
      "Full product inside the frame with 15% empty margin on all sides. No text, numbers, badges, watermarks, hands, people, tables or props.", "```", "");
  }
  return out.join("\n");
}
utama(() => {
  if (!process.argv[1]?.endsWith("prompt-foto.mjs")) return;
  const job = folderKerja(), f = path.join(job, "PROMPT_FOTO.md");
  tulis(f, promptFoto(baca(path.join(job, "episode.json")))); console.log(f);
});
