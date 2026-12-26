"use strict";
/* Xarita dvigateli: Web Mercator bo'laklari (ArcGIS, Sentinel) ustida respublika chegaralari va tanlangan viloyatning dala konturlari. Dunyo koordinatasi: metr, x o'ngga, y pastga, boshi (x0, y0). */
const RYER = 20037508.342789244, AYL = 6378137;

const BOSH = { bb: [], fr: [], rs: [], pts: [], ga: [], och: [], id: [] };   // dalasiz holat
class Xarita {
  /* CH: chegara.json. vi: tanlangan viloyat tartib raqami, -1 respublika */
  constructor(canvas, CH) {
    Object.assign(this, { c: canvas, g: canvas.getContext("2d"), CH, meta: { x0: CH.x0, y0: CH.y0, n: 0 }, vi: -1, vilUstida: -1, rang: null, cx: 0, cy: 0, res: 200, fon: "arcgis", yil: 2026, tanlangan: -1, ustida: -1, tumanUstida: -1, tuman: -1, olchov: null, belgi: null, toplam: 10 });
    this.v = document.createElement("canvas"); this.vg = this.v.getContext("2d"); this.vh = null; this.vNarx = 0; this.vEski = true;
    this.bl = new Map(); this.navb = []; this.yolda = { arcgis: 0, sentinel: 0 }; this.on = {};
    this.chekka = { l: 0, r: 0, t: 0, b: 0 };
    this.VIL = CH.vil.map(v => ({ yol: this.yolMetr(v.hal), bb: this.hbb(v.hal), ga: this.hga(v.hal), hal: v.hal, tum: v.tum.map(t => ({ hal: t.hal, yol: this.yolMetr(t.hal), bb: this.hbb(t.hal), ga: this.hga(t.hal) })) }));
    this.dun = this.VIL.reduce((a, v) => [Math.min(a[0], v.bb[0]), Math.min(a[1], v.bb[1]), Math.max(a[2], v.bb[2]), Math.max(a[3], v.bb[3])], [1e9, 1e9, -1e9, -1e9]); this.malumot({ n: 0 }, BOSH, -1);
    new ResizeObserver(() => this.olcham()).observe(canvas); this.olcham(); this.hodisalar();
    const tay = k => { if (k > 4) requestIdleCallback(() => { this.chegara(2 ** k / .6 * 1.01); tay(k - 1); }, { timeout: 3000 }); }; setTimeout(tay, 1200, 11);   // boʻsh vaqtda oldindan tayyorlanadi
  }
  /* viloyat almashganda: uning dalalari; respublikada dalalar chizilmaydi */
  malumot(M, D, vi) {
    this.meta = { ...M, x0: this.CH.x0, y0: this.CH.y0 }; this.D = D; this.vi = vi; this.tuman = this.tumanUstida = this.vilUstida = this.tanlangan = this.ustida = -1; this.belgi = null; this.kod = D.kod ??= new Uint8Array(M.n).fill(255);
    if (!D.tarmoq) { this.tarmoq(); D.tarmoq = this.T; D.tartib = this.tartib; } this.T = D.tarmoq; this.tartib = D.tartib; this.qamrov = vi < 0 ? this.dun : this.VIL[vi].bb; this.vh = null; this.yangi();
  }
  /* Chegaralarning ekran masshtabiga mos soddalashtirilgan nusxasi: bir pikselga tushgan nuqtalar birlashadi, qoʻshni hududlarning umumiy chizigʻi (ich, chet) bir marta chiziladi.
     Toʻliq chegarani (240 ming nuqta) har kadrda chizish kadrni 60-170 ms ga choʻzadi. */
  chegara(res) {
    const k = Math.min(11, Math.floor(Math.log2(res * .6))); if (k < 5) return this.VIL; return (this.LD ??= {})[k] ??= this.sodda(2 ** k);
  }
  sodda(c) {
    const bor = new Set(), T = 2 ** 17, yax = h => h.map(r => { const o = []; for (const [x, y] of r) { const u = Math.round(x / c), v = Math.round(y / c), n = o.length; if (n && o[n - 1] === v && o[n - 2] === u) continue; o.push(u, v); } if (o.length > 2 && o[0] === o[o.length - 2] && o[1] === o[o.length - 1]) o.length -= 2; return o; }).filter(o => o.length > 4);
    const yol = H => { const p = new Path2D(); for (const o of H) { p.moveTo(o[0] * c, o[1] * c); for (let i = 2; i < o.length; i += 2) p.lineTo(o[i] * c, o[i + 1] * c); p.closePath(); } return p; };
    const yangi = (H, p) => { for (const o of H) { let ul = false; const n = o.length; for (let i = 0; i < n; i += 2) { const a = o[i], b = o[i + 1], u = o[(i + 2) % n], v = o[(i + 3) % n], key = ((a + u + T) * 2 ** 18 + b + v + T) * 65536 + ((Math.abs(a - u) * 31 + Math.abs(b - v)) & 65535); if (bor.has(key)) { ul = false; continue; } bor.add(key); if (!ul) p.moveTo(a * c, b * c); p.lineTo(u * c, v * c); ul = true; } } return p; };
    const V = this.CH.vil.map(v => yax(v.hal)), chet = V.map(H => yangi(H, new Path2D()));
    return this.CH.vil.map((v, i) => { const ich = new Path2D(); return { yol: yol(V[i]), bb: this.VIL[i].bb, chet: chet[i], tum: v.tum.map((t, j) => { const H = yax(t.hal); yangi(H, ich); return { yol: yol(H), bb: this.VIL[i].tum[j].bb }; }), ich }; });
  }
  /* yaqindan: chegaraning faqat ekranga tushgan kesmalari */
  kesma(g, h) {
    const e = 40 * this.res, x0 = this.cx - this.w / 2 * this.res - e, x1 = this.cx + this.w / 2 * this.res + e, y0 = this.cy - this.h / 2 * this.res - e, y1 = this.cy + this.h / 2 * this.res + e; g.beginPath();
    for (const r of h) { let ul = false; for (let i = 0; i < r.length; i++) { const a = r[i], b = r[i + 1 === r.length ? 0 : i + 1]; if ((a[0] < x0 && b[0] < x0) || (a[0] > x1 && b[0] > x1) || (a[1] < y0 && b[1] < y0) || (a[1] > y1 && b[1] > y1)) { ul = false; continue; } if (!ul) g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); ul = true; } }
    g.stroke();
  }
  hbb(h) { const b = [1e9, 1e9, -1e9, -1e9]; for (const r of h) for (const [x, y] of r) { if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y; } return b; }
  hga(h) { return h.reduce((s, r) => s + Math.abs(r.reduce((a, p, k) => { const q = r[(k + 1) % r.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2, 0); }
  yolMetr(h) { const p = new Path2D(); for (const r of h) { r.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); } return p; }
  olcham() {
    const d = Math.min(window.devicePixelRatio || 1, 2), w = this.c.clientWidth, h = this.c.clientHeight;
    if (!w || !h) return;
    this.d = d; this.w = w; this.h = h; this.c.width = this.v.width = Math.round(w * d); this.c.height = this.v.height = Math.round(h * d); this.yangi();
  }
  /* --- koordinata --- */
  dunyo(x, y) { return [this.cx + (x - this.w / 2) * this.res, this.cy + (y - this.h / 2) * this.res]; }
  ekran(X, Y) { return [(X - this.cx) / this.res + this.w / 2, (Y - this.cy) / this.res + this.h / 2]; }
  lonlat(X, Y) { return [(X + this.meta.x0) / RYER * 180, Math.atan(Math.sinh((this.meta.y0 - Y) / AYL)) * 180 / Math.PI]; }
  metr(lon, lat) { return [lon / 180 * RYER - this.meta.x0, this.meta.y0 - Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) * AYL]; }
  kos(Y) { return 1 / Math.cosh((this.meta.y0 - Y) / AYL); }
  /* --- qidiruv tarmog'i: 1,5 km kataklar --- */
  tarmoq() {
    const { bb } = this.D, n = this.meta.n, K = 1500; if (!n) { this.T = { K, x0: 0, y0: 0, W: 0, H: 0, s: [0], a: [] }; this.tartib = []; return; } let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < n; i++) { x0 = Math.min(x0, bb[4 * i]); y0 = Math.min(y0, bb[4 * i + 1]); x1 = Math.max(x1, bb[4 * i + 2]); y1 = Math.max(y1, bb[4 * i + 3]); }
    const W = Math.ceil((x1 - x0) / K) + 1, H = Math.ceil((y1 - y0) / K) + 1, s = new Uint32Array(W * H + 1);
    const har = f => { for (let i = 0; i < n; i++) for (let b = (bb[4 * i + 1] - y0) / K | 0, B = (bb[4 * i + 3] - y0) / K | 0; b <= B; b++) for (let a = (bb[4 * i] - x0) / K | 0, A = (bb[4 * i + 2] - x0) / K | 0; a <= A; a++) f(b * W + a, i); };
    har(k => s[k + 1]++); for (let i = 0; i < W * H; i++) s[i + 1] += s[i];
    const j = s.slice(), a = new Uint32Array(s[W * H]); har((k, i) => a[j[k]++] = i);
    this.T = { K, x0, y0, W, H, s, a };
    const kal = new Float64Array(n), mt = (u, v) => { let k = 0; for (let b = 0; b < 8; b++) k += ((u >> b & 1) + 2 * (v >> b & 1)) * 4 ** b; return k; };   // yonma-yon dalalar ketma-ket kelsin (Morton tartibi)
    for (let i = 0; i < n; i++) kal[i] = mt((bb[4 * i] - x0) / K | 0, (bb[4 * i + 1] - y0) / K | 0) * n + i;
    this.tartib = Uint32Array.from(kal.sort(), v => v % n);
  }
  dalaTop(X, Y) {
    const { K, x0, y0, W, H, s, a } = this.T, u = Math.floor((X - x0) / K), v = Math.floor((Y - y0) / K); if (u < 0 || v < 0 || u >= W || v >= H) return -1;
    const { bb, fr, rs, pts } = this.D; let eng = -1, eg = 1e18;
    for (let q = s[v * W + u]; q < s[v * W + u + 1]; q++) {
      const i = a[q]; if (this.D.och[i] && !this.tahrir) continue; if (X < bb[4 * i] || X > bb[4 * i + 2] || Y < bb[4 * i + 1] || Y > bb[4 * i + 3]) continue;
      let ich = false;
      for (let r = fr[i]; r < fr[i + 1]; r++) for (let p = rs[r], o = rs[r + 1] - 1; p < rs[r + 1]; o = p++) { const xa = pts[2 * p], ya = pts[2 * p + 1], xb = pts[2 * o], yb = pts[2 * o + 1]; if (ya > Y !== yb > Y && X < (xb - xa) * (Y - ya) / (yb - ya) + xa) ich = !ich; }
      if (ich && this.D.ga[i] < eg) { eng = i; eg = this.D.ga[i]; }
    }
    return eng;
  }
  top(L, X, Y) { const g = this.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); let j = -1, e = 1e18; L.forEach((p, i) => { const b = p.bb; if (X >= b[0] && X <= b[2] && Y >= b[1] && Y <= b[3] && p.ga < e && g.isPointInPath(p.yol, X, Y, "evenodd")) { e = p.ga; j = i; } }); g.restore(); return j; }
  tumanTop(X, Y) { return this.vi < 0 ? -1 : this.top(this.VIL[this.vi].tum, X, Y); }
  vilTop(X, Y) { return this.top(this.VIL, X, Y); }
  /* --- fon bo'laklari --- */
  manzil(z, x, y) { return this.fon === "arcgis" ? `https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}?blankTile=false` : `/sentinel/${this.yil}/${z}/${x}/${y}`; }
  /* ArcGIS yirik masshtabda hamma joyda surat bermaydi: 32x32 bo'lak uchun bitta so'rov bilan bilinadi. true, false yoki null (hali noma'lum) */
  mavjud(z, x, y) {
    const T = this.tm ??= new Map(), a = x >> 5 << 5, c = y >> 5 << 5, k = z + "/" + c + "/" + a, t = T.get(k);
    if (t === undefined) {
      T.set(k, null); const tugat = v => { T.set(k, v); this.sora(); };
      fetch(`https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tilemap/${k}/32/32?f=json`, { signal: AbortSignal.timeout(5000) }).then(r => r.json()).then(j => tugat(Array.isArray(j.data) && j.location ? j : true)).catch(() => tugat(true));   // bilib bo'lmasa oddiy yo'l bilan so'raladi
      return null;
    }
    if (t === null || t === true) return t;
    if (t.data.length === 1) return !!t.data[0];
    const l = t.location, u = x - l.left, v = y - l.top; return u < 0 || v < 0 || u >= l.width || v >= l.height ? true : !!t.data[v * l.width + u];
  }
  bolak(z, x, y, yukla) {
    const k = this.fon + (this.fon === "sentinel" ? this.yil : "") + "/" + z + "/" + x + "/" + y; let b = this.bl.get(k);
    if (b && !(b.ok === -1 && yukla && this.fon === "arcgis" && performance.now() > b.qayta)) { this.bl.delete(k); this.bl.set(k, b); if (yukla && b.ok === 0 && !b.im) this.navb.push(b); return b; }
    if (!yukla) return null;
    if (this.fon === "arcgis" && z >= 17) { const m = this.mavjud(z, x, y); if (m === null) return { ok: 0 }; if (!m) { b = { ok: -1, qayta: Infinity }; this.bl.set(k, b); return b; } }
    b = { ok: 0, im: null, z, f: this.fon, url: this.manzil(z, x, y), marta: (b?.marta || 0) + 1 }; this.navb.push(b); this.bl.set(k, b);
    if (this.bl.size > 900) for (const q of this.bl.keys()) { this.bl.delete(q); if (this.bl.size <= 800) break; }
    return b;
  }
  /* Navbat har kadrda faqat hozir koʻrinib turgan boʻlaklardan qayta tuziladi va bir vaqtda sanoqlisi yuklanadi. Cheklanmasa, yaqinlashtirishda yoʻl-yoʻlakay koʻringan
     minglab boʻlak navbatni toʻldiradi: yangi joyning foni ham, dala pasportidagi suratlar ham 15-30 soniya kutib qoladi. */
  navbat() {
    for (const b of this.navb) { if (b.im || b.ok) continue; if (this.yolda[b.f] >= (b.f === "arcgis" ? 16 : 4)) break; this.boshla(b); }
  }
  boshla(b) {
    const arc = b.f === "arcgis", z = b.z, im = b.im = new Image(); let tur = true; this.yolda[b.f]++; if (arc) im.crossOrigin = "anonymous";
    const boldi = () => { if (!tur) return false; tur = false; clearTimeout(kut); this.yolda[b.f]--; this.navbat(); return true; }, kut = setTimeout(() => { im.src = ""; }, 20000);   // javobsiz soʻrov joyni band qilib turmasin
    im.onload = () => { b.ok = 1; if (!boldi()) return; if (arc) { this.xatoSoni = 0; this.on.fonYaxshi?.(); } this.sora(); };
    im.onerror = () => { if (b.ok) return; b.ok = -1; if (!boldi()) return; this.sora(); if (arc) { const ms = z >= 16 ? 6e5 : Math.min(30000, 1500 * 2 ** b.marta);   // yirik masshtabda surat yo'q joy bo'ladi, uni kichikroq bo'lak qoplaydi
      b.qayta = performance.now() + ms; setTimeout(() => this.sora(), ms + 20); } if (arc && z < 16 && (this.xatoSoni = (this.xatoSoni || 0) + 1) > 5) this.on.fonXato?.(); };
    im.src = b.url;
  }
  fonChiz(g) {
    const eng = this.fon === "arcgis" ? 18 : 14, z = Math.max(5, Math.min(eng, Math.ceil(Math.log2(2 * RYER / 256 / (this.res / this.d)) - .35))), s = 2 * RYER / 2 ** z, { x0, y0 } = this.meta;
    const [X0, Y0] = this.dunyo(0, 0), [X1, Y1] = this.dunyo(this.w, this.h), a0 = Math.floor((X0 + x0 + RYER) / s), a1 = Math.floor((X1 + x0 + RYER) / s), b0 = Math.floor((RYER - y0 + Y0) / s), b1 = Math.floor((RYER - y0 + Y1) / s), d = this.d;
    const joy = (x, y) => { const p = this.ekran(x * s - RYER - x0, y * s - RYER + y0); return [Math.round(p[0] * d), Math.round(p[1] * d)]; };
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; this.kut = 0; this.navb = [];
    const L = []; for (let y = b0; y <= b1; y++) for (let x = a0; x <= a1; x++) L.push([Math.hypot(x - (a0 + a1) / 2, y - (b0 + b1) / 2), x, y]); L.sort((a, b) => a[0] - b[0]);
    for (const u of this.uchmoqda ? [4] : [4, 2]) if (z - u >= 5) for (let y = b0 >> u; y <= b1 >> u; y++) for (let x = a0 >> u; x <= a1 >> u; x++) this.bolak(z - u, x, y, true);   // avval yirik bo'laklar: sekin internetda ham fon darrov chiqadi
    for (const [, x, y] of L) {
      const p = joy(x, y), q = joy(x + 1, y + 1), b = this.bolak(z, x, y, !this.uchmoqda) || { ok: 0 };   // uchayotganda oraliq bo'laklar so'ralmaydi
      if (b.ok === 1) { if (b.im.naturalWidth) g.drawImage(b.im, p[0], p[1], q[0] - p[0], q[1] - p[1]); continue; }
      if (b.ok === 0) this.kut++;
      let yoq = b.ok === -1 && this.fon === "arcgis" && !this.uchmoqda;                              // surat yo'q bo'lsa, navbatdagi yirikroq bo'lak so'raladi
      for (let u = 1; u <= 6 && z - u >= 5; u++) { const o = this.bolak(z - u, x >> u, y >> u, yoq), f = 2 ** u, e = 256 / f; if (yoq && o.ok === 0) this.kut++; yoq = yoq && o.ok === -1; if (o && o.ok === 1 && o.im.naturalWidth) { g.drawImage(o.im, (x % f) * e, (y % f) * e, e, e, p[0], p[1], q[0] - p[0], q[1] - p[1]); break; } }
    }
    this.navbat();
  }
  /* --- dalalar qatlami (alohida kanvasda, surish paytida ko'chiriladi) --- */
  dalaChiz() {
    const t0 = performance.now(), g = this.vg, { d, res } = this, { bb, fr, rs, pts } = this.D, n = this.meta.n, kod = this.kod, rasm = this.fon !== "xarita";
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.v.width, this.v.height);
    const [X0, Y0] = this.dunyo(0, 0), [X1, Y1] = this.dunyo(this.w, this.h), m = d / res, ox = -X0 * m, oy = -Y0 * m, G = this.ranglar, uy = Array.from({ length: G.length }, () => []);
    for (let t = 0; t < n; t++) { const i = this.tartib[t], k = kod[i]; if (k === 255) continue; const j = 4 * i; if (bb[j + 2] < X0 || bb[j] > X1 || bb[j + 3] < Y0 || bb[j + 1] > Y1) continue; uy[k].push(i); }
    this.vSon = uy.reduce((a, L) => a + L.length, 0);
    for (const k of [9, 7, 6, 5, 4, 3, 2, 1, 0, 8]) {                              // 7: o'chirilgan (faqat tahrirda), 8: tanlangan, 9: rangsiz oddiy kontur
      const L = uy[k]; if (!L?.length) continue;
      const foyd = k === 5 || k === 6 || k === 9, yaqin = res < 30; g.fillStyle = G[k];
      if (!foyd && res > 45) { g.globalAlpha = .16; for (const i of L) { const j = 4 * i; g.fillRect(bb[j] * m + ox - 3 * d, bb[j + 1] * m + oy - 3 * d, (bb[j + 2] - bb[j]) * m + 6 * d, (bb[j + 3] - bb[j + 1]) * m + 6 * d); } }
      const a = k === 9 ? 0 : foyd ? (rasm ? (yaqin ? 0 : .3) : (yaqin ? .55 : .9)) : (rasm ? (res < 12 ? .45 : res < 45 ? .7 : .95) : (yaqin ? .8 : .95));
      if (!a && !yaqin) continue;
      const kop = []; let son = 0; g.strokeStyle = foyd ? (rasm ? "#fff" : "#9fd0cb") : G[k]; g.lineWidth = (foyd ? .8 : 1.5) * d * (res > 15 ? .6 : 1);
      const chiq = () => { if (son) { if (a) { g.globalAlpha = a; g.fill(); } if (yaqin) { g.globalAlpha = foyd ? .55 : 1; g.stroke(); } } son = 0; g.beginPath(); };   // bitta ulkan yo'l soniyalab chiziladi, shuning uchun mayda to'plamlar
      g.globalAlpha = a; g.beginPath();
      for (const i of L) {
        const j = 4 * i, w = (bb[j + 2] - bb[j]) * m, h = (bb[j + 3] - bb[j + 1]) * m;
        if (w < 3.5 * d && h < 3.5 * d) { const W = Math.max(d, w * .8), H = Math.max(d, h * .8); if (a) { g.globalAlpha = a; g.fillRect(bb[j] * m + ox + (w - W) / 2, bb[j + 1] * m + oy + (h - H) / 2, W, H); } continue; }
        if (fr[i + 1] - fr[i] > 1) { kop.push(i); continue; }
        this.yol(g, i, m, ox, oy); if (++son >= this.toplam) chiq();
      }
      chiq();
      for (const i of kop) { g.beginPath(); this.yol(g, i, m, ox, oy); g.globalAlpha = a; if (a) g.fill("evenodd"); if (yaqin) { g.globalAlpha = foyd ? .55 : 1; g.stroke(); } }
    }
    g.globalAlpha = 1; this.vh = { cx: this.cx, cy: this.cy, res }; this.vEski = false; this.vVaqt = performance.now(); this.vNarx = this.vVaqt - t0;
  }
  yol(g, i, m, ox, oy) { const { fr, rs, pts } = this.D; for (let r = fr[i]; r < fr[i + 1]; r++) { for (let p = rs[r]; p < rs[r + 1] - 1; p++) { const x = pts[2 * p] * m + ox, y = pts[2 * p + 1] * m + oy; p === rs[r] ? g.moveTo(x, y) : g.lineTo(x, y); } g.closePath(); } }
  /* --- kadr --- */
  yangi() { this.vEski = true; this.sora(); }
  sora() { if (!this.raf) this.raf = requestAnimationFrame(() => { this.raf = 0; this.kadr(); }); }
  kadr() {
    if (!this.w) return; const hz = performance.now(), ora = hz - (this.kVaqt || 0); this.kVaqt = hz; if (this.vChizdi && this.harakat && ora < 250) this.vNarx = Math.max(this.vNarx, ora); this.vChizdi = false;   // videokartaga tushgan yuk JS vaqtida koʻrinmaydi, uni keyingi kadr kechikishi koʻrsatadi
    const g = this.g, { d, res } = this, dun = () => { const m = d / res; g.setTransform(m, 0, 0, m, d * this.w / 2 - this.cx * m, d * this.h / 2 - this.cy * m); };
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = "#0a2833"; g.fillRect(0, 0, this.c.width, this.c.height);
    const kor = b => (b[2] - this.cx) / res > -this.w / 2 && (b[0] - this.cx) / res < this.w / 2 && (b[3] - this.cy) / res > -this.h / 2 && (b[1] - this.cy) / res < this.h / 2, LV = this.chegara(this.harakat ? res * 3 : res), BU = this.vi < 0 ? null : LV[this.vi], VK = LV.filter(v => kor(v.bb));
    if (this.fon === "xarita") { this.tor(g); dun(); for (const v of VK) { g.fillStyle = !BU || v === BU ? "#16414b" : "#0f323c"; g.fill(v.yol, "evenodd"); } }
    else {
      this.fonChiz(g); const q = Math.max(0, Math.min(.5, (Math.log2(res) - 3) * .11));
      if (this.fon === "arcgis" && q) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(5,24,32,${q})`; g.fillRect(0, 0, this.c.width, this.c.height); dun(); const p = new Path2D(); p.rect(-4e6, -4e6, 8e6, 8e6); const LQ = this.chegara(Math.max(54, this.harakat ? res * 3 : res)); for (const v of BU ? [LQ[this.vi]] : LQ.filter(v => kor(v.bb))) p.addPath(v.yol); g.fillStyle = `rgba(5,24,32,${q * .75})`; g.fill(p, "evenodd"); }
    }
    const h = this.vh, bir = h && h.cx === this.cx && h.cy === this.cy && h.res === res;
    if (this.vEski || !bir) {
      // harakatda koʻp dalali qatlamning tayyor surati koʻchiriladi; ekran chetiga yetganda yoki masshtab ancha oʻzgarganda yangilanadi
      const uzoq = h && !this.uchmoqda && performance.now() - this.vVaqt > 350 && (Math.abs(h.cx - this.cx) > .3 * this.w * res || Math.abs(h.cy - this.cy) > .3 * this.h * res || Math.abs(Math.log(h.res / res)) > .7);
      if (!h || !this.harakat || uzoq || (this.vSon < 1500 && this.vNarx < 28)) { this.dalaChiz(); this.vChizdi = true; } else { clearTimeout(this.vt); this.vt = setTimeout(() => { this.harakat = false; this.sora(); }, 90); } }
    if (this.meta.n) { const o = this.vh, k = o.res / res; g.setTransform(k, 0, 0, k, d * (this.w / 2 + (o.cx - this.cx) / res - this.w / 2 * k), d * (this.h / 2 + (o.cy - this.cy) / res - this.h / 2 * k)); g.drawImage(this.v, 0, 0); }
    const px = res;
    dun(); g.lineJoin = "round"; g.strokeStyle = "#a9d3da"; g.lineWidth = 1 * px;
    const chet = v => v.hal ? this.kesma(g, v.hal) : g.stroke(v.yol), ichi = v => { if (v.ich) g.stroke(v.ich); else for (const t of v.tum) if (kor(t.bb)) chet(t); };
    if (!BU) for (const v of VK) { const R = this.rang?.[LV.indexOf(v)]; if (R) v.tum.forEach((t, i) => { if (!R[i] || !kor(t.bb)) return; g.globalAlpha = R[i][1]; g.fillStyle = R[i][0]; g.fill(t.yol, "evenodd"); }); g.globalAlpha = R ? .5 : .22; ichi(v); }
    else { g.globalAlpha = .55; ichi(BU); g.globalAlpha = .5; g.lineWidth = 1.2 * px; for (const v of VK) if (v !== BU) chet(v); }
    g.globalAlpha = 1; g.strokeStyle = "#eef7f8"; g.lineWidth = (this.vi < 0 ? 1.3 : 1.6) * px; if (BU) chet(BU); else for (const v of VK) v.chet ? g.stroke(v.chet) : chet(v);
    if (this.vilUstida >= 0) { const v = LV[this.vilUstida]; g.strokeStyle = "#ffd24a"; g.lineWidth = 3 * px; g.stroke(v.yol); g.fillStyle = "#ffd24a14"; g.fill(v.yol, "evenodd"); }
    const t = this.tumanUstida >= 0 ? this.tumanUstida : this.tuman; if (t >= 0) { g.strokeStyle = "#ffd24a"; g.lineWidth = 3 * px; chet(BU.tum[t]); if (res > 60 && this.tumanUstida >= 0 && t !== this.tuman) { g.fillStyle = "#ffd24a1c"; g.fill(BU.tum[t].yol); } }
    g.setTransform(1, 0, 0, 1, 0, 0); const m = d / res, [X0, Y0] = this.dunyo(0, 0);
    const chiz = (i, w, r) => { g.beginPath(); this.yol(g, i, m, -X0 * m, -Y0 * m); g.strokeStyle = r; g.lineWidth = w * d; g.stroke(); };
    if (this.ustida >= 0 && this.ustida !== this.tanlangan) chiz(this.ustida, 2.5, "#fff");
    if (this.tanlangan >= 0) { chiz(this.tanlangan, 7, "#0f1c2a"); chiz(this.tanlangan, 3.5, "#fff"); }
    this.yozuv(g); this.olchovChiz(g); this.on.kadr?.();
  }
  tor(g) {
    const [a, b] = this.lonlat(...this.dunyo(0, this.h)), [c, e] = this.lonlat(...this.dunyo(this.w, 0)), q = [.01, .02, .05, .1, .25, .5, 1, 2, 5].find(v => (c - a) / v < 9) || 5, d = this.d;
    g.setTransform(d, 0, 0, d, 0, 0); g.strokeStyle = "#3a7480"; g.globalAlpha = .5; g.lineWidth = 1; g.beginPath();
    for (let v = Math.ceil(a / q) * q; v < c; v += q) { const x = this.ekran(this.metr(v, 40)[0], 0)[0]; g.moveTo(x, 0); g.lineTo(x, this.h); }
    for (let v = Math.ceil(b / q) * q; v < e; v += q) { const y = this.ekran(0, this.metr(64, v)[1])[1]; g.moveTo(0, y); g.lineTo(this.w, y); }
    g.stroke(); g.globalAlpha = 1;
  }
  yozuv(g) {
    const d = this.d, res = this.res; g.setTransform(d, 0, 0, d, 0, 0); g.textAlign = "center"; g.lineJoin = "round";
    const J = [], L = [], qosh = (t, ga, kat, rang) => L.push([t, ga, kat, rang]);   // katta hudud nomi birinchi, ustma-ust tushgan nom yozilmaydi
    if (res > 25) this.CH.vil.forEach((v, i) => {
      const bu = i === this.vi, W = this.VIL[i]; if (!bu && (this.vi < 0 ? res > 700 : true)) qosh(v, W.ga * 1e6, this.vi < 0 && res < 2600 ? 15 : 13, this.vi < 0 ? "#fff" : "#a9c4ca");
      if (bu || (this.vi < 0 && res <= 700)) v.tum.forEach((t, k) => { if (res * res * 900 < W.tum[k].ga) qosh(t, W.tum[k].ga, res > 300 ? 13 : 16, "#fff"); });
    });
    for (const [t, , kat, rang] of L.sort((a, b) => b[1] - a[1])) {
      g.font = `600 ${kat}px Bahnschrift, 'Segoe UI', sans-serif`; const [x, y] = this.ekran(...t.belgi), w = g.measureText(t.qisqa).width / 2 + 3; if (x + w < 0 || x - w > this.w || y < 0 || y - kat > this.h) continue;
      const dy = [0, kat + 2, -kat - 2].find(o => !J.some(q => x - w < q[2] && x + w > q[0] && y + o - kat < q[3] && y + o + 4 > q[1])); if (dy === undefined) continue; J.push([x - w, y + dy - kat, x + w, y + dy + 4]); g.strokeStyle = "#0a2833"; g.lineWidth = 4; g.strokeText(t.qisqa, x, y + dy); g.fillStyle = rang; g.fillText(t.qisqa, x, y + dy);
    }
    if (this.tanlangan >= 0) { const i = this.tanlangan, bb = this.D.bb, [x, y] = this.ekran((bb[4 * i] + bb[4 * i + 2]) / 2, bb[4 * i + 1]), s = this.belgiMatn; g.font = "600 15px Bahnschrift, 'Segoe UI', sans-serif"; const w = g.measureText(s).width + 26; g.fillStyle = "#ffd24a"; g.beginPath(); g.roundRect(x - w / 2, y - 45, w, 32, 5); g.fill(); g.fillStyle = "#1c1a08"; g.fillText(s, x, y - 24); }
    if (this.belgi) { const [x, y] = this.ekran(...this.belgi); g.strokeStyle = "#0f1c2a"; g.lineWidth = 6; const k = () => { g.beginPath(); g.arc(x, y, 9, 0, 7); g.moveTo(x - 16, y); g.lineTo(x + 16, y); g.moveTo(x, y - 16); g.lineTo(x, y + 16); g.stroke(); }; k(); g.strokeStyle = "#ffd24a"; g.lineWidth = 2.5; k(); }
  }
  /* --- o'lchash --- */
  masofa(P) { let s = 0; for (let i = 1; i < P.length; i++) s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) * this.kos((P[i][1] + P[i - 1][1]) / 2); return s; }
  yuza(P) { let s = 0, y = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; y += p[1]; }); return Math.abs(s) / 2 * this.kos(y / P.length) ** 2; }
  olchovChiz(g) {
    const o = this.olchov; if (!o || !o.length) return; const P = this.olchovUch && !this.olchovTugadi ? [...o, this.olchovUch] : o, d = this.d; g.setTransform(d, 0, 0, d, 0, 0);
    g.beginPath(); P.forEach((p, i) => { const q = this.ekran(...p); i ? g.lineTo(...q) : g.moveTo(...q); }); if (P.length > 2) { g.closePath(); g.fillStyle = "#ffd24a30"; g.fill(); }
    g.strokeStyle = "#0f1c2a"; g.lineWidth = 5; g.stroke(); g.strokeStyle = "#ffd24a"; g.lineWidth = 2.5; g.stroke();
    for (const p of o) { const q = this.ekran(...p); g.beginPath(); g.arc(q[0], q[1], 4.5, 0, 7); g.fillStyle = "#fff"; g.fill(); }
  }
  /* --- harakat --- */
  chek() { this.res = Math.max(.35, Math.min(4200, this.res)); const [a, b, c, e] = this.dun; this.cx = Math.max(a - 3e4, Math.min(c + 3e4, this.cx)); this.cy = Math.max(b - 3e4, Math.min(e + 3e4, this.cy)); }
  zoom(f, x = this.w / 2, y = this.h / 2) { const [X, Y] = this.dunyo(x, y); this.res *= f; this.chek(); this.cx = X - (x - this.w / 2) * this.res; this.cy = Y - (y - this.h / 2) * this.res; this.chek(); this.harakat = true; this.sora(); this.tinch(); }
  tinch() { clearTimeout(this.tt); this.tt = setTimeout(() => { this.harakat = false; this.sora(); this.on.tinch?.(); }, 160); }
  uch(cx, cy, res, ms = 650) {
    cancelAnimationFrame(this.ur); const a = [this.cx, this.cy, Math.log(this.res)], b = [cx, cy, Math.log(res)], t0 = performance.now(); if (matchMedia("(prefers-reduced-motion:reduce)").matches || document.hidden) ms = 0;
    const q = t => { const k = ms ? Math.min(1, Math.max(0, (t - t0) / ms)) : 1, e = 1 - (1 - k) ** 3; const r = Math.exp(a[2] + (b[2] - a[2]) * e), z = Math.abs(b[2] - a[2]) < .01 ? e : (r - Math.exp(a[2])) / (Math.exp(b[2]) - Math.exp(a[2])); this.cx = a[0] + (b[0] - a[0]) * z; this.cy = a[1] + (b[1] - a[1]) * z; this.res = r; this.harakat = this.uchmoqda = k < 1; if (k < 1) { this.kadr(); this.ur = requestAnimationFrame(q); } else { this.sora(); this.tinch(); } };
    q(performance.now());
  }
  sigdir([a, b, c, e], ms, engRes = 0, k = 1.06) {
    const u = this.chekka, W = Math.max(120, this.w - u.l - u.r), H = Math.max(120, this.h - u.t - u.b), res = Math.max(engRes, (c - a) / W * k, (e - b) / H * k);
    this.uch((a + c) / 2 - (u.l - u.r) / 2 * res, (b + e) / 2 - (u.t - u.b) / 2 * res, res, ms);
  }
  hodisalar() {
    const c = this.c, B = new Map(); let s = null, yurdi = false, om = 0; const j = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    c.addEventListener("pointerdown", e => { if (e.button) return; cancelAnimationFrame(this.ur); this.uchmoqda = false; try { c.setPointerCapture(e.pointerId); } catch { } B.set(e.pointerId, j(e)); s = j(e); yurdi = false; if (B.size === 2) { const [p, q] = [...B.values()]; om = Math.hypot(p[0] - q[0], p[1] - q[1]); yurdi = true; } });
    c.addEventListener("pointermove", e => {
      const p = j(e); if (!B.has(e.pointerId)) { this.on.yur?.(p[0], p[1]); return; }
      const o = B.get(e.pointerId); if (!yurdi && Math.hypot(p[0] - s[0], p[1] - s[1]) < 4) return; yurdi = true; c.classList.add("ushla"); B.set(e.pointerId, p);
      if (B.size === 2) { const [a, b] = [...B.values()], u = Math.hypot(a[0] - b[0], a[1] - b[1]); if (om) this.zoom(om / u, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); om = u; return; }
      this.cx -= (p[0] - o[0]) * this.res; this.cy -= (p[1] - o[1]) * this.res; this.chek(); this.harakat = true; this.sora(); this.on.sur?.();
    });
    const t = e => { if (!B.delete(e.pointerId)) return; c.classList.remove("ushla"); if (yurdi) this.tinch(); else if (e.type === "pointerup") this.on.bos?.(...j(e)); };
    c.addEventListener("pointerup", t); c.addEventListener("pointercancel", t); c.addEventListener("pointerleave", () => this.on.chiq?.());
    c.addEventListener("wheel", e => { e.preventDefault(); cancelAnimationFrame(this.ur); this.uchmoqda = false; this.zoom(Math.exp(Math.max(-120, Math.min(120, e.deltaMode ? e.deltaY * 33 : e.deltaY)) * .0022), ...j(e)); }, { passive: false });
    c.addEventListener("dblclick", e => this.on.ikki?.(...j(e)));
    c.addEventListener("keydown", e => { const q = 90 * this.res, o = { ArrowLeft: [-q, 0], ArrowRight: [q, 0], ArrowUp: [0, -q], ArrowDown: [0, q] }[e.key]; if (o) { e.preventDefault(); this.cx += o[0]; this.cy += o[1]; this.chek(); this.sora(); this.tinch(); } else if (e.key === "+" || e.key === "=") this.zoom(.6); else if (e.key === "-") this.zoom(1.6); });
  }
}
