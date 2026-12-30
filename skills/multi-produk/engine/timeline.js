// Garis waktu. Dipakai Node dan halaman animasi, jadi preview dan render selalu sama.
export const FPS = 30;
export const spoken = t => String(t ?? "").replace(/\[[^\]]*\]/g, " ").replace(/\s+/g, " ").trim();
export const estimate = t => Math.max(.9, spoken(t).length / 15.5 + .22);
const GAP = { opening: .16, recommend: .16, closing: .16, cta: 0 };
/** Bagi kata menjadi potongan subtitle 2-4 kata tanpa menyisakan satu kata sendirian. */
export function chunks(words, max = 24) {
  const len = x => x.map(k => k.text).join(" ").length, clauses = []; let g = [];
  words.forEach((k, i) => { g.push(k); if (/[.!?…]["”]?$/.test(k.text) || (/[,;:]$/.test(k.text) && g.length >= 3 && words.length - i > 3)) { clauses.push(g); g = []; } });
  if (g.length) clauses.push(g);
  return clauses.flatMap(c => { const n = Math.ceil(len(c) / max), goal = len(c) / n, out = [[]]; c.forEach(w => { const z = out.at(-1); if (z.length && out.length < n && len([...z, w]) > goal + w.text.length * .45) out.push([w]); else z.push(w); }); return out; })
    .map(x => ({ start: x[0].start, end: x.at(-1).end, words: x }));
}
export function timeline(ep, lines = {}) {
  let t = .1; const scenes = ep.scenes.map(s => {
    const start = t, say = spoken(s.say), v = say ? lines?.[s.id] : null, d = say ? v?.duration ?? estimate(say) : Math.max(.5, Math.min(1.4, s.hold ?? .8));
    let words = say && v?.words?.length ? v.words.map(k => ({ text: k.text, start: start + k.start, end: start + k.end })) : [];
    if (say && !words.length) { const w = say.split(" "), sum = w.reduce((n, x) => n + x.length + 1.5, 0); let c = start + .04; words = w.map(x => { const z = (x.length + 1.5) / sum * (d - .1), k = { text: x, start: c, end: c + z }; c += z; return k; }); }
    t = start + d + (say ? GAP[s.layout] ?? .1 : 0);
    return { id: s.id, layout: s.layout, start, speechEnd: start + d, end: t, words, chunks: words.length ? chunks(words) : [], estimated: !!say && v?.timing !== "word" };
  });
  const total = Math.ceil((t + .9) * FPS) / FPS; scenes.at(-1).end = total; scenes[0].start = Math.min(scenes[0].start, .1);
  return { fps: FPS, total, frames: Math.round(total * FPS), scenes };
}
/** Waktu saat sebuah frasa mulai diucapkan di dalam adegan. */
export function phraseAt(line, phrase, fallback) {
  if (!phrase) return fallback; const norm = x => x.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, "").trim(), want = norm(phrase).split(/\s+/), have = line.words.map(w => norm(w.text));
  for (let i = 0; i + want.length <= have.length; i++) if (want.every((w, k) => k === want.length - 1 ? have[i + k].startsWith(w) : have[i + k] === w)) return line.words[i].start;
  return fallback;
}
/** Bunyi mengikuti kejadian di layar, tidak lebih dari yang diperlukan. */
export function sounds(ep, tl) {
  const out = []; tl.scenes.forEach((l, i) => {
    const s = ep.scenes[i], before = ep.scenes[i - 1];
    if (i) { const swap = JSON.stringify(before.products) !== JSON.stringify(s.products); out.push({ t: l.start, name: s.layout === "cta" ? "chime" : swap ? "swap" : "whoosh" }); } else out.push({ t: .05, name: "reveal" });
    (s.callouts ?? []).slice(0, 1).forEach(c => out.push({ t: phraseAt(l, c.at, l.start + (l.speechEnd - l.start) * .35), name: "tick" }));
    (s.points ?? []).forEach((p, k, a) => { if (s.layout !== "cta") out.push({ t: phraseAt(l, p.at, l.start + (l.speechEnd - l.start) * (.12 + .7 * k / a.length)), name: "pop" }); });
  });
  return out.filter((x, i, a) => !a.slice(0, i).some(y => Math.abs(y.t - x.t) < .12));
}
