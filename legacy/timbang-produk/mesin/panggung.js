import { susun, skor, bersih } from "./waktu.js";
import { maskot, tangan, BAHU } from "./maskot.js";

const $ = s => document.querySelector(s), W = 1080;
const jepit = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mix = (a, b, k) => a + (b - a) * k;
const halus = x => { x = jepit(x); return x * x * (3 - 2 * x); };
const keluar = x => 1 - Math.pow(1 - jepit(x), 4);
const pegas = (t, f = 2.6, d = 6.5) => t <= 0 ? 0 : 1 - Math.exp(-d * t) * Math.cos(f * 2 * Math.PI * t);
// Jejak: nilai yang bergerak ke target baru pada waktu tertentu, selalu bisa dihitung ulang dari t.
function jejak(awal, kunci) {
  const k = [...kunci].sort((a, b) => a.t - b.t), dari = [];
  const nilai = (t, n = k.length) => {
    let v = awal;
    for (let i = 0; i < n && k[i].t <= t; i++) v = mix(dari[i], k[i].v, (k[i].e ?? keluar)(k[i].pegas ? 1 : (t - k[i].t) / (k[i].d ?? .5)) * (k[i].pegas ? pegas(t - k[i].t, k[i].f, k[i].r) : 1));
    return v;
  };
  k.forEach((x, i) => { dari[i] = nilai(x.t, i); });
  return t => nilai(t);
}
const el = (kelas, induk, html = "") => { const d = document.createElement("div"); d.className = kelas; d.innerHTML = html; induk.append(d); return d; };
const aman = s => bersih(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// Ukuran huruf terbesar yang muat, supaya teks tidak pernah terpotong.
function muat(teks, lebar, tinggi, besar, kecil, font) {
  const d = el("ukur", document.body, teks);
  Object.assign(d.style, { position: "fixed", left: 0, top: 0, width: lebar + "px", font: font, lineHeight: .98, textAlign: "center", visibility: "hidden", textWrap: "balance" });
  let s = besar;
  for (; s > kecil; s -= 2) { d.style.fontSize = s + "px"; if (d.scrollHeight <= tinggi && d.scrollWidth <= lebar) break; }
  d.remove();
  return s;
}
const JUDUL = "400 90px Judul", ISI = "800 60px Isi";

async function muatFoto(url) {
  const img = new Image(); img.src = url;
  try { await img.decode(); } catch { throw Error("Foto tidak terbaca: " + url); }
  const w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, 700 / Math.max(w, h));
  const c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k);
  const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(img, 0, 0, c.width, c.height);
  const p = x.getImageData(0, 0, c.width, c.height).data, a = (i, j) => p[(j * c.width + i) * 4 + 3];
  const potongan = [[0, 0], [c.width - 1, 0], [0, c.height - 1], [c.width - 1, c.height - 1]].every(([i, j]) => a(i, j) < 20);
  let l = 0, t = 0, r = c.width, b = c.height;
  if (potongan) {
    l = c.width; t = c.height; r = b = 0;
    for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) if (a(i, j) > 40) { l = Math.min(l, i); r = Math.max(r, i + 1); t = Math.min(t, j); b = Math.max(b, j + 1); }
    if (r <= l) throw Error("Foto kosong setelah dipotong: " + url);
  }
  // Kotak isi produk, dalam pecahan ukuran foto asli.
  return { url, w, h, potongan, kotak: { x: l / c.width, y: t / c.height, w: (r - l) / c.width, h: (b - t) / c.height } };
}
// Menempatkan foto sehingga produknya (bukan margin kosongnya) mengisi kotak w x h.
function pasang(foto, w, h) {
  const k = foto.kotak, bw = k.w * foto.w, bh = k.h * foto.h, s = Math.min(w / bw, h / bh);
  return { s, lebar: foto.w * s, tinggi: foto.h * s, isiW: bw * s, isiH: bh * s, dx: (k.x + k.w / 2) * foto.w * s, dy: (k.y + k.h / 2) * foto.h * s };
}

let ep, wk, tema, foto, fase, hasil, J, D;

window.siapkan = async ({ episode, suara, palet, akar }) => {
  ep = episode; tema = palet; wk = susun(ep, suara ?? {});
  for (const [k, v] of Object.entries(tema)) $("#panggung").style.setProperty("--" + k, v);
  await Promise.all([document.fonts.load(JUDUL, "Aa1"), document.fonts.load(ISI, "Aa1")]);
  $("#contoh").style.display = ep.contoh ? "" : "none";
  const nama = new Set();
  for (const s of ["a", "b"]) { nama.add(ep.produk[s].foto); ep.ronde.forEach(r => r[s].foto && nama.add(r[s].foto)); ep.putusan[s].foto && nama.add(ep.putusan[s].foto); }
  foto = Object.fromEntries(await Promise.all([...nama].map(async n => [n, await muatFoto(akar + n)])));

  // Fase adu: rentang waktu saat layar terbelah dua. Satu fase per ronde, satu untuk putusan.
  fase = [];
  wk.baris.forEach((b, i) => {
    if (!b.sisi) return;
    const kunci = b.ronde ?? "putusan", f = fase.at(-1);
    if (f?.kunci === kunci) { f.akhir = b.selesai; f.baris[b.sisi] = b; }
    else fase.push({ kunci, mulai: b.mulai, akhir: b.selesai, baris: { [b.sisi]: b }, isi: b.ronde === undefined ? ep.putusan : ep.ronde[b.ronde], angka: ep.ronde[b.ronde]?.tampilan === "angka" });
  });
  hasil = wk.baris.filter(b => b.jenis === "hasil");

  const kMode = [], kBagi = [], kMiring = [], kSerong = [];
  fase.forEach(f => { kMode.push({ t: f.mulai - .22, v: 1, d: .42 }, { t: f.akhir - .2, v: 0, d: .45 }); });
  wk.baris.forEach(b => {
    if (b.sisi) kBagi.push({ t: b.mulai - .2, v: b.sisi === "a" ? 768 : 312, pegas: 1, f: 1.5, r: 8 });
  });
  fase.forEach(f => {
    const n = f.kunci === "putusan" ? ep.ronde.length : f.kunci, sk = skor(ep, n).miring;
    kBagi.push({ t: f.akhir - .2, v: 540 - sk * 9, d: .5 });
    kSerong.push({ t: f.mulai - .2, v: 3, d: .4 }, { t: f.akhir - .2, v: sk * .8, d: .5 });
  });
  // Pembuka: dua produk mendarat bergantian, timbangan goyah.
  kMiring.push({ t: .04, v: -9, pegas: 1, f: 2, r: 7 }, { t: .42, v: 0, pegas: 1, f: 1.5, r: 2.6 });
  hasil.forEach((b, i) => {
    const v = skor(ep, i + 1).miring, seri = ep.ronde[i].hasil.menang === "seri";
    if (seri) kMiring.push({ t: b.mulai + .42, v: v + 6, pegas: 1, f: 2, r: 8 }, { t: b.mulai + .62, v, pegas: 1, f: 1.6, r: 3.4 });
    else kMiring.push({ t: b.mulai + .42, v, pegas: 1, f: 1.5, r: 3.4 });
    kBagi.push({ t: b.mulai + .42, v: 540 - v * 9, pegas: 1, f: 1.5, r: 5 });
    kSerong.push({ t: b.mulai + .42, v: v * .8, pegas: 1, f: 1.5, r: 5 });
  });
  J = { mode: jejak(0, kMode), bagi: jejak(540, kBagi), miring: jejak(0, kMiring), serong: jejak(0, kSerong) };
  bangun();
  return { total: wk.total, frame: wk.frame, baris: wk.baris.map(({ id, jenis, sisi, mulai, akhir, selesai }) => ({ id, jenis, sisi, mulai, akhir, selesai })) };
};

function kepala(b) {
  const n = ep.ronde.length;
  if (b.jenis === "hook") return { kunci: "hook", b: ep.hook.layar };
  if (b.ronde !== undefined && b.jenis !== "hasil") return { kunci: "r" + b.ronde, i: b.ronde === n - 1 ? "Ronde terakhir" : `Ronde ${b.ronde + 1} dari ${n}`, b: ep.ronde[b.ronde].judul };
  if (b.jenis === "hasil") return { kunci: b.id, i: ep.ronde[b.ronde].judul, b: ep.ronde[b.ronde].hasil.layar };
  if (b.sisi) return { kunci: b.id, i: "Jadi, pilih mana?", b: `${ep.produk[b.sisi].nama} kalau...` };
  return { kunci: "cta", b: ep.cta.layar };
}

function bangun() {
  D = { a: {}, b: {} };
  for (const s of ["a", "b"]) {
    const isi = $(`.sisi.${s} .isi`), p = ep.produk[s], f = foto[p.foto];
    D[s].sinar = $(`.sisi.${s} .sinar`); D[s].sisi = $(`.sisi.${s}`);
    // Produk di atas nampan
    const u = p.ukuran ?? 1, m = pasang(f, 330 * u, 420 * u), d = el("produk", $("#barang"));
    if (f.potongan) d.innerHTML = `<img src="${f.url}" style="width:${m.lebar}px;height:${m.tinggi}px;left:${-m.dx}px;top:${-m.dy - m.isiH / 2}px">`;
    else { const q = Math.min(330, 420 * f.w / f.h); d.innerHTML = `<img src="${f.url}" style="width:${q}px;height:${q * f.h / f.w}px;left:${-q / 2}px;top:${-q * f.h / f.w}px;border-radius:24px;border:8px solid var(--krem)">`; }
    D[s].produk = d;
    const pp = el("papan", $("#tali"), `<span>${aman(p.nama)}</span>`);
    pp.style.fontSize = muat(aman(p.nama), 262, 80, 46, 22, JUDUL) + "px"; D[s].papan = pp;
    // Isi panel untuk tiap fase
    D[s].fase = fase.map(fs => {
      const data = fs.isi[s], nf = data.foto ?? p.foto, ft = foto[nf], g = el("grup", isi);
      Object.assign(g.style, { position: "absolute", left: 0, top: 0 });
      let kol = null;
      if (fs.angka) { kol = el("kolom", g); }
      const wrap = el("foto", g), pw = 620, ph = 600;
      let titik = null, ukur;
      if (ft.potongan) {
        const m = pasang(ft, pw * (data.foto ? 1 : u), ph * (data.foto ? 1 : u)); ukur = m;
        wrap.innerHTML = `<img src="${ft.url}" style="width:${m.lebar}px;height:${m.tinggi}px;left:${-m.dx}px;top:${-m.dy}px;filter:drop-shadow(0 14px 10px rgba(0,0,0,.18))">`;
        if (data.titik) titik = { x: data.titik[0] * m.lebar - m.dx, y: data.titik[1] * m.tinggi - m.dy };
      } else {
        const r = jepit(ft.w / ft.h, .8, 1.15), h = Math.min(ph, pw / r), w = h * r;
        wrap.innerHTML = `<div class="bingkai" style="width:${w}px;height:${h}px;left:${-w / 2}px;top:${-h / 2}px"><img src="${ft.url}"></div>`;
        if (data.titik) titik = { x: (data.titik[0] - .5) * w, y: (data.titik[1] - .5) * h };
      }
      let cincin = null;
      if (titik) {
        wrap.insertAdjacentHTML("beforeend", `<svg width="1" height="1" style="left:${titik.x}px;top:${titik.y}px"><circle r="74" fill="none" stroke="var(--tinta)" stroke-width="20"/><circle r="74" fill="none" stroke="var(--sorot)" stroke-width="11"/></svg>`);
        cincin = wrap.querySelector("svg");
      }
      const nm = el("nama", g, aman(p.nama));
      nm.style.fontSize = muat(`<span style="white-space:nowrap">${aman(p.nama)}</span>`, 620, 60, 46, 26, ISI) + "px";
      const teks = aman(data.layar), bk = el("bukti", g, `<span>${teks}</span>`);
      bk.style.fontSize = muat(teks, 620, 190, 104, 44, JUDUL) + "px";
      return { g, wrap, titik, cincin, nm, bk, kol, nilai: data.nilai };
    });
  }
  // Bobot
  D.bobot = [];
  const jml = { a: 0, b: 0 };
  hasil.forEach((b, i) => {
    const h = ep.ronde[i].hasil;
    for (const s of ["a", "b"]) {
      if (h.menang !== s && h.menang !== "seri") continue;
      const d = el("bobot", $("#barang"), `<svg width="104" height="112" viewBox="0 0 104 112" style="overflow:visible"><path d="M36 34 V20 Q36 6 52 6 Q68 6 68 20 V34" fill="none" stroke="var(--tinta)" stroke-width="13"/><path d="M20 36 H84 L99 104 Q99 111 92 111 H12 Q5 111 5 104 Z" fill="var(--tinta)" stroke="var(--krem)" stroke-width="5" stroke-linejoin="round"/></svg><b>${i + 1}</b>`);
      D.bobot.push({ d, sisi: s, ke: jml[s]++, t: b.mulai + .1 });
    }
  });
  // Judul dan teks bawah
  D.kepala = [];
  wk.baris.forEach(b => {
    const k = kepala(b), z = D.kepala.at(-1);
    if (z?.kunci === k.kunci) { z.akhir = b.selesai; return; }
    const d = el("kepala", $("#judul"), `${k.i ? `<i>${aman(k.i)}</i>` : ""}<b>${aman(k.b)}</b>`);
    d.querySelector("b").style.fontSize = muat(aman(k.b), 900, k.i ? 176 : 226, 118, 50, JUDUL) + "px";
    D.kepala.push({ kunci: k.kunci, d, mulai: b.jenis === "hasil" ? b.mulai + .3 : b.mulai - .12, akhir: b.selesai });
  });
  D.kepala.forEach((k, i) => { k.akhir = D.kepala[i + 1]?.mulai ?? 1e9; });
  D.cap = wk.baris.flatMap(b => b.layar.map((g, i) => {
    const d = el("cap", $("#teks"), g.kata.map(k => `<span>${aman(k.teks)}</span>`).join(" "));
    d.style.position = "absolute";
    return { d, mulai: g.mulai, akhir: b.layar[i + 1]?.mulai ?? Math.min(b.akhir + .25, b.selesai), kata: g.kata, span: [...d.querySelectorAll("span")] };
  }));
  $("#panah path").setAttribute("stroke", tema.sorot);
}

const tampil = (d, o) => { d.style.display = o > .004 ? "" : "none"; d.style.opacity = o; };
const goyang = (t, f, a) => Math.sin(t * f * 2 * Math.PI) * a;

window.gambar = t => {
  const mode = J.mode(t), bagi = J.bagi(t), serong = J.serong(t), miring = J.miring(t) + goyang(t, .35, .7) * (1 - mode);
  const b = wk.baris.find(x => t < x.selesai) ?? wk.baris.at(-1), iFase = fase.findIndex(f => t < f.akhir + .3 && t >= f.mulai - .3);
  // Garis batas dua wilayah ikut miring bersama timbangan.
  const k = Math.tan(serong * Math.PI / 180), xa = y => bagi - (y - 860) * k;
  const atas = xa(0), bawah = xa(1920);
  D.a.sisi.style.clipPath = `polygon(0 0, ${atas}px 0, ${bawah}px 1920px, 0 1920px)`;
  D.b.sisi.style.clipPath = `polygon(${atas}px 0, 1080px 0, 1080px 1920px, ${bawah}px 1920px)`;
  $("#garis").innerHTML = `<path d="M${atas} -10 L${bawah} 1930" stroke="${tema.krem}" stroke-width="12"/>`;

  for (const s of ["a", "b"]) {
    const kiri = s === "a", lebar = kiri ? bagi : W - bagi, cx = kiri ? bagi / 2 : (W + bagi) / 2, r = jepit((lebar - 312) / 456);
    const h = tangan(miring, s), hx = 540 + h.x;
    D[s].sinar.style.transform = `translate(${mix(hx, cx, mode)}px,${mix(720, 800, mode)}px) rotate(${t * (kiri ? 5 : -5)}deg)`;
    D[s].fase.forEach((g, i) => {
      const on = i === iFase ? mode : 0;
      tampil(g.g, on); if (!on) return;
      const f = fase[i], bar = f.baris[s], lt = t - bar.mulai, aktif = t >= bar.mulai - .2 && t < bar.selesai, sudah = lt > -.2;
      const masuk = pegas(t - (f.mulai - .2) - .04, 1.5, 7), sk = mix(.44, 1, r) * mix(.7, 1, masuk);
      const zoom = .97 + .09 * halus(lt / Math.max(1, bar.selesai - bar.mulai)) * (aktif || lt > 0 ? 1 : 0);
      const tx = g.titik ? -g.titik.x * (zoom - 1) * 1.6 : 0, ty = g.titik ? -g.titik.y * (zoom - 1) * 1.6 : 0;
      const cy = mix(700, 806, r);
      g.wrap.style.transform = `translate(${cx}px,${cy + goyang(t, .4, 3)}px) scale(${sk * zoom}) translate(${tx}px,${ty}px) rotate(${goyang(t, .22, .5) * r}deg)`;
      g.wrap.style.filter = `saturate(${mix(.45, 1, r)})`; g.wrap.style.opacity = mix(.72, 1, r);
      g.nm.style.transform = `translate(${cx}px,${mix(456, 432, r)}px) scale(${mix(.47, 1, r)})`;
      g.nm.style.opacity = mix(.7, 1, r);
      const pop = sudah ? pegas(lt - .4, 2.1, 7) : 0;
      g.bk.style.transform = `translate(${cx}px,${mix(925, 1222, r)}px) scale(${Math.max(0, pop) * mix(.42, 1, r)}) rotate(${kiri ? -2 : 2}deg)`;
      if (g.cincin) { const c = pegas(lt - .42, 1.8, 7); g.cincin.style.transform = `scale(${Math.max(0, c) * (1 + goyang(t, 1.1, .05))})`; g.cincin.style.opacity = r; }
      if (g.kol) {
        const mx = Math.max(f.isi.a.nilai, f.isi.b.nilai), tg = 760 * (g.nilai / mx) * (sudah ? pegas(lt - .25, 1.2, 6) : 0), kw = lebar * .7;
        Object.assign(g.kol.style, { width: kw + "px", height: Math.max(0, tg) + "px", transform: `translate(${cx - kw / 2}px,${1340 - Math.max(0, tg)}px)` });
      }
    });
    // Produk di nampan
    const jt = kiri ? .05 : .42, tj = kiri ? t + .12 : t, jatuh = kiri ? 1 : jepit(tj / jt), y0 = 1345 + h.y - 28;
    const yy = mix(-520, y0, jatuh * jatuh), gepeng = Math.exp(-Math.max(0, t - jt) * 9) * Math.sin(Math.max(0, t - jt) * 26) * .12;
    const o = 1 - halus(mode * 1.8);
    tampil(D[s].produk, o);
    D[s].produk.style.transform = `translate(${hx}px,${yy}px) scale(${(1 + gepeng) * mix(.8, 1, o)},${(1 - gepeng) * mix(.8, 1, o)}) rotate(${miring * .12}deg)`;
    D[s].produk.style.transformOrigin = "0 0";
    const ay = J.miring(t) - J.miring(t - .1);
    tampil(D[s].papan, o);
    D[s].papan.style.transform = `translate(${hx}px,${1345 + h.y + 66}px) rotate(${ay * 1.5 + goyang(t + (kiri ? 0 : .7), .5, 1.6)}deg)`;
  }
  D.bobot.forEach(w => {
    const h = tangan(miring, w.sisi), turun = jepit((t - w.t) / .32), o = t < w.t ? 0 : 1 - halus(mode * 1.8);
    tampil(w.d, o); if (!o) return;
    const x = 540 + h.x + (w.ke - 1) * 106, y = mix(-120, 1345 + h.y - 22, turun * turun), g = Math.exp(-Math.max(0, t - w.t - .32) * 10) * .16;
    w.d.style.transform = `translate(${x}px,${y}px) scale(${1 + g},${1 - g})`; w.d.style.transformOrigin = "50% 100%";
  });

  // Maskot
  const bicara = wk.baris.some(x => x.kata.some(q => t >= q.mulai && t < q.akhir)) ? .25 + .75 * Math.abs(Math.sin(t * 15.5) * Math.sin(t * 6.1 + 1)) : 0;
  const aktifSisi = b.sisi, arah = aktifSisi === "a" ? -1 : 1, lt = t - b.mulai;
  let muka = "netral";
  if (b.jenis === "hook") muka = t < 1 ? "kaget" : "mikir";
  else if (b.jenis === "tanya") muka = "mikir";
  else if (b.jenis === "hasil") muka = lt > .4 && lt < 1.05 ? "berat" : ep.ronde[b.ronde].hasil.menang === "seri" ? "mikir" : lt < .4 ? "kaget" : "senang";
  else if (b.sisi || b.jenis === "cta") muka = "senang";
  const siklus = (t * .37 + .3) % 1, kedip = siklus > .955 ? Math.sin((siklus - .955) / .045 * Math.PI) : 0;
  const ta = tangan(miring, "a"), tb = tangan(miring, "b");
  // Saat adu, Timbi mengecil, berdiri di sisi yang redup, dan menunjuk sisi yang dibahas.
  const tunjuk = { x: arah * 176, y: BAHU - 78 + goyang(t, 1.3, 12) }, turunTg = { x: -arah * 104, y: -236 };
  const pa = arah < 0 ? tunjuk : turunTg, pb = arah > 0 ? tunjuk : turunTg;
  const campur = (p, q) => ({ x: mix(p.x, q.x, mode), y: mix(p.y, q.y, mode) });
  const xAdu = bagi < 540 ? bagi / 2 + 4 : (W + bagi) / 2 - 4;
  const guncang = hasil.reduce((n, x) => n + (t > x.mulai + .42 ? Math.exp(-(t - x.mulai - .42) * 5) : 0), 0);
  $("#maskot").innerHTML = maskot({
    x: mix(540, xAdu, mode), y: 1345, skala: mix(1, .5, mode), ha: campur(ta, pa), hb: campur(tb, pb), nampan: 1 - halus(mode * 2.4), lurus: mode,
    condong: mix(miring * .35, arah * 5, mode), kepala: b.jenis === "tanya" ? goyang(t, .5, 4) : mode * arah * 4 + goyang(t, .3, 1.2),
    muka, bicara, kedip, kedipSatu: b.jenis === "cta" && lt > .5 && lt < .95, gepeng: guncang + goyang(t, .45, .12),
    lihat: mode > .5 ? { x: arah, y: -.6 } : b.jenis === "hook" ? { x: Math.sin(t * 3.4) > 0 ? 1 : -1, y: -.2 } : b.jenis === "tanya" ? { x: goyang(t, .4, 1), y: -1 } : b.jenis === "cta" ? { x: -.6, y: 1 } : { x: Math.sign(miring) * .9, y: .3 },
    jarum: jepit(miring * 4.6, -62, 62),
  }, tema);

  D.kepala.forEach((h, i) => {
    const on = t >= h.mulai && t < h.akhir || (i === 0 && t < h.akhir); tampil(h.d, on ? 1 : 0);
    if (on) { const p = i === 0 ? 1 : pegas(t - h.mulai, 1.9, 8); h.d.style.transform = `translateY(${(1 - p) * -30}px) scale(${mix(.82, 1, p)})`; }
  });
  D.cap.forEach(c => {
    const on = t >= c.mulai && t < c.akhir; tampil(c.d, on ? 1 : 0); if (!on) return;
    c.d.style.transform = `scale(${mix(.92, 1, keluar((t - c.mulai) / .14))})`;
    c.span.forEach((x, i) => { x.style.color = t >= c.kata[i].mulai && t < (c.kata[i + 1]?.mulai ?? 1e9) ? tema.sorot : "#fff"; });
  });
  const cta = b.jenis === "cta" ? pegas(lt - .3, 1.8, 7) : 0;
  tampil($("#panah"), cta > .01 ? 1 : 0); $("#panah").style.transform = `translateY(${Math.abs(goyang(t, .9, 20))}px) scale(${Math.max(0, cta)})`;
};
window.mesinSiap = true;
