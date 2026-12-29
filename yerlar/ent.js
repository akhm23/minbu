/* Portal maʼlumotini ArcGIS Enterprise'dan oladi. Bu sahifada dala maʼlumoti yoʻq: kirish Enterprise'ning oʻz oynasida, parol bu yerga kelmaydi (OAuth 2.0, PKCE). */
(() => {
const E = window.SOZLAMA, R = E.portal + "/sharing/rest/", SS = sessionStorage, MAN = location.origin + location.pathname.replace(/index\.html$/, ""), $ = s => document.querySelector(s), html = document.documentElement;
const b64 = a => btoa(String.fromCharCode(...a)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""), tas = n => b64(crypto.getRandomValues(new Uint8Array(n)));
let T = null; try { T = JSON.parse(SS.ent || "null"); if (T && T.tugash < Date.now() + 60000) T = null; } catch { } if (!T) delete SS.ent;
let tayyor, kut = new Promise(k => tayyor = k), xat = ""; const Q = new URLSearchParams(location.search), qaytdi = Q.has("code") || Q.has("error");
const yuz = och => { html.classList.toggle("yuz-och", och); if (och) delete SS.yuz; else SS.yuz = 1; };
const nav = performance.getEntriesByType("navigation")[0]?.type; yuz(!(T && SS.yuz && nav !== "navigate") && !qaytdi);
function xato(t, izoh) { xat = t; const e = $("#ent-xab"); if (e) { e.textContent = t; e.hidden = !t; e.classList.toggle("izoh", !!izoh); } }
/* Ishxona tarmogʻida Enterprise ichki manzilda turadi: Edge va Chrome internetdagi sahifaga unga ulanish uchun alohida ruxsat soʻraydi (Local Network Access) */
async function holat() { for (const name of ["local-network", "local-network-access"]) try { return await navigator.permissions.query({ name }); } catch { } return null; }
const ruxsat = async () => (await holat())?.state || "";
/* Ruxsat yoʻriqnomasi: "oldin" brauzer soʻrashidan oldin, "rad" ruxsat yopilgan boʻlsa. Ruxsat berilishi bilan kirish oʻzi davom etadi */
const SOROV = '<div class="soxta" aria-hidden="true"><b>' + location.host + '</b><span>Lokal tarmoqqa ulanishga ruxsat soʻramoqda</span><div><i>Block</i><i class="ha">Allow</i></div></div>';
const YOL = {
  oldin: ["Brauzer ruxsat soʻrashi mumkin", '<p>Brauzer tepada shunga oʻxshash oyna chiqarsa, <b>Allow</b> (Разрешить) tugmasini bosing, aks holda portal ochilmaydi.</p>' + SOROV + '<p class="kich">Ruxsat faqat ishxonadagi Enterprise serveriga ulanish uchun kerak. Odatda bir marta soʻraladi.</p>', "Tushundim, davom etish"],
  rad: ["Ulanish ruxsati yopiq", '<p>Brauzer Enterprise serveriga ulanishni toʻsib turibdi. Login va parolning aloqasi yoʻq. Ruxsatni oching:</p><ol><li>Manzil satrining chap tomonidagi belgini bosing.<div class="soxta satr" aria-hidden="true"><i class="ha belgi"></i><span>' + location.host + '</span></div></li><li>Ruxsatlar ichidan <b>Local network</b> (Локальная сеть) ni topib, <b>Allow</b> (Разрешить) ni tanlang.</li><li>Sahifa oʻzi davom etadi. Davom etmasa, “Qayta urinish”ni bosing.</li></ol><p class="kich">Bu ruxsat koʻrinmasa, linkni nusxalab, Edge yoki Chrome brauzerining maxfiy oynasida (Ctrl+Shift+N) oching.</p>', "Qayta urinish"] };
let ochiq = "", kuzat = null;
function yol(q = "") {
  ochiq = q; const e = $("#ent-yol"); if (kuzat) { kuzat.onchange = null; kuzat = null; } if (!e) return; e.hidden = !q; if (!q) return; xato("");
  $("#ent-yol-h").textContent = YOL[q][0]; $("#ent-yol-m").innerHTML = YOL[q][1]; $("#ent-ha").textContent = YOL[q][2]; $("#ent-nus").hidden = q !== "rad"; $("#ent-ha").focus();
  if (q === "rad") holat().then(p => { if (!p || ochiq !== "rad") return; kuzat = p; p.onchange = () => { if (p.state !== "denied") bos(true); }; });
}
async function aloqa() { return await ruxsat() === "denied" ? "Brauzer Enterprise'ga ulanishni toʻsdi. “Kirish”ni bosing, nima qilish kerakligi koʻrsatiladi." : "Enterprise bilan bogʻlanib boʻlmadi. Internet yoki VPN'ni tekshirib, qayta urining. Brauzer ruxsat soʻrasa, Allow ni bosing."; }
async function kir(davom) {
  if (!E.clientId) return xato("Sayt hali Enterprise'da roʻyxatdan oʻtkazilmagan.");
  if (!davom && !localStorage.entOk && await ruxsat() === "prompt") return yol("oldin");
  const k = setTimeout(() => { yol(); xato("Enterprise'ga ulanmoqda. Brauzer ruxsat soʻrasa, Allow (Разрешить) ni bosing.", true); }, 400);
  try { await fetch0(R + "portals/self?f=json", { signal: AbortSignal.timeout(90000) }); localStorage.entOk = 1; } catch { clearTimeout(k); delete localStorage.entOk; if (await ruxsat() === "denied") return yol("rad"); yol(); return xato(await aloqa()); } finally { clearTimeout(k); }   // ruxsat login oynasidan oldin soʻraladi
  xato(""); const v = tas(48), s = tas(18); SS.entK = JSON.stringify({ v, s, h: location.hash });
  const c = b64(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v))));
  location.assign(R + "oauth2/authorize?" + new URLSearchParams({ client_id: E.clientId, response_type: "code", redirect_uri: MAN, state: s, code_challenge: c, code_challenge_method: "S256", expiration: 120 }));
}
const sor = async (y, q) => { const r = await fetch0(R + y, { method: "POST", body: new URLSearchParams({ f: "json", ...q }), referrerPolicy: "origin" }), j = await r.json(); if (j.error) throw Object.assign(new Error(j.error.message || j.error.error_description || "xato"), { kod: j.error.code }); return j; };
const fetch0 = window.fetch.bind(window);
async function qayt() {   // Enterprise login oynasidan qaytish
  let k = null; try { k = JSON.parse(SS.entK || "null"); } catch { } delete SS.entK; history.replaceState(null, "", MAN + (k?.h || ""));
  if (Q.has("error") || !k || Q.get("state") !== k.s) throw new Error("Kirish bekor qilindi. Qayta urinib koʻring.");
  const j = await sor("oauth2/token", { client_id: E.clientId, grant_type: "authorization_code", code: Q.get("code"), redirect_uri: MAN, code_verifier: k.v }); T = { t: j.access_token, kim: j.username, tugash: Date.now() + j.expires_in * 1000 }; SS.ent = JSON.stringify(T);
}
function chiq(t) { const e = T; T = null; delete SS.ent; delete SS.yuz; if (t) SS.entX = t; if (e) fetch0(R + "oauth2/revokeToken", { method: "POST", body: new URLSearchParams({ f: "json", client_id: E.clientId, auth_token: e.t, token_type_hint: "access_token" }), keepalive: true }).catch(() => { }); setTimeout(() => location.reload(), 150); }
/* ---------- fayllar ---------- */
async function fayl(nom) {
  await kut; const id = E.fayllar[nom]; if (!id) throw new Error("fayl yoʻq"); if (T.tugash < Date.now()) { chiq("Kirish vaqti tugadi, qayta kiring."); throw new Error("vaqt"); }
  const r = await fetch0(R + `content/items/${id}/data`, { method: "POST", body: new URLSearchParams({ token: T.t }), referrerPolicy: "origin" }), b = await r.arrayBuffer(), u = new Uint8Array(b, 0, Math.min(b.byteLength, 400));
  if (!r.ok || (u[0] === 123 && /"error"/.test(new TextDecoder().decode(u)))) { const kod = +(/"code"\s*:\s*(\d+)/.exec(new TextDecoder().decode(u))?.[1] || r.status); if (kod === 498 || kod === 499) chiq("Kirish vaqti tugadi, qayta kiring."); throw Object.assign(new Error(nom), { kod }); }
  return b;
}
async function zip(b) {
  const d = new DataView(b), u = new Uint8Array(b), O = {}; let e = b.byteLength - 22; while (e >= 0 && d.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error("zip");
  let p = d.getUint32(e + 16, true); const L = [];
  for (let i = d.getUint16(e + 10, true); i--;) { const us = d.getUint16(p + 10, true), hj = d.getUint32(p + 20, true), n = d.getUint16(p + 28, true), j = d.getUint32(p + 42, true), nom = new TextDecoder().decode(u.subarray(p + 46, p + 46 + n)), bo = j + 30 + d.getUint16(j + 26, true) + d.getUint16(j + 28, true), q = u.subarray(bo, bo + hj); L.push([nom, us, q]); p += 46 + n + d.getUint16(p + 30, true) + d.getUint16(p + 32, true); }
  await Promise.all(L.map(async ([nom, us, q]) => { O[nom] = us ? await new Response(new Blob([q]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer() : q.slice().buffer; })); return O;
}
const DZ = {}, bir = {}, ol = nom => bir[nom] ??= fayl(nom).then(zip).catch(e => { delete bir[nom]; throw e; });
async function dala(v, id) {   // dala shakli va NDVI egri chizigʻi, serverdagi hisob bilan bir xil
  const D = await (DZ[v] ??= ol(v === "buxoro" ? "Portal_malumoti_dalalar.zip" : `Portal_malumoti_${v}_dalalar.zip`).then(z => ({ n: z["ids.bin"].byteLength / 4, ids: new Int32Array(z["ids.bin"]), bb: new Int32Array(z["bb.bin"]), pts: new Int32Array(z["pts.bin"]), rs: new Int32Array(z["rs.bin"]), fr: new Int32Array(z["fr.bin"]), e: new Int16Array(z["egri.bin"]) })).catch(e => { delete DZ[v]; throw e; }));
  let a = 0, b = D.n - 1; while (a < b) { const m = a + b >> 1; D.ids[m] < id ? a = m + 1 : b = m; } if (D.ids[a] !== id) return null;
  const B = D.bb.subarray(4 * a, 4 * a + 4), x = (B[0] + B[2]) / 2, y = (B[1] + B[3]) / 2, r1 = Math.max(B[2] - B[0], B[3] - B[1], 6000) * .62, r2 = Math.max(r1, 20000);
  const yol = r => { let s = ""; for (let h = D.fr[a]; h < D.fr[a + 1]; h++) { const L = []; for (let k = D.rs[h]; k < D.rs[h + 1]; k++) L.push(((D.pts[2 * k] - x + r) / (2 * r) * 100).toFixed(2) + "," + ((y + r - D.pts[2 * k + 1]) / (2 * r) * 100).toFixed(2)); s += "M" + L.join("L") + "Z"; } return s; };
  return { egri: Array.from({ length: 8 }, (_, t) => Array.from({ length: 17 }, (_, k) => { const v = D.e[(a * 8 + t) * 17 + k]; return v === -32768 ? null : v / 1000; })), yol: yol(r1), syol: yol(r2) };
}
/* ---------- portal soʻrovlari ---------- */
const UMUM = "Portal_malumoti_umumiy_v2.zip", VIL = v => !!E.fayllar[`Portal_malumoti_${v}.zip`];   // viloyat fayli roʻyxatda boʻlsa, u sahifada bor
const js = (q, kod = 200) => new Response(JSON.stringify(q), { status: kod, headers: { "Content-Type": "application/json" } });
async function javob(u) {
  const p = u.split("?")[0].split("/").filter(Boolean), bosh = async (n, f = UMUM) => { const z = await ol(f); return z[n] ? new Response(z[n]) : js(null, 404); };
  if (p[0] === "malumot") return p.length === 2 ? bosh(p[1]) : VIL(p[1]) ? bosh(p[2], `Portal_malumoti_${p[1]}.zip`) : js(null, 404); if (p[0] === "umumiy") return bosh("umumiy.json"); if (p[0] === "yillik") return bosh(`yillik_${p[1]}.json`); if (p[0] === "ochirilgan") return js({ ids: [] });
  if (p[0] === "dala") { const q = VIL(p[1]) ? await dala(p[1], +p[2]) : null; return js(q, q ? 200 : 404); } if (p[0] === "men") { await kut; return js({ kim: T?.kim || "", bor: true }); } if (p[0] === "chiqish") { chiq(); return js({ kim: null }); } return js(null, 404);
}
window.fetch = (u, o) => typeof u === "string" && /^\/(?!\/)/.test(u) ? javob(u) : fetch0(u, o);
/* ---------- yuklab olish ---------- */
const NOM = u => { const p = u.split("/").filter(Boolean), d = (p[2] || "").split("-"), v = p[1] === "respublika" ? "Ozbekiston" : p[1][0].toUpperCase() + p[1].slice(1); if (p[0] === "fayl") return `${v}_${p[2]}_2026.${p[2] === "xarita" ? "png" : "csv"}`; return `${v}_foydalanilmagan_yerlar_${d[0]}${d[1] ? `_oxirgi_${d[1]}_yil` : ""}${p[0] === "shp" ? "_shp.zip" : ".xlsx"}`; };
const xabar = t => { const e = $("#xabar"); e.textContent = t; e.hidden = false; clearTimeout(xabar.t); xabar.t = setTimeout(() => e.hidden = true, 6000); };
const YUK = /^\/(excel|shp|fayl)\//, bos0 = HTMLAnchorElement.prototype.click;
async function yukla(u) { const n = NOM(u); try { const b = await fayl(n), a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([b])); a.download = n; bos0.call(a); setTimeout(() => URL.revokeObjectURL(a.href), 20000); } catch (e) { if (T) xabar(e.kod === 403 || e.kod === 400 ? "Bu faylga ruxsatingiz yoʻq. Portal egasidan soʻrang." : "Fayl yuklanmadi. Internetni tekshirib, qayta urining."); } }
HTMLAnchorElement.prototype.click = function () { const h = this.getAttribute("href") || ""; YUK.test(h) ? yukla(h) : bos0.call(this); };
document.addEventListener("click", e => { const a = e.target.closest?.("a[href]"), h = a?.getAttribute("href") || ""; if (YUK.test(h)) { e.preventDefault(); yukla(h); } }, true);
/* ---------- kirish tugmasi: avval Enterprise logini ---------- */
let band = false; const bos = davom => { if (band) return; band = true; xato(""); kir(davom).catch(() => xato("Kirish oynasi ochilmadi. Qayta urining.")).finally(() => band = false); };
const tos = e => { if (T || !html.classList.contains("yuz-och")) return; e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) bos(!!ochiq); };
addEventListener("click", e => {
  const b = e.target.closest?.("#yuz-kir,#ent-ha,#ent-nus,#ent-yop"); if (!b) return; if (b.id === "yuz-kir") return tos(e); if (b.id === "ent-ha") return bos(true); if (b.id === "ent-yop") return yol();
  navigator.clipboard.writeText(MAN).then(() => b.textContent = "Nusxalandi", () => b.textContent = MAN); setTimeout(() => b.textContent = "Linkni nusxalash", 4000);
}, true);
addEventListener("keydown", e => { if (ochiq && e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); return yol(); } if (e.key !== "Enter") return; if (ochiq && /^ent-(nus|yop)$/.test(document.activeElement?.id)) { e.preventDefault(); e.stopImmediatePropagation(); return document.activeElement.click(); } tos(e); }, true);
window.PORTAL_XATO = async e => { chiq(e?.kod === 403 || e?.kod === 400 ? "Bu hisobga portal maʼlumoti ochilmagan. Portal egasidan ruxsat soʻrang." : await aloqa()); };
(async () => { try { if (qaytdi) await qayt(); if (T) tayyor(); } catch (e) { SS.entX = e instanceof TypeError ? await aloqa() : e.kod ? "Kirish yakunlanmadi. Qayta urinib koʻring." : e.message; delete SS.yuz; location.reload(); } })();
document.addEventListener("DOMContentLoaded", () => { const t = SS.entX; delete SS.entX; xato(t || xat); });
})();
