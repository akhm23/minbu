/* Portal yuzi: kirish sahifasi. Kichik jonli dunyo: ekin oʻsadi, kombayn oʻradi, traktor haydaydi, qor yogʻadi; tashlandiq dalani yildan yilga oʻt bosadi.
   Sahnadagi dalalar chizma, haqiqiy maʼlumot emas. Portal shu sahifa ortida yuklanadi, "Kirish" bosilganda shu sahifa olib tashlanadi. */
(() => {
const yuz = document.getElementById("yuz"), ildiz = document.documentElement; if (!ildiz.classList.contains("yuz-och")) { yuz.remove(); return; }
const cv = yuz.querySelector("canvas"), orqa = [...document.body.children].filter(e => e !== yuz && e.tagName !== "SCRIPT"); for (const e of orqa) e.inert = true;   // portal ortda yuklanaveradi, lekin bosilmaydi
let kirildi = false, tugadi = false;
function kir() {
  if (kirildi) return; kirildi = true; try { sessionStorage.yuz = 1; } catch { }
  yuz.classList.add("kirdi"); for (const e of orqa) e.inert = false; removeEventListener("keydown", tugma, true);
  setTimeout(() => { tugadi = true; ildiz.classList.remove("yuz-och"); yuz.remove(); cv.getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext(); }, matchMedia("(prefers-reduced-motion:reduce)").matches ? 0 : 1500);
}
function tugma(e) { if (e.key === "Tab") return; if (e.key === "Enter" && !e.repeat) { e.preventDefault(); kir(); } if (e.key === "Enter" || e.key === "Escape") e.stopImmediatePropagation(); }
yuz.querySelector("#yuz-kir").addEventListener("click", kir); addEventListener("keydown", tugma, true);
try {
const gl = cv.getContext("webgl2", { antialias: true, alpha: false }); if (!gl) throw new Error("WebGL2 yoʻq");
const SOKIN = matchMedia("(prefers-reduced-motion:reduce)").matches;
const NOISE = `
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+7.1));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}
`;
function dastur(v, f) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
    const o = gl.createShader(t); gl.shaderSource(o, "#version 300 es\nprecision highp float;\n" + NOISE + s); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o);
  }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const U = {}; p.u = n => n in U ? U[n] : (U[n] = gl.getUniformLocation(p, n)); return p;
}
const EKRAN = `const vec2 K[3]=vec2[3](vec2(-1,-1),vec2(3,-1),vec2(-1,3));void main(){gl_Position=vec4(K[gl_VertexID],.9999,1);}`;
const bosh = gl.createVertexArray();
const ekran = () => { gl.bindVertexArray(bosh); gl.drawArrays(gl.TRIANGLES, 0, 3); };
/* shakl: [x,y,...] uchburchaklar tasmasi; nusxa: har biriga 4 tadan son */
function nusxali(shakl, olcham, nusxa) {
  const a = gl.createVertexArray(); gl.bindVertexArray(a);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(shakl), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, olcham, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(nusxa), gl.STATIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(1, 1);
  return { a, v: shakl.length / olcham, n: nusxa.length / 4 };
}
const V3 = { a: (p, q) => p.map((v, i) => v - q[i]), x: (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], b: p => { const l = Math.hypot(...p); return p.map(v => v / l); }, n: (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2] };
/* kamera matritsasi; sx, sy tasvirni ekranda suradi */
function kamera(koz, qara, fov, asp, sx = 0, sy = 0) {
  const z = V3.b(V3.a(koz, qara)), x = V3.b(V3.x([0, 1, 0], z)), y = V3.x(z, x), f = 1 / Math.tan(fov / 2), n = .1, r = 400;
  const V = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V3.n(x, koz), -V3.n(y, koz), -V3.n(z, koz), 1];
  const P = [f / asp, 0, 0, 0, 0, f, 0, 0, -sx, -sy, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0], M = [];
  for (let c = 0; c < 4; c++) for (let q = 0; q < 4; q++) { let s = 0; for (let k = 0; k < 4; k++) s += P[k * 4 + q] * V[c * 4 + k]; M.push(s); }
  return new Float32Array(M);
}
const sich = { x: 0, y: 0, kx: 0, ky: 0, kuch: 0 };
addEventListener("pointermove", e => { const x = e.clientX / innerWidth * 2 - 1, y = 1 - e.clientY / innerHeight * 2; sich.kuch = Math.min(1, sich.kuch + Math.hypot(x - sich.x, y - sich.y) * 3); sich.x = x; sich.y = y; });
let W = 0, H = 0, sifat = 1;
function yurgiz(chiz, sokinVaqt) {
  let old = 0, vaqt = 0, sekin = 0;
  const qadam = m => {
    const dt = Math.min(.05, (m - old) / 1000 || 0); old = m; vaqt += dt; if (tugadi || gl.isContextLost()) return;
    if (dt > .03) sekin++; else sekin = Math.max(0, sekin - .5); if (sekin > 25 && sifat > .55) { sifat *= .8; sekin = 0; }   // kuchsiz kompyuterda sifatni pasaytiradi
    const d = Math.min(devicePixelRatio, 1.5) * sifat, w = Math.round(innerWidth * d), h = Math.round(innerHeight * d);
    if (w !== W || h !== H) { cv.width = W = w; cv.height = H = h; } gl.viewport(0, 0, W, H);
    sich.kx += (sich.x - sich.kx) * .06; sich.ky += (sich.y - sich.ky) * .06; sich.kuch *= .985;
    chiz(SOKIN ? sokinVaqt : vaqt); if (!SOKIN) requestAnimationFrame(qadam);
  };
  requestAnimationFrame(qadam); if (SOKIN) addEventListener("resize", () => requestAnimationFrame(qadam));
}
const NX = 8, NZ = 5, YIL = 13, BOSHI = .31;
const UM = `uniform float T,qor;uniform mat4 V,S;uniform vec3 koz,nur,nrang,osm;uniform highp sampler2DShadow soya;
const vec2 E=vec2(2.3,1.75),EK=E-.14;const float LN=3.;const vec3 SAR=vec3(1.,.824,.29);
vec2 joy(vec2 k){return (k-vec2(3.5,2.))*E+vec2(k.x>3.5?.30:-.30,k.y>2.5?.42:-.28);}
float yilN(){return floor(mod(T,8.));}
bool qishloq(vec2 k){return k.x>6.5&&k.y<.5;}
/* necha yildan beri ekilmagan; 0 dan kichik bo'lsa ekilgan */
float yosh(vec2 k){if(qishloq(k))return -1.;float h=h1(k*3.1+vec2(1.7,5.2)),y=yilN(),f=fract(T),a=h1(k*5.3+2.);
 if(h<.17)return y+f+2.;if(h<.27){float s=2.+floor(a*4.);return y>=s?y-s+f:-1.;}if(h<.36)return y<3.+floor(a*3.)?y+f+1.:-1.;return -1.;}
float tur(vec2 k){float h=h1(k*1.7+vec2(4.3,8.1)+yilN()*2.7);return h<.46?0.:h<.84?1.:2.;}
/* o'rim va haydash qachon boshlanadi, qancha davom etadi */
vec4 ish(vec2 k){float d=.03*h1(k+9.),c=tur(k);return c<.5?vec4(.43+d,.15,.63+d,.13):c<1.5?vec4(.66+d,.15,.83+d,.10):vec4(.61+d,.14,.79+d,.11);}
float iz(vec2 q){float l=floor(clamp(q.y,0.,.999)*LN);return (l+(mod(l,2.)>.5?1.-q.x:q.x))/LN;}       /* dala ichidagi ilon izi yo'l */
/* x: bo'yi, y: pishgani, z: turi, w: ang'iz */
vec4 ekin(vec2 k,vec2 q){float f=fract(T),d=.03*h1(k+9.),c=tur(k),m=iz(q);vec4 i=ish(k);f-=d;
 float o=c<.5?smoothstep(.07,.31,f):c<1.5?smoothstep(.17,.50,f):smoothstep(.15,.44,f),p=c<.5?smoothstep(.31,.42,f):c<1.5?smoothstep(.54,.65,f):smoothstep(.50,.62,f);f+=d;
 float a=step(m,(f-i.x)/i.y),b=step(m,(f-i.z)/i.w);return vec4(o*(1.-a),p,c,a*(1.-b));}
float bulut(vec2 p){return mix(.52,1.,smoothstep(.34,.60,fbm(p*.13+vec2(T*2.3,T*.8))));}
float soyaF(vec3 w){vec3 p=(S*vec4(w,1.)).xyz*.5+.5;p.z-=.0016;float s=0.;for(int i=0;i<4;i++)s+=texture(soya,p+vec3((float(i&1)-.5)*.0011,(float(i>>1)-.5)*.0011,0.));return s*.25;}
vec3 yorit(vec3 c,vec3 N,vec3 w,float so){c*=c;return c*(nrang*max(dot(N,nur),0.)*so*bulut(w.xz)+mix(osm*.42,osm,N.y*.5+.5));}
vec3 chiq(vec3 x){x=mix(vec3(dot(x,vec3(.3,.6,.1))),x,.84)*.66;return pow(clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.),vec3(.4545));}
`;
const NOLIK = `out vec4 r;`;
const pQuti = dastur(UM + `layout(location=0) in vec3 a;layout(location=1) in vec4 b;out vec3 l,w;flat out vec2 k;
void main(){k=b.xy;l=a;vec2 j=joy(k);w=vec3(j.x+a.x*EK.x*.5,mix(-.10,.07,a.y),j.y+a.z*EK.y*.5);gl_Position=V*vec4(w,1);}`, UM + `in vec3 l,w;flat in vec2 k;` + NOLIK + `
void main(){vec3 N=normalize(cross(dFdx(w),dFdy(w))),c;float ng=0.,ust=step(.8,N.y),y=yosh(k);vec2 q=l.xz*.5+.5;vec4 e=ekin(k,q);bool B=y>=0.;
 vec2 qa=(1.-abs(l.xz))*EK*.5;float d=min(qa.x,qa.y),a=fwidth(d)+.0001,s=soyaF(w+N*.01);
 if(ust>.5){float yo=.5+.5*sin(w.z*52.);
  if(qishloq(k)){c=mix(vec3(.47,.41,.32),vec3(.40,.44,.25),smoothstep(.45,.6,fbm(w.xz*2.3)));}
  else if(B){float t=smoothstep(.38,.70,fbm(w.xz*1.7+k*3.));c=mix(vec3(.37,.31,.235),vec3(.66,.62,.55),t*.85)*(.80+.34*vn(w.xz*17.));c=mix(c,vec3(.33,.33,.19),clamp(y*.05,0.,.42)*(1.-t));}
  else{c=mix(vec3(.20,.135,.095),vec3(.335,.235,.165),yo)*(.84+.32*vn(w.xz*11.));c=mix(c,mix(vec3(.55,.43,.22),vec3(.72,.58,.32),yo)*(.8+.35*vn(w.xz*26.)),e.w*(e.z>.5?.45:.9));c=mix(c,vec3(.15,.20,.085),e.x*.55);}
  c=mix(c,vec3(.36,.29,.20)*(.85+.3*vn(w.xz*8.)),smoothstep(.055,.03,d)*(B?0.:1.));N=vec3(0,1,0);
  float qr=qor*1.35-.35*fbm(w.xz*2.1);c=mix(c,vec3(.93,.95,.98),smoothstep(.25,.55,qr));
  if(B)ng=max(smoothstep(.058+a,.058-a,d),exp(-d*7.)*.30);}
 else{c=mix(vec3(.20,.15,.11),vec3(.36,.27,.19),l.y)*(.85+.25*vn(vec2(w.x+w.z,w.y*4.)*9.));if(B)ng=smoothstep(.35,.45,l.y)*.82;}
 r=vec4(mix(chiq(yorit(c,N,w,s)),SAR,ng),1);}`);
const pYer = dastur(UM + `layout(location=0) in vec3 a;out vec3 w;void main(){w=a;gl_Position=V*vec4(a,1);}`, UM + `in vec3 w;` + NOLIK + `
void main(){vec3 N=normalize(cross(dFdx(w),dFdy(w))),c;float f=fract(T),s=soyaF(w+N*.01);
 if(N.y>.8){N=vec3(0,1,0);float n=fbm(w.xz*2.6),yash=smoothstep(.08,.25,f)*(1.-.75*smoothstep(.42,.62,f)*(1.-smoothstep(.70,.8,f)))*(1.-smoothstep(.80,.94,f));
  c=mix(vec3(.37,.30,.20),mix(vec3(.44,.38,.21),vec3(.22,.35,.12),yash),smoothstep(.34,.58,n))*(.82+.32*vn(w.xz*15.));
  float yl=abs(w.x);c=mix(c,mix(vec3(.62,.55,.43),vec3(.50,.43,.33),smoothstep(.05,.0,abs(yl-.10)))*(.88+.2*vn(w.xz*20.)),smoothstep(.29,.24,yl));
  float qr=smoothstep(.25,.55,qor*1.35-.35*fbm(w.xz*2.1));c=mix(c,vec3(.93,.95,.98),qr);
  float kd=abs(w.z-.945);vec3 L=yorit(mix(c,c*.55,smoothstep(.36,.27,kd)*(1.-qr)),N,w,s);
  float sv=smoothstep(.265,.25,kd);                                               /* kanal suvi */
  float to=vn(vec2(w.x*5.-T*46.,w.z*16.))+.6*vn(vec2(w.x*11.-T*70.,w.z*30.+4.));vec3 v=normalize(koz-w),nn=normalize(vec3((to-.8)*.22,1.,(vn(w.xz*13.+T*20.)-.5)*.22));
  float fr=.10+.90*pow(1.-max(dot(nn,v),0.),3.);vec3 su=mix(vec3(.012,.075,.085),osm*vec3(1.1,1.5,1.6),fr)*(.55+.45*s)+nrang*pow(max(dot(reflect(-nur,nn),v),0.),70.)*s*.9;su+=vec3(.05,.10,.10)*smoothstep(1.15,1.4,to);
  su=mix(su,vec3(.42,.52,.58)*(.5+.5*s),qor*.8);L=mix(L,su,sv);r=vec4(chiq(L),1);return;}
 float h=-w.y-.10,q=h+.10*vn(vec2((w.x+w.z)*1.1,2.))+.03*vn(vec2((w.x+w.z)*7.,5.));
 c=q<.20?vec3(.22,.155,.11):q<.52?vec3(.44,.33,.22):q<.78?vec3(.53,.44,.32):vec3(.36,.30,.25);c*=.82+.34*vn(vec2((w.x+w.z)*5.,w.y*26.));c=mix(c,vec3(.62,.58,.50),step(.80,vn(vec2((w.x-w.z)*9.,w.y*9.)))*step(.4,q)*.5);
 r=vec4(chiq(yorit(c,N,w,1.)+vec3(.010,.013,.014)),1);}`);
const pEkin = dastur(UM + `layout(location=0) in vec2 a;layout(location=1) in vec4 b;uniform vec3 ong;uniform float soyada;out vec3 c;
void main(){vec2 k=floor(b.xy),q=fract(b.xy);float Y=yosh(k),y=a.y;bool B=Y>=0.;vec4 e=ekin(k,q);vec2 p=joy(k)+(q-.5)*(EK-.12);float f=fract(T);
 float to=smoothstep(.34,.66,vn(p*2.1+k*7.)),h=B?(.05+(.035+.030*min(Y,9.))*b.z*(.5+.9*to))*step(b.w,(.05+.050*min(Y,9.))*(.35+to)):e.x*(e.z<.5?.34+.10*b.z:e.z<1.5?.27+.09*b.z:.52+.14*b.z);
 if(qishloq(k))h=0.;
 float g=vn(p*.60+vec2(-T*8.,T*2.))-.30,en;if(B)en=.020*(1.08-y);else if(e.z<.5)en=.0165*mix(.7,1.6,smoothstep(.6,.72,y))*(1.-.8*smoothstep(.88,1.,y));else if(e.z<1.5)en=.031*(.5+.75*sin(y*3.05));else en=.026*(1.1-y);
 vec3 w=vec3(p.x,.07,p.y)+ong*a.x*en*1.2+vec3((.24*g+.06*(b.w-.5))*y*y*h*2.4,y*h,.06*(b.z-.5)*y);gl_Position=V*vec4(w,1);if(h<.014)gl_Position=vec4(2,2,2,1);
 if(soyada>.5){c=vec3(0);return;}
 vec3 u;if(B){float ko=smoothstep(.10,.25,f)*(1.-smoothstep(.36,.55,f));u=mix(mix(vec3(.41,.37,.28),vec3(.55,.50,.38),b.z),vec3(.36,.45,.20),ko*.75);u=mix(u,vec3(.62,.40,.42),step(5.,Y)*step(.80,fract(b.w*57.))*y);}
 else{vec3 ya=e.z>1.5?mix(vec3(.19,.40,.10),vec3(.34,.56,.17),b.z):e.z>.5?mix(vec3(.16,.36,.13),vec3(.28,.48,.18),b.z):mix(vec3(.27,.47,.13),vec3(.44,.63,.22),b.z);
  vec3 pi=e.z>1.5?mix(vec3(.62,.52,.24),vec3(.76,.66,.34),b.z):e.z>.5?mix(vec3(.24,.32,.14),vec3(1.05,1.04,1.),step(.60,fract(y*2.3+b.w))*step(.30,b.z)):mix(vec3(.70,.48,.14),vec3(.86,.65,.25),b.z);
  u=mix(ya,pi,clamp(e.y*1.6-b.w*.6,0.,1.));}
 u=mix(u,vec3(.93,.95,.98),smoothstep(.3,.7,qor)*smoothstep(.2,.7,y));
 vec3 N=normalize(vec3(ong.x*a.x*.5,1.,ong.z*a.x*.5)+nur*.55);c=chiq(yorit(u*mix(.50,1.,pow(y,.8)),N,w,mix(.35,1.,soyaF(w+nur*.035)))*(1.+.45*g));}`, `in vec3 c;out vec4 r;void main(){r=vec4(c,1);}`);
/* daraxtlar: b = x, z, bo'yi, tasodifiy (0.7 dan katta: dumaloq tut) */
const pDar = dastur(UM + `layout(location=0) in vec3 a;layout(location=1) in vec4 b;out vec3 n,w,u;
void main(){float f=fract(T)+.03*(b.w-.5),bg=smoothstep(.10,.24,f)*(1.-smoothstep(.84,.95,f)),yu=step(.7,b.w),tan=step(a.y,.13);vec3 p=a;
 float en=mix(mix(.10,.165,bg),mix(.16,.40,bg),yu);p.xz*=mix(en*(1.+.35*(vn(a.xz*3.+a.y*9.+b.w*40.)-.5)),.022,tan);p.y*=mix(1.,.72,yu);
 p*=vec3(1.,b.z,1.)*vec3(mix(1.,b.z,.5),1.,mix(1.,b.z,.5));p.x+=sin(T*21.+b.w*30.)*.022*a.y*a.y;w=p+vec3(b.x,-.10,b.y);
 n=normalize(vec3(a.x,(a.y-.45)*mix(.5,1.6,yu),a.z)+.001);u=mix(vec3(.20,.38,.12),vec3(.30,.47,.17),fract(b.w*9.));u=mix(vec3(.45,.60,.22),u,smoothstep(.20,.36,f));u=mix(u,mix(vec3(.86,.62,.16),vec3(.80,.42,.14),fract(b.w*5.)),smoothstep(.72,.84,f));
 u=mix(vec3(.40,.34,.28),u,bg);u=mix(u,vec3(.36,.27,.20),tan);u=mix(u,vec3(.93,.95,.98),smoothstep(.4,.9,qor)*.72*(1.-tan));gl_Position=V*vec4(w,1);}`, UM + `in vec3 n,w,u;` + NOLIK + `
void main(){vec3 N=normalize(n+.55*(vec3(vn(w.xy*19.),vn(w.yz*19.),vn(w.zx*19.))-.5));r=vec4(chiq(yorit(u*(.8+.35*vn(w.xy*24.+w.z*9.)),N,w,mix(.25,1.,soyaF(w+N*.06)))),1);}`);
/* uylar, ko'prik: nuqta + rang */
const JFS = UM + `in vec3 w,u;` + NOLIK + `void main(){vec3 N=normalize(cross(dFdx(w),dFdy(w)));vec3 c=mix(u,vec3(.93,.95,.98),smoothstep(.35,.7,qor)*smoothstep(.4,.7,N.y));r=vec4(chiq(yorit(c,N,w,soyaF(w+N*.02))),1);}`;
const pUy = dastur(UM + `layout(location=0) in vec3 a;layout(location=2) in vec3 b;out vec3 w,u;void main(){w=a;u=b;gl_Position=V*vec4(a,1);}`, JFS);
/* kombayn va traktor: bn.xy dala, bn.z 0 o'rim, 1 haydash */
const YOL = `float ishP(vec4 b){vec4 i=ish(b.xy);float f=fract(T);return b.z<.5?(f-i.x)/i.y:(f-i.z)/i.w;}
vec3 yolda(vec2 k,float p){float g=clamp(p,0.,.9999)*LN,l=floor(g),x=fract(g),o=mod(l,2.);x=o>.5?1.-x:x;return vec3(joy(k)+(vec2(x,(l+.5)/LN)-.5)*EK,o>.5?-1.:1.);}
`;
const pMash = dastur(UM + YOL + `layout(location=0) in vec3 a;layout(location=2) in vec3 c;layout(location=1) in vec4 b;out vec3 w,u;
void main(){float p=ishP(b);bool bor=p>0.&&p<1.&&yosh(b.xy)<0.&&!qishloq(b.xy);vec3 j=yolda(b.xy,p);float m=smoothstep(0.,.03,p)*(1.-smoothstep(.97,1.,p));
 w=vec3(j.x+a.x*j.z*m,.07+(a.y+.006*sin(T*400.+b.x*9.))*m,j.y+a.z*j.z*m);u=c;gl_Position=bor?V*vec4(w,1):vec4(2,2,2,1);}`, JFS);
const pChang = dastur(UM + YOL + `layout(location=0) in vec2 a;layout(location=1) in vec4 b;uniform vec3 ong,tik;out vec2 q;out float al;out vec3 u;
void main(){vec2 k=floor(b.xy);float t=floor(b.z+.01),i=fract(b.z)*1.0001,p=ishP(vec4(k,t,0)),z=p-i*.16;bool bor=p>0.&&p<1.12&&z>0.&&z<1.&&yosh(k)<0.&&!qishloq(k);vec3 j=yolda(k,z);
 float s=(.05+.20*i)*(.7+.6*b.w);vec3 w=vec3(j.x-j.z*.12,.12+.24*i*b.w+.02,j.y+(b.w-.5)*.42)+vec3(-.25*i,0,.05*i)+(ong*a.x+tik*a.y)*s;q=a;al=(1.-i)*(t<.5?.30:.20)*smoothstep(0.,.05,i);
 vec3 r=t<.5?vec3(.80,.68,.46):vec3(.55,.43,.32);u=chiq(yorit(r,vec3(0,1,0),w,1.));gl_Position=bor?V*vec4(w,1):vec4(2,2,2,1);}`, `in vec2 q;in float al;in vec3 u;out vec4 r;void main(){r=vec4(u,al*smoothstep(1.,.1,length(q)));}`);
const pQor = dastur(UM + `layout(location=0) in vec2 a;layout(location=1) in vec4 b;uniform vec3 ong,tik;out vec2 q;void main(){vec3 p=vec3((b.x-.5)*23.,mod(b.y*5.-T*13.*(.7+.6*b.w),5.)-.05,(b.z-.5)*13.);p.x+=sin(T*20.+b.w*40.)*.18;q=a;gl_Position=V*vec4(p+(ong*a.x+tik*a.y)*(.018+.022*b.w),1);if(b.w>qor*1.05)gl_Position=vec4(2,2,2,1);}`, `in vec2 q;out vec4 r;void main(){r=vec4(1,1,1,.85*smoothstep(1.,.3,length(q)));}`);
const pQush = dastur(UM + `layout(location=0) in vec3 a;layout(location=1) in vec4 b;out vec3 c;void main(){float t=T*3.4+b.x*.16,f=sin(T*95.*(.9+.2*b.w)+b.w*30.)*(.4+.6*step(.0,sin(T*17.+b.w*20.)));vec3 m=vec3(cos(t)*(5.5+b.y),2.5+.35*sin(t*2.+b.z*6.)+b.z*.5,sin(t)*(2.6+b.y*.6)-.6),y=normalize(vec3(-sin(t)*5.5,0,cos(t)*2.6)),o=vec3(-y.z,0,y.x);
 vec3 w=m+(y*a.z+o*a.x+vec3(0,abs(a.x)*f*1.1,0))*.155;c=mix(vec3(.95,.96,.95),vec3(.10,.12,.13),smoothstep(.55,.75,abs(a.x)));gl_Position=V*vec4(w,1);if(qor>.5)gl_Position=vec4(2,2,2,1);}`, `in vec3 c;out vec4 r;void main(){r=vec4(c,1);}`);
const pFon = dastur(EKRAN, `uniform vec2 o;uniform vec3 osm;out vec4 r;void main(){vec2 u=gl_FragCoord.xy/o;vec2 q=(u-vec2(.56,.40))*vec2(o.x/o.y,1.35);vec3 c=mix(vec3(.060,.215,.245)+(osm-.4)*.10,vec3(.018,.082,.110),smoothstep(0.,1.10,length(q)));c+=(h1(gl_FragCoord.xy)-.5)*.010;r=vec4(c,1);}`);
const pTag = dastur(`layout(location=0) in vec2 a;uniform mat4 V;out vec2 p;void main(){p=a;gl_Position=V*vec4(a.x,-1.35,a.y,1);}`, `in vec2 p;out vec4 r;void main(){vec2 d=abs(p-vec2(.9,.7))-vec2(9.9,5.1);float s=length(max(d,0.))+min(max(d.x,d.y),0.);r=vec4(0,.015,.022,.66*smoothstep(3.4,-1.2,s));}`);

/* ---------- shakllar ---------- */
const tasma = []; for (const y of [0, .3, .6, .72, .88, 1]) tasma.push(-1, y, 1, y);
const kv = [-1, -1, 1, -1, -1, 1, 1, 1], yuzlar = (o, X0, Y0, Z0, X1, Y1, Z1, tag = false) => {
  const y = (a, b, c, d) => o.push(...a, ...b, ...c, ...a, ...c, ...d);
  y([X0, Y1, Z1], [X1, Y1, Z1], [X1, Y1, Z0], [X0, Y1, Z0]); y([X0, Y0, Z1], [X1, Y0, Z1], [X1, Y1, Z1], [X0, Y1, Z1]); y([X1, Y0, Z1], [X1, Y0, Z0], [X1, Y1, Z0], [X1, Y1, Z1]); y([X1, Y0, Z0], [X0, Y0, Z0], [X0, Y1, Z0], [X1, Y1, Z0]); y([X0, Y0, Z0], [X0, Y0, Z1], [X0, Y1, Z1], [X0, Y1, Z0]);
  if (tag) y([X0, Y0, Z0], [X1, Y0, Z0], [X1, Y0, Z1], [X0, Y0, Z1]);
};
const qut = [], yerS = []; yuzlar(qut, -1, 0, -1, 1, 1, 1); yuzlar(yerS, -10.3, -1.12, -5.55, 10.3, -.10, 5.65);
function jism() { const p = [], r = []; return { p, r, quti(x, y, z, a, b, c, rang) { const n = p.length; yuzlar(p, x - a / 2, y - b / 2, z - c / 2, x + a / 2, y + b / 2, z + c / 2, true); for (let i = n; i < p.length; i += 3) r.push(...rang); }, tom(x, y, z, a, b, c, rang) { const n = p.length, A = x - a / 2, B = x + a / 2, C = z - c / 2, D = z + c / 2, h = y + b; p.push(A, y, D, B, y, D, B, h, z, A, y, D, B, h, z, A, h, z, B, y, C, A, y, C, A, h, z, B, y, C, A, h, z, B, h, z, B, y, D, B, y, C, B, h, z, A, y, C, A, y, D, A, h, z); for (let i = n; i < p.length; i += 3) r.push(...rang); } }; }
function vao(p, r, nusxa) { const a = gl.createVertexArray(); gl.bindVertexArray(a); const b = (i, d, n, bol) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 0, 0); if (bol) gl.vertexAttribDivisor(i, 1); }; b(0, p, 3); if (r) b(2, r, 3); if (nusxa) b(1, nusxa, 4, true); return { a, v: p.length / 3, n: nusxa ? nusxa.length / 4 : 1 }; }
let urug = 7; const tas = () => (urug = (urug * 16807) % 2147483647) / 2147483647, JX = i => (i - 3.5) * 2.3 + (i > 3.5 ? .3 : -.3), JZ = j => (j - 2) * 1.75 + (j > 2.5 ? .42 : -.28);
const U = jism(), qx = JX(7), qz = JZ(0), TOM = [[.50, .25, .19], [.26, .39, .47], [.44, .31, .24], [.30, .42, .44], [.55, .30, .20], [.38, .36, .34]];
[[-.66, -.42], [.06, -.48], [.72, -.36], [-.58, .38], [.16, .34], [.78, .42]].forEach(([x, z], i) => { const a = .46 + .1 * tas(), c = .30 + .06 * tas(), h = .19 + .05 * tas(); U.quti(qx + x, .07 + h / 2, qz + z, a, h, c, [.86, .82, .73]); U.tom(qx + x, .07 + h, qz + z, a + .07, .13, c + .08, TOM[i]); U.quti(qx + x - .08, .07 + .06, qz + z + c / 2 + .004, .07, .12, .012, [.28, .20, .15]); U.quti(qx + x + .10, .07 + .11, qz + z + c / 2 + .004, .08, .06, .012, [.30, .44, .50]); });
U.quti(0, -.055, .945, .60, .06, .82, [.62, .59, .54]); for (const x of [-.29, .29]) U.quti(x, .02, .945, .035, .10, .82, [.78, .75, .69]);
const kom = jism(), QZ = [.74, .17, .11], QORA = [.12, .12, .13], OYNA = [.20, .30, .34], KUL = [.72, .73, .72];
kom.quti(-.03, .165, 0, .30, .14, .19, QZ); kom.quti(-.07, .255, 0, .18, .05, .16, [.60, .13, .09]); kom.quti(.115, .25, 0, .09, .11, .14, OYNA); kom.quti(.115, .312, 0, .105, .014, .16, QZ); kom.quti(.20, .075, 0, .10, .05, .12, KUL); kom.quti(.265, .055, 0, .06, .075, .50, KUL); kom.quti(.300, .095, 0, .03, .03, .48, QZ); kom.quti(-.05, .30, .17, .025, .025, .22, KUL); for (const z of [-.105, .105]) { kom.quti(.075, .07, z, .13, .14, .05, QORA); kom.quti(-.14, .05, z, .085, .10, .04, QORA); }
const tr = jism(), KO = [.13, .37, .68]; tr.quti(.10, .125, 0, .17, .08, .085, KO); tr.quti(-.035, .185, 0, .11, .13, .12, OYNA); tr.quti(-.035, .257, 0, .13, .016, .14, KO); tr.quti(.13, .19, .03, .014, .07, .014, QORA); for (const z of [-.085, .085]) { tr.quti(-.045, .075, z, .15, .15, .045, QORA); tr.quti(.15, .05, z * .85, .09, .10, .032, QORA); } tr.quti(-.17, .07, 0, .12, .02, .03, KUL); tr.quti(-.23, .055, 0, .05, .035, .48, KUL); for (let i = 0; i < 6; i++) tr.quti(-.25, .025, -.21 + i * .084, .05, .05, .02, QORA);
const Q = [], O = [], M1 = [], M2 = [], CH = []; for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) {
  Q.push(i, j, 0, 0); if (i === 7 && !j) continue; M1.push(i, j, 0, 0); M2.push(i, j, 1, 0); for (let t = 0; t < 2; t++) for (let s = 0; s < 34; s++) CH.push(i + .5, j + .5, t + s / 34 * .98, Math.random());
  for (let r = 0; r < 18; r++) for (let s = 0; s < 80; s++) O.push([i + .004 + (s + Math.random()) / 80 * .99, j + (r + .5 + (Math.random() - .5) * .44) / 18, Math.random(), Math.random()]);
}
for (let i = O.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[O[i], O[j]] = [O[j], O[i]]; }   // aralash: kuchsiz kompyuterda faqat bir qismi chiziladi
const D = []; for (let x = -9.7; x < 9.9; x += .74) { if (Math.abs(x) < .6) continue; D.push(x + (tas() - .5) * .16, .945 - .43, 1.0 + .55 * tas(), tas() * .69); if (tas() > .45) D.push(x + .3, .945 + .43, .85 + .5 * tas(), tas() * .69); }
for (let z = -5.1; z < 5.4; z += 1.02) if (Math.abs(z - .945) > .8) D.push(-9.93, z + (tas() - .5) * .3, .75 + .4 * tas(), .72 + .27 * tas()); for (const [x, z] of [[-.28, -.02], [.42, -.04], [-1.0, .05], [.46, .74], [-.2, -.74], [.98, .02], [-.95, -.7]]) D.push(qx + x, qz + z, .55 + .25 * tas(), .72 + .27 * tas());
const dar = []; { const H2 = [[0, 1], [.129, 1], [.131, .35], [.26, .86], [.42, 1], [.62, .84], [.82, .48], [1, .02]], n = 8; for (let h = 0; h < H2.length - 1; h++) for (let i = 0; i < n; i++) { const P = (k, m) => { const a = (m % n) / n * 6.2832 + k * .4; return [Math.cos(a) * H2[k][1], H2[k][0], Math.sin(a) * H2[k][1]]; }; dar.push(...P(h, i), ...P(h, i + 1), ...P(h + 1, i), ...P(h, i + 1), ...P(h + 1, i + 1), ...P(h + 1, i)); } }
const qutV = vao(qut, null, Q), yerV = vao(yerS), uyV = vao(U.p, U.r), komV = vao(kom.p, kom.r, M1), trV = vao(tr.p, tr.r, M2), darV = vao(dar, null, D), ekV = nusxali(tasma, 2, O.flat()), chV = nusxali(kv, 2, CH), qorV = nusxali(kv, 2, Array.from({ length: 2800 }, Math.random)), tagV = nusxali([-19, 15, 19, 15, -19, -13, 19, -13], 2, [0, 0, 0, 0]);
const qushV = vao([0, 0, .5, -.45, 0, .05, 0, 0, -.35, 0, 0, .5, 0, 0, -.35, .45, 0, .05, -.45, 0, .05, -1, 0, -.15, 0, 0, -.35, .45, 0, .05, 0, 0, -.35, 1, 0, -.15], null, Array.from({ length: 11 }, (_, i) => [i, tas() * 1.3, tas(), tas()]).flat());

/* ---------- matritsa, soya xaritasi ---------- */
const kop = (P, V) => { const M = new Float32Array(16); for (let c = 0; c < 4; c++) for (let q = 0; q < 4; q++) for (let k = 0; k < 4; k++) M[c * 4 + q] += P[k * 4 + q] * V[c * 4 + k]; return M; };
function nurM(n) { const z = V3.b(n), x = V3.b(V3.x([0, 1, 0], z)), y = V3.x(z, x), a = 11.6, b = 7.4, r = 14; return kop([1 / a, 0, 0, 0, 0, 1 / b, 0, 0, 0, 0, -1 / r, 0, 0, 0, 0, 1], [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, 0, 0, 0, 1]); }
const SO = 2048, sTex = o => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, o, o); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR); for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE); return t; }, soyaT = sTex(SO), bosT = sTex(1), fb = gl.createFramebuffer();
gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, soyaT, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

const yilE = yuz.querySelector("#yuz-yil"), faslE = yuz.querySelector("#yuz-fasl"), LEN = [...yuz.querySelectorAll("#yuz-lenta u")];
const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, ora = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
let kirK = 0, eskiT = 0;
yurgiz(t => {
  const T = t / YIL + BOSHI, f = T % 1, y = Math.floor(T % 8), as = W / H, dt = Math.min(.05, t - eskiT); eskiT = t;
  if (yilE.textContent !== String(2019 + y)) yilE.textContent = 2019 + y; const fa = f < .10 || f >= .94 ? "Qish" : f < .33 ? "Bahor" : f < .62 ? "Yoz" : "Kuz"; if (faslE.textContent !== fa) faslE.textContent = fa; LEN.forEach((e, i) => { e.style.transform = `scaleX(${i < y ? 1 : i > y ? 0 : f.toFixed(3)})`; });
  /* fasl yorug'ligi: qish past va sovuq, yoz baland, kuz past va tilla */
  const yoz = .5 - .5 * Math.cos(f * 6.2832), kuz = ss(.58, .78, f) * (1 - ss(.90, .97, f)), qor = Math.min(1, ss(.945, .985, f) + 1 - ss(.02, .085, f)), el = .50 + .42 * yoz, az = 3.75 + .22 * Math.sin(f * 6.2832), nur = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)];
  const nr = ora(ora([3.0, 3.15, 3.4], [4.7, 4.1, 3.05], yoz), [5.1, 3.55, 1.95], kuz), osm = ora(ora([.50, .64, .80], [.46, .60, .66], yoz), [.52, .54, .56], kuz), S = nurM(nur);
  /* kamera: sekin aylanadi, ochilishda yaqinlashadi, "Kirish"da tashlandiq dalaga sho'ng'iydi */
  kirK += ((kirildi ? 1 : 0) - kirK) * (1 - Math.exp(-dt * 3.2)); const oc = 1 - ss(0, 2.6, t), k2 = kirK * kirK * (3 - 2 * kirK);
  const yb = -.40 + Math.sin(t * .055) * .13 + sich.kx * .12 + oc * .20, bl = .60 + sich.ky * .05 + oc * .12, uz = 35.5 * Math.max(1, Math.min(1.62 / as, 1.30 / as + .25)) * (1 + oc * .16) * (1 - .80 * k2), ma = [.35 + k2 * (JX(4) - .35), 0, k2 * (JZ(3) - 0)], koz = [ma[0] + Math.sin(yb) * Math.cos(bl) * uz, Math.sin(bl) * uz, ma[2] + Math.cos(yb) * Math.cos(bl) * uz];
  const keng = as > 1.2 ? 1 - k2 : 0, V = kamera(koz, ma, .50, as, .095 * keng, -.105 * keng - .03 * (as > 1.2 ? 0 : 1)), ong = [Math.cos(yb), 0, -Math.sin(yb)], tik = V3.x(V3.b(V3.a(koz, ma)), ong), soni = Math.round(ekV.n * (sifat < .66 ? .45 : sifat < .9 ? .7 : 1));
  const u = (p, m) => { gl.useProgram(p); gl.uniform1f(p.u("T"), T); gl.uniform1f(p.u("qor"), qor); gl.uniformMatrix4fv(p.u("V"), false, m); gl.uniformMatrix4fv(p.u("S"), false, S); gl.uniform3fv(p.u("koz"), koz); gl.uniform3fv(p.u("nur"), nur); gl.uniform3fv(p.u("nrang"), nr); gl.uniform3fv(p.u("osm"), osm); gl.uniform3fv(p.u("ong"), ong); gl.uniform3fv(p.u("tik"), tik); };
  const ch = (o, tur = gl.TRIANGLES, n = o.n) => { gl.bindVertexArray(o.a); gl.drawArraysInstanced(tur, 0, o.v, n); };
  const jismlar = (m, s) => { u(pQuti, m); ch(qutV); u(pDar, m); ch(darV); u(pUy, m); gl.bindVertexArray(uyV.a); gl.drawArrays(gl.TRIANGLES, 0, uyV.v); u(pMash, m); ch(komV); ch(trV); u(pEkin, m); gl.uniform1f(pEkin.u("soyada"), s); ch(ekV, gl.TRIANGLE_STRIP, soni); };
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, bosT); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SO, SO); gl.clear(gl.DEPTH_BUFFER_BIT); jismlar(S, 1);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, soyaT); gl.viewport(0, 0, W, H); gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.depthMask(false); u(pFon, V); gl.uniform2f(pFon.u("o"), W, H); ekran(); gl.enable(gl.BLEND); u(pTag, V); ch(tagV, gl.TRIANGLE_STRIP); gl.disable(gl.BLEND); gl.depthMask(true);
  u(pYer, V); gl.bindVertexArray(yerV.a); gl.drawArrays(gl.TRIANGLES, 0, yerV.v); jismlar(V, 0); u(pQush, V); ch(qushV);
  gl.enable(gl.BLEND); gl.depthMask(false); u(pChang, V); ch(chV, gl.TRIANGLE_STRIP); if (qor > .02) { u(pQor, V); ch(qorV, gl.TRIANGLE_STRIP); } gl.depthMask(true); gl.disable(gl.BLEND);
}, (.40 - BOSHI + 1) * YIL);

} catch (e) { console.warn("Kirish sahifasi rasmi chizilmadi:", e.message); cv.remove(); yuz.querySelector(".yuz-yil").remove(); }   // rasm chizilmasa ham yozuv va tugma ishlaydi
})();
