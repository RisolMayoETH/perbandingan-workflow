// Timbi: maskot asli berkepala timbangan dapur. Semua gerak dihitung dari parameter, tanpa keadaan tersimpan.
// Titik (0,0) ada di antara kedua kaki. Bahu di y = -385.
export const BAHU = -385, LENGAN = 304;
export const tangan = (miring, sisi) => {
  const r = miring * Math.PI / 180, s = sisi === "a" ? -1 : 1;
  return { x: s * LENGAN * Math.cos(r), y: BAHU + s * LENGAN * Math.sin(r) };
};
const mix = (a, b, k) => a + (b - a) * k;
const MUKA = {
  netral: { alis: 0, naik: 0, mata: 1, mulut: 10 },
  senang: { alis: -4, naik: 6, mata: 1, mulut: 26 },
  mikir: { alis: -7, naik: 5, mata: .95, mulut: -8, angkat: 15 },
  kaget: { alis: -8, naik: 20, mata: 1.22, mulut: 0, o: 1 },
  berat: { alis: 16, naik: -6, mata: .55, mulut: -18 },
};
export function maskot(p, w) {
  const m = MUKA[p.muka] ?? MUKA.netral, garis = `stroke="${w.tinta}" stroke-linecap="round" stroke-linejoin="round"`;
  const lean = p.condong ?? 0, squash = p.gepeng ?? 0;
  const ha = p.ha, hb = p.hb;
  const lengan = (h, s) => {
    const bx = s * 66, by = BAHU + 6, ex = mix(bx, h.x, .52), ey = mix(by, h.y, .5) + 46 * (1 - (p.lurus ?? 0));
    return `<path d="M${bx} ${by} Q${ex} ${ey} ${h.x} ${h.y + 14}" fill="none" ${garis} stroke-width="30"/>`;
  };
  const telapak = (h, s) => p.nampan > .5
    ? `<g transform="translate(${h.x} ${h.y})"><path d="M-34 -6 Q0 42 34 -6 Z" fill="${w.krem}" ${garis} stroke-width="9"/></g>`
    : `<g transform="translate(${h.x} ${h.y + 14}) rotate(${Math.atan2(h.y - BAHU, h.x) * 180 / Math.PI})">
        <rect x="6" y="-11" width="58" height="22" rx="11" fill="${w.krem}" ${garis} stroke-width="8"/><circle r="27" fill="${w.krem}" ${garis} stroke-width="9"/></g>`;
  const nampan = h => p.nampan > .01 ? `<g transform="translate(${h.x} ${h.y - 14})" opacity="${p.nampan}">
      <path d="M-186 -14 H186 Q176 16 140 16 H-140 Q-176 16 -186 -14 Z" fill="${w.aksen}" ${garis} stroke-width="9"/>
      <path d="M-160 -4 H100" stroke="#fff" stroke-opacity=".38" stroke-width="7" stroke-linecap="round"/></g>` : "";
  const kaki = s => `<path d="M${s * 38} -196 Q${s * (62 + squash * 30)} -100 ${s * 60} -18" fill="none" ${garis} stroke-width="32"/>
    <path d="M${s * 60 - 34 * 1} -2 Q${s * 60 - 36} -46 ${s * 60} -46 Q${s * 60 + s * 58} -44 ${s * 60 + s * 62} -2 Z" fill="${w.aksen}" ${garis} stroke-width="9"/>`;
  const buka = Math.max(p.bicara ?? 0, m.o ? .7 : 0), mata = m.mata * (1 - (p.kedip ?? 0));
  const px = (p.lihat?.x ?? 0) * 9, py = (p.lihat?.y ?? 0) * 7;
  const satuMata = s => {
    const tutup = p.kedipSatu && s > 0 ? .08 : mata;
    return `<g transform="translate(${s * 46} -496)"><ellipse rx="25" ry="${Math.max(2.5, 30 * tutup)}" fill="#fff" ${garis} stroke-width="6"/>
      ${tutup > .3 ? `<circle cx="${px}" cy="${py}" r="${Math.min(14, 30 * tutup - 4)}" fill="${w.tinta}"/><circle cx="${px + 5}" cy="${py - 5}" r="4.4" fill="#fff"/>` : ""}</g>
      <path d="M${s * 22} ${-541 - m.naik + m.alis - (s > 0 ? m.angkat ?? 0 : 0)} L${s * 70} ${-541 - m.naik - m.alis * .4 - (s > 0 ? m.angkat ?? 0 : 0)}" ${garis} stroke-width="10"/>`;
  };
  const mulut = buka > .08
    ? `<path d="M-30 -449 Q0 ${-449 + m.mulut * .5} 30 -449 Q${26} ${-449 + 20 + buka * 34} 0 ${-449 + 20 + buka * 36} Q-26 ${-449 + 20 + buka * 34} -30 -449 Z" fill="${w.tinta}" ${garis} stroke-width="7"/>
       <path d="M-15 ${-449 + 17 + buka * 30} Q0 ${-449 + 6 + buka * 28} 15 ${-449 + 17 + buka * 30}" fill="${w.aksen}"/>`
    : `<path d="M-30 -444 Q0 ${-444 + m.mulut} 30 -444" fill="none" ${garis} stroke-width="9"/>`;
  const tik = Array.from({ length: 9 }, (_, i) => {
    const a = (-64 + i * 16) * Math.PI / 180, r1 = i % 4 ? 80 : 72;
    return `<path d="M${Math.sin(a) * r1} ${-552 - Math.cos(a) * r1} L${Math.sin(a) * 90} ${-552 - Math.cos(a) * 90}" stroke="${w.tinta}" stroke-width="${i % 4 ? 4 : 7}" stroke-linecap="round"/>`;
  }).join("");
  return `<g transform="translate(${p.x} ${p.y}) scale(${p.skala * (1 + squash * .05)} ${p.skala * (1 - squash * .06)})">
    <ellipse cx="0" cy="2" rx="150" ry="15" fill="#000" opacity=".2"/>
    ${kaki(-1)}${kaki(1)}
    <g transform="rotate(${lean} 0 -200)">
      <path d="M-74 -404 Q0 -424 74 -404 Q96 -300 66 -196 Q0 -174 -66 -196 Q-96 -300 -74 -404 Z" fill="${w.aksen}" ${garis} stroke-width="10"/>
      <path d="M44 -398 Q72 -300 46 -200 Q58 -196 66 -196 Q96 -300 74 -404 Z" fill="#000" opacity=".14"/>
      <path d="M-30 -330 H30 V-292 Q0 -262 -30 -292 Z" fill="${w.krem}" ${garis} stroke-width="7"/>
      <path d="M0 -312 V-290 M-13 -308 H13" ${garis} stroke-width="5" fill="none"/>
    </g>
    ${lengan(ha, -1)}${lengan(hb, 1)}
    <g transform="rotate(${lean * .6 + (p.kepala ?? 0)} 0 -400)">
      <path d="M-22 -676 H22" ${garis} stroke-width="26"/><path d="M-22 -676 H22" stroke="${w.aksen}" stroke-linecap="round" stroke-width="12"/>
      <rect x="-126" y="-664" width="252" height="262" rx="92" fill="${w.krem}" ${garis} stroke-width="11"/>
      <path d="M92 -636 Q136 -540 92 -430 Q122 -452 121 -530 Q122 -612 92 -636 Z" fill="${w.tinta}" opacity=".12"/>
      ${tik}
      <g transform="rotate(${p.jarum ?? 0} 0 -552)"><path d="M-6 -552 L0 -632 L6 -552 Z" fill="${w.aksen}" stroke="${w.aksen}" stroke-width="5" stroke-linejoin="round"/></g>
      <circle cx="0" cy="-554" r="9" fill="${w.tinta}"/>
      ${satuMata(-1)}${satuMata(1)}
      <ellipse cx="-88" cy="-452" rx="16" ry="9" fill="${w.aksen}" opacity=".32"/><ellipse cx="88" cy="-452" rx="16" ry="9" fill="${w.aksen}" opacity=".32"/>
      ${mulut}
      ${p.muka === "berat" ? `<path d="M118 -628 q20 26 6 38 q-18 4 -16 -14 Z" fill="#fff" ${garis} stroke-width="5"/>` : ""}
    </g>
    ${nampan(ha)}${nampan(hb)}${telapak(ha, -1)}${telapak(hb, 1)}
  </g>`;
}
