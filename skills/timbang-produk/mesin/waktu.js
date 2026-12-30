// Menyusun baris narasi menjadi garis waktu. Dipakai oleh Node dan oleh halaman.
export const FPS = 30;
const JEDA = { hook: .22, tanya: .1, a: .1, b: .1, hasil: .3, "putusan-a": .15, "putusan-b": .28, cta: 0 };
export const bersih = teks => String(teks ?? "").replace(/\[[^\]]*\]/g, " ").replace(/\s+/g, " ").trim();
export const perkiraan = teks => Math.max(.8, bersih(teks).length / 15.5 + .2);

export function baris(ep) {
  const out = [{ id: "hook", jenis: "hook", ucap: ep.hook.ucap }];
  ep.ronde.forEach((r, i) => {
    const n = i + 1, urut = r.mulaiDari === "b" ? ["b", "a"] : ["a", "b"];
    if (r.tanya) out.push({ id: `r${n}-tanya`, jenis: "tanya", ronde: i, ucap: r.tanya });
    for (const s of urut) out.push({ id: `r${n}-${s}`, jenis: s, sisi: s, ronde: i, ucap: r[s].ucap });
    out.push({ id: `r${n}-hasil`, jenis: "hasil", ronde: i, ucap: r.hasil.ucap });
  });
  for (const s of ["a", "b"]) out.push({ id: "putusan-" + s, jenis: "putusan-" + s, sisi: s, ucap: ep.putusan[s].ucap });
  out.push({ id: "cta", jenis: "cta", ucap: ep.cta.ucap });
  return out;
}
// Potong teks layar bawah: 2-3 kata, berhenti di tanda baca.
export function potong(kata) {
  const panjang = x => x.map(k => k.teks).join(" ").length, klausa = [];
  let g = [];
  kata.forEach((k, i) => {
    g.push(k);
    if (/[.!?]$/.test(k.teks) || (/[,;:]$/.test(k.teks) && g.length >= 3 && kata.length - i > 3)) { klausa.push(g); g = []; }
  });
  if (g.length) klausa.push(g);
  // Bagi tiap klausa sama rata, supaya tidak ada satu kata yang tertinggal sendirian.
  const grup = klausa.flatMap(k => {
    const n = Math.ceil(panjang(k) / 21), sasaran = panjang(k) / n, out = [[]];
    k.forEach(w => { const z = out.at(-1); if (z.length && out.length < n && panjang([...z, w]) > sasaran + w.teks.length * .45) out.push([w]); else z.push(w); });
    return out;
  });
  return grup.map(x => ({ mulai: x[0].mulai, akhir: x.at(-1).akhir, kata: x }));
}
export function susun(ep, suara = {}) {
  let t = .12;
  const daftar = baris(ep).map(b => {
    const s = suara[b.id], durasi = s?.durasi ?? perkiraan(b.ucap), mulai = t;
    let kata = s?.kata?.map(k => ({ teks: k.teks, mulai: mulai + k.mulai, akhir: mulai + k.akhir }));
    if (!kata?.length) {
      const w = bersih(b.ucap).split(" "), total = w.reduce((n, x) => n + x.length + 1.5, 0);
      let c = mulai + .04;
      kata = w.map(x => { const d = (x.length + 1.5) / total * (durasi - .1), k = { teks: x, mulai: c, akhir: c + d }; c += d; return k; });
    }
    t = mulai + durasi + (JEDA[b.jenis] ?? .1);
    return { ...b, mulai, akhir: mulai + durasi, selesai: t, kata, layar: potong(kata) };
  });
  const total = Math.ceil((t + 1) * FPS) / FPS;
  daftar.at(-1).selesai = total;
  return { fps: FPS, total, frame: Math.round(total * FPS), baris: daftar };
}
export function skor(ep, sampai = ep.ronde.length) {
  let a = 0, b = 0;
  ep.ronde.slice(0, sampai).forEach(({ hasil: h }) => {
    if (h.menang !== "b") a += h.bobot ?? 1;
    if (h.menang !== "a") b += h.bobot ?? 1;
  });
  return { a, b, miring: Math.max(-13, Math.min(13, (b - a) * 5.5)) };
}
// Bunyi mengikuti kejadian di layar.
export function bunyi(ep, wk) {
  const out = [{ t: .05, nama: "jatuh" }, { t: .42, nama: "jatuh" }];
  let adu = false;
  for (const b of wk.baris) {
    if (b.sisi) { out.push({ t: Math.max(0, b.mulai - .18), nama: "geser" }, { t: b.mulai + .42, nama: "tik" }); adu = true; }
    else if (b.jenis === "hasil") out.push({ t: Math.max(0, b.mulai - .18), nama: "geser" }, { t: b.mulai + .42, nama: "bobot" });
    else if (adu && b.jenis === "cta") out.push({ t: b.mulai, nama: "cling" });
  }
  return out;
}
