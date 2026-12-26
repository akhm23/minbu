"use strict";
/* Dala pasportidagi online Sentinel-2 suratlari. Manba: Microsoft Planetary Computer (ochiq, kalitsiz).
   Tashqariga faqat dala atrofidagi yaxlitlangan kvadrat ketadi: kontur shu yerda, brauzerda chiziladi, dala raqami va maʼlumoti yuborilmaydi. */
const PC = "https://planetarycomputer.microsoft.com/api/", SN = { q: new Map(), b: new Map(), rang: "rgb", t: 0, d: 0, hoz: null };
const RANG = { rgb: ["Tabiiy rang", "Koʻzga koʻringandek rang."], ik: ["Infraqizil", "Yashil oʻsimlik qizil boʻlib koʻrinadi."], ndvi: ["NDVI", "Yashil: qalin oʻsimlik, qizil: ochiq yer yoki oʻsimlik juda siyrak."] };
const SOY = "yanvar,fevral,mart,aprel,may,iyun,iyul,avgust,sentabr,oktabr,noyabr,dekabr".split(","), sKun = q => `${q.kun}-${SOY[q.oy - 1]}`;
function sOyna(i) {
  const { bb, fr, rs, pts } = D, b = bb.slice(4 * i, 4 * i + 4), r = Math.ceil(Math.max((b[2] - b[0]) * .62, (b[3] - b[1]) * .62, 500) / 100) * 100, x = Math.round((b[0] + b[2]) / 200) * 100, y = Math.round((b[1] + b[3]) / 200) * 100;
  const f = v => ((v + r) / (2 * r) * 100).toFixed(2), p = X.lonlat(x - r, y + r), q = X.lonlat(x + r, y - r); let yol = "";
  for (let h = fr[i]; h < fr[i + 1]; h++) { const L = []; for (let k = rs[h]; k < rs[h + 1]; k++) L.push(f(pts[2 * k] - x) + "," + f(pts[2 * k + 1] - y)); yol += "M" + L.join("L") + "Z"; }
  return { bb: [p[0], p[1], q[0], q[1]].map(v => +v.toFixed(5)), yol };
}
const eslab = (M, k, f) => { if (!M.has(k)) { if (M.size > 400) M.delete(M.keys().next().value); M.set(k, f().catch(e => { M.delete(k); throw e; })); } return M.get(k); };
async function sSor(u, o) { for (let m = 0; ; m++) try { const r = await fetch(u, { ...o, referrerPolicy: "no-referrer", signal: AbortSignal.timeout(25000) }); if (!r.ok) throw new Error(r.status); return r; } catch (e) { if (m) throw e; await new Promise(k => setTimeout(k, 1200)); } }
const ichkarida = (g, [x, y]) => { let c = false; for (const h of g) for (let i = 0, j = h.length - 1; i < h.length; j = i++) { const [a, b] = h[i], [p, q] = h[j]; if (b > y !== q > y && x < (p - a) * (y - b) / (q - b) + a) c = !c; } return c; };
/* bir yilda shu kvadratni toʻliq qoplagan hamma suratlar, sana boʻyicha. Yillar alohida soʻraladi: xizmat bir soʻrovga koʻpi bilan 1000 surat beradi, qatlamlar ustma-ust tushgan joyda 8 yil bunga sigʻmaydi; bir kunning qayta ishlangan nusxalaridan eng yangisi */
const sRoyxat = (o, y) => eslab(SN.q, o.bb.join() + y, async () => {
  let q = { collections: ["sentinel-2-l2a"], bbox: o.bb, datetime: `${y}-01-01T00:00:00Z/${y}-12-31T23:59:59Z`, limit: 1000, query: { "eo:cloud_cover": { lt: 70 } }, fields: { include: ["id", "geometry", "properties.datetime", "properties.eo:cloud_cover", "properties.s2:processing_baseline"], exclude: ["assets", "links", "bbox", "stac_extensions"] } }, F = [];
  for (let m = 0; q && m < 5; m++) { const j = await (await sSor(PC + "stac/v1/search", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(q) })).json(), n = j.links?.find(l => l.rel === "next"); F.push(...j.features); q = n?.body ? { ...q, ...n.body } : null; }
  const K = new Map(), [a, b, c, d] = o.bb;
  for (const f of F) {
    const p = f.properties, s = p.datetime.slice(0, 10), g = f.geometry.type === "Polygon" ? f.geometry.coordinates : f.geometry.coordinates.flat(); if (![[a, b], [a, d], [c, b], [c, d]].every(v => ichkarida(g, v))) continue;
    const [y, oy, kun] = s.split("-").map(Number), q = { id: f.id, s, y, oy, kun, k: 2 * oy - (kun > 15 ? 0 : 1), bulut: p["eo:cloud_cover"], v: parseFloat(p["s2:processing_baseline"]) || 0 }, e = K.get(s); if (!e || q.v > e.v || (q.v === e.v && q.id > e.id)) K.set(s, q);
  }
  return [...K.values()].sort((p, q) => p.s < q.s ? -1 : 1);
});
/* 2022 yildan (baza 04.00) yorqinlikka 1000 qoʻshilgan: ayirilmasa, yillarning rangi va NDVI qiymati bir-biriga mos kelmaydi */
function sUrl(o, q, rang, m) {
  const s = q.v >= 4 ? 1000 : 0, P = new URLSearchParams([["collection", "sentinel-2-l2a"], ["item", q.id], ["nodata", 0]]), k = (B, C) => { B.forEach(b => P.append("assets", b)); C.forEach(([a, b]) => P.append("rescale", `${s + a},${s + b}`)); };
  if (rang === "scl") { P.append("assets", "SCL"); P.append("asset_bidx", "SCL|1"); } else if (rang === "ndvi") { P.append("expression", `(B08-B04)/(B08+B04-${2 * s})`); P.append("asset_as_band", "true"); P.append("rescale", "0,0.9"); P.append("colormap_name", "rdylgn"); }
  else if (rang === "ik") k(["B08", "B04", "B03"], [[500, 5000], [200, 3400], [200, 3400]]); else k(["B04", "B03", "B02"], [[200, 4000], [200, 4000], [200, 4000]]);
  P.append("resampling", rang === "scl" ? "nearest" : "bilinear"); return `${PC}data/v1/item/bbox/${o.bb.join()}/${m}x${m}.png?${P}`;
}
/* aynan shu joyning bulut ulushi (butun surat foizi dala ustini bildirmaydi) */
const sBulut = (o, q) => eslab(SN.b, o.bb.join() + q.id, async () => {
  const m = await createImageBitmap(await (await sSor(sUrl(o, q, "scl", 32))).blob(), { colorSpaceConversion: "none" }), c = document.createElement("canvas"); c.width = c.height = 32; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(m, 0, 0);
  const a = g.getImageData(0, 0, 32, 32).data; let s = 0; for (let i = 0; i < a.length; i += 4) if (!a[i + 3] || a[i] === 3 || (a[i] > 7 && a[i] < 11)) s++; return s / 1024;
}).catch(() => q.bulut / 100);
async function sTanla(o, L, k) {
  const C = [...L].sort((a, b) => Math.abs(a.k - k) - Math.abs(b.k - k) || a.bulut - b.bulut).slice(0, 8);
  for (let m = 0; m < C.length; m += 2) { if (C[m].bulut < 3) return C[m]; const B = C.slice(m, m + 2), V = await Promise.all(B.map(q => q.bulut < 3 ? 0 : sBulut(o, q))), j = V.findIndex(v => v < .1); if (j >= 0) return B[j]; } return C[0] || null;
}
function sRasm(e, o, q, rang, m) {   // e: .kz qutisi
  e.innerHTML = `<em>yuklanmoqda</em><img alt="Sentinel-2 surati, ${sKun(q)} ${q.y}" referrerpolicy="no-referrer"><svg viewBox="0 0 100 100"><path d="${o.yol}"/></svg>`; const im = e.querySelector("img"), u = sUrl(o, q, rang, m); let marta = 0; im.style.opacity = 0;
  im.onload = () => { im.style.opacity = 1; e.querySelector("em")?.remove(); }; im.onerror = () => { if (marta++) { im.remove(); e.querySelector("em").textContent = "surat ochilmadi"; } else setTimeout(() => im.src = u + "&q=1", 1500); }; im.src = u;
}
const sXato = '<p class="k">Online suratlar ochilmadi. Internetni tekshiring. <button class="hav" data-sq="qayta">Qayta urinish</button></p>';
async function sOch(i) {
  const e = $("#snt"), t = ++SN.t, hali = () => SN.t === t && S.dala === i && e.isConnected; if (!e) return; const o = sOyna(i);
  e.innerHTML = `<div class="mx sn">${[0, 1, 2, 3, 4, 5, 6, 7].map(y => { const h = HOL[holatYil(i, y)]; return `<button data-ssurat="${2019 + y}" title="${2019 + y}: ${h[0].toLowerCase()}. Kattalashtirish"><span class="kz"><em>yuklanmoqda</em></span><span class="b"><i style="background:${h[1]}"></i>${2019 + y}</span><span class="k sna">&nbsp;</span></button>`; }).join("")}</div><p class="k" style="font-size:13px;margin-top:6px">Suratlar internetdan olinadi. Tanlangan davrda bulut boʻlsa, eng yaqin toza kun chiqadi.</p>`;
  const N = await Promise.all([...e.querySelectorAll("[data-ssurat]")].map(async b => {
    try { const q = await sTanla(o, await sRoyxat(o, +b.dataset.ssurat), S.davr); if (!hali()) return true; if (!q) { b.querySelector("em").textContent = "surat yoʻq"; return true; } b.querySelector(".sna").textContent = sKun(q); sRasm(b.querySelector(".kz"), o, q, "rgb", 200); return true; }
    catch (x) { console.warn("Sentinel:", x); if (hali()) b.querySelector("em").textContent = "yuklanmadi"; return false; }
  }));
  if (hali() && N.includes(false)) N.includes(true) ? e.insertAdjacentHTML("beforeend", '<p class="k" style="font-size:13px">Ayrim yillar yuklanmadi. <button class="hav" data-sq="qayta">Qayta urinish</button></p>') : e.innerHTML = sXato;
}
function davrTanla(k) { S.davr = k; if (S.dala >= 0) sOch(S.dala); }
/* katta surat: yil, kun va rang tanlanadi. qid: aniq surat, k: shu davrga yaqin surat */
async function sSuratOch(y, qid, k = S.davr) {
  const i = S.dala, d = $("#surat"), t = ++SN.d, o = sOyna(i); let L, q; if (!d.open) SN.rang = "rgb";
  try { L = await sRoyxat(o, y); q = L.find(v => v.id === qid) || await sTanla(o, L, k); } catch { return xabar("Online suratlar ochilmadi. Internetni tekshiring."); }
  if (S.dala !== i || SN.d !== t) return; if (!q) return xabar(`${y} yilda bu joyning toza surati topilmadi`);
  const Y = L, j = Y.indexOf(q), fk = d.open && document.activeElement?.dataset?.sq, tug = (a, m, on, ek = "") => `<button data-sq="${a}" class="${on ? "on" : ""}" aria-pressed="${!!on}"${ek}>${m}</button>`; SN.hoz = { i, y, q, Y, j };
  d.innerHTML = `<div class="ust"><h2>Dala ${NO(D.id[i])}, Sentinel</h2><button class="yop" data-yop="1" title="Yopish">${ic("yop")}</button></div><div class="ust"><div class="seg">${[0, 1, 2, 3, 4, 5, 6, 7].map(v => tug("y" + (2019 + v), 2019 + v, 2019 + v === y)).join("")}</div></div>
<div class="sq"><div class="seg">${Object.entries(RANG).map(([a, v]) => tug("r" + a, v[0], a === SN.rang)).join("")}</div><div class="sqk"><button class="tug o" data-sq="-1" title="Oldingi surat"${j ? "" : " disabled"}>${ic("chap")}</button><select class="davr" id="s-kun" aria-label="Surat kuni">${Y.map(v => `<option value="${v.id}"${v === q ? " selected" : ""}>${sKun(v)}${v.bulut >= 20 ? ", bulutli" : ""}</option>`).join("")}</select><button class="tug o" data-sq="1" title="Keyingi surat"${j < Y.length - 1 ? "" : " disabled"}><span style="display:inline-flex;transform:scaleX(-1)">${ic("chap")}</span></button></div></div>
<span class="kz sk"></span><p class="k" id="s-izoh"></p>`;
  if (!d.open) d.showModal(); sKatta(o); if (fk) (d.querySelector(`[data-sq="${fk}"]:not([disabled])`) || $("#s-kun")).focus();
}
function sKatta(o) {
  const { i, y, q } = SN.hoz; sRasm($("#surat .kz"), o, q, SN.rang, 700);
  $("#s-izoh").innerHTML = `Surat kuni: <b class="b">${sKun(q)} ${y}</b>. Yil holati: ${HOL[holatYil(i, y - 2019)][0].toLowerCase()}. ${RANG[SN.rang][1]} Bir piksel yerda 10 metr.<br>Copernicus Sentinel-2, Microsoft Planetary Computer`;
}
document.addEventListener("click", e => {
  const b = e.target.closest?.("[data-sq]"); if (!b) return; const a = b.dataset.sq, h = SN.hoz; if (a === "qayta") return void sOch(S.dala); if (!h) return;
  if (a[0] === "y") sSuratOch(+a.slice(1), "", h.q.k); else if (a[0] === "r") { SN.rang = a.slice(1); for (const v of b.parentNode.children) { v.classList.toggle("on", v === b); v.setAttribute("aria-pressed", v === b); } SN.d++; sKatta(sOyna(h.i)); } else { const q = h.Y[h.j + +a]; if (q) sSuratOch(h.y, q.id); }
});
document.addEventListener("change", e => { if (e.target.id === "s-kun") sSuratOch(SN.hoz.y, e.target.value).then(() => $("#s-kun")?.focus()); });
