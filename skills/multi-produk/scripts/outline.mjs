#!/usr/bin/env node
// node scripts/outline.mjs job/nama --story worth-the-upgrade    Kerangka adegan sesuai format cerita.
import path from "node:path";
import { check, config, episode, has, jobDir, main, opt, write } from "./lib.mjs";
const MOVE = { opening: "rise", hero: "push-in", feature: "slide", detail: "detail-zoom", compare: "rack-focus", transition: "match-cut", recommend: "pull-out", closing: "pan", cta: "bounce" };
const PHOTO = { opening: "01", hero: "03", feature: "02", detail: "05", compare: "02", transition: "01", recommend: "07", closing: "08", cta: "08" };
export function outline(ep, story) {
  const all = ep.products.map(p => p.id), out = [], n = {};
  const push = (layout, products) => { n[layout] = (n[layout] ?? 0) + 1; const id = n[layout] > 1 || products.length === 1 ? `${layout}-${products.length === 1 ? products[0].split("-").at(-1) : n[layout]}${out.some(s => s.id === `${layout}-${products[0].split("-").at(-1)}`) ? "-" + n[layout] : ""}` : layout;
    const s = { id, layout, products, ...(layout === "transition" ? { hold: .8 } : { say: "ISI", title: "ISI" }), evidence: [], shots: products.map(p => ({ product: p, photo: PHOTO[layout], motion: MOVE[layout], ...(layout === "detail" ? { focus: [.5, .5] } : {}) })) };
    if (["compare", "recommend"].includes(layout)) s.points = products.map(p => ({ product: p, text: "ISI" })); if (layout === "cta") s.button = "ISI"; out.push(s); };
  for (const b of config("stories")[story].beats) { const each = b.endsWith("*"), l = b.replace("*", ""); if (each) all.forEach(p => push(l, [p])); else push(l, all); }
  return out;
}
main(import.meta.url, () => {
  const d = jobDir(), ep = episode(d), story = opt("story"), st = config("stories"); check(st[story], "Pilih --story: " + Object.keys(st).join(", ")); check(!st[story].modes || st[story].modes.includes(ep.mode), `Format ini untuk mode ${st[story].modes?.join(", ")}`);
  check(!ep.scenes?.length || has("replace"), "Adegan sudah ada. Tambahkan --replace untuk mengganti."); ep.story = story; ep.scenes = outline(ep, story); write(path.join(d, "episode.json"), ep);
  console.log(ep.scenes.map(s => `${s.id}: ${s.layout} (${s.products.join(", ")})`).join("\n") + "\nIni kerangka awal. Gabungkan, hapus, atau ubah urutannya sesuai cerita.");
});
