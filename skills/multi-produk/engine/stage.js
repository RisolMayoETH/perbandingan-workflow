import { phraseAt, spoken, timeline } from "./timeline.js";
import { STYLES } from "./styles.js";
const $ = s => document.querySelector(s), CX = 525, Y0 = 500, Y1 = 1175;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, ease = x => { x = clamp(x); return x * x * (3 - 2 * x); }, out = x => 1 - Math.pow(1 - clamp(x), 3);
const spring = (t, f = 1.6, d = 7) => t <= 0 ? 0 : 1 - Math.exp(-d * t) * Math.cos(f * 2 * Math.PI * t);
const el = (cls, parent, html = "", css = "") => { const d = document.createElement("div"); d.className = cls; d.innerHTML = html; d.style.cssText = css; parent.append(d); return d; };
const esc = s => spoken(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const show = (d, o) => { d.style.visibility = o > .003 ? "visible" : "hidden"; d.style.opacity = o; };
const hex = h => h.slice(1).match(/../g).map(x => parseInt(x, 16)), lum = c => c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((n, v, i) => n + v * [.2126, .7152, .0722][i], 0), ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }, blend = (a, b, k) => a.map((v, i) => Math.round(mix(v, b[i], k)));
let ep, tl, pal, st, S, photos, report;

// Ukuran huruf terbesar yang muat. Teks tidak pernah dipotong diam-diam.
function fit(html, css, w, h, max, min, where) {
  const d = el("", document.body, html, css + `;position:fixed;left:0;top:0;width:${w}px;visibility:hidden;text-align:center;text-wrap:balance`); let s = max;
  for (; s > min; s -= 2) { d.style.fontSize = s + "px"; if (d.scrollHeight <= h && d.scrollWidth <= w) break; }
  d.style.fontSize = s + "px"; if (d.scrollHeight > h + 4 || d.scrollWidth > w + 2) report.issues.push(`${where}: teks tidak muat`); d.remove(); return s;
}
async function loadPhoto(id, src, meta) {
  if (!src) return { id, missing: true, w: 900, h: 1200, box: { x: .12, y: .1, w: .76, h: .8 }, label: meta };
  const img = new Image(); img.src = src; try { await img.decode(); } catch { throw Error("Foto tidak terbaca: " + src); }
  const w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, 500 / Math.max(w, h)), c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k);
  const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(img, 0, 0, c.width, c.height); const p = x.getImageData(0, 0, c.width, c.height).data, A = (i, j) => p[(j * c.width + i) * 4 + 3];
  let l = c.width, t = c.height, r = 0, b = 0; for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) if (A(i, j) > 140) { l = Math.min(l, i); r = Math.max(r, i + 1); t = Math.min(t, j); b = Math.max(b, j + 1); }
  if (r <= l) throw Error("Foto kosong: " + src);
  // Warna tepi menentukan apakah produk perlu alas supaya tidak menyatu dengan latar.
  const e = []; for (let j = t; j < b; j++) for (let i = l; i < r; i++) if (A(i, j) > 200 && [[-4, 0], [4, 0], [0, -4], [0, 4]].some(([m, n]) => i + m < 0 || j + n < 0 || i + m >= c.width || j + n >= c.height || A(i + m, j + n) < 60)) { const o = (j * c.width + i) * 4; e.push([p[o], p[o + 1], p[o + 2]]); }
  const med = e.length ? [0, 1, 2].map(n => e.map(q => q[n]).sort((a, b) => a - b)[e.length >> 1]) : [128, 128, 128];
  return { id, src, w, h, box: { x: l / c.width, y: t / c.height, w: (r - l) / c.width, h: (b - t) / c.height }, edge: med, contrast: ratio(med, hex(pal.bg)), shadow: meta?.shadow !== false };
}
/** Letak setiap produk. Semua produk mendapat luas yang sama. */
function slots(layout, n, points, arr) {
  // Tiga style punya susunan sendiri supaya video tidak terasa memakai cetakan yang sama.
  // Dua produk yang melebar (sepatu, tas tidur) disusun atas bawah supaya tidak mengecil.
  if (arr === "wide" && n === 2) {
    if (["compare", "recommend"].includes(layout)) return [0, 1].map(i => ({ x: 335, base: i ? 1150 : 790, w: 430, h: 300, tag: { x: 580, y: (i ? 1150 : 790) - 190, w: 370, left: true } }));
    const c = layout === "cta"; return [0, 1].map(i => ({ x: CX + (i ? 75 : -75), base: i ? (c ? 1050 : 1160) : c ? 740 : 790, w: 560, h: c ? 225 : 285, tag: { x: CX + (i ? 75 : -75) - 200, y: (i ? (c ? 1050 : 1160) : c ? 740 : 790) + 16, w: 400 } }));
  }
  if (arr === "rows" && n === 2 && ["compare", "recommend"].includes(layout)) return [0, 1].map(i => ({ x: 300, base: i ? 1168 : 812, w: 320, h: 312, tag: { x: 500, y: (i ? 1168 : 812) - 246, w: 440, left: true } }));
  if (arr === "stagger" && n === 2 && ["opening", "closing"].includes(layout)) return [-1, 1].map(d => ({ x: CX + d * 212, base: d < 0 ? 1022 : 1142, w: 398, h: 466, tag: { x: CX + d * 212 - 200, y: (d < 0 ? 1022 : 1142) + 24, w: 400 } }));
  const cols = n === 2 ? [-217, 217] : [-298, 0, 298];
  if (n === 1) return layout === "detail" ? [{ x: CX, base: 1165, w: 860, h: 650 }] : points && layout !== "cta" ? [{ x: CX, base: 970, w: 820, h: 480 }] : layout === "cta" ? [{ x: CX, base: 1110, w: 820, h: 600 }] : [{ x: CX, base: 1172, w: 880, h: 648 }];
  const info = ["compare", "recommend", "feature"].includes(layout), cta = layout === "cta";
  if (n === 4 && info) return [0, 1, 2, 3].map(i => ({ x: (i % 2 ? CX + 20 : CX - 440) + 100, base: i < 2 ? 800 : 1150, w: 190, h: 290, tag: { x: (i % 2 ? CX + 20 : CX - 440) + 205, y: (i < 2 ? 800 : 1150) - 250, w: 215, left: true } }));
  if (n === 4) return [0, 1, 2, 3].map(i => ({ x: CX + (i % 2 ? 212 : -212), base: cta ? (i < 2 ? 738 : 1058) : i < 2 ? 806 : 1178, w: 400, h: cta ? 222 : 258, tag: { x: CX + (i % 2 ? 212 : -212) - 200, y: (cta ? (i < 2 ? 738 : 1058) : i < 2 ? 806 : 1178) + 16, w: 400 } }));
  const w = n === 2 ? 414 : 282, base = info ? (n === 2 ? 940 : 900) : cta ? 1062 : 1124, h = info ? (n === 2 ? 450 : 410) : cta ? 560 : 624;
  return cols.map(x => ({ x: CX + x, base, w, h, tag: { x: CX + x - w / 2, y: base + 18, w } }));
}
const place = (f, w, h) => { const s = Math.min(w / (f.box.w * f.w), h / (f.box.h * f.h)); return { s, w: f.w * s, h: f.h * s, bw: f.box.w * f.w * s, bh: f.box.h * f.h * s, ox: (f.box.x + f.box.w / 2) * f.w * s, oy: (f.box.y + f.box.h) * f.h * s }; };
// Titik fokus dihitung dari badan produk, bukan dari tepi foto, jadi margin foto tidak berpengaruh.
const local = (g, q) => ({ x: (q[0] - .5) * g.bw, y: (q[1] - 1) * g.bh });

window.prepare = async data => {
  ep = data.episode; pal = data.palette; st = STYLES[ep.look.style]; tl = timeline(ep, data.voice ?? {}); report = { issues: [], plates: [], missing: [] };
  for (const [k, v] of Object.entries(pal)) if (/^#/.test(v)) $("#stage").style.setProperty("--" + k, v);
  $("#sim").style.display = ep.simulation ? "" : "none";
  await Promise.all(["Anton", "Jakarta", "InstrumentIt", "Outfit", "Caveat", "Bricolage", "Grotesk", "GelasioIt", "Arimo"].map(f => document.fonts.load(`700 40px ${f}`, "Aa1")));
  photos = {}; for (const s of ep.scenes) for (const x of s.shots ?? []) { if (x.footage) continue; const k = x.product + "/" + x.photo; if (photos[k]) continue; const p = ep.products.find(y => y.id === x.product), f = p.photos.find(y => y.id === x.photo), a = data.assets[f?.file]; if (!a) report.missing.push(f?.file ?? k); photos[k] = await loadPhoto(k, a ? data.root + f.file : null, a ?? { name: p.name, photo: x.photo, role: f?.role, file: f?.file }); }
  S = ep.scenes.map((s, i) => build(s, i, tl.scenes[i], data));
  buildCaps(); return { total: tl.total, frames: tl.frames, scenes: tl.scenes.map(({ words, chunks, ...x }) => x), report };
};
function plateColor(edges) {
  const bg = hex(pal.bg), c = [blend(bg, hex(pal.accent), .3), blend(bg, hex(pal.ink), .3), blend(bg, hex(pal.accent), .55), blend(bg, [255, 255, 255], .7), blend(bg, hex(pal.ink), .62)];
  return c.map(x => [x, Math.min(...edges.map(e => ratio(e, x)))]).sort((a, b) => (b[1] >= 1.8) - (a[1] >= 1.8) || (b[1] >= 1.8 ? c.indexOf(a[0]) - c.indexOf(b[0]) : b[1] - a[1]))[0][0];
}
function build(s, i, line, data) {
  const root = el("scene", $("#scenes")), actors = el("layer" + (s.layout === "detail" && !s.shots?.some(x => x.footage) ? " clip" : ""), root), n = s.products.length; const shown = (s.shots ?? []).filter(x => !x.footage).map(x => photos[x.product + "/" + x.photo]), wide = n === 2 && shown.length > 1 && shown.every(f => f && !f.missing && f.box.w * f.w > f.box.h * f.h * 1.12); let sl = slots(s.layout, n, !!s.points?.length, wide ? "wide" : st.arr), low = st.arr === "low" && ["opening", "hero"].includes(s.layout) && !s.points?.length && !s.measure && !s.callouts?.length && !s.button && n < 4 ? 190 : 0, tall = n === 1 && s.measure && s.measure.axis !== "width", dur = line.speechEnd - line.start, sc = { s, line, root, i };
  if (tall) sl[0] = { ...sl[0], x: sl[0].x - 95, w: Math.min(sl[0].w, 640) };
  if (low) sl = sl.map(b => ({ ...b, base: b.base - low, ...(b.tag ? { tag: { ...b.tag, y: b.tag.y - low } } : {}) }));
  const nm = id => ep.products.find(p => p.id === id).name;
  const need = s.shots?.filter(x => !x.footage).map(x => photos[x.product + "/" + x.photo]).filter(f => !f.missing) ?? [], weak = need.some(f => f.contrast < 1.6), pc = weak ? plateColor(need.map(f => f.edge)) : null;
  if (weak) report.plates.push(s.id);
  sc.actors = s.products.map((pid, k) => {
    const p = ep.products.find(x => x.id === pid), box = { ...sl[k] }, z = (st.scale ?? 1), shots = (s.shots ?? []).filter(x => x.product === pid), a = { pid, box, k, shots: [] };
    box.w *= z; box.h *= z * (n > 1 ? p.size ?? 1 : 1);
    if (pc && s.layout !== "detail") a.plate = el("plate", actors, "", `width:${sl[k].w * .97}px;height:${sl[k].h * 1.02}px;background:rgb(${pc});${st.plate}`);
    else if (pc) a.plate = el("plate", actors, "", `width:1080px;height:800px;background:rgb(${pc})`), a.wide = true;
    a.shade = el("shade", actors);
    shots.forEach((x, q) => {
      const at = x.at ? phraseAt(line, x.at, line.start + dur * q / shots.length) : line.start + dur * q / shots.length;
      if (x.footage) { const f = data.footage[pid + "/" + x.footage], im = document.createElement("img"); im.className = "foot"; actors.append(im); a.shots.push({ x, at, film: f, im }); return; }
      const f = photos[pid + "/" + x.photo], g = place(f, box.w, box.h), d = el("actor", actors, f.missing ? `<div class="slot" style="width:${g.bw}px;height:${g.bh}px;left:${-g.bw / 2}px;top:${-g.bh}px"><b>${esc(p.name)}</b>Foto ${x.photo}<br>${esc(f.label.role ?? "")}<br><small>belum ada</small></div>` : `<img src="${f.src}" style="width:${g.w}px;height:${g.h}px;left:${-g.ox}px;top:${-g.oy}px">`);
      a.shots.push({ x, at, f, g, d, focus: x.focus ? local(g, x.focus) : { x: 0, y: -g.bh / 2 } });
    });
    return a;
  });
  // Judul
  const T = esc(s.title), headN = n === 1 && !["opening", "closing", "cta", "transition"].includes(s.layout) ? nm(s.products[0]) : "", eb = esc(s.eyebrow ?? headN), step = st.steps && ["hero", "detail", "feature"].includes(s.layout) ? `<div style="height:7px;background:var(--accent);margin-top:14px;width:${(i + 1) / ep.scenes.length * 100}%"></div>` : "";
  if (T || eb) {
    let inner = T; const w = T.split(" "); if (st.lastWord && w.length > 1) { const m = w.splice(-Math.min(2, w.length - 1)).join(" "); inner = `${w.join(" ")} <span style="${st.lastWord}">${m}</span>`; }
    const room = 226 - (eb ? 62 : 0) - (s.body ? 54 : 0), size = T ? fit(inner, st.title, st.spanBox ? 740 : 780, room, s.layout === "opening" ? st.size[0] : st.size[0] * .9, st.size[1], `adegan ${s.id} judul`) : 40;
    const ebh = eb ? `<div class="e"><span style="display:inline-block;${st.eyebrow};${st.rules ? "margin-inline:14px" : ""}">${st.steps ? String(i + 1).padStart(2, "0") + " / " : ""}${eb}</span></div>` : "";
    const span = st.spanBox ? `<span style="${st.spanBox}">${inner}</span>` : st.marker ? `<span class="mk">${inner}</span>` : inner;
    sc.head = el("head", root, ebh + (T ? `<div class="m" style="overflow:${st.text === "mask" ? "hidden" : "visible"};padding:0 14px 22px;margin:0 -14px -20px"><div class="t" style="${st.title};font-size:${size}px">${span}</div></div>` : "") + (s.body ? `<div class="b"><div style="${st.body}">${esc(s.body)}</div></div>` : "") + (st.underline ? `<div class="u" style="height:5px;width:240px;margin:12px auto 0;background:var(--accent);transform-origin:0 50%"></div>` : "") + step, `top:${low ? (n > 1 ? 1050 : 1010) : st.top}px;text-align:${st.align};max-height:262px`);
    sc.parts = ["e", "m", "b"].map(c => sc.head.querySelector("." + c)).filter(Boolean); sc.under = sc.head.querySelector(".u"); sc.mark = sc.head.querySelector(".mk");
  }
  // Nama dan poin
  const pts = s.points ?? [], when = (p, k) => phraseAt(line, p.at, line.start + dur * (.1 + .72 * k / Math.max(1, pts.length)));
  sc.points = [];
  if (n > 1 && s.layout !== "transition") {
    const names = s.products.map(nm), wide = Math.min(...sl.map(x => x.tag.w)), size = Math.min(...names.map(x => fit(esc(x), st.tag, wide - 8, 46 + (n > 2 ? 40 : 0), 44, 28, `adegan ${s.id} nama ${x}`)));
    sc.actors.forEach((a, k) => { const g = sl[k].tag, l = g.left; a.tag = el("tag", root, `<div style="${st.tag};font-size:${size}px;white-space:normal;line-height:1.05;text-wrap:balance">${esc(names[k])}</div>`, `width:${g.w}px;left:${g.x}px;top:${g.y}px;text-align:${l ? "left" : "center"}`); a.tagH = a.tag.offsetHeight; });
    const hTag = Math.max(...sc.actors.map(a => a.tagH));
    if (pts.length) {
      const per = Object.fromEntries(s.products.map(p => [p, pts.filter(x => x.product === p)])), html = p => (p.label ? `<div style="font-size:.66em;opacity:.8;font-family:Jakarta;font-weight:700;font-style:normal;letter-spacing:.02em">${esc(p.label)}</div>` : "") + esc(p.text), most = Math.max(...Object.values(per).map(x => x.length)), H = n === 4 ? 230 - hTag : (Y1 + 10 - (sl[0].tag.y + hTag + 12)), size2 = Math.min(...pts.map(p => fit(html(p), st.point, sl[0].tag.w - 8, H / most - 8, 48, 29, `adegan ${s.id} poin "${spoken(p.text)}"`)));
      pts.forEach((p, k) => { const a = s.products.indexOf(p.product), g = sl[a].tag, row = per[p.product].indexOf(p); sc.points.push({ p, at: when(p, k), a, d: el("pts", root, `<div style="${st.point};font-size:${size2}px;text-wrap:balance;${g.left ? "text-align:left" : ""}">${html(p)}</div>`, `width:${g.w - 8}px;left:${g.x + 4}px;top:${g.y + hTag + 12 + row * H / most}px;text-align:${g.left || /text-align:left/.test(st.point) ? "left" : "center"}`) }); });
    }
  } else if (pts.length) {
    const row = pts.length <= 2 && pts.every(p => spoken(p.text).length < 20), H = row ? 180 : 190 / pts.length, w = row ? 780 / pts.length - 24 : 780, size = Math.min(...pts.map(p => fit(esc(p.text), st.point, w, H - 10, 52, 32, `adegan ${s.id} poin`)));
    pts.forEach((p, k) => sc.points.push({ p, at: when(p, k), a: 0, d: el("pts", root, `<div style="${st.point};font-size:${size}px;text-wrap:balance">${esc(p.text)}</div>`, `width:${w}px;left:${row ? 135 + k * 780 / pts.length + 12 : 135}px;top:${row ? 990 : 984 + k * H}px;text-align:${/text-align:left/.test(st.point) || st.align === "left" ? "left" : "center"}`) }));
  }
  // Penunjuk fitur dan ukuran
  sc.over = document.createElementNS("http://www.w3.org/2000/svg", "svg"); sc.over.setAttribute("class", "over"); root.append(sc.over);
  sc.calls = (s.callouts ?? []).map((c, k, arr) => ({ c, k, at: phraseAt(line, c.at, line.start + dur * (.28 + .4 * k / arr.length)), d: el("tag", root, `<div style="${st.call}">${esc(c.text)}</div>`) }));
  if (s.measure) sc.measure = { m: s.measure, at: phraseAt(line, s.measure.at, line.start + dur * .25), d: el("tag", root, `<div style="${st.call}">${esc(s.measure.label)}</div>`) };
  if (s.button) { const arrow = ep.platform === "shopee" ? `<svg viewBox="0 0 24 24" fill="none"><path d="M19 5 5 19M5 7v12h12" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>` : ""; sc.cta = el("cta", root, `${arrow}<span>${esc(s.button)}</span>`, st.cta); const sp = sc.cta.querySelector("span"); let z = parseFloat(getComputedStyle(sc.cta).fontSize); while (sp.offsetWidth > 680 && z > 28) sc.cta.style.fontSize = (z -= 2) + "px"; if (sp.offsetWidth > 690) report.issues.push(`adegan ${s.id}: tombol tidak muat`); }
  return sc;
}
let caps;
function buildCaps() {
  caps = tl.scenes.flatMap(l => l.chunks.map((c, i) => { const html = c.words.map(w => `<span>${esc(w.text)}</span>`).join(" "), d = el("c", $("#caps"), `<div style="${st.cap}">${html}</div>`), size = fit(html, st.cap, 770, 122, parseInt(st.cap.match(/(\d+)px/)[1]), 40, "subtitle"); d.firstChild.style.fontSize = size + "px"; return { d, from: c.start, to: l.chunks[i + 1]?.start ?? Math.min(c.end + .35, l.end), words: c.words, sp: [...d.querySelectorAll("span")] }; }));
}

function shotState(a, sc, t) { let q = 0; a.shots.forEach((x, i) => { if (t >= x.at - .02) q = i; }); const x = a.shots[q], next = a.shots[q + 1]?.at ?? sc.line.end; return { q, x, lt: t - (q ? x.at : sc.line.start), p: clamp((t - x.at) / Math.max(.4, next - x.at)) }; }
/** Posisi, perbesaran, dan masker satu foto pada waktu t. Tidak ada putaran 3D dan tidak ada perubahan bentuk. */
function pose(sc, a, sh, t, active) {
  const { x, g, focus } = sh.x, m = x.motion, n = sc.s.products.length, B = a.box, first = sc.i === 0, lt = sh.lt + (first ? .34 : 0) - (sh.q || first ? 0 : a.k * .1) + (first || sh.q ? 0 : st.cut === "cut" ? .3 : st.cut === "cover" ? .2 : 0), E = first ? { ...st.enter, f: Math.max(1.5, st.enter.f), d: Math.max(9, st.enter.d) } : st.enter, dir = x.dir === "left" || (a.k % 2 === 1 && n === 2) ? -1 : 1;
  let z = 1, dx = 0, dy = 0, r = 0, sx = 1, sy = 1, blur = 0, o = 1, clip = "", px = 0, q = focus;
  const enter = m === "match-cut" || (sh.q && m !== "slide" && m !== "rise") ? 1 : spring(lt, E.f, E.d);
  if (!["reveal", "hold", "match-cut", "split"].includes(m)) { const ex = m === "rise" ? 0 : m === "slide" ? Math.max(200, E.x) : E.x, ey = m === "rise" ? (first ? 90 : 150) : E.y; dx = ex * dir * (1 - enter); dy = ey * (1 - enter); r = E.r * dir * (1 - enter); z *= mix(E.s, 1, enter); o = clamp(lt / .14); }
  // Di pembuka, setiap produk menyapa bergantian supaya layar tidak diam sebelum adegan kedua.
  if (first && n > 1) { const u = (t - 1.15 - a.k * .36) / .5; if (u > 0 && u < 1) { const v = Math.sin(Math.PI * u) ** 2; z *= 1 + .09 * v; dy -= 16 * v; } }
  const p = out(sh.p), big = n === 1 ? 1 : .5;
  if (m === "push-in") z *= mix(.97, 1 + .1 * big, p); else if (m === "pull-out") z *= mix(1 + .14 * big, 1, p); else if (m === "pan") { px = mix(46, -46, ease(sh.p)) * big * dir; z *= 1 + .05 * big; } else if (m === "rise" || m === "slide") z *= mix(.98, 1 + .06 * big, p);
  else if (m === "reveal") { const k = ease(lt / .7); clip = x.dir === "up" ? `inset(${(1 - k) * 100}% -20% -10% -20%)` : `inset(-20% ${(1 - k) * 100}% -10% -10%)`; z *= mix(1.05, 1, out(lt / 1.2)); }
  else if (m === "parallax") { px = Math.sin(sh.p * Math.PI - Math.PI / 2) * 34 * dir; z *= mix(1, 1.06, p); }
  else if (m === "match-cut") z *= 1 + .05 * Math.exp(-7 * Math.max(0, lt)); else if (m === "bounce") { const k = Math.exp(-6 * Math.max(0, lt - .05)) * Math.sin(Math.max(0, lt - .05) * 20) * .05; sy = 1 - k; sx = 1 + k; }
  else if (m === "split") { const k = .35 + .65 * ease(lt / .3); clip = a.k % 2 ? `inset(-20% ${(1 - k) * 100}% -10% -20%)` : `inset(-20% -20% -10% ${(1 - k) * 100}%)`; z *= mix(1, 1.04, p); }
  // Titik fokus dibawa ke tengah saat detail diperbesar.
  let P = { x: B.x + q.x, y: B.base + q.y };
  if (m === "detail-zoom") { const k = ease((lt - .15) / .9), Z = clamp(x.zoom ?? 1.7, 1.1, n === 1 ? 2.4 : 1.35), c = n === 1 ? { x: CX, y: (Y0 + Y1) / 2 } : P; z *= mix(1, Z, k) * mix(1, 1.04, p); P = { x: mix(P.x, c.x, k * .85), y: mix(P.y, c.y, k * .85) }; }
  else if (n > 1) { q = { x: 0, y: 0 }; P = { x: B.x, y: B.base }; } else if (!x.focus) { q = { x: 0, y: -g.bh / 2 }; P = { x: B.x, y: B.base - g.bh / 2 }; }
  if (active !== null) { const k = active; z *= mix(.93, 1.03, k); if (m === "rack-focus") blur = mix(2.5, 0, k); o *= mix(.8, 1, k); }
  return { x: P.x + dx + px, y: P.y + dy, q, z, r, sx, sy, blur, o, clip, enter };
}
const toScreen = (T, l) => ({ x: T.x + (l.x - T.q.x) * T.z, y: T.y + (l.y - T.q.y) * T.z });

function drawScene(sc, t, vis, off) {
  show(sc.root, vis); if (vis <= .003) return; const { s, line } = sc, lt = t - line.start + (sc.i ? (st.cut === "cut" ? .3 : st.cut === "cover" ? .2 : 0) : .6), n = s.products.length;
  sc.root.style.transform = off.x || off.y ? `translate(${off.x}px,${off.y}px) scale(${off.s ?? 1})` : ""; sc.root.style.filter = off.blur ? `blur(${off.blur}px)` : "";
  // Produk yang sedang dibahas menjadi fokus. Yang lain meredup sebentar, bukan disembunyikan.
  const focusOn = n > 1 && sc.points.length && ["compare", "recommend", "feature"].includes(s.layout) ? sc.points : null; let cur = -1, was = -1, since = 0; focusOn?.forEach(p => { if (t >= p.at && cur !== p.a) { was = cur; cur = p.a; since = p.at; } });
  const lastAt = focusOn?.at(-1)?.at ?? 0, restAt = Math.max(lastAt + .45, Math.min(lastAt + 1.1, line.end - 1)), rest = focusOn && t > restAt ? ease((t - restAt) / .3) : 0, state = {}; sc.state = state;
  sc.actors.forEach((a, k) => {
    if (!a.shots.length) return; const sh = shotState(a, sc, t); let active = null; if (cur >= 0) active = mix(mix(was < 0 || was === k ? 1 : 0, cur === k ? 1 : 0, ease((t - since) / .3)), 1, rest);
    let slide = 0, fade = 1; if (s.layout === "transition") { const m = ease((t - line.start) / Math.max(.4, line.end - line.start)); slide = k === 0 ? -760 * m : 760 * (1 - m); fade = k < 2 ? 1 : 0; a.box.x = CX; a.box.w = 700; }
    a.shots.forEach((x, q) => { if (x.film) { const on = q === sh.q; x.im.style.display = on ? "" : "none"; if (on) x.frame = Math.min(x.film.frames, Math.max(0, Math.floor((t - x.at + (x.x.start ?? 0)) * 30))) + 1; x.im.style.transform = `translateY(${st.film?.y ?? 0}px) scale(${(st.film?.scale ?? 1)})`; } else if (q !== sh.q) x.d.style.visibility = "hidden"; });
    if (sh.x.film) { a.shade.style.visibility = "hidden"; if (a.plate) a.plate.style.visibility = "hidden"; return; }
    const T = pose(sc, a, sh, t, active); T.x += slide; T.o *= fade; state[k] = { T, sh }; const d = sh.x.d; d.style.visibility = T.o > .003 && vis > .003 ? "visible" : "hidden"; d.style.opacity = T.o;
    d.style.transform = `translate(${T.x}px,${T.y}px) rotate(${T.r}deg) scale(${T.z * T.sx},${T.z * T.sy}) translate(${-T.q.x}px,${-T.q.y}px)`; const im = d.firstChild; im.style.filter = T.blur > .2 ? `blur(${T.blur / T.z}px)` : ""; im.style.clipPath = T.clip;
    const base = toScreen(T, { x: 0, y: 0 }), shadeOn = !sh.x.f.missing && !sh.x.f.shadow && s.layout !== "detail" ? .7 * T.o : 0, W = sh.x.g.bw * T.z * .92; a.shade.style.cssText += `;width:${W}px;height:${W * .13}px;transform:translate(${base.x - W / 2}px,${base.y - W * .075}px)`; show(a.shade, shadeOn * vis);
    if (a.plate) { const b = a.box, w = a.wide ? 1080 : Math.min(b.w * .97, n === 1 ? Math.max(sh.x.g.bw * 1.25, b.w * .62) : 1e4), h = a.wide ? 800 : Math.min(b.h, Math.max(...sc.actors.map(q => Math.min(q.box.h, q.shots[0]?.g?.bh ?? 0)))) * 1.07, e = clamp(T.enter); a.plate.style.width = w + "px"; a.plate.style.height = h + "px"; a.plate.style.transform = `translate(${a.wide ? 0 : b.x + slide - w / 2}px,${a.wide ? 455 : b.base - h + 16}px) rotate(${n > 2 || a.wide ? 0 : st.tilt ?? 0}deg) scale(${mix(.9, 1, e)})`; show(a.plate, clamp(lt / .2) * fade * mix(active ?? 1, 1, .8)); }
    if (a.tag) { const e = out((lt - .12 - k * .08) / .35); show(a.tag, e * mix(.86, 1, active ?? 1)); a.tag.style.transform = `translateY(${(1 - e) * 14}px)`; }
  });
  sc.parts?.forEach((p, k) => {
    const q = lt - .02 - k * .08, e = out(q / .4); let c = "", o = clamp(q / .16), f = "";
    if (st.text === "mask") c = `translateY(${(1 - e) * 80}px)`; else if (st.text === "pop") c = `scale(${mix(.8, 1, spring(q, 2.2, 10))})`; else if (st.text === "blur") { c = `translateY(${(1 - e) * 30}px)`; f = e < .98 ? `blur(${(1 - e) * 9}px)` : ""; } else if (st.text === "slow") { o = ease(q / .7); } else c = `translateY(${(1 - e) * 24}px)`;
    const d = p.firstChild; d.style.translate = ""; p.style.transform = st.text === "mask" && k === 1 ? "" : c; if (st.text === "mask" && p.classList.contains("m")) d.style.transform = c; p.style.opacity = o; p.style.filter = f;
  });
  if (sc.under) sc.under.style.transform = `scaleX(${out((lt - .3) / .6)})`;
  if (sc.mark) { const k = out((lt - .25) / .5) * 100; sc.mark.style.background = `linear-gradient(90deg,color-mix(in srgb,var(--accent) 24%,transparent) ${k}%,transparent ${k}%) 0 78%/100% 34% no-repeat`; }
  sc.points.forEach(p => { const q = t - p.at + .06, e = spring(q, 1.4, 8); const dim = cur >= 0 && cur !== p.a ? mix(.86, 1, rest) : 1; show(p.d, clamp(q / .14) * dim); p.d.style.transform = `translateY(${(1 - e) * 26}px)`; });
  // Lingkaran, garis penunjuk, dan ukuran menempel pada titik foto yang sama.
  let svg = ""; const A = "var(--accent)";
  sc.calls.forEach(c => {
    const k = Math.max(0, s.products.indexOf(c.c.product ?? s.products[0])), w = state[k]; if (!w) return show(c.d, 0); const q = t - c.at, e = out(q / .35); show(c.d, clamp(q / .15)); if (q <= 0) return;
    const f = c.c.focus ?? w.sh.x.x.focus, P = f ? toScreen(w.T, local(w.sh.x.g, f)) : { x: w.T.x, y: w.T.y }, W = c.d.offsetWidth, H = c.d.offsetHeight, top = P.y > (Y0 + Y1) / 2 + 10 || c.k % 2 === 1 && P.y > Y0 + 260, right = n === 1 ? (f ? f[0] <= .5 : true) : P.x > CX, X = clamp(n === 1 ? (right ? 915 - W : 135) : P.x - W / 2, 100, 950 - W), Y = n > 1 ? (top ? Y0 + 14 + c.k * 70 : Y1 - 78 - c.k * 70) : top ? Math.max(Y0 + 14 + c.k * 70, P.y - 235) : Math.min(Y1 - 78 - c.k * 70, P.y + 165);
    c.d.style.transform = `translate(${X}px,${Y + (1 - e) * 16}px)`; const L = { x: clamp(P.x, X + 26, X + W - 26), y: top ? Y + H + 4 : Y - 4 }, dash = `stroke-dasharray="1000" stroke-dashoffset="${1000 * (1 - out(q / .5))}"`, R = c.c.ring === false ? 10 : 50, ang = Math.atan2(L.y - P.y, L.x - P.x), Q = { x: P.x + Math.cos(ang) * (R + 6), y: P.y + Math.sin(ang) * (R + 6) }, len = Math.hypot(Q.x - L.x, Q.y - L.y);
    if (len > 20) svg += st.leader === "curve" || st.leader === "hand" ? `<path d="M${L.x} ${L.y} Q${L.x + (P.x - L.x) * .15 + (right ? 50 : -50)} ${(L.y + Q.y) / 2} ${Q.x} ${Q.y}" fill="none" stroke="${st.leader === "hand" ? A : "var(--ink)"}" stroke-width="${st.leader === "hand" ? 6 : 4}" stroke-linecap="round" ${dash}/>` : `<path d="M${L.x} ${L.y} L${Q.x} ${Q.y}" stroke="var(--ink)" stroke-width="4" stroke-linecap="round" ${dash}/>`;
    const rs = spring(q - .05, 1.7, 7); if (c.c.ring !== false) svg += `<circle cx="${P.x}" cy="${P.y}" r="${Math.max(0, R * rs)}" fill="none" stroke="var(--bg)" stroke-width="13"/><circle cx="${P.x}" cy="${P.y}" r="${Math.max(0, R * rs)}" fill="none" stroke="${st.dot ?? A}" stroke-width="7"/>`; else svg += `<circle cx="${P.x}" cy="${P.y}" r="9" fill="${st.dot ?? A}" stroke="var(--bg)" stroke-width="4"/>`;
  });
  if (sc.measure) { const w = state[Math.max(0, s.products.indexOf(sc.measure.m.product))], q = t - sc.measure.at, e = out(q / .7); show(sc.measure.d, clamp((q - .2) / .2)); if (w && q > 0) { const g = w.sh.x.g, a = toScreen(w.T, { x: g.bw / 2, y: 0 }), b = toScreen(w.T, { x: g.bw / 2, y: -g.bh }), l = toScreen(w.T, { x: -g.bw / 2, y: 0 }), wd = sc.measure.d.offsetWidth; if (sc.measure.m.axis === "width") { const y = a.y + 26, m = (a.x + l.x) / 2, h = (a.x - l.x) / 2 * e; svg += `<path d="M${m - h} ${y}H${m + h}M${m - h} ${y - 14}v28M${m + h} ${y - 14}v28" stroke="${A}" stroke-width="6" stroke-linecap="round"/>`; sc.measure.d.style.transform = `translate(${clamp(m - wd / 2, 100, 950 - wd)}px,${Math.min(y + 18, 1210)}px)`; } else { const aa = sc.actors[Math.max(0, s.products.indexOf(sc.measure.m.product))], x = Math.min(Math.max(a.x, aa.plate ? aa.box.x + aa.plate.offsetWidth / 2 : 0) + 34, 930); svg += `<path d="M${x} ${a.y}V${mix(a.y, b.y, e)}M${x - 14} ${a.y}h28M${x - 14} ${mix(a.y, b.y, e)}h28" stroke="${A}" stroke-width="6" stroke-linecap="round"/>`; sc.measure.d.style.transform = `translate(${clamp(x + 18, 100, 960 - wd)}px,${(a.y + b.y) / 2 - 30}px)`; } } }
  sc.over.innerHTML = svg;
  if (sc.cta) { const e = spring(lt - .15, 1.7, 7.5); show(sc.cta, clamp((lt - .15) / .15)); sc.cta.style.transform = `scale(${mix(.8, 1, e) * (1 + (lt > 1 ? Math.sin(lt * 6) * .012 : 0))})`; const a = sc.cta.querySelector("svg"); if (a) a.style.transform = `translate(${-Math.abs(Math.sin(t * 4.4)) * 7}px,${Math.abs(Math.sin(t * 4.4)) * 7}px)`; }
}
window.draw = async t => {
  const i = Math.max(0, S.findLastIndex(s => t >= s.line.start)), cur = S[i], lt = t - cur.line.start, p = i && st.wt ? clamp(lt / st.wt) : 1, words = (ep.products.map(x => esc(x.name)).join("  •  ") + "  •  ").repeat(5);
  $("#bg").innerHTML = st.decor(t, { words });
  const layer = cur.s.shots?.some(x => x.motion === "parallax") ? Math.sin(lt * .9) * -26 : 0; $("#bg").style.transform = layer ? `translateX(${layer}px) scale(1.06)` : "";
  S.forEach((s, k) => {
    if (s.head && k === i) s.head.style.opacity = st.cut === "fade" && i ? clamp((p - .3) * 2) : 1;
    if (k === i) { const q = out(p), off = { x: 0, y: 0 }; let v = 1; if (p < 1) { if (st.cut === "swipe") off.x = 420 * (1 - q); else if (st.cut === "whip") { off.x = 760 * (1 - q); off.blur = (1 - q) * 14; } else if (st.cut === "up") off.y = 260 * (1 - q); if (st.cut === "fade") v = ease(p); else if (!["cover", "cut"].includes(st.cut)) v = clamp(.35 + p * 3); } drawScene(s, t, v, off); }
    else if (k === i - 1 && p < 1 && !["cover", "cut"].includes(st.cut)) { const q = out(p); if (s.head) s.head.style.opacity = clamp(1 - p * 3.4); drawScene(s, s.line.end, st.cut === "fade" ? 1 - ease(p) : clamp(1.55 - q * 1.55), st.cut === "swipe" ? { x: -420 * q, y: 0, s: 1 - .06 * q } : st.cut === "whip" ? { x: -900 * q, y: 0, blur: q * 14 } : st.cut === "up" ? { x: 0, y: -260 * q } : { x: 0, y: 0 }); }
    else show(s.root, 0);
  });
  // Sapuan menutup sebelum potongan dan membuka sesudahnya, jadi pergantian adegan tidak pernah berkedip.
  const nx = S[i + 1]?.line.start, hw = st.wt / 2, wp = i && lt < hw ? .5 + lt / st.wt : nx && t > nx - hw ? (t - nx + hw) / st.wt : 1; $("#wipe").innerHTML = st.wipe && wp < 1 ? st.wipe(wp) : "";
  caps.forEach(c => { const on = t >= c.from && t < c.to; show(c.d, on ? 1 : 0); if (on) c.sp.forEach((x, k) => { x.style.color = t >= c.words[k].start && t < (c.words[k + 1]?.start ?? c.words[k].end + .1) ? pal.accent : pal.ink; }); });
  const film = S.flatMap(s => s.actors.flatMap(a => a.shots)).filter(x => x.film && x.im.style.display !== "none" && x.frame && x.im.closest(".scene").style.visibility !== "hidden");
  await Promise.all(film.map(async x => { const u = x.film.url + String(x.frame).padStart(5, "0") + ".jpg"; if (x.im.dataset.u !== u) { x.im.dataset.u = u; x.im.src = u; await x.im.decode().catch(() => { throw Error("Frame rekaman tidak ada: " + u); }); } }));
};
/** Periksa area aman, tumpang tindih, dan ukuran huruf pada saat ini. */
window.audit = () => {
  const out = [], vis = d => d && getComputedStyle(d).visibility !== "hidden" && Number(getComputedStyle(d).opacity) > .5 && Number(getComputedStyle(d.closest(".scene") ?? d).opacity) > .9 && (d.closest(".scene")?.style.visibility ?? "visible") !== "hidden", tx = [];
  const add = (n, d) => { if (!vis(d) || d.closest(".scene")?.style.transform) return; // adegan yang masih bergeser masuk dilewati
     const r = document.createRange(); r.selectNodeContents(d); const b = r.getBoundingClientRect(); if (b.width) tx.push({ n, x0: b.left, x1: b.right, y0: b.top, y1: b.bottom, fs: Math.min(...[...d.querySelectorAll("*"), d].filter(e => [...e.childNodes].some(c => c.nodeType === 3 && c.data.trim())).map(e => parseFloat(getComputedStyle(e).fontSize))) }); };
  S.forEach(s => { add("judul", s.head); s.actors.forEach(a => add("nama " + a.pid, a.tag)); s.points.forEach((p, i) => add("poin " + (i + 1), p.d)); s.calls.forEach(c => add("penunjuk", c.d)); add("ukuran", s.measure?.d); add("tombol", s.cta); }); caps.forEach(c => add("subtitle", c.d));
  for (const a of tx) { if (a.x0 < 78 || a.x1 > 985 || a.y0 < 150 || a.y1 > 1430) out.push(`${a.n} keluar area aman (${Math.round(a.x0)},${Math.round(a.y0)} sampai ${Math.round(a.x1)},${Math.round(a.y1)})`); if (a.fs < 19) out.push(`${a.n} terlalu kecil (${a.fs}px)`); }
  for (let i = 0; i < tx.length; i++) for (let j = i + 1; j < tx.length; j++) { const a = tx[i], b = tx[j], w = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), h = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0); if (w > 6 && h > 6) out.push(`${a.n} menabrak ${b.n}`); }
  // Produk dan alas juga diperiksa, bukan hanya teks. Close-up memang sengaja memenuhi layar.
  for (const s of S) if (s.root.style.visibility !== "hidden" && Number(s.root.style.opacity) > .9 && s.s.layout !== "detail" && s.s.layout !== "transition") {
    const B = s.actors.map((a, k) => { const w = s.state?.[k]; if (!w || w.T.o < .5) return null; const g = w.sh.x.g, p = toScreen(w.T, { x: -g.bw / 2, y: -g.bh }), q = toScreen(w.T, { x: g.bw / 2, y: 0 }); return { n: a.pid, x0: p.x, x1: q.x, y0: p.y, y1: q.y, zoom: w.sh.x.x.motion === "detail-zoom" }; }).filter(b => b && !b.zoom), P = s.actors.filter(a => a.plate && !a.wide && !/blur/.test(st.plate)).map(a => { const r = a.plate.getBoundingClientRect(); return { n: "alas " + a.pid, x0: r.left, x1: r.right, y0: r.top, y1: r.bottom }; }), hit = (a, b, m) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > m && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > m;
    for (const T of tx) if (T.n === "judul") for (const b of [...B, ...P]) if (hit(T, b, 10)) out.push(`${b.n} menutupi judul`);
    for (const T of tx) if (/^(nama|poin|tombol|subtitle)/.test(T.n)) for (const b of B) if (hit(T, b, 14)) out.push(`${b.n} menutupi ${T.n}`);
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) if (hit(P[i], P[j], 6)) out.push(`${P[i].n} bertumpuk dengan ${P[j].n}`);
  }
  return out;
};
window.engineReady = true;

/* ---------- Format belah: dua panel tetap di kiri dan kanan. Sisi yang dibahas melebar dan bergerak, lalu gantian. ---------- */
const PY0 = 408, PY1 = 1236, base0 = { prepare: window.prepare, draw: window.draw, audit: window.audit }; let B2 = null;
const isSplit = () => ep.format === "split" && ep.products.length === 2;
function buildSplit() {
  report.issues.length = 0; $("#scenes").style.display = "none"; $("#wipe").style.display = "none"; const root = el("scene", $("#stage")); $("#stage").insertBefore(root, $("#caps"));
  const bg = hex(pal.bg), tone = [blend(bg, [255, 255, 255], .62), blend(bg, hex(pal.accent), .3)], ids = ep.products.map(p => p.id);
  B2 = { root, ids, ev: [], heads: [], pts: [], sides: [] };
  ep.scenes.forEach((s, i) => {
    const l = tl.scenes[i], d = l.speechEnd - l.start, add = (t, k) => B2.ev.push({ t, k });
    if (s.products.length === 1) add(l.start, ids.indexOf(s.products[0]));
    else { add(l.start, -1); const p = (s.points ?? []).map(x => ({ x, t: phraseAt(l, x.at, l.start + d * .1) })).sort((a, b) => a.t - b.t); if (p.length > 1) { p.forEach(q => add(Math.max(q.t - .12, l.start + .02), ids.indexOf(q.x.product))); add(Math.max(p.at(-1).t + .9, l.end - 1), -1); } else if (i === 0) { add(l.start + d * .2, 0); add(l.start + d * .5, 1); add(l.start + d * .8, -1); } }
    const T = s.title, old = B2.heads.at(-1); if (!old || old.T !== T) B2.heads.push({ T, t: l.start, s });
    (s.points ?? []).forEach((p, k) => B2.pts.push({ p, k: ids.indexOf(p.product), from: phraseAt(l, p.at, l.start + .3), to: tl.scenes[i].end }));
    (s.button ? [s] : []).forEach(() => { B2.cta = { d: el("cta", root, `<span>${esc(s.button)}</span>`, st.cta + ";z-index:3;top:1108px"), t: l.start }; });
  });
  B2.ev.sort((a, b) => a.t - b.t);
  ids.forEach((id, k) => {
    const p = el("panel", root, "", `position:absolute;overflow:hidden;top:${PY0}px;height:${PY1 - PY0}px;background:rgb(${tone[k]});border-radius:${k ? "44px 0 0 44px" : "0 44px 44px 0"}`), shots = [];
    ep.scenes.forEach((s, i) => (s.shots ?? []).filter(x => x.product === id && x.photo).forEach(x => { const l = tl.scenes[i], f = photos[id + "/" + x.photo], t = x.at ? phraseAt(l, x.at, l.start) : (() => { let j = i; while (j && ep.scenes[j - 1].title === s.title) j--; return tl.scenes[j].start; })(); if (shots.at(-1)?.x.photo === x.photo) return; if (!f.missing && ratio(f.edge, tone[k]) < 1.35) report.plates.push(`${s.id}/${id}`); const g = place(f, 600, 470); shots.push({ x, f, g, t, d: el("actor", p, f.missing ? `<div class="slot" style="width:${g.bw}px;height:${g.bh}px;left:${-g.bw / 2}px;top:${-g.bh / 2}px"><b>Foto ${x.photo}</b><br>belum ada</div>` : `<img src="${f.src}" style="width:${g.w}px;height:${g.h}px;left:${-g.ox}px;top:${-(g.oy - g.bh / 2)}px">`) }); }));
    const nm = esc(ep.products[k].name), nz = fit(nm, st.tag, 330, 60, 50, 30, "nama " + id); B2.sides.push({ id, p, shots, name: el("tag", root, `<div style="${st.tag};font-size:${nz}px">${nm}</div>`, "width:345px;left:0;top:0;text-align:center;z-index:2") });
  });
  B2.heads.forEach(h => { let inner = esc(h.T); const w = inner.split(" "); if (st.lastWord && w.length > 1) { const m = w.splice(-Math.min(2, w.length - 1)).join(" "); inner = `${w.join(" ")} <span style="${st.lastWord}">${m}</span>`; } const z = fit(inner, st.title, 860, 170, st.size[0] * 1.12, st.size[1], `judul "${h.T}"`); h.d = el("head", root, `<div style="${st.title};font-size:${z}px;text-wrap:balance">${inner}</div>`, "top:0;left:110px;width:860px;text-align:center"); h.y = 272 - h.d.offsetHeight / 2; });
  B2.pts.forEach(q => { const z = fit(esc(q.p.text), st.title, 335, 128, 54, 34, `poin "${q.p.text}"`); q.d = el("pts", root, `<div style="${st.title};font-size:${z}px;text-align:center;text-wrap:balance">${esc(q.p.text)}</div>`, "width:345px;left:0;top:0;text-align:center"); });
}
/** Seberapa besar perhatian ke kiri: 1 kiri, -1 kanan, 0 seimbang. */
function focusAt(t) { const v = k => k === 0 ? 1 : k === 1 ? -1 : 0; let x = v(B2.ev[0].k); B2.ev.forEach(e => { if (t > e.t) x = mix(x, v(e.k), Math.min(1.04, spring(t - e.t, .7, 7.5))); }); return x; }
function drawSplit(t) {
  $("#bg").innerHTML = st.decor(t, { words: "" }); const F = focusAt(t), seam = 540 + 225 * F, both = 1 - Math.min(1, Math.abs(F)), first = B2.ev[0].t;
  const cta = B2.cta && t >= B2.cta.t - .1;
  B2.sides.forEach((a, k) => {
    const on = clamp(.5 + .5 * F * (k ? -1 : 1)), lit = Math.min(1, on * 2), pw = k ? 1080 - seam - 7 : seam - 7, x0 = k ? seam + 7 : 0; a.p.style.left = x0 + "px"; a.p.style.width = pw + "px";
    // Lompatan kecil setiap kali giliran sisi ini mulai, dan ayunan halus selama dibahas.
    let turn = -9; B2.ev.forEach(e => { if (e.t <= t && (e.k === k || e.k === -1)) turn = e.t; }); if (turn > t) turn = -9;
    const u = t - turn, hop = u < 1.25 ? Math.abs(Math.sin(Math.PI * u / .42)) * Math.exp(-2.4 * u) * 78 : 0, sway = Math.sin(t * 2.4) * mix(.45, 1, lit), rot = (k ? -1 : 1) * (u < 1.25 ? Math.sin(u * 15) * Math.exp(-3 * u) * 5 : 0) + (k ? -1 : 1) * sway * 1.3, squash = u < 1.25 ? Math.cos(2 * Math.PI * u / .42) * Math.exp(-3.4 * u) * .05 : 0;
    let q = 0; a.shots.forEach((x, i) => { if (t >= x.t - .02) q = i; });
    a.shots.forEach((x, i) => {
      const s = i === q ? 0 : i === q - 1 ? 1 : 9, age = t - a.shots[q].t; if (s === 9 || s === 1 && age > .4) { x.d.style.visibility = "hidden"; return; }
      const dir = k ? 1 : -1, enter = i === 0 && q === 0 ? 1 : spring(age, 1.5, 7.5), tw = Math.max(250, pw * .84), z0 = Math.min(tw / x.g.bw, (cta ? 400 : 452) / x.g.bh), nx = a.shots[q + 1]?.t ?? tl.total, grow = 1 + .07 * clamp(age / Math.max(1, nx - a.shots[q].t)) * lit; let z = z0 * grow, dx = s ? -dir * pw * 1.1 * ease(age / .3) : dir * pw * .9 * (1 - enter), fy = 0, fx = 0;
      if (!s && x.x.motion === "detail-zoom" && x.x.focus) { const e = ease((age - .9) / .8) * lit; z *= mix(1, x.x.zoom ?? 1.5, e); fx = -(x.x.focus[0] - .5) * x.g.bw * z * e; fy = -(x.x.focus[1] - .5) * x.g.bh * z * e; }
      x.d.style.visibility = "visible"; x.d.style.opacity = mix(.42, 1, lit); x.d.style.transform = `translate(${pw / 2 + dx + fx}px,${(cta ? 380 : 392) + fy - hop + sway * 5}px) rotate(${rot}deg) scale(${z * (1 + squash)},${z * (1 - squash)})`; x.d.firstChild.style.filter = lit < .98 ? `saturate(${mix(.25, 1, lit)})` : "";
    });
    const c = clamp(x0 + pw / 2, 78 + 172, 985 - 172), wide = clamp((pw - 380) / 120); show(a.name, wide * (t < first + .05 ? 1 : 1)); a.name.style.transform = `translate(${c - 172}px,${PY0 + 34}px)`;
    a.c = c; a.wide = wide; a.on = on;
  });
  B2.pts.forEach(q => { const a = B2.sides[q.k], e = t - q.from, o = t < q.to ? clamp(e / .12) * a.wide : 0; show(q.d, o); const z = mix(1, 1.32, clamp(a.on * 2 - 1)) * mix(.75, 1, spring(e, 1.9, 8)); q.d.style.transform = `translate(${a.c - 172}px,${PY0 + 660}px) scale(${z})`; });
  B2.heads.forEach((h, i) => { const nx = B2.heads[i + 1]?.t ?? 1e9, e = t - h.t + (i ? 0 : 1), o = t >= nx ? 1 - clamp((t - nx) / .14) : clamp((e - (i ? .12 : 0)) / .16); show(h.d, i === 0 || t >= h.t ? o : 0); h.d.style.transform = `translateY(${h.y + (1 - out((e - .1) / .4)) * 44}px)`; });
  if (B2.cta) { const e = t - B2.cta.t - .1; show(B2.cta.d, clamp(e / .15)); B2.cta.d.style.transform = `scale(${mix(.7, 1, spring(e, 1.7, 7.5)) * (1 + (e > 1 ? Math.sin(e * 6) * .015 : 0))})`; }
  caps.forEach(c => { const on = t >= c.from && t < c.to; show(c.d, on ? 1 : 0); if (on) c.sp.forEach((x, k) => { x.style.color = t >= c.words[k].start && t < (c.words[k + 1]?.start ?? c.words[k].end + .1) ? pal.accent : pal.ink; }); });
}
window.prepare = async d => { const r = await base0.prepare(d); if (isSplit()) buildSplit(); return r; };
window.draw = async t => isSplit() ? drawSplit(t) : base0.draw(t);
window.audit = () => {
  if (!isSplit()) return base0.audit(); const out = [], L = [...B2.heads.map(h => ["judul", h.d]), ...B2.sides.map(a => ["nama " + a.id, a.name]), ...B2.pts.map(p => ["poin", p.d]), ["tombol", B2.cta?.d], ...caps.map(c => ["subtitle", c.d])].filter(([, d]) => d && d.style.visibility !== "hidden" && Number(d.style.opacity) > .9).map(([n, d]) => { const r = document.createRange(); r.selectNodeContents(d); const b = r.getBoundingClientRect(); return { n, x0: b.left, x1: b.right, y0: b.top, y1: b.bottom }; });
  L.forEach((a, i) => { if (a.x0 < 78 || a.x1 > 1002 || a.y0 < 150 || a.y1 > 1430) out.push(`${a.n} keluar area aman`); L.slice(i + 1).forEach(b => { if (Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 6 && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 6) out.push(`${a.n} menabrak ${b.n}`); }); }); return out;
};
