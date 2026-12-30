import { config, check } from "./lib.mjs";
export const palettes = config("palettes");
// Sepuluh palet yang disetujui di my-affiliate-skill. Sisanya hanya cadangan untuk produk terang.
export const APPROVED = ["oat-cherry", "ice-cobalt", "sage-ink", "lilac-berry", "butter-teal", "dusty-rose", "urban-mist", "aqua-turquoise", "denim-blue", "pistachio"];
export const luminance = hex => { check(/^#[0-9a-f]{6}$/i.test(hex), "Warna harus #RRGGBB: " + hex); return hex.slice(1).match(/../g).map(x => { const v = parseInt(x, 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((n, v, i) => n + v * [.2126, .7152, .0722][i], 0); };
export const contrast = (a, b) => { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
// Semua produk harus terpisah dari latar. Kalau tidak ada palet yang memenuhi untuk semua, pakai yang terbaik lalu mesin menambah alas.
export function pool(colors, min = 1.6) {
  const worst = id => Math.min(...colors.map(c => contrast(c, palettes[id].bg)));
  if (!colors.length) return { ids: APPROVED, plate: false };
  const good = APPROVED.filter(id => worst(id) >= min); if (good.length >= 3) return { ids: good, plate: false };
  const wide = Object.keys(palettes).filter(id => worst(id) >= min); if (wide.length >= 3) return { ids: wide, plate: false };
  return { ids: [...APPROVED].sort((a, b) => worst(b) - worst(a)).slice(0, 5), plate: true };
}
