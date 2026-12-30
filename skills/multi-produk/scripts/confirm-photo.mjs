#!/usr/bin/env node
// node scripts/confirm-photo.mjs job/nama product-a 01 [--reviewed]   Catat bahwa foto sudah dibandingkan dengan foto asli.
// node scripts/confirm-photo.mjs job/nama product-a 05 --mismatch "tombol hilang"
import fs from "node:fs";
import path from "node:path";
import { check, episode, has, jobDir, main, opt, read, shaFile, write } from "./lib.mjs";
main(import.meta.url, () => {
  const d = jobDir(), ep = episode(d), [pid, id] = process.argv.slice(3), x = ep.products.find(p => p.id === pid)?.photos?.find(y => y.id === id); check(x, "Sebutkan ID produk dan ID foto, contoh: product-a 01");
  const g = path.join(d, x.file), f = path.join(d, "qc/confirmed.json"), all = fs.existsSync(f) ? read(f) : {}; check(fs.existsSync(g), x.file + " belum ada");
  const no = opt("mismatch"); if (id !== "01" && !no) { const m = ep.products.find(p => p.id === pid).photos.find(y => y.id === "01"); check(all[m?.file]?.identity === "match" && all[m.file].sha === shaFile(path.join(d, m.file)), "Konfirmasi foto 01 (master) dulu"); }
  all[x.file] = { sha: shaFile(g), identity: no ? "mismatch" : "match", note: no ?? null, reviewed: has("reviewed") }; write(f, all); console.log(`${x.file}: ${no ? "TIDAK COCOK, buat ulang foto ini saja. " + no : "cocok dengan foto asli"}`);
});
