"use strict";
const $ = s => document.querySelector(s), NB = "\u202f";
const n = (v, k = 0) => (Math.round(v * 10 ** k) / 10 ** k).toFixed(k).replace(/\B(?=(\d{3})+(?!\d))(?<!\.\d*)/g, NB).replace(".", ",");
const gek = v => n(v, 2);   // gektar: hamma joyda verguldan keyin ikki xona
const xav = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), apo = s => s.replace(/['`‘’ʼ]/g, "ʻ");
const ic = k => `<svg class="ic"><use href="#i-${k}"/></svg>`;

const GR = [["Tashlandiq, 3+ yil", "#ff5f4c"], ["Begona oʻt bosgan", "#74d66a"], ["Shudgorlangan, ekilmagan", "#d99a5b"], ["2026 yilda qarovsiz qolgan", "#ffd24a"], ["Holati aniqlanmagan", "#c9d6d9"], ["Foydalanilmoqda", "#4b9a94"], ["Holati aniqlanmagan", "#c9d6d9"]];
const GS = { 1: 0, 2: 0, 3: 0, 13: 5, 10: 1, 11: 1, 4: 2, 5: 2, 6: 3, 12: 4, 7: 5, 8: 5, 9: 6 };
const SINF = { 1: "Tashlandiq, Sentinel va Maxar tasdiqlagan", 2: "Tashlandiq, faqat Sentinel boʻyicha", 3: "Tashlandiq, lalmi yoki adir yer (ishonchi past)", 13: "Foydalanilmoqda, lekin begona oʻt bor", 4: "2026 yilda shudgorlangan, ekilmagan", 5: "2026 yilda shudgorlangan, ekilmagan", 6: "2026 yilda ekilmagan, qarovsiz", 7: "Foydalanilmoqda", 8: "Foydalanilmoqda (beda, bogʻ)", 9: "Holati aniqlanmagan", 10: "Begona oʻt bosgan, 3+ yil ekilmagan", 11: "Begona oʻt bosgan, 1–2 yil ekilmagan", 12: "Holati aniqlanmagan" };
const EK = { 0: "yozuv yoʻq", 1: "bugʻdoy", 2: "paxta", 3: "beda", 4: "makka", 5: "sholi", 6: "mosh", 7: "poliz", 8: "kartoshka", 9: "piyoz", 255: "solishtirilmagan", 10: "“Boshqa”", 11: "ozuqa ekini", 12: "bogʻ", 13: "boshqa ekin", 14: "bir nechta ekin", 15: "tariq" };
const YF = [["Hammasi", 0, 99], ["2 yil", 2, 99], ["3 yil", 3, 99], ["6 yil", 6, 99]];   // oxirgi necha yil ketma-ket ekilmagan (shuncha yoki koʻproq); hisob.py dagi YF bilan bir xil
const KET = [2, 3], KETN = k => `Oxirgi ${k} yil ketma-ket`, KETY = k => `${2027 - k}–2026`;
const SAHIFA = [["", "Xarita"], ["jadval", "Dalalar jadvali"], ["hisobot", "Hisobotlar"], ["tekshiruv", "Tekshiruv"], ["usul", "Usul haqida"]];
const OY = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr"];

/* CH: chegaralar (viloyat, tuman). U: viloyatlar yigʻindisi. M, D: tanlangan viloyat dalalari, respublikada boʻsh */
const YOPIQ = [4, 6];   // panelda chiqmaydigan guruhlar (GR raqami): doim yashil, noaniq yoki suv. Xaritada ular rangsiz, oddiy kontur boʻlib turadi. Qaytarish uchun roʻyxatni boʻshatish kifoya, maʼlumot oʻzgarmagan
let CH, U, VI, M, D, X, SANA = {}, TAHR = false; const S = { vil: null, davr: 13, gr: new Set([0, 1, 2, 3, 4, 5, 6].filter(g => !YOPIQ.includes(g))), yf: 0, tuman: -1, yil: 2026, dala: -1, sahifa: "", solish: 0 };
let RO = []; try { RO = JSON.parse(localStorage.getItem("tekshiruv") || "[]"); for (const r of RO) r.v ??= "buxoro"; } catch { }
const saqla = () => { try { localStorage.setItem("tekshiruv", JSON.stringify(RO)); } catch { xabar("Roʻyxatni brauzer xotirasiga saqlab boʻlmadi"); } nav(); };
const vi = () => S.vil ? VI.get(S.vil) : -1, vNom = v => apo(CH.vil[VI.get(v)].nom), joy = () => S.vil ? vNom(S.vil) : "Oʻzbekiston", yl = (p = "") => "#/" + [S.vil, p].filter(Boolean).join("/"), boshVil = () => !!S.vil && !M.n;
const qisqa = t => apo(t.replace(/ (tumani|viloyati|Respublikasi)$/, "")), G = i => GS[D.sinf[i]];
const NO = id => id > 2e5 ? `${Math.floor(id / 1000)}-${id % 1000}` : `${id}`;   // bo'lingan dalaning qismi: 75640001 -> 75640-1
const qismlar = id => { const L = []; if (id > 2e5) for (let a = Math.floor(id / 1000) * 1000 + 1, i; (i = orDala(a)) >= 0; a++) L.push(i); return L; };
const orDala = id => { let a = 0, b = M.n - 1; while (a <= b) { const k = (a + b) >> 1; if (D.id[k] === id) return k; D.id[k] < id ? a = k + 1 : b = k - 1; } return -1; };

function xabar(t, ms = 3500) { const e = $("#xabar"); e.textContent = t; e.hidden = false; clearTimeout(xabar.t); if (ms) xabar.t = setTimeout(() => e.hidden = true, ms); }
function yuklab(nom, matn) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + matn], { type: "text/csv;charset=utf-8" })); a.download = nom; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
const csv = R => R.map(r => r.map(v => { v = String(v ?? ""); if (/^[=+@\t]/.test(v) || (/^-/.test(v) && isNaN(v.replace(",", ".")))) v = "'" + v; return /[";\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; }).join(";")).join("\r\n");

/* ---------- hisoblash ---------- */
function yilMos(i) { const f = YF[S.yf]; return !S.yf || (G(i) < 4 && D.yil[i] >= f[1] && D.yil[i] <= f[2]); }
function kodla() {
  const k = X.kod, y = S.yil - 2019;
  for (let i = 0; i < M.n; i++) {
    if (S.tah && TAN.has(i)) { k[i] = 8; continue; }
    if (S.tuman >= 0 && D.tuman[i] !== S.tuman) { k[i] = 255; continue; }
    if (D.och[i]) { k[i] = S.tah ? 7 : 255; continue; }
    if (S.yil === 2026) { const g = G(i); k[i] = !yilMos(i) ? 255 : YOPIQ.includes(g) ? 9 : S.gr.has(g) ? g : 255; }
    else { const g = D.T[8 * i + y] >= 50 ? 0 : 5; k[i] = S.gr.has(g) ? g : 255; }
  }
  X.ranglar = [...GR.map(g => g[1]), "#dfe6ea", "#ff4fd8", "#fff"]; X.tuman = S.tuman; ranglash(); X.yangi();
}
/* har tumanda guruhlar maydoni; yakuniy 2026 natijasi piksel boʻyicha, dala ichidagi aralashma ham hisobga olinadi */
function yigindi(yf = S.yf) {
  const f = YF[yf], R = M.tuman.map(() => new Float64Array(7));
  for (let i = 0; i < M.n; i++) { if (D.och[i]) continue; if (yf && !(G(i) < 4 && D.yil[i] >= f[1] && D.yil[i] <= f[2])) continue; const r = R[D.tuman[i]]; for (let g = 0; g < 7; g++) r[g] += D.sg[7 * i + g]; }
  return R;
}
/* joriy darajadagi qatorlar: respublikada viloyatlar, viloyatda tumanlar. g: 7 guruh (2026), T: 8 yil, jm: tahlil qilingan yer */
function satr(yf = S.yf) {
  const k = [S.vil, yf, OV].join("|"); if (satr.k?.[yf] === k) return satr.q[yf]; let L;
  if (!S.vil) L = CH.vil.map((v, i) => { const u = U[v.k], r = { i, nom: v.nom, g: new Float64Array(7), T: new Float64Array(8), jm: 0 }; if (u) u.jm.forEach((j, t) => { r.jm += j; for (let g = 0; g < 7; g++) r.g[g] += u.g[yf][t][g]; for (let y = 0; y < 8; y++) r.T[y] += u.T[t][y]; }); return r; });
  else { const R = yigindi(yf); L = M.tuman.map((nom, i) => ({ i, nom, g: R[i], T: new Float64Array(8), jm: 0 })); for (let i = 0; i < M.n; i++) if (!D.och[i]) { const r = L[D.tuman[i]]; r.jm += D.ga[i]; for (let y = 0; y < 8; y++) r.T[y] += D.T[8 * i + y] / 100 * D.ga[i]; } }
  (satr.k ??= {})[yf] = k; (satr.q ??= {})[yf] = L; return L;
}
const yigin = L => L.reduce((a, r) => { a.jm += r.jm; r.g.forEach((v, i) => a.g[i] += v); r.T.forEach((v, i) => a.T[i] += v); return a; }, { g: new Float64Array(7), T: new Float64Array(8), jm: 0 });
const joriy = () => S.tuman >= 0 ? satr()[S.tuman] : yigin(satr()), bosh = r => S.yil === 2026 ? foy(r.g) : r.T[S.yil - 2019];
/* respublikada tumanlar foydalanilmayotgan yer ulushi boʻyicha boʻyaladi */
const XR = [[0, "#4a4526", "5% gacha"], [5, "#786a2b", "5–10%"], [10, "#a58c33", "10–15%"], [15, "#d3b03e", "15–20%"], [20, "#ffd84f", "20% dan koʻp"]];
function ranglash() {
  const y = S.yil - 2019; X.rang = S.vil ? null : CH.vil.map(v => { const u = U[v.k]; return u && v.tum.map((_, t) => { if (!u.jm[t]) return null; const f = y === 7 ? [0, 1, 2, 3].reduce((a, g) => a + (S.gr.has(g) ? u.g[S.yf][t][g] : 0), 0) : u.T[t][y]; return [XR.findLast(q => 100 * f / u.jm[t] >= q[0])[1], .85]; }); });
}
const foy = r => r[0] + r[1] + r[2] + r[3], jami = r => r.reduce((a, b) => a + b, 0);

/* ---------- dalalarni qoʻlda oʻchirish: serverda saqlanadi, asl maʼlumot oʻzgarmaydi ---------- */
const TAN = new Set(), TAX = []; let OV = 0, ochSon = 0;
const soni = () => M.n - ochSon, ulush = (a, b) => b > 0 ? 100 * a / b : 0;
function ochQabul(ids) { D.och.fill(0); ochSon = 0; for (const id of ids) { const i = orDala(id); if (i >= 0) { D.och[i] = 1; ochSon++; } } OV++; }
const yigGa = L => L.reduce((s, i) => s + D.ga[i], 0);
function tahrir(on) {
  if (on && S.dala >= 0) location.hash = yl(); if (!on && S.chizish) tanChiz(false); if (on && X.olchov) olcha(false);
  S.tah = X.tahrir = on; TAN.clear(); $("[data-a=ochir]").classList.toggle("on", on); kodla(); ong(); if (on) xabar("Oʻchiriladigan dalalarni bosib tanlang", 3000);
}
function tahPanel() {
  const T = [...TAN], a = T.filter(i => !D.och[i]), b = T.filter(i => D.och[i]); let o = 0, f = 0; for (let i = 0; i < M.n; i++) if (D.och[i]) { o += D.ga[i]; for (let g = 0; g < 4; g++) f += D.sg[7 * i + g]; }
  $("#ong").innerHTML = `<div class="bosh" style="margin-top:0"><h2>Dalalarni oʻchirish</h2><button class="hav" data-t="tugat">Tugatish</button></div>
<p class="k">Dalani bosing, u pushti boʻladi. Yana bossangiz, tanlov olinadi. Koʻp dalani birdan olish uchun atrofini chizing.</p>
<div class="tugs"><button class="tug o ${S.chizish ? "on" : ""}" data-t="chiz">${S.chizish ? "Chizishni bekor qilish" : "Atrofini chizib tanlash"}</button></div>
<div class="blk"><h2>Tanlangan</h2><div class="tson">${n(T.length)} dala<span>${gek(yigGa(T))} ga</span></div>
<div class="tugs">${b.length ? `<button class="tug" data-t="qaytar">Qaytarish: ${n(b.length)} dala</button>` : ""}<button class="tug ${b.length && !a.length ? "o" : ""}" data-t="ochir" ${a.length ? "" : "disabled"}>${ic("ochir")}Oʻchirish${a.length ? `: ${n(a.length)} dala` : ""}</button><button class="tug o" data-t="boshat" ${T.length ? "" : "disabled"}>Tanlovni bekor qilish</button></div></div>
<div class="blk"><h2>Oʻchirilgan</h2><div class="tson">${n(ochSon)} dala<span>${gek(o)} ga</span></div><p class="k">${ochSon ? `Shundan ${gek(f)} ga foydalanilmayotgan yer edi. Ular xaritada kulrang, bosib tanlasangiz qaytarish mumkin.` : "Hozircha hech narsa oʻchirilmagan."}</p>
<div class="tugs">${TAX.length ? `<button class="tug o" data-t="orqaga">Oxirgi amalni bekor qilish</button>` : ""}${ochSon ? `<button class="tug o" data-t="hamma">Hammasini asl holiga qaytarish</button>` : ""}</div></div>
<p class="k" style="margin-top:14px;font-size:13px">Oʻchirilgan dala xarita, jadval, hisobot, Excel va SHP dan chiqadi. Asl maʼlumot saqlanib turadi.</p>`;
}
async function ochirYubor(L, och, tax = true) {
  if (!L.length || ochirYubor.band) return false; ochirYubor.band = true;
  try {
    const r = await fetch(`/ochir/${S.vil}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids: L.map(i => D.id[i]), och }) }); if (!r.ok) throw 0;
    ochQabul((await r.json()).ids); if (tax) TAX.push([L, och]); TAN.clear(); for (const k in YK) delete YK[k]; U = (await fetch("/umumiy").then(r => r.json()).catch(() => ({ vil: U }))).vil; OV++; yangila(); xabar(`${n(L.length)} dala ${och ? "oʻchirildi" : "qaytarildi"}`); return true;
  } catch { xabar("Saqlanmadi. Internet yoki VPNʼni tekshiring.", 6000); return false; } finally { ochirYubor.band = false; }
}
function tanla(L, almash) { for (const i of L) almash && TAN.has(i) ? TAN.delete(i) : TAN.add(i); kodla(); tahPanel(); }
function tanChiz(on) { S.chizish = on; X.olchov = on ? [] : null; X.olchovUch = null; X.olchovTugadi = false; $("#xarita").classList.toggle("olch", on); if (on) chizMatn(); else $("#xabar").hidden = true; X.sora(); if (S.tah) tahPanel(); }
const chizMatn = () => xabar(X.olchov.length < 2 ? "Hudud atrofida nuqtalarni ketma-ket bosing" : "Tugatish uchun ikki marta bosing", 0);
/* nuqtalarining yarmidan koʻpi chizilgan hudud ichida boʻlgan va xaritada koʻrinib turgan dalalar */
function ichida(P) {
  const x0 = Math.min(...P.map(p => p[0])), x1 = Math.max(...P.map(p => p[0])), y0 = Math.min(...P.map(p => p[1])), y1 = Math.max(...P.map(p => p[1])), { bb, fr, rs, pts } = D, L = [];
  const ich = (x, y) => { let o = false; for (let a = 0, b = P.length - 1; a < P.length; b = a++) if (P[a][1] > y !== P[b][1] > y && x < (P[b][0] - P[a][0]) * (y - P[a][1]) / (P[b][1] - P[a][1]) + P[a][0]) o = !o; return o; };
  for (let i = 0; i < M.n; i++) { if (X.kod[i] === 255 || X.kod[i] === 7 || bb[4 * i] > x1 || bb[4 * i + 2] < x0 || bb[4 * i + 1] > y1 || bb[4 * i + 3] < y0) continue; let k = 0; const a = rs[fr[i]], b = rs[fr[i] + 1]; for (let p = a; p < b; p++) k += ich(pts[2 * p], pts[2 * p + 1]); if (k * 2 > b - a) L.push(i); }
  return L;
}
function tahBos(t, e) {
  if (t === "tugat") tahrir(false); else if (t === "chiz") tanChiz(!S.chizish); else if (t === "boshat") { TAN.clear(); kodla(); tahPanel(); }
  else if (t === "ochir") ochirYubor([...TAN].filter(i => !D.och[i]), true); else if (t === "qaytar") ochirYubor([...TAN].filter(i => D.och[i]), false);
  else if (t === "orqaga") { const [L, och] = TAX.at(-1); ochirYubor(L, !och, false).then(ok => { if (ok) { TAX.pop(); tahPanel(); } }); }
  else if (t === "hamma") { if (e.dataset.rost) { const L = []; for (let i = 0; i < M.n; i++) if (D.och[i]) L.push(i); ochirYubor(L, false); } else { e.dataset.rost = 1; e.textContent = `Rostdanmi? ${n(ochSon)} dala qaytadi`; e.classList.remove("o"); } }
}

/* ---------- panellar ---------- */
function nav() { $("#nav").innerHTML = SAHIFA.map(([k, t]) => `<a href="${yl(k)}" class="${S.sahifa === k ? "on" : ""}"${S.sahifa === k ? ' aria-current="page"' : ""}>${t}${k === "tekshiruv" && RO.length ? `<span class="b">${RO.length}</span>` : ""}</a>`).join(""); }
const seg = (nom, L, on) => `<div class="seg" data-seg="${nom}">${L.map(([t, q, ochiq = true]) => `<button data-q="${q}" class="${String(q) === String(on) ? "on" : ""}" aria-pressed="${String(q) === String(on)}"${ochiq ? "" : " disabled"}>${t}</button>`).join("")}</div>`;
const vilSel = (id, q = "") => { const L = CH.vil.map(v => [v.k, vNom(v.k)]), o = ([k, t]) => `<option value="${k}"${k === S.vil ? " selected" : ""}>${t}</option>`; return `<select class="sel" ${id} aria-label="Hudud"${q}><option value=""${S.vil ? "" : " selected"}>Oʻzbekiston Respublikasi</option><optgroup label="Maʼlumoti bor">${L.filter(v => U[v[0]]).map(o).join("")}</optgroup><optgroup label="Maʼlumoti hali qoʻshilmagan">${L.filter(v => !U[v[0]]).map(o).join("")}</optgroup></select>`; };
function chap() {
  const b = S.yil === 2026, r = joriy(), ek = r.T[S.yil - 2019], rs = !S.vil, A = satr(0), Q = b ? GR.map(([t, c], g) => [g, t, c, r.g[g]]).filter(q => !YOPIQ.includes(q[0])) : [[0, "Ekilmagan", GR[0][1], ek], [5, "Qolgan ekin yeri", GR[5][1], r.jm - ek]];
  $("#chap").innerHTML = `${vilSel('id="s-vil"')}
${rs ? "" : `<select class="sel" id="s-tum" aria-label="Tuman"><option value="-1">Barcha tumanlar</option>${M.tuman.map((t, i) => `<option value="${i}"${i === S.tuman ? " selected" : ""}>${apo(t)}${M.n && !A[i].jm ? " (maʼlumot yoʻq)" : ""}</option>`).join("")}</select>`}
${boshVil() ? "" : `<div class="bosh"><h2>Yer holati, ${S.yil}</h2><span class="k">gektar</span></div>
${Q.map(([g, t, c, v]) => { const son = `<i style="background:${c}"></i><span>${t}</span><span class="b">${b && S.yf && g > 3 ? "–" : gek(v)}</span>`; return rs && (g > 3 || !b) ? `<div class="q oddiy"><b></b>${son}</div>` : `<button class="q" role="checkbox" aria-checked="${S.gr.has(g)}" data-gr="${g}"><b class="ch">${ic("belgi")}</b>${son}</button>`; }).join("")}
${b ? "" : `<p class="k" style="margin-top:6px;font-size:13.5px">${S.yil} yil faqat Sentinel boʻyicha. Toʻliq holat 2026 yil uchun.</p>`}
${rs ? `<div class="blk"><h2>Foydalanilmayotgan yer ulushi</h2><div class="xr">${XR.map(x => `<div><i style="background:${x[1]}"></i>${x[2]}</div>`).join("")}</div><p class="k" style="margin-top:7px;font-size:13.5px">Tumanlar ekin yeriga nisbatan ulushi boʻyicha boʻyalgan. Boʻyalmagan joyning maʼlumoti hali qoʻshilmagan.</p></div>` : ""}
<div class="blk"><h2>Oxirgi necha yil ekilmagan</h2>${seg("yf", YF.map((f, i) => [f[0], i, b]), b ? S.yf : 0)}</div>`}
<div class="blk"><h2>Fon</h2>${seg("fon", [["Xarita", "xarita"], ["ArcGIS", "arcgis"]], X.fon)}${X.fon === "sentinel" && (rs || boshVil()) ? `<p class="k" style="margin-top:7px;font-size:13.5px">Sentinel surati faqat maʼlumoti bor viloyatlarda chiqadi.</p>` : ""}</div>
<div class="blk"><h2>Keyingi qatlamlar</h2>${["Shoʻrlanish belgisi", "Qaytarish navbati", "Kanal va kollektorlar"].map(t => `<div class="keyin">${t}<small>tayyorlanadi</small></div>`).join("")}</div>`;
}
const birxil = () => S.vil ? !!U[S.vil]?.y26 : Object.values(U).every(u => u.y26);   // grafikdagi 2026 yil yakuniy son bilan bitta
function vaqt() {
  $("#vaqt").hidden = !!S.sahifa || boshVil() || (S.tuman >= 0 && !satr(0)[S.tuman].jm); if ($("#vaqt").hidden) return;
  const v = S.tuman < 0 ? yigin(satr(0)).T : satr(0)[S.tuman].T;
  const W = Math.max(320, $("#vaqt").clientWidth - (innerWidth <= 1180 ? 36 : innerWidth <= 1500 || innerHeight <= 860 ? 208 : 244)), H = 108, m = Math.max(...v, 1), P = [...v].map((q, i) => [W / 8 * (i + .5), H - 28 - (H - 58) * q / m]), d = P.map(p => p.map(q => q.toFixed(1)).join(",")).join("L");
  $("#vaqt").innerHTML = `<div><h2>Ekilmagan yer, gektar</h2><p class="k">${birxil() ? "2026 yil Maxar bilan ham tekshirilgan, oldingi yillar faqat Sentinel boʻyicha." : "Faqat Sentinel hisobi, yakuniy sondan farq qiladi."}</p></div><svg class="b" viewBox="0 0 ${W} ${H}" role="group" aria-label="Yilni tanlash"><path d="M${P[0][0]},${H - 28}L${d}L${P[7][0]},${H - 28}Z" fill="#ffd24a26"/><path d="M${d}" fill="none" stroke="#ffd24a" stroke-width="2.5"/>${P.map((p, i) => { const on = 2019 + i === S.yil; return `<g data-yil="${2019 + i}" tabindex="0" role="button" aria-pressed="${on}" aria-label="${2019 + i} yil, ${gek(v[i])} gektar" text-anchor="middle" fill="${on ? "#fff" : "#cfe2e5"}" font-weight="${on ? 600 : 400}"><rect x="${p[0] - W / 16}" y="0" width="${W / 8}" height="${H}" fill="transparent"/><circle cx="${p[0]}" cy="${p[1]}" r="${on ? 8 : 4.5}" fill="#ffd24a"/><text x="${p[0]}" y="${p[1] - 13}" font-size="${Math.min(14.5, W / 8 / 4.7).toFixed(1)}">${gek(v[i])}</text><text x="${p[0]}" y="${H - 6}" font-size="15.5">${2019 + i}</text></g>`; }).join("")}</svg>`;
}
function ong() { S.tah ? tahPanel() : S.dala >= 0 ? pasport() : umumiy(); chekka(); }
function umumiy() {
  const e = $("#ong"), b = S.yil === 2026, rs = !S.vil, tm = S.tuman >= 0, nom = tm ? apo(M.tuman[S.tuman]) : joy(), orq = tm ? `<button class="orq" data-orqa="viloyat">${ic("chap")}${joy()}</button>` : rs ? "" : `<button class="orq" data-orqa="respublika">${ic("chap")}Respublika</button>`;
  if (boshVil()) { e.innerHTML = `${orq}<h2>${nom}</h2><p class="izoh">Bu viloyat maʼlumoti hali qoʻshilmagan. Hozircha faqat chegaralari bor.</p><h2 style="margin:16px 0 3px">Tumanlar</h2>${M.tuman.map((t, i) => `<button class="t bitta ${i === S.tuman ? "on" : ""}" data-tum="${i}"><div>${apo(t)}</div></button>`).join("")}<div class="tugs"><button class="tug" data-orqa="respublika">Respublika boʻyicha maʼlumot</button></div>`; return; }
  const A = satr(), J0 = satr(0), r = joriy(), jm = tm ? J0[S.tuman].jm : yigin(J0).jm, f = bosh(r), L = A.map(q => [q.i, q.nom, bosh(q), ulush(bosh(q), J0[q.i].jm), J0[q.i].jm]), T = L.filter(q => q[4]).sort((a, c) => c[2] - a[2]), yoq = L.filter(q => !q[4]), mx = Math.max(T[0]?.[2] || 0, 1), kq = i => { const L = satr(i); return foy(tm ? L[S.tuman].g : yigin(L).g); };
  const izoh = rs ? `Hozircha faqat ${T.map(q => qisqa(q[1])).join(", ")} maʼlumoti bor. Qolgan viloyatlar bu songa kirmagan.` : tm ? "" : apo(M.izoh);
  e.innerHTML = `${orq}<h2>${nom}, ${b && KET.includes(YF[S.yf][1]) ? Array.from({ length: YF[S.yf][1] }, (_, i) => 2026 - i).join(", ") : S.yil}</h2>${jm ? `<div class="katta">${gek(f)} ga</div>
<p class="izoh">yer ${!b ? "ekilmagan (Sentinel)" : S.yf ? `oxirgi ${YF[S.yf][1]} yil ketma-ket foydalanilmayapti` : "foydalanilmayapti"}. Bu tahlil qilingan ekin yerining ${n(ulush(f, jm), 1)} foizi.</p>
${b ? `<div class="stk">${[0, 1, 2, 3].map(g => `<i style="flex:${r.g[g].toFixed(1)};background:${GR[g][1]}" title="${GR[g][0]}: ${gek(r.g[g])} ga"></i>`).join("")}</div>
<h2 style="margin:20px 0 3px">Necha yildan beri</h2><div class="ket" data-seg="yf">${[["2026 yilda", "", 0], ...KET.map(k => [KETN(k), KETY(k), YF.findIndex(f => f[1] === k)])].map(([t, y, i]) => { const v = kq(i); return `<button class="${S.yf === i ? "on" : ""}" data-q="${i}" aria-pressed="${S.yf === i}" title="Xaritada koʻrsatish"><span>${t}${y ? `<small>${y}</small>` : ""}</span><span class="b">${gek(v)} ga</span><span class="b">${n(ulush(v, jm), 1)}%</span></button>`; }).join("")}</div>` : ""}` : `<p class="izoh">Bu tuman maʼlumoti hali qoʻshilmagan.</p>`}
${izoh ? `<p class="k" style="margin-top:12px;font-size:13.5px">${izoh}</p>` : ""}
<h2 style="margin:20px 0 3px">${rs ? "Viloyatlar" : "Tumanlar"}</h2><div class="t bt"><div>${rs ? "Viloyat" : "Tuman"}</div><div></div><span>gektar</span><span>ulushi</span></div>
${T.map(([i, t, v, q]) => `<button class="t ${!rs && i === S.tuman ? "on" : ""}" ${rs ? `data-vil="${CH.vil[i].k}"` : `data-tum="${i}"`}><div>${qisqa(t)}</div><div class="y" style="width:${100 * v / mx}%"></div><span class="b">${gek(v)}</span><span class="b">${n(q, 1)}%</span></button>`).join("")}
${yoq.length ? `<p class="k yoqr">Maʼlumoti hali qoʻshilmagan: ${yoq.map(([i, t]) => `<button class="hav" ${rs ? `data-vil="${CH.vil[i].k}"` : `data-tum="${i}"`}>${qisqa(t)}</button>`).join(", ")}</p>` : ""}
<div class="tugs">${rs ? "" : `<a class="tug" href="${yl("jadval")}">Dalalar roʻyxati</a>`}<a class="tug ${rs ? "" : "o"}" href="${yl("hisobot")}">Hisobot va fayllar</a></div>`;
}
const HOL = [["Ekilgan", "#74b56c"], ["Qisman", "#d8cc8c"], ["Ekilmagan", "#ff5f4c"]];
const holatYil = (i, y) => D.C[8 * i + y] >= 85 ? 0 : D.T[8 * i + y] >= 50 ? 2 : 1;
/* yakuniy holat "ekilmagan" degan yillar ichida Sentinel tarixi boshqacha boʻlsa */
function zid(i) { if (G(i) > 3) return false; for (let y = 8 - D.yil[i]; y < 8; y++) if (holatYil(i, y) !== 2) return true; return false; }
const izohTarix = i => zid(i) || D.aral[i] ? `<p class="k" style="font-size:13px;margin-top:7px">${birxil() ? "2019–2025 yillar faqat Sentinel boʻyicha, 2026 yil Maxar bilan ham tekshirilgan. Shuning uchun bu dalada yillar tarixi yakuniy holatdan farq qilishi mumkin." : "Yillar tarixi faqat Sentinel boʻyicha. Yakuniy holatda Maxar ham hisobga olingan, shuning uchun bu dalada ular farq qiladi."}</p>` : "";
function matnYil(i) { const k = D.yil[i]; if (G(i) > 3 || !k || D.aral[i] || D.sinf[i] === 6 || zid(i)) return ""; return k >= 8 ? "2019 yildan beri yoki undan oldin ekilmagan" : k === 1 ? "" : `${2027 - k} yildan beri ekilmagan`; }
function dalaMalumot(i) {
  let ox = -1; for (let y = 7; y >= 0; y--) if (holatYil(i, y) === 0) { ox = y; break; }
  const q = [0, 1, 2].map(k => D.qar[3 * i + k]), bor = q.filter(v => v !== 255).length, tas = q.filter(v => v !== 255 && v >= 50).length, bb = D.bb, ll = X.lonlat((bb[4 * i] + bb[4 * i + 2]) / 2, (bb[4 * i + 1] + bb[4 * i + 3]) / 2);
  return { ox, ll, mx: bor ? (tas ? `${bor} suratdan ${tas} tasida qarovsiz` : `${bor} suratda qarovsizlik koʻrinmagan`) : "surat yoʻq" };
}
const oqor = {}; async function egri(id) { const k = `${S.vil}/${id}`; return oqor[k] ??= fetch(`/dala/${k}`).then(r => { if (!r.ok) throw 0; return r.json(); }).catch(e => { delete oqor[k]; throw e; }); }
function dlHtml(i) { const q = dalaMalumot(i), u = GR.map((g, k) => [g[0], D.sg[7 * i + k], k]).filter(v => v[1] / D.ga[i] > .1 && !YOPIQ.includes(v[2])); return `<dl><dt>Tuman</dt><dd>${apo(M.tuman[D.tuman[i]])}</dd><dt>Maydoni</dt><dd class="b">${n(D.ga[i], 2)} ga</dd><dt>Oxirgi toʻliq ekilgan yil</dt><dd class="b">${q.ox < 0 ? "2019 dan beri yoʻq" : 2019 + q.ox}</dd><dt>Maxar</dt><dd>${q.mx}</dd><dt>Monitoring yozuvi</dt><dd>${EK[D.ek[i]] || "boshqa"}</dd><dt>Markazi</dt><dd class="b">${q.ll[1].toFixed(5)}, ${q.ll[0].toFixed(5)}</dd>${u.length > 1 ? `<dt>Dala ichida aralash</dt><dd>${u.map(v => `${v[0].split(",")[0]} ${n(100 * v[1] / D.ga[i])}%`).join("<br>")}</dd>` : ""}</dl>`; }
const yyHtml = (i, bos) => `<div class="yy b">${[0, 1, 2, 3, 4, 5, 6, 7].map(y => { const h = HOL[holatYil(i, y)]; return `<button ${bos ? `data-solish="${2019 + y}" title="${2019 + y}: ${h[0].toLowerCase()}. NDVI bilan solishtirish"` : ""} class="${bos && S.solish === 2019 + y ? "on" : ""}"><i style="background:${h[1]}"></i>${2019 + y}</button>`; }).join("")}</div><div class="lg">${HOL.map(h => `<span><i style="background:${h[1]}"></i>${h[0]}</span>`).join("")}</div>`;
/* Sentinel: tanlangan yarim oylik surat; shu davr bulutli boʻlsa, eng yaqin toza davr olinadi */
const davrNom = k => `${OY[(k - 1) >> 1]}, ${(k - 1) % 2 + 1}-yarmi`;
const davrSel = () => `<select class="davr" data-davr="1" aria-label="Sentinel surati davri">${Array.from({ length: 17 }, (_, i) => `<option value="${i + 5}"${i + 5 === S.davr ? " selected" : ""}>${davrNom(i + 5)}</option>`).join("")}</select>`;
const kzHtml = (id, y, yol, m) => `<span class="kz"><img fetchpriority="high" src="/kesma/${S.vil}/${id}/${y}?n=${m}" alt="Maxar surati, ${y}" onerror="this.parentNode.innerHTML='<em>surat yoʻq</em>'"><svg viewBox="0 0 100 100"><path d="${yol}"/></svg></span>`;
function graf(E, a, b, oq) {
  const x = k => 30 + k * 19.2, y = v => 118 - 112 * Math.max(0, v), ch = (e, c) => { let d = "", o = false; e.forEach((v, k) => { if (v == null) return; d += (o ? "L" : "M") + x(k).toFixed(1) + "," + y(v).toFixed(1); o = true; }); return `<path d="${d}" fill="none" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>`; };
  const ca = oq ? "#3f8a37" : "#8fdc86", cb = oq ? "#d43a26" : "#ff8474", xi = oq ? "#444" : "#a5c3ca";
  return `<svg class="graf b" viewBox="0 0 346 160" font-size="13" fill="${xi}">${[0, .5, 1].map(v => `<path d="M30,${y(v)}H337" stroke="${oq ? "#ccc" : "#4b7f8a80"}"/><text x="22" y="${y(v) + 4}" text-anchor="end">${String(v).replace(".", ",")}</text>`).join("")}${[[.5, "mart"], [4.5, "may"], [8.5, "iyul"], [12.5, "sentabr"], [15.2, "noyabr"]].map(([k, t]) => `<text x="${x(k)}" y="136" text-anchor="middle">${t}</text>`).join("")}${a !== 2026 ? ch(E[a - 2019], ca) : ""}${ch(E[7], cb)}<g class="iz"></g><g font-size="14" font-weight="600">${a !== 2026 ? `<text x="30" y="157" fill="${ca}">${a} yil</text>` : ""}<text x="${a !== 2026 ? 100 : 30}" y="157" fill="${cb}">2026 yil</text></g><rect x="24" y="0" width="318" height="122" fill="transparent" class="ush"/></svg>`;
}
async function pasport() {
  const i = S.dala, id = D.id[i], e = $("#ong"), g = G(i), my = matnYil(i), bor = RO.some(r => r.id === id && r.v === S.vil); if (!S.solish) { const o = dalaMalumot(i).ox; S.solish = 2019 + (o >= 0 && o < 7 ? o : 6); }
  e.innerHTML = `<button class="orq" data-orqa="1">${ic("chap")}${S.tuman >= 0 ? apo(M.tuman[S.tuman]) : joy()}</button><div class="dn">Dala ${NO(id)}</div><div class="hl"><i style="background:${GR[g][1]}"></i><span>${SINF[D.sinf[i]]}${my ? `.<br>${my}` : ""}</span></div>${qisHtml(id)}${dlHtml(i)}
<h2 class="bo">Yillar tarixi</h2>${yyHtml(i, true)}${izohTarix(i)}<div class="bo sb"><h2>Sentinel suratlari</h2>${davrSel()}</div><div id="snt" style="min-height:200px"></div>
<h2 class="bo">Oʻsimlik indeksi (NDVI)</h2><div id="graf" style="min-height:150px"></div>
<div class="tugs ikki"><button class="tug" data-chop="1">${ic("yuk")}PDF pasport</button><button class="tug o" data-tek="1">${bor ? "Tekshiruvda bor" : "Tekshiruvga qoʻshish"}</button></div>`;
  sOch(i); try { const q = await egri(id); if (S.dala !== i) return; document.querySelectorAll("#mx path").forEach(p => p.setAttribute("d", q.yol)); $("#graf").innerHTML = graf(q.egri, S.solish, 2026); grafUshla(q.egri); }
  catch { if (S.dala === i && $("#graf")) $("#graf").innerHTML = '<p class="k">Maʼlumot yuklanmadi. Internet yoki VPNʼni tekshiring.</p>'; }
}
function grafUshla(E) {
  const s = $("#graf svg"), iz = s.querySelector(".iz");
  s.querySelector(".ush").addEventListener("pointermove", ev => { const r = s.getBoundingClientRect(), k = Math.max(0, Math.min(16, Math.round(((ev.clientX - r.left) / r.width * 346 - 30) / 19.2))), x = 30 + k * 19.2, d = k + 5; iz.innerHTML = `<path d="M${x},6V118" stroke="#eef7f8" stroke-dasharray="3 3"/>`; const f = v => v == null ? "bulut" : n(v, 2); tip(`${davrNom(d)}${S.solish !== 2026 ? `<br>${S.solish}: ${f(E[S.solish - 2019][k])}` : ""}<br>2026: ${f(E[7][k])}`, ev.clientX, ev.clientY); });
  s.addEventListener("pointerleave", () => { iz.innerHTML = ""; tip(); });
}
function tip(h, x, y) { const e = $("#tip"); if (!h) { e.hidden = true; return; } e.innerHTML = h; e.hidden = false; const w = e.offsetWidth, q = e.offsetHeight; e.style.left = Math.max(6, x + 16 + w > innerWidth ? x - w - 14 : x + 16) + "px"; e.style.top = Math.max(6, y + 16 + q > innerHeight ? y - q - 14 : y + 16) + "px"; }

/* ---------- sahifalar ---------- */
let SR = { k: "ga", t: -1 };
function royxat() { const L = []; for (let i = 0; i < M.n; i++) { if (D.och[i] || (S.tuman >= 0 && D.tuman[i] !== S.tuman)) continue; if (!S.gr.has(G(i)) || !yilMos(i)) continue; L.push(i); } return L; }
const qisHtml = id => { const L = qismlar(id); return L.length ? `<p class="k">Qisman ekilgani uchun ${L.length} qismga boʻlingan: ${L.map(j => D.id[j] === id ? `<b class="b">${NO(id)}</b>` : `<a href="${yl(`dala/${D.id[j]}`)}">${NO(D.id[j])}</a>`).join(", ")}</p>` : ""; };
const USTUN = [["id", "Dala", i => D.id[i]], ["tum", "Tuman", i => D.tuman[i]], ["ga", "Maydoni, ga", i => D.ga[i], 1], ["sinf", "Holati, 2026", i => G(i) * 100 + D.sinf[i]], ["yil", "Necha yil ekilmagan", i => D.yil[i], 1], ["mx", "Maxar 2026, qarovsiz", i => D.qar[3 * i + 2] === 255 ? -1 : D.qar[3 * i + 2], 1], ["ek", "Monitoring yozuvi", i => D.ek[i]]];
const tanlov = t => `<div class="matn"><p>${t}</p></div><div class="fay">${CH.vil.filter(v => U[v.k]).map(v => `<a class="tug o" href="#/${v.k}/${S.sahifa}">${apo(v.nom)}</a>`).join("")}</div>`;
function jadval() {
  if (!M.n) { jadval.L = null; $("#sahifa").innerHTML = `<h1>Dalalar jadvali</h1>${tanlov(S.vil ? `${joy()} maʼlumoti hali qoʻshilmagan. Maʼlumoti bor viloyatni tanlang.` : "Dalalar roʻyxati har viloyat uchun alohida ochiladi. Viloyatni tanlang.")}`; return; }
  const L = royxat(), u = USTUN.find(c => c[0] === SR.k); L.sort((a, b) => (u[2](a) - u[2](b)) * SR.t || D.id[a] - D.id[b]); jadval.L = L;
  const ga = L.reduce((s, i) => s + D.ga[i], 0);
  $("#sahifa").innerHTML = `<div class="ust"><h1>${joy()}, dalalar jadvali</h1><span class="k"><b class="b">${n(L.length)}</b> dala, toʻliq maydoni <b class="b">${gek(ga)}</b> ga. Chapdagi tuman, holat va yil filtrlari shu yerda ham ishlaydi.</span><button class="tug o1" id="j-csv">${ic("yuk")}CSV yuklab olish</button></div>
<div id="jad"><table><thead><tr>${USTUN.map(c => `<th class="${c[3] ? "r" : ""}"${SR.k === c[0] ? ` aria-sort="${SR.t > 0 ? "ascending" : "descending"}"` : ""}><button data-sort="${c[0]}">${c[1]}${SR.k === c[0] ? (SR.t > 0 ? " ↑" : " ↓") : ""}</button></th>`).join("")}</tr></thead><tbody></tbody></table></div>${L.length ? "" : '<p class="k" style="padding:20px 0">Bu filtrlarga mos dala yoʻq. Chapdan boshqa holat yoki tumanni tanlang.</p>'}`;
  $("#sahifa").scrollTop = 0; jadQator(true);
}
function jadQator(majbur) {
  const s = $("#sahifa"), t = s.querySelector("#jad tbody"), L = jadval.L; if (!t || !L) return; const h = 38, bosh = Math.max(0, Math.floor((s.scrollTop - 120) / h) - 15), a = bosh - bosh % 10; if (!majbur && jadQator.a === a) return; jadQator.a = a; const b = Math.min(L.length, a + 80);
  t.innerHTML = `<tr style="height:${a * h}px"></tr>` + L.slice(a, b).map(i => `<tr class="bos" data-id="${D.id[i]}"><td class="b"><a href="${yl(`dala/${D.id[i]}`)}">${NO(D.id[i])}</a></td><td>${qisqa(M.tuman[D.tuman[i]])}</td><td class="r b">${n(D.ga[i], 2)}</td><td><i style="background:${GR[G(i)][1]}"></i>${SINF[D.sinf[i]]}</td><td class="r b">${G(i) < 4 ? (D.yil[i] >= 8 ? "8+" : D.yil[i]) : "–"}</td><td class="r b">${D.qar[3 * i + 2] === 255 ? "surat yoʻq" : D.qar[3 * i + 2] + "%"}</td><td>${EK[D.ek[i]] || ""}</td></tr>`).join("") + `<tr style="height:${(L.length - b) * h}px"></tr>`;
}
function jadCsv() { yuklab(`${S.vil}_dalalar.csv`, csv([["dala", "tuman", "maydon_ga", "holat", "ekilmagan_yil", "oxirgi_ekilgan_yil", "maxar_2024_qarovsiz_foiz", "maxar_2025_qarovsiz_foiz", "maxar_2026_qarovsiz_foiz", "monitoring", "kenglik", "uzunlik"], ...jadval.L.map(i => { const q = dalaMalumot(i), f = k => D.qar[3 * i + k] === 255 ? "" : D.qar[3 * i + k]; return [NO(D.id[i]), M.tuman[D.tuman[i]], D.ga[i].toFixed(2).replace(".", ","), SINF[D.sinf[i]], G(i) < 4 ? D.yil[i] : "", q.ox < 0 ? "" : 2019 + q.ox, f(0), f(1), f(2), EK[D.ek[i]], q.ll[1].toFixed(5).replace(".", ","), q.ll[0].toFixed(5).replace(".", ",")]; })])); }
const YK = {};   // yillik hisobot sonlari: hudud -> server javobi
async function hisobot() {
  const kk = S.vil || "respublika", bosh = `<div class="yilq hud"><span>Hudud</span>${vilSel("data-vsel")}</div>`; if (boshVil()) { $("#sahifa").innerHTML = `<div class="ust"><h1>${joy()} hisoboti</h1></div>${bosh}${tanlov("Bu viloyat maʼlumoti hali qoʻshilmagan. Maʼlumoti bor viloyatni tanlang.")}`; return; }
  if (!YK[kk]) { try { YK[kk] = await fetch(`/yillik/${kk}`).then(r => { if (!r.ok) throw 0; return r.json(); }); } catch { return xabar("Hisobot yuklanmadi. Internet yoki VPNʼni tekshiring.", 6000); } if (S.sahifa !== "hisobot" || kk !== (S.vil || "respublika")) return; }
  const Y = YK[kk], rs = !S.vil, y = S.yil, b = y === 2026, Q = Y.yil[y].t, H = Y.nom.map((t, i) => [t, Q[i], i]), T = H.filter(r => r[1][0]).sort((a, c) => c[1][4] - a[1][4]), yoq = rs ? CH.vil.filter(v => !U[v.k]).map(v => qisqa(v.nom)) : H.filter(r => !r[1][0]).map(r => qisqa(r[0])), J = Q.reduce((a, r) => a.map((v, i) => v + (r[i] || 0)), [0, 0, 0, 0, 0, 0]), son = rs ? Object.values(U).reduce((s, u) => s + u.son, 0) : soni(), kal = Object.fromEntries(CH.vil.map(v => [v.nom, v.k]));
  const KJ = (Y.yil[y].ket || []).map(L => L.reduce((a, v) => a + v, 0)), q = (t, [jm, d, f, x, v], k, kt = []) => `<tr class="${k || ""}"><td>${t}</td>${rs ? `<td class="r b">${gek(jm)}</td>` : ""}${[f, v].map(a => `<td class="r b">${gek(a)}</td>`).join("")}<td class="r b">${n(ulush(v, jm), 1)}%</td>${kt.map(a => `<td class="r b">${gek(a)}</td><td class="r b">${n(ulush(a, jm), 1)}%</td>`).join("")}</tr>`, oc = Y.ochirilgan;
  $("#sahifa").innerHTML = `<div class="ust"><h1>${joy()}, ${y} yil hisoboti</h1><span class="k">Barcha sonlar gektarda. Tahlil qilingan ekin yeri: ${gek(J[0])} ga, ${n(son)} dala.${oc[0] ? ` Qoʻlda oʻchirilgan: ${n(oc[0])} dala, ${gek(oc[1])} ga.` : ""}</span></div>
${bosh}<div class="yilq"><span>Yil</span>${seg("hyil", [2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026].map(t => [t, t]), y)}</div>
<div class="fay"><a class="tug" id="ex-tug" href="/excel/${kk}/${y}" download>${ic("yuk")}Excel, ${y} yil</a><button class="tug o" id="shp-tug">${ic("qulf")}SHP, ${y} yil</button><span class="k" id="kim"></span></div>
${b ? KET.map(k => `<div class="fay ketf"><span>${KETN(k)} ekilmagan, ${KETY(k)}: <b class="b">${gek(KJ[KET.indexOf(k)])} ga</b></span><a class="tug" data-ex="${k}" href="/excel/${kk}/2026-${k}" download>${ic("yuk")}Excel, ${k} yil</a><button class="tug o" data-shp="2026-${k}">${ic("qulf")}SHP, ${k} yil</button></div>`).join("") : ""}
<div id="jad"><table><thead><tr><th><span>${rs ? "Viloyat" : "Tuman"}</span></th>${[...(rs ? ["Tahlil qilingan yer"] : []), "Foydalanilmoqda", "Foydalanilmayotgan", "Ulushi", ...(b ? KET.flatMap(k => [`Oxirgi ${k} yil`, "Ulushi"]) : [])].map(t => `<th class="r"><span>${t}</span></th>`).join("")}</tr></thead><tbody>${T.map(([t, r, i]) => q(rs ? `<a href="#/${kal[t]}/hisobot">${apo(t)}</a>` : apo(t), r, !rs && i === S.tuman ? "tanl" : "", (Y.yil[y].ket || []).map(L => L[i]))).join("")}${q("Jami", J, "jami", KJ)}</tbody></table></div>
${yoq.length ? `<p class="k" style="margin-top:12px;max-width:110ch">Maʼlumoti hali qoʻshilmagan, jamiga kirmagan: ${yoq.join(", ")}.</p>` : ""}${!rs && M.izoh ? `<p class="k" style="margin-top:12px;max-width:110ch">${apo(M.izoh)}</p>` : ""}
<p class="k" style="margin-top:12px;max-width:110ch">${birxil() ? (b ? "2026 yil natijasi Sentinel va Maxar boʻyicha, oldingi yillar faqat Sentinel boʻyicha hisoblangan." : `${y} yil faqat Sentinel boʻyicha hisoblangan. 2026 yil Maxar bilan ham tekshirilgan, yillar orasidagi kichik farq shundan ham boʻlishi mumkin.`) : b ? `2026 yil natijasi Sentinel va Maxar boʻyicha. Oldingi yillar bilan solishtirish uchun faqat Sentinel hisobi: ${gek(Y.sentinel2026)} ga.` : `${y} yil faqat Sentinel boʻyicha hisoblangan. 2026 yil natijasi Maxar bilan ham tekshirilgan, shuning uchun ularni toʻgʻridan toʻgʻri solishtirib boʻlmaydi. 2026 yilning faqat Sentinel hisobi: ${gek(Y.sentinel2026)} ga.`}${J[1] + J[3] >= .5 ? ` Tahlil qilingan yerning ${gek(J[1] + J[3])} gektari holati aniq boʻlmagani uchun jadvalda koʻrsatilmagan.` : ""}</p>
${b && !rs ? `<h2 style="margin-top:26px">2026 yil uchun boshqa fayllar</h2>${oc[0] ? '<p class="k" style="margin-top:4px">Bu uchta fayl asl natija, ularda qoʻlda oʻchirilgan dalalar ham bor.</p>' : ""}<div class="fay" style="margin-top:10px"><a class="tug o" href="/fayl/${kk}/tumanlar" download>Tumanlar, CSV</a><a class="tug o" href="/fayl/${kk}/maydonlar" download>Sinflar, CSV</a><a class="tug o" href="/fayl/${kk}/xarita" download>Xarita, PNG</a></div>` : ""}`;
  men();
}
/* ---------- SHP: faqat ruxsat etilganlarga, tekshiruv serverda ---------- */
async function men() { const r = await fetch("/men").then(r => r.json()).catch(() => null), e = $("#kim"); if (e) e.innerHTML = r?.kim ? `${xav(r.kim)} nomi bilan kirilgan. <button class="hav" id="chiq">Chiqish</button>` : "SHP faqat ruxsati bor foydalanuvchilarga ochiq."; return r; }
let shpD = "";   // yuklanadigan davr: 2026 yoki 2026-3 (oxirgi 3 yil)
function shpYukla() { const a = document.createElement("a"); a.href = `/shp/${S.vil || "respublika"}/${shpD || S.yil}`; a.download = ""; a.click(); xabar(`SHP yuklanmoqda, ${shpD.includes("-") ? `oxirgi ${shpD.split("-")[1]} yil` : `${S.yil} yil`}`, 5000); }
async function shp(d0 = "") {
  shpD = d0;
  const r = await men(); if (!r) return xabar("Server javob bermadi. Server oynasi ishlab turganini tekshiring."); if (r.kim) return shpYukla(); const d = $("#kirish");
  d.innerHTML = `<div class="ust"><h2>SHP yuklash uchun kirish</h2><button class="yop" data-kyop="1" title="Yopish">${ic("yop")}</button></div>${r.bor ? `<form id="kir-f"><label>Login<input name="login" class="sel" autocomplete="username" required maxlength="40"></label><label>Parol<input name="parol" type="password" class="sel" autocomplete="current-password" required maxlength="200"></label><p id="kir-x" role="alert"></p><button class="tug">Kirish va yuklash</button></form>` : `<p style="margin-top:12px">Hali hech kimga ruxsat berilmagan. Portal papkasidagi <b>Ruxsat.bat</b> faylini ochib, foydalanuvchiga login va parol bering.</p>`}`;
  d.showModal(); d.querySelector("input")?.focus();
}
async function kir(f) {
  const x = $("#kir-x"), t = f.querySelector(".tug"); t.disabled = true; x.textContent = "";
  try {
    const r = await fetch("/kirish", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ login: f.login.value, parol: f.parol.value }) }), q = await r.json().catch(() => ({}));
    if (r.ok) { $("#kirish").close(); men(); shpYukla(); return; }
    x.textContent = r.status === 429 ? `Koʻp marta xato kiritildi. ${q.kut} soniyadan keyin urinib koʻring.` : "Login yoki parol xato."; f.parol.value = ""; f.parol.focus();
  } catch { x.textContent = "Server javob bermadi."; } finally { t.disabled = false; }
}
const TN = { "": "Koʻrilmagan", tasdiq: "Tasdiqlandi", xato: "Xarita xato", noaniq: "Aniqlab boʻlmadi" };
const TAY = {}, bilan = (v, f) => { const a = [M, D]; [M, D] = [TAY[v].M, TAY[v].D]; try { return f(); } finally { [M, D] = a; } };   // boshqa viloyat dalasi ustida hisob
async function tekshiruv() {
  const kerak = [...new Set(RO.map(r => r.v))].filter(v => U[v] && !TAY[v]); if (kerak.length) { $("#sahifa").innerHTML = '<h1>Tekshiruv roʻyxati</h1><p class="k" style="margin-top:12px">Yuklanmoqda</p>'; try { await Promise.all(kerak.map(yukla)); } catch { return xabar("Roʻyxat yuklanmadi. Internet yoki VPNʼni tekshiring.", 6000); } if (S.sahifa !== "tekshiruv") return; }
  const KR = RO.filter(r => TAY[r.v]);   // portalda ochiq viloyatlarning dalalari; qolganlari roʻyxatda saqlanadi, lekin koʻrsatilmaydi
  $("#sahifa").innerHTML = `<div class="ust"><h1>Tekshiruv roʻyxati</h1><span class="k">${KR.length ? `${KR.length} dala, ${KR.filter(r => r.natija).length} tasi koʻrilgan` : ""}</span>${KR.length ? `<button class="tug o1" id="t-csv">${ic("yuk")}CSV yuklab olish</button>` : ""}</div>
${KR.length ? `<div id="jad"><table><thead><tr>${["Dala", "Tuman", "Maydoni, ga", "Xaritadagi holati", "Koordinata", "Natija", "Izoh", ""].map(t => `<th><span>${t}</span></th>`).join("")}</tr></thead><tbody>${RO.map((r, k) => !TAY[r.v] ? "" : bilan(r.v, () => { const i = orDala(r.id); if (i < 0) return ""; const l = dalaMalumot(i).ll; return `<tr><td class="b"><a href="#/${r.v}/dala/${r.id}">${NO(r.id)}</a></td><td>${qisqa(M.tuman[D.tuman[i]])}, ${qisqa(vNom(r.v))}</td><td class="b">${n(D.ga[i], 2)}</td><td><i style="background:${GR[G(i)][1]}"></i>${SINF[D.sinf[i]]}</td><td class="b">${l[1].toFixed(5)}, ${l[0].toFixed(5)}</td><td><select data-nat="${k}" aria-label="Natija">${Object.entries(TN).map(([a, t]) => `<option value="${a}"${a === r.natija ? " selected" : ""}>${t}</option>`).join("")}</select></td><td><input data-iz="${k}" value="${xav(r.izoh || "")}" aria-label="Izoh" placeholder="Masalan: paxta ekilgan"></td><td><button data-ol="${k}" title="Roʻyxatdan olish">${ic("yop")}</button></td></tr>`; })).join("")}</tbody></table></div><p class="k" style="margin-top:14px">Roʻyxat shu brauzerda saqlanadi. Boshqa kompyuterga oʻtkazish uchun CSV yuklab oling.</p>` : `<p class="matn">Roʻyxat hozircha boʻsh. Xaritada dalani bosing va oʻngdagi panelda “Tekshiruvga qoʻshish” tugmasini tanlang. Bu yerda har bir dalaga joyida koʻrilgan natija va izoh yozasiz.</p>`}`;
}
function usul() {
  const L = CH.vil.filter(v => U[v.k]), mx = v => { const m = U[v.k].maxar; return `${qisqa(v.nom)}: ${m.join(", ")}`; };
  $("#sahifa").innerHTML = `<div class="matn"><h1>Xarita qanday tuzilgan</h1>
<p style="margin-top:12px">Portal ${n(Object.values(U).reduce((s, u) => s + u.son, 0))} ekin dalasining 2019–2026 yillardagi holatini koʻrsatadi. Hozircha maʼlumoti bor viloyat: ${L.map(v => qisqa(v.nom)).join(", ")}. Bogʻ konturlari, baliqxovuzlar${birxil() ? ", qurilgan joylar" : ""} va 0,5 gektardan kichik dalalar tahlilga kirmagan. ${birxil() ? "Issiqxona va koʻchatzorlar foydalanilmoqda deb olingan. " : ""}Bir qismi ekilib, bir qismi boʻsh qolgan dala shu chegara boʻyicha boʻlingan va qismlari 75640-1, 75640-2 koʻrinishida raqamlangan.</p>
<h2>Respublika, viloyat va tuman</h2><p>Respublika koʻrinishida viloyatni xaritadan, roʻyxatdan yoki chapdagi tanlovdan oching. Viloyat ichida tuman ham shunday tanlanadi. Viloyat va tuman chegaralari 2026 yil 24 avgust holatiga. Har dala oʻzi joylashgan tumanga yozilgan.</p>
<h2>Ekilgan yoki ekilmagani</h2><p>Buni Sentinel-1 va Sentinel-2 suratlari hal qiladi. Har dalada mart–noyabr oylaridagi oʻsimlik indeksi (NDVI) egri chizigʻi koʻriladi: ekin tez oʻsib, keyin yigʻib olinadi, begona oʻt esa sekin oʻsadi va kuzgacha turadi.</p>${U.buxoro ? `<p>Buxoroda ekinlarning oʻsish davri 2026 yilgi ekin yozuvlaridan oʻrganilgan: bugʻdoy martdan koʻkarib, aprelda choʻqqiga chiqadi va iyungacha oʻriladi; paxta may oxirigacha yalang turadi, iyunda oʻsa boshlab, avgust–sentabrda choʻqqiga chiqadi. Siyrak oʻsgan yoki erta oʻrilgan ekin ham shu shakl boʻyicha ekilgan hisoblanadi. Begona oʻt deyish uchun ham egri chiziq, ham Maxar surati shuni koʻrsatishi kerak, ular kelishmagan 322 dala Maxar suratida bittalab koʻrib chiqilgan va tegishli holatga oʻtkazilgan.</p>` : ""}
<h2>Oxirgi 2 va 3 yil ketma-ket</h2><p>“Oxirgi 2 yil” dala 2025 va 2026 yillarda, “oxirgi 3 yil” 2024, 2025 va 2026 yillarda ekilmaganini bildiradi. 3 yillik yer 2 yillikning, 2 yillik esa 2026 yil sonining ichida. Bu hisobga faqat foydalanilmayotgan deb topilgan dalalar kiradi, koʻp qismi ekilgan dalalarning boʻsh burchaklari kirmaydi. 2024 va 2025 yil holati faqat Sentinel boʻyicha.</p>
<h2>Tashlandiqni tasdiqlash</h2><p>Maxar suratlari neyron tarmoq (U-Net) bilan oʻqilgan. Suratlari bor yillar: ${L.map(mx).join("; ")}.</p>
<h2>Xarita foni</h2><p>ArcGIS World Imagery fonidagi surat sanasi joyiga qarab har xil. U faqat joyni tanish uchun, dala holati undan aniqlanmagan.</p>
<h2>Pasportdagi Sentinel suratlari</h2><p>Dala bosilganda 2019–2026 yillarning Sentinel-2 surati internetdan, Microsoft Planetary Computer ochiq xizmatidan olinadi. Davrni oʻzingiz tanlaysiz, kattalashtirilganda kunni ham. Xizmatga faqat dala atrofidagi yaxlitlangan kvadrat yuboriladi, dala raqami va maʼlumoti yuborilmaydi. Hamma yilga bir xil rang oʻlchovi qoʻyilgan, shuning uchun ularni solishtirish mumkin. Bir piksel yerda 10 metr, kichik dalalar xiraroq koʻrinadi. Bugʻdoyni aprel, paxtani iyul–avgust suratida koʻrish qulay.</p>
<h2>Nimaga ehtiyot boʻlish kerak</h2><ul>${L.map(v => U[v.k].izoh).filter(Boolean).map(t => `<li>${apo(t)}</li>`).join("")}<li>Mustaqil aniqlik foizi hali oʻlchanmagan. Buning uchun dalalarni joyida tekshirish kerak, “Tekshiruv” sahifasi shunga moʻljallangan.</li><li>“2026 yilda shudgorlangan, ekilmagan” yerlar ichida mayda issiqxona yoki bino uchrashi mumkin.</li><li>Begona oʻtning “1–2 yil” va “3+ yil” chegarasi taxminiy.</li><li>${birxil() ? "2019–2025 yillar faqat Sentinel boʻyicha hisoblangan, 2026 yil Maxar bilan ham tekshirilgan. Yillar orasidagi kichik farq shundan ham boʻlishi mumkin." : "Yillar qatori faqat Sentinel boʻyicha hisoblangan, shuning uchun 2026 soni yakuniy sondan biroz farq qiladi."}</li><li>Dala raqami har viloyat ichidagi ichki raqam, rasmiy kontur raqami emas.</li></ul></div>`;
}

/* ---------- holat ---------- */
function chekka() {
  const r = s => { const e = $(s); return e && getComputedStyle(e).display !== "none" ? e.getBoundingClientRect() : null; }, o = r("#ong"), c = r("#chap"), v = r("#vaqt"), tor = innerWidth <= 760;
  X.chekka = { l: c && innerWidth > 1180 ? c.right + 12 : 12, r: o && !tor ? innerWidth - o.left + 50 : 12, t: tor ? 120 : 84, b: v ? innerHeight - v.top + 14 : tor && o ? innerHeight - o.top + 12 : 20 };
}
function yangila() { kodla(); chap(); vaqt(); ong(); if (S.sahifa) sahifa(); }
function sahifa() { const e = $("#sahifa"); e.hidden = !S.sahifa; document.body.classList.toggle("sah", !!S.sahifa); const keng = S.sahifa && S.sahifa !== "jadval"; e.classList.toggle("keng", keng); $("#chap").hidden = keng; for (const q of ["#ong", "#asbob"]) $(q).hidden = !!S.sahifa; $("[data-a=ochir]").hidden = !TAHR || !M.n; if (S.sahifa) $("#vaqt").hidden = true; else vaqt(); ({ jadval, hisobot, tekshiruv, usul })[S.sahifa]?.(); nav(); tip(); }
function dalaBb(i) { const b = D.bb; return [b[4 * i], b[4 * i + 1], b[4 * i + 2], b[4 * i + 3]]; }
function dalaOch(i, uch) {
  S.dala = i; S.solish = 0; X.tanlangan = i; X.ustida = -1; X.belgi = null; X.belgiMatn = i >= 0 ? `${NO(D.id[i])}   ${n(D.ga[i], 2)} ga` : ""; ong(); X.sora(); $("#ong").scrollTop = 0;
  if (i >= 0 && uch) { if (X.fon === "xarita") fon("arcgis"); X.sigdir(dalaBb(i), 700, 1.2, 3.2); }
}
function tumanTanla(t) { S.tuman = t; X.tumanUstida = -1; if (S.dala >= 0) { S.dala = -1; X.tanlangan = -1; } yangila(); if (/\/dala\//.test(location.hash)) history.replaceState(null, "", yl()); X.sigdir(t < 0 ? X.qamrov : X.VIL[vi()].tum[t].bb); }
function fon(k) { X.fon = k; X.sora(); chap(); manba(); if (k !== "arcgis") $("#xabar").hidden = true; }
/* manzil: #/viloyat/sahifa/raqam; viloyat yozilmasa respublika. Eski #/dala/N havolalari Buxoroga tegishli */
function manzil() { const q = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean); let v = ""; if (VI.has(q[0])) v = q.shift(); else if (q[0] === "dala") v = "buxoro"; return [v, q[0] || "", +q[1] || 0]; }
async function yo() {
  const [v, a, b] = manzil(), t = yo.t = (yo.t || 0) + 1; let yangi = false;
  if (v !== S.vil) { try { if (!await vilKir(v, () => t === yo.t)) return; yangi = true; } catch (e) { console.error(e); if (S.vil === null) throw e; history.replaceState(null, "", yl()); return xabar(`${vNom(v)} yuklanmadi. Internet yoki VPNʼni tekshiring.`, 6000); } }
  const kel = () => yangi && X.sigdir(X.qamrov, yo.bor ? 650 : 0); yo.bor = true;
  if (a === "dala") {
    const i = orDala(b) >= 0 ? orDala(b) : orDala(b * 1000 + 1); S.sahifa = ""; sahifa(); if (i < 0) { kel(); return xabar(M.n ? `${joy()}da ${b} raqamli dala topilmadi` : `${joy()} maʼlumoti hali qoʻshilmagan`); } if (S.tah) { history.replaceState(null, "", yl()); X.sigdir(dalaBb(i), 700, 1.2, 3.2); return; }
    if (D.och[i]) { kel(); history.replaceState(null, "", yl()); if (S.dala >= 0) dalaOch(-1); return xabar(`${b} raqamli dala oʻchirilgan. Uni “Dalalarni oʻchirish” rejimida qaytarish mumkin.`, 6000); }
    if (S.tuman >= 0 && D.tuman[i] !== S.tuman) S.tuman = -1; if (S.dala !== i) { dalaOch(i, true); kodla(); chap(); vaqt(); } return;
  }
  S.sahifa = SAHIFA.some(s => s[0] === a) ? a : ""; sahifa(); if (!S.sahifa) { if (S.dala >= 0) dalaOch(-1); ong(); } kel(); const k = yo.keyin; yo.keyin = null; k?.();
}
/* viloyat dalalarini bir marta yuklaydi, keyin xotirada qoladi */
function yukla(v) {
  return (yukla.k ??= {})[v] ??= (async () => {
    const ol = async u => { const r = await fetch(u); if (!r.ok) throw new Error(`${u} ${r.status}`); return r; }, [M, SANA, O, b] = await Promise.all([ol(`/malumot/${v}/meta.json`).then(r => r.json()), ol(`/malumot/${v}/sana.json`).then(r => r.json()).catch(() => ({})), ol(`/ochirilgan/${v}`).then(r => r.json()), ol(`/malumot/${v}/dalalar.bin`).then(r => r.arrayBuffer())]);
    const T = { uint8: Uint8Array, uint32: Uint32Array, float32: Float32Array }, D = {}; for (const [k, [o, s, t]] of Object.entries(M.bin)) D[k] = new T[t](b, o, s); D.och = new Uint8Array(M.n); return TAY[v] = { M, D, SANA, O: O.ids };
  })().catch(e => { delete yukla.k[v]; throw e; });
}
async function vilKir(v, hali) {
  let R = { M: { n: 0, tuman: v ? CH.vil[VI.get(v)].tum.map(t => t.nom) : [], maxar: [], izoh: "" }, D: BOSH, SANA: {}, O: [] }; if (v && U[v]) { if (!TAY[v]) xabar(`${vNom(v)} yuklanmoqda`, 0); try { R = await yukla(v); } finally { $("#xabar").hidden = true; } if (!hali()) return false; }
  if (S.tah) tahrir(false); if (X.olchov) olcha(false); tip(); ({ M, D, SANA } = R); S.vil = v; S.tuman = S.dala = -1; S.solish = 0; TAX.length = 0; X.malumot(M, D, vi()); if (R.O.length) { ochQabul(R.O); R.O = []; } else { ochSon = 0; for (let i = 0; i < M.n; i++) ochSon += D.och[i]; }
  nav(); kodla(); chap(); vaqt(); ong(); return true;
}
async function manba() {
  const e = $("#manba"); if (X.fon === "xarita") { e.textContent = ""; return; } if (X.fon === "sentinel") { e.textContent = `Copernicus Sentinel-2, ${S.yil} yil iyul`; return; }
  const as = "Esri, Maxar, Earthstar Geographics va GIS foydalanuvchilari hamjamiyati"; e.textContent = as; if (X.res > 25) return;
  const x = X.cx + (X.chekka.l - X.chekka.r) / 2 * X.res + M.x0, y = M.y0 - X.cy - (X.chekka.t - X.chekka.b) / 2 * X.res, k = manba.k = Math.round(x) + "," + Math.round(y) + "," + X.res.toFixed(2), r = X.res * 400;
  try { const q = await (await fetch(`https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/identify?f=json&geometry=${x.toFixed(0)},${y.toFixed(0)}&geometryType=esriGeometryPoint&sr=3857&layers=top&tolerance=0&mapExtent=${[x - r, y - r, x + r, y + r].map(Math.round)}&imageDisplay=800,800,96&returnGeometry=false`)).json(); if (manba.k !== k || X.fon !== "arcgis") return; const s = q.results?.map(v => v.attributes["DATE (YYYYMMDD)"] || v.attributes.SRC_DATE).find(v => /^\d{8}$/.test(v)); if (s) e.innerHTML = `<b style="font-size:14px">Fon surati: ${s.slice(6)}.${s.slice(4, 6)}.${s.slice(0, 4)}</b><br>${as}`; } catch { }
}
function olchaMatn() { const o = X.olchov, m = X.masofa(o), q = v => v >= 1000 ? n(v / 1000, 2) + " km" : n(v) + " m"; xabar(o.length < 2 ? "Xaritada nuqtalarni ketma-ket bosing, tugatish uchun ikki marta bosing" : `Uzunlik ${q(m)}` + (o.length > 2 ? `, maydon ${n(X.yuza(o) / 1e4, 2)} ga` : ""), 0); }
function olcha(on) { if (S.chizish) tanChiz(false); X.olchov = on ? [] : null; X.olchovUch = null; X.olchovTugadi = false; $("[data-a=olcha]").classList.toggle("on", on); $("#xarita").classList.toggle("olch", on); on ? olchaMatn() : $("#xabar").hidden = true; X.sora(); }

/* ---------- qidiruv ---------- */
function takliflar(q) {
  q = q.trim(); if (!q) return []; const L = [], k = q.match(/\d{2}[.,]\d+/g);
  if (k?.length === 2) { let [a, b] = k.map(v => +v.replace(",", ".")); if (a > b) [a, b] = [b, a]; if (a > 36 && a < 46 && b > 55 && b < 74) return [["Koordinataga oʻtish", `${a.toFixed(5)}, ${b.toFixed(5)}`, () => {
    const p = X.metr(b, a), j = X.vilTop(...p), bor = () => { X.belgi = p; X.uch(p[0] - (X.chekka.l - X.chekka.r) / 2 * 3, p[1], 3); const i = X.dalaTop(...p); if (i >= 0) location.hash = yl(`dala/${D.id[i]}`); }, h = j < 0 ? yl() : `#/${CH.vil[j].k}`;
    if (location.hash === h) bor(); else { yo.keyin = () => setTimeout(bor); location.hash = h; } }]]; }
  { const m = q.match(/^(\d+)-(\d{1,2})$/); if (m) q = String(+m[1] * 1000 + +m[2]); }
  if (/^\d+$/.test(q)) {
    if (!M.n) return CH.vil.filter(v => U[v.k]).map(v => [`Dala ${NO(+q)}`, apo(v.nom), () => location.hash = `#/${v.k}/dala/${+q}`]);
    const i = orDala(+q); if (i >= 0) L.push(i); for (let j = 0; j < M.n && L.length < 7; j++) if (j !== i && !D.och[j] && String(D.id[j]).startsWith(q)) L.push(j); return L.map(j => [`Dala ${NO(D.id[j])}`, `${qisqa(M.tuman[D.tuman[j]])}, ${gek(D.ga[j])} ga`, () => location.hash = yl(`dala/${D.id[j]}`)]); }
  const s = v => v.toLowerCase().replace(/[^a-z]/g, ""); if (!s(q)) return [];
  const N = []; CH.vil.forEach(v => { if (s(v.nom).includes(s(q))) N.push([v.k === S.vil ? 0 : 1, apo(v.nom), U[v.k] ? "" : "maʼlumot yoʻq", () => location.hash = `#/${v.k}`]); v.tum.forEach((t, i) => { if (s(t.nom).includes(s(q))) N.push([v.k === S.vil ? 0 : 2, apo(t.nom), qisqa(v.nom), () => { const h = `#/${v.k}`; if (location.hash === h || (location.hash === h + "/")) tumanTanla(i); else { yo.keyin = () => tumanTanla(i); location.hash = h; } }]); }); });
  return N.sort((a, b) => a[0] - b[0]).slice(0, 8).map(q => q.slice(1));
}
function taklifChiz() { const L = takliflar.L = takliflar($("#q").value), e = $("#taklif"); e.hidden = !L.length; e.innerHTML = L.map((l, i) => `<button type="button" data-tk="${i}" class="${i ? "" : "on"}"><span>${l[0]}</span><span class="k">${l[1]}</span></button>`).join(""); }
function taklifBos(i) { const l = takliflar.L?.[i]; $("#taklif").hidden = true; if (!l) return xabar("Topilmadi. Viloyat yoki tuman nomi, dala raqami yoki koordinata (39.6098, 64.4540) yozing."); $("#q").value = ""; $("#q").blur(); l[2](); }

/* ---------- PDF pasport ---------- */
async function chop() {
  const i = S.dala, id = D.id[i]; let q; try { q = await egri(id); } catch { return xabar("Dala maʼlumoti yuklanmadi"); }
  for (let k = 0; k < 50 && (X.kut || X.harakat); k++) await new Promise(r => setTimeout(r, 100));   // fon to'liq yuklansin
  let kar = ""; try { kar = `<img class="kar" src="${$("#xarita").toDataURL("image/jpeg", .88)}">`; } catch { }
  $("#chop").innerHTML = `<h1>Dala ${NO(id)} pasporti</h1><div>${joy()}, ${apo(M.tuman[D.tuman[i]])}</div><div class="hl" style="margin:2mm 0"><i style="background:${GR[G(i)][1]}"></i>${SINF[D.sinf[i]]}${matnYil(i) ? ". " + matnYil(i) : ""}</div>${kar}<div class="iki">${dlHtml(i)}<div><h2>Oʻsimlik indeksi (NDVI)</h2>${graf(q.egri, S.solish, 2026, true)}</div></div><h2>Yillar tarixi</h2>${yyHtml(i)}${izohTarix(i)}<div class="osti">Holat Sentinel-1/2 (2019–2026) va Maxar (${M.maxar.length > 1 ? `${M.maxar[0]}–2026` : 2026}) suratlaridan aniqlangan, joyida tekshirilmagan. Dala raqami ichki raqam. Maxar suratlari bu nusxada yoʻq, ular asosiy portalda. Fon: ${X.fon === "arcgis" ? "Esri World Imagery" : X.fon === "sentinel" ? "Copernicus Sentinel-2" : "sxema"}. Tuzilgan sana: ${new Date().toLocaleDateString("ru-RU")}.</div>`;
  await Promise.all([...document.querySelectorAll("#chop img")].map(m => m.complete ? 0 : new Promise(r => { m.addEventListener("load", r); m.addEventListener("error", r); setTimeout(r, 6000); })));
  const t = document.title; document.title = `Dala_${NO(id)}_pasport`; window.print(); document.title = t;
}
async function suratOch(y) { const i = S.dala, id = D.id[i], q = await egri(id).catch(() => ({ yol: "" })), d = $("#surat"); d.innerHTML = `<div class="ust"><h2>Dala ${NO(id)}, Maxar</h2>${seg("surat", M.maxar.map(t => [t, t]), y)}<button class="yop" data-yop="1" title="Yopish">${ic("yop")}</button></div>${kzHtml(id, y, q.yol, 900)}`; if (!d.open) d.showModal(); }

/* ---------- hodisalar ---------- */
function hodisa() {
  document.addEventListener("click", e => {
    const t = e.target.closest("[data-gr],[data-seg] button,[data-tum],[data-vil],[data-orqa],[data-a],[data-yil],[data-solish],[data-surat],[data-ssurat],[data-chop],[data-tek],[data-sort],[data-ol],[data-yop],[data-tk],tr.bos,#j-csv,#t-csv,#shp-tug,#ex-tug,[data-shp],[data-ex],[data-t],#chiq,[data-kyop],#qatlam-tug"); if (!t) { if (!e.target.closest("#qidir")) $("#taklif").hidden = true; return; } const d = t.dataset;
    if (d.t) tahBos(d.t, t); else if (d.shp) shp(d.shp); else if (d.ex) xabar(`Excel yuklanmoqda, oxirgi ${d.ex} yil`, 4000); else if (t.id === "ex-tug") xabar(`Excel yuklanmoqda, ${S.yil} yil`, 4000);
    else if (d.gr !== undefined) { const g = +d.gr; S.gr.has(g) ? S.gr.delete(g) : S.gr.add(g); kodla(); t.setAttribute("aria-checked", S.gr.has(g)); if (S.sahifa === "jadval") jadval(); }
    else if (t.parentNode.dataset.seg) { const s = t.parentNode.dataset.seg, q = d.q; if (s === "yf") { S.yf = +q; yangila(); } else if (s === "fon") fon(q); else if (s === "ssurat") sSuratOch(+q); else if (s === "hyil") { yilTanla(+q); $(`[data-seg=hyil] [data-q="${q}"]`).focus(); } else suratOch(+q); }
    else if (d.tum !== undefined) tumanTanla(+d.tum === S.tuman ? -1 : +d.tum);
    else if (d.vil) location.hash = `#/${d.vil}`; else if (d.orqa === "viloyat") tumanTanla(-1); else if (d.orqa === "respublika") location.hash = "#/"; else if (d.orqa) location.hash = yl();
    else if (d.a) { if (d.a === "yaqin") X.zoom(.55); if (d.a === "uzoq") X.zoom(1.8); if (d.a === "hammasi") S.tuman >= 0 ? tumanTanla(-1) : X.sigdir(X.qamrov); if (d.a === "olcha") olcha(!X.olchov || S.chizish); if (d.a === "ochir") tahrir(!S.tah); }
    else if (d.yil) yilTanla(+d.yil);
    else if (d.solish) { S.solish = +d.solish; const p = $("#ong").scrollTop; pasport(); $("#ong").scrollTop = p; }
    else if (d.surat) suratOch(+d.surat); else if (d.ssurat) sSuratOch(+d.ssurat); else if (d.chop) chop();
    else if (d.tek) { const id = D.id[S.dala]; if (RO.some(r => r.id === id && r.v === S.vil)) location.hash = yl("tekshiruv"); else { RO.push({ v: S.vil, id, natija: "", izoh: "" }); saqla(); t.textContent = "Tekshiruvda bor"; xabar(`Dala ${NO(id)} tekshiruv roʻyxatiga qoʻshildi`); } }
    else if (d.sort) { SR = { k: d.sort, t: SR.k === d.sort ? -SR.t : (d.sort === "id" || d.sort === "tum" ? 1 : -1) }; jadval(); }
    else if (d.ol !== undefined) { RO.splice(+d.ol, 1); saqla(); tekshiruv(); } else if (d.yop) $("#surat").close(); else if (d.tk) taklifBos(+d.tk);
    else if (t.matches("tr.bos")) location.hash = yl(`dala/${d.id}`); else if (t.id === "j-csv") jadCsv(); else if (t.id === "shp-tug") shp(); else if (d.kyop) $("#kirish").close(); else if (t.id === "chiq") fetch("/chiqish", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }).finally(men); else if (t.id === "qatlam-tug") document.body.classList.toggle("ch-och");
    else if (t.id === "t-csv") yuklab("tekshiruv.csv", csv([["dala", "viloyat", "tuman", "maydon_ga", "xaritadagi_holat", "kenglik", "uzunlik", "natija", "izoh"], ...RO.filter(r => TAY[r.v] && bilan(r.v, () => orDala(r.id)) >= 0).map(r => bilan(r.v, () => { const i = orDala(r.id), l = dalaMalumot(i).ll; return [r.id, CH.vil[VI.get(r.v)].nom, M.tuman[D.tuman[i]], D.ga[i].toFixed(2).replace(".", ","), SINF[D.sinf[i]], l[1].toFixed(5).replace(".", ","), l[0].toFixed(5).replace(".", ","), TN[r.natija], r.izoh]; }))]));
  });
  document.addEventListener("change", e => { const t = e.target; if (t.id === "s-tum") tumanTanla(+t.value); if (t.id === "s-vil" || t.dataset.vsel !== undefined) location.hash = "#/" + [t.value, S.sahifa].filter(Boolean).join("/"); if (t.dataset.davr) davrTanla(+t.value); if (t.dataset.nat !== undefined) { RO[+t.dataset.nat].natija = t.value; saqla(); } });
  document.addEventListener("input", e => { const t = e.target; if (t.id === "q") taklifChiz(); if (t.dataset.iz !== undefined) { RO[+t.dataset.iz].izoh = t.value; saqla(); } });
  $("#qidir").addEventListener("submit", e => { e.preventDefault(); taklifChiz(); taklifBos(0); });
  $("#kirish").addEventListener("submit", e => { e.preventDefault(); kir(e.target); });
  $("#surat").addEventListener("click", e => { if (e.target === $("#surat")) $("#surat").close(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("#surat").open && !$("#kirish").open) { if (!$("#taklif").hidden) $("#taklif").hidden = true; else if (S.chizish) tanChiz(false); else if (X.olchov) olcha(false); else if (S.tah && !S.sahifa) { if (TAN.size) { TAN.clear(); kodla(); tahPanel(); } else tahrir(false); } else if (S.sahifa || S.dala >= 0) location.hash = yl(); } const g = e.target.closest?.("[data-yil]"); if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); yilTanla(+g.dataset.yil); $(`[data-yil="${S.yil}"]`).focus(); } });
  $("#sahifa").addEventListener("scroll", () => S.sahifa === "jadval" && jadQator()); addEventListener("hashchange", yo); addEventListener("resize", () => { clearTimeout(chekka.t); chekka.t = setTimeout(() => { vaqt(); chekka(); }, 80); });
  const h = X.on;
  h.yur = (x, y) => {
    const p = X.dunyo(x, y), [a, b] = X.lonlat(...p); $("#koord").textContent = `${b.toFixed(5)}, ${a.toFixed(5)}`;
    if (X.olchov) { X.olchovUch = p; X.sora(); return; }
    if (!S.vil || X.res > 60) {
      const t = X.tumanTop(...p), v = t < 0 ? X.vilTop(...p) : -1; if (t !== X.tumanUstida || v !== X.vilUstida) { X.tumanUstida = t; X.vilUstida = v; X.sora(); } X.ustida = -1; $("#xarita").classList.toggle("bos", t >= 0 || v >= 0); if (t < 0 && v < 0) return tip();
      const nega = S.yil === 2026 ? "foydalanilmayapti" : "ekilmagan", qat = (nom, f, jm, q = "") => `<b>${nom}</b><br>${jm ? `<span class="b">${gek(f)} ga</span> ${nega}<div class="k">ekin yerining ${n(ulush(f, jm), 1)} foizi</div>${q}` : '<div class="k">Maʼlumoti hali qoʻshilmagan</div>'}`;
      if (t >= 0) return tip(qat(apo(M.tuman[t]), bosh(satr()[t]), satr(0)[t].jm), x, y);
      const V = CH.vil[v], u = U[V.k]; if (S.vil) return tip(`<b>${apo(V.nom)}</b><div class="k">Bosing: shu viloyatga oʻtadi</div>`, x, y);
      const k = u ? X.top(X.VIL[v].tum, ...p) : -1, f = k < 0 || !u.jm[k] ? 0 : S.yil === 2026 ? foy(u.g[S.yf][k]) : u.T[k][S.yil - 2019]; return tip(qat(apo(V.nom), bosh(satr()[v]), satr(0)[v].jm, k >= 0 ? `<div class="tq">${apo(V.tum[k].nom)}: ${u.jm[k] ? `${gek(f)} ga, ${n(ulush(f, u.jm[k]), 1)}%` : "maʼlumoti hali qoʻshilmagan"}</div>` : ""), x, y);
    }
    X.tumanUstida = X.vilUstida = -1; let i = X.dalaTop(...p); if (i >= 0 && X.kod[i] === 255) i = -1; if (i !== X.ustida) { X.ustida = i; X.sora(); } $("#xarita").classList.toggle("bos", i >= 0);
    if (i < 0) return tip(); tip(`<b>Dala ${NO(D.id[i])}</b>, ${gek(D.ga[i])} ga<div class="k">${D.och[i] ? "Oʻchirilgan. " : ""}${S.yil === 2026 ? SINF[D.sinf[i]] : `${S.yil}: ${HOL[holatYil(i, S.yil - 2019)][0].toLowerCase()}`}</div>`, x, y);
  };
  h.chiq = () => { tip(); X.ustida = X.tumanUstida = X.vilUstida = -1; X.olchovUch = null; X.sora(); }; h.sur = () => tip();
  h.bos = (x, y) => {
    $("#taklif").hidden = true; document.body.classList.remove("ch-och"); const p = X.dunyo(x, y); if (S.chizish) { X.olchov.push(p); chizMatn(); X.sora(); return; } if (X.olchov) { if (X.olchovTugadi) olcha(true); X.olchov.push(p); olchaMatn(); X.sora(); return; }
    if (!S.vil || X.res > 60) { const t = X.tumanTop(...p); if (t >= 0) { tip(); tumanTanla(t); return; } const v = X.vilTop(...p); if (v >= 0 && !S.tah) { tip(); location.hash = `#/${CH.vil[v].k}`; } return; }
    const i = X.dalaTop(...p); if (S.tah) { if (i >= 0 && X.kod[i] !== 255) tanla([i], true); return; } if (i < 0 || X.kod[i] === 255) { if (S.dala >= 0) location.hash = yl(); return; } tip(); if (S.dala !== i) { history.pushState(null, "", yl(`dala/${D.id[i]}`)); dalaOch(i, false); }
  };
  h.ikki = (x, y) => { if (S.chizish) { const P = X.olchov.slice(0, -1); if (P.length < 3) return; tanChiz(false); const L = ichida(P); tanla(L); xabar(L.length ? `${n(L.length)} dala tanlandi` : "Bu hududda koʻrinib turgan dala yoʻq. Chapdagi holatlar yoqilganini tekshiring.", 4500); } else if (S.tah) return; else if (X.olchov) { X.olchovTugadi = true; X.olchov.pop(); olchaMatn(); X.sora(); } else if (S.vil && X.res <= 60) X.zoom(.5, x, y); };
  h.tinch = () => manba();
  h.kadr = () => { const k = X.kos(X.cy), m = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000, 500000], w = m.find(v => v / k / X.res > 80) || 500000, e = $("#msh"); if (e.dataset.w !== w + "|" + X.res) { e.dataset.w = w + "|" + X.res; e.firstChild.textContent = w >= 1000 ? w / 1000 + " km" : w + " m"; e.lastChild.style.width = e.firstChild.style.width = (w / k / X.res).toFixed(0) + "px"; } };
  h.fonXato = () => { if (X.fon === "arcgis" && !h.aytdi) { h.aytdi = true; xabar("ArcGIS foni ochilmadi. Internetni tekshiring.", 9000); } }; h.fonYaxshi = () => { h.aytdi = false; };
}
function yilTanla(y) { S.yil = y; X.yil = y; if (y !== 2026) S.yf = 0; yangila(); manba(); }

/* ---------- ishga tushirish ---------- */
(async () => {
  try {
    let J; [CH, J] = await Promise.all(["/malumot/chegara.json", "/umumiy"].map(async u => { const r = await fetch(u); if (!r.ok) throw new Error(u); return r.json(); })); U = J.vil; TAHR = J.tahrir; VI = new Map(CH.vil.map((v, i) => [v.k, i])); for (const v of CH.vil) for (const t of [v, ...v.tum]) t.qisqa = qisqa(t.nom);
    X = new Xarita($("#xarita"), CH); X.ranglar = GR.map(g => g[1]); hodisa(); const bor = Object.keys(U); if (bor.length > 1 && $("#yuz-izoh")) $("#yuz-izoh").textContent = "Ekin dalalarining 2019–2026 yillardagi holati"; if (bor.length === 1 && !location.hash) history.replaceState(null, "", `#/${bor[0]}`);   // bitta viloyat boʻlsa, portal shundan ochiladi
    await yo(); $("#yuklash").style.opacity = 0; setTimeout(() => $("#yuklash").remove(), 320);
  } catch (e) { console.error(e); window.PORTAL_XATO(e); $("#yuklash").innerHTML = "<b>Portal ochilmadi</b><span>Internet yoki VPNʼni tekshirib, sahifani yangilang.</span>"; }
})();
