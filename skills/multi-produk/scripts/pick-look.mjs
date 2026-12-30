#!/usr/bin/env node
// node scripts/pick-look.mjs job/nama [--style 1-10] [--palette ID] [--reroll] [--history file]
// Style dan palet diundi. Jangan pilih sendiri kecuali pengguna memintanya.
import fs from "node:fs";
import path from "node:path";
import { randomInt } from "node:crypto";
import { check, config, episode, has, jobDir, main, opt, read, write } from "./lib.mjs";
import { contrast, palettes, pool } from "./palettes.mjs";
export const stylePool = footage => Object.entries(config("styles")).filter(([, s]) => footage || !s.footage).map(([k]) => Number(k));
export function draw(items, used, random = randomInt) {
  const last = used.at(-1), count = x => used.filter(y => y === x).length, fresh = items.length > 1 ? items.filter(x => x !== last) : items, low = Math.min(...fresh.map(count)), bag = fresh.filter(x => count(x) === low);
  return bag[random(bag.length)];
}
main(import.meta.url, () => {
  const d = jobDir(), ep = episode(d), log = path.resolve(opt("history", path.join(d, "../riwayat-tampilan.json"))), hist = fs.existsSync(log) ? read(log) : [];
  check(!ep.look?.style || has("reroll"), `Tampilan sudah diundi: Style ${ep.look?.style}, ${ep.look?.palette}. --reroll hanya bila pengguna memintanya atau kontras gagal.`);
  const footage = ep.products.some(p => p.footage?.some(f => f.real && f.source)), styles = config("styles");
  const style = opt("style") ? Number(opt("style")) : draw(stylePool(footage), hist.map(h => h.style)); check(styles[style], "Style harus 1 sampai 10"); check(!styles[style].footage || footage, `Style ${style} hanya untuk proyek yang punya rekaman asli`);
  const colors = ep.products.map(p => p.color).filter(c => /^#[0-9a-f]{6}$/i.test(c ?? "")), p = pool(colors), palette = opt("palette") ?? draw(p.ids, hist.map(h => h.palette)); check(Object.hasOwn(palettes, palette), "Palet tidak dikenal");
  ep.look = { style, palette, by: "pick-look" }; write(path.join(d, "episode.json"), ep); write(log, [...hist, { style, palette, slug: ep.slug }].slice(-200));
  const c = palettes[palette];
  console.log(`TAMPILAN TERKUNCI\nStyle : ${style} ${styles[style].name}\nPalet : ${palette} (${c.name})\nLatar ${c.bg}  Judul ${c.ink}  Teks ${c.muted}  Aksen ${c.accent}  Tombol ${c.cta}/${c.onCta}`);
  for (const x of ep.products) console.log(x.color ? `${x.name}: kontras tepi ${contrast(x.color, c.bg).toFixed(1)}${contrast(x.color, c.bg) < 1.6 ? ", mesin menambah alas" : ""}` : `${x.name}: warna belum dianalisis (photos.py colors)`);
});
