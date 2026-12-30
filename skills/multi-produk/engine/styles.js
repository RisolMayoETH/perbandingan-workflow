// Karakter Style 1-10 dari my-affiliate-skill, disesuaikan untuk 2 sampai 4 produk.
// Warna selalu dari palet. Setiap style hanya mengatur font, susunan, gerak masuk, perpindahan, dan hiasan.
const J = "Jakarta,sans-serif", clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = p => 1 - Math.pow(1 - clamp(p), 4), GOLD = "#B98922";
// Tutup lalu buka: -1 di luar, 0 menutup penuh tepat di potongan, 1 di luar sisi lain. Warnanya lembut supaya tidak berkedip gelap.
const pass = p => p < .5 ? Math.pow(p * 2, 1.9) - 1 : 1 - Math.pow(2 - p * 2, 1.9);
const veil = (c, k) => `color-mix(in srgb,var(--${c}) ${k}%,var(--bg))`;
const wipeBar = (x, w, c, o = 1, skew = 0) => `<div style="position:absolute;top:-200px;height:2350px;left:${x}px;width:${w}px;background:${c};opacity:${o};transform:skewX(${skew}deg)"></div>`;
const box = "background:var(--bg);-webkit-box-decoration-break:clone;box-decoration-break:clone;padding:0 14px;";
export const STYLES = {
  1: { // Bright Studio
    top: 236, align: "center", title: `font-family:Anton;text-transform:uppercase;letter-spacing:.01em;line-height:1.06`, size: [92, 52], eyebrow: `font:800 26px ${J};background:var(--accent);color:var(--bg);padding:9px 24px;border-radius:99px;margin-bottom:16px`, body: `font:700 34px/1.25 ${J};color:var(--muted);margin-top:12px`,
    tag: `font-family:Anton;text-transform:uppercase;letter-spacing:.02em`, point: `font:800 38px/1.18 ${J}`, call: `font:800 34px ${J};background:var(--accent);color:var(--bg);padding:12px 24px;border-radius:99px`, cta: `font:400 46px Anton;letter-spacing:.02em;border-radius:99px`, cap: `font:800 58px/1.16 ${J}`,
    text: "mask", enter: { x: 170, y: 0, r: 3, s: .88, f: 2.1, d: 8 }, plate: "border-radius:50%", cut: "cover",
    decor: (t, c) => [[330, 74], [1420, -60]].map(([y, v], i) => `<div style="position:absolute;top:${y + (i ? 40 : 0)}px;left:0;white-space:nowrap;text-transform:uppercase;font:400 146px Anton;letter-spacing:.06em;color:var(--accent);opacity:.075;transform:translateX(${v > 0 ? -((t * v) % 1400) : -1400 + ((t * -v) % 1400)}px)">${c.words}</div>`).join("") +
      `<svg class="over"><g transform="rotate(${t * 21} 525 830)" fill="none"><circle cx="525" cy="830" r="424" stroke="var(--accent)" stroke-opacity=".22" stroke-width="3.5"/><circle cx="525" cy="830" r="366" stroke="var(--ink)" stroke-opacity=".13" stroke-width="2.5" stroke-dasharray="18 12"/></g></svg>`,
    wipe: p => wipeBar(-420 + 2100 * pass(p), 1920, veil("accent", 38), 1, -12) + wipeBar(-470 + 2100 * pass(p), 60, "var(--accent)", 1, -12) + wipeBar(1500 + 2100 * pass(p), 60, "var(--accent)", 1, -12), wt: .44 },
  2: { // Editorial
    top: 250, align: "center", title: `font:800 60px/1.04 ${J};letter-spacing:-.03em`, size: [72, 44], lastWord: "font:400 1.16em/1 InstrumentIt;letter-spacing:0", eyebrow: `font:700 25px ${J};letter-spacing:.2em;text-transform:uppercase;color:var(--muted);margin-bottom:10px`, body: `font:400 42px/1.1 InstrumentIt;color:var(--muted);margin-top:8px`,
    tag: `font:800 34px ${J};letter-spacing:.02em`, point: `font:400 46px/1.06 InstrumentIt`, call: `font:800 34px ${J};letter-spacing:.06em;text-transform:uppercase;background:var(--bg);border-bottom:3px solid ${GOLD};padding:6px 10px`, cta: `font:800 36px ${J}`, cap: `font:700 54px/1.2 ${J}`,
    text: "mask", enter: { x: 38, y: 34, r: 1.5, s: .95, f: 1.3, d: 7 }, plate: "border-radius:4px", cut: "cover", leader: "curve", dot: GOLD,
    decor: () => `<div style="position:absolute;left:355px;width:340px;top:222px;height:3px;background:linear-gradient(90deg,transparent,${GOLD},transparent);opacity:.7"></div>`,
    wipe: p => `<div style="position:absolute;left:0;width:1080px;height:1920px;top:${-1930 * pass(p)}px;background:${veil("ink", 13)};border-block:8px solid ${GOLD}"></div>`, wt: .44 },
  3: { // POV Organic
    top: 236, align: "center", title: `font:800 60px/1.05 Outfit;letter-spacing:-.02em`, size: [74, 44], marker: true, eyebrow: `font:700 52px/1 Caveat;color:var(--accent);margin-bottom:8px`, body: `font:700 46px/1 Caveat;color:var(--accent);margin-top:10px`,
    tag: `font:800 36px Outfit`, point: `font:700 52px/.98 Caveat;color:var(--ink)`, call: `font:700 48px/1 Caveat;padding:4px 14px;background:linear-gradient(transparent 38%,color-mix(in srgb,var(--accent) 26%,var(--bg)) 38% 88%,transparent 88%)`, cta: `font:800 40px Outfit;border-radius:20px`, cap: `font:700 58px/1.15 Outfit`,
    text: "fade", enter: { x: 230, y: 0, r: 2.5, s: .97, f: 1.5, d: 7 }, plate: "border-radius:46% 54% 52% 48%/55% 48% 52% 45%", arr: "stagger", cut: "swipe", leader: "hand",
    decor: () => "", wt: .36 },
  4: { // Kinetic Pop
    top: 236, align: "center", title: `font:800 66px/.98 Bricolage;letter-spacing:-.03em`, size: [82, 46], eyebrow: `font:800 34px/1 Bricolage;background:var(--accent);color:var(--bg);padding:10px 22px 12px;border-radius:6px;transform:rotate(-2.5deg) skewX(-5deg);margin-bottom:18px`, body: `font:800 34px/1.2 ${J};color:var(--muted);margin-top:12px`,
    tag: `font:800 38px Bricolage;letter-spacing:-.02em`, point: `font:800 42px/1.04 Bricolage;letter-spacing:-.02em`, call: `font:800 34px Bricolage;background:var(--accent);color:var(--bg);padding:9px 20px 11px;border-radius:6px;transform:rotate(-2deg) skewX(-5deg)`, cta: `font:800 42px Bricolage;border-radius:10px`, cap: `font:800 60px/1.12 Bricolage`,
    text: "pop", enter: { x: 340, y: 0, r: 4, s: .97, f: 2.4, d: 8.5 }, plate: "border-radius:36px", tilt: -3, arr: "stagger", cut: "whip",
    decor: t => { const a = Math.sin(t * 1.35) * 26, b = Math.cos(t * 1.2) * 24, w = (d, o) => `<path d="${d}" fill="var(--accent)" opacity="${o}"/>`; return `<svg class="over">${w(`M0 0H1080V${190 + a}Q760 ${262 - b} 520 ${200 + a}T0 ${218 - a}Z`, .13)}${w(`M0 0H1080V${140 - b}Q680 ${196 + a} 360 ${148 - b}T0 ${168 + b}Z`, .1)}${w(`M0 1920H1080V${1600 - a}Q740 ${1520 + b} 480 ${1605 - a}T0 ${1570 + b}Z`, .13)}${w(`M0 1920H1080V${1690 + b}Q640 ${1625 - a} 320 ${1685 + b}T0 ${1665 - a}Z`, .1)}</svg>`; }, wt: .3 },
  5: { // Upgrade Check
    top: 244, align: "center", title: `font:800 58px/1.05 ${J};letter-spacing:-.03em`, size: [72, 44], eyebrow: `font:700 27px Grotesk;letter-spacing:.16em;text-transform:uppercase;color:var(--accent);margin-bottom:10px`, body: `font:600 32px/1.25 Grotesk;color:var(--muted);margin-top:12px`, underline: true,
    tag: `font:700 35px Grotesk`, point: `font:600 38px/1.14 Grotesk;border-left:7px solid var(--accent);padding-left:18px;text-align:left`, call: `font:700 34px Grotesk;background:var(--bg);border-left:7px solid var(--accent);padding:8px 16px`, cta: `font:700 40px Grotesk;border-radius:8px`, cap: `font:700 54px/1.2 ${J}`,
    text: "blur", enter: { x: 120, y: 0, r: 0, s: .95, f: 1.6, d: 8 }, plate: "border-radius:14px", arr: "rows", cut: "cover", leader: "straight",
    decor: () => [[143, 232], [893, 232], [143, 1232], [893, 1232]].map(([x, y]) => `<div style="position:absolute;left:${x}px;top:${y - 14}px;font:700 28px/1 Grotesk;opacity:.3">+</div>`).join(""),
    wipe: p => wipeBar(1100 * pass(p), 1080, veil("ink", 13)) + wipeBar(-10 + 1100 * pass(p), 10, "var(--accent)") + wipeBar(1080 + 1100 * pass(p), 10, "var(--accent)"), wt: .4 },
  6: { // Femme Chic
    top: 250, align: "center", title: `font:400 76px/.98 InstrumentIt`, size: [92, 52], eyebrow: `font:700 24px ${J};letter-spacing:.16em;text-transform:uppercase;color:var(--accent);margin-bottom:10px`, rules: true, body: `font:600 31px/1.3 ${J};color:var(--muted);margin-top:10px`,
    tag: `font:400 46px InstrumentIt`, point: `font:600 34px/1.22 ${J}`, call: `font:700 34px ${J};background:var(--bg);border-top:2px solid var(--accent);border-bottom:2px solid var(--accent);padding:9px 14px`, cta: `font:800 36px ${J};border-radius:99px`, cap: `font:600 53px/1.22 ${J}`,
    text: "fade", enter: { x: 0, y: 46, r: 0, s: .97, f: 1, d: 5.5 }, plate: "border-radius:400px 400px 24px 24px", cut: "cover",
    decor: () => `<div style="position:absolute;left:295px;width:460px;top:216px;height:2px;background:linear-gradient(90deg,transparent,var(--accent),transparent)"></div>` + [[141, 220, "top", "left"], [891, 220, "top", "right"], [141, 1224, "bottom", "left"], [891, 1224, "bottom", "right"]].map(([x, y, a, b]) => `<div style="position:absolute;left:${x}px;top:${y}px;width:24px;height:24px;border-${a}:2px solid var(--accent);border-${b}:2px solid var(--accent);opacity:.6"></div>`).join(""),
    wipe: p => wipeBar(1090 * pass(p), 1080, veil("accent", 16)) + wipeBar(-4 + 1090 * pass(p), 4, "var(--accent)") + wipeBar(1080 + 1090 * pass(p), 4, "var(--accent)"), wt: .46 },
  7: { // Real Life UGC
    top: 262, align: "left", title: `font:700 58px/1.22 Arimo`, size: [62, 42], spanBox: box, eyebrow: `font:700 25px Arimo;letter-spacing:2px;text-transform:uppercase;background:var(--bg);color:var(--accent);padding:7px 14px;margin-bottom:8px`, body: `font:400 33px/1.3 Arimo;margin-top:10px`,
    tag: `font:700 34px Arimo`, point: `font:700 38px/1.2 Arimo`, call: `font:700 34px Arimo;background:var(--bg);color:var(--accent);padding:9px 16px`, cta: `font:700 42px Arimo`, cap: `font:700 54px/1.2 Arimo`,
    text: "rise", enter: { x: 0, y: 14, r: 0, s: 1, f: .9, d: 7 }, plate: "border-radius:10px", cut: "cut", film: { scale: 1, y: 0 }, decor: () => "", wt: 0 },
  8: { // Premium Cinematic
    top: 262, align: "center", title: `font:400 62px/1.16 GelasioIt`, size: [74, 46], eyebrow: `font:700 25px Arimo;letter-spacing:3px;text-transform:uppercase;color:var(--accent);margin-bottom:10px`, body: `font:400 34px/1.3 GelasioIt;color:var(--muted);margin-top:8px`,
    tag: `font:400 40px GelasioIt`, point: `font:400 40px/1.18 GelasioIt`, call: `font:700 34px Arimo;background:var(--bg);color:var(--accent);padding:8px 14px`, cta: `font:700 40px Arimo`, cap: `font:400 54px/1.2 GelasioIt`,
    text: "slow", enter: { x: 0, y: 0, r: 0, s: 1.05, f: .5, d: 3.4 }, plate: "border-radius:50%;filter:blur(38px)", arr: "low", cut: "fade", leader: "straight",
    decor: t => `<div style="position:absolute;inset:0;background:radial-gradient(640px 720px at ${525 + Math.sin(t * .5) * 46}px 830px,color-mix(in srgb,#fff 46%,transparent),transparent 72%),radial-gradient(1200px 1500px at 525px 860px,transparent 55%,color-mix(in srgb,var(--ink) 20%,transparent))"></div>`, wt: .55 },
  9: { // Product Demonstration
    top: 232, align: "left", title: `font:700 56px/1.2 Arimo`, size: [62, 42], spanBox: box, eyebrow: `font:700 25px Arimo;letter-spacing:2px;text-transform:uppercase;background:var(--bg);color:var(--accent);padding:7px 14px;margin-bottom:8px`, steps: true, body: `font:400 33px/1.3 Arimo;margin-top:10px`,
    tag: `font:700 34px Arimo`, point: `font:700 38px/1.2 Arimo`, call: `font:700 34px Arimo;background:var(--bg);color:var(--accent);padding:9px 16px`, cta: `font:700 42px Arimo`, cap: `font:700 54px/1.2 Arimo`,
    text: "rise", enter: { x: 0, y: 14, r: 0, s: 1, f: .9, d: 7 }, plate: "border-radius:10px", cut: "cut", arr: "rows", film: { scale: .9, y: 40 }, decor: () => "", wt: 0 },
  10: { // Native Social Review
    top: 286, align: "center", title: `font:700 58px/1.24 Arimo`, size: [62, 42], spanBox: box + "border-bottom:6px solid var(--accent);", eyebrow: `font:700 25px Arimo;letter-spacing:2px;text-transform:uppercase;color:var(--accent);margin-bottom:8px`, body: `font:400 33px/1.3 Arimo;color:var(--muted);margin-top:12px`,
    tag: `font:700 34px Arimo`, point: `font:700 38px/1.2 Arimo`, call: `font:700 34px Arimo;background:var(--bg);color:var(--accent);padding:9px 16px;border-bottom:4px solid var(--accent)`, cta: `font:700 42px Arimo`, cap: `font:700 54px/1.2 Arimo`,
    text: "rise", enter: { x: 0, y: 60, r: 0, s: .98, f: 1.4, d: 7 }, plate: "border-radius:26px", arr: "low", cut: "up", film: { scale: .9, y: 0 }, scale: .92, decor: () => "", wt: .3 },
};
