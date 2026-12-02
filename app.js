{
const $ = s => document.querySelector(s);
const esc = t => String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
const store = {
  get(k, d){ try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch(e){ return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
};
let toastTimer;
function toast(text){
  const t = $("#toast"); t.textContent = text; t.classList.add("on");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("on"), 2400);
}

/* ================= 상품 일러스트 (장비마다 직접 그린 그림) ================= */
let uid = 0;
const G = "currentColor";
function shade(hex, p){            // p>0 밝게, p<0 어둡게
  const n = parseInt(String(hex).replace("#",""), 16); if (Number.isNaN(n)) return hex;
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const t = p < 0 ? 0 : 255, k = Math.abs(p);
  r = Math.round(r + (t - r) * k); g = Math.round(g + (t - g) * k); b = Math.round(b + (t - b) * k);
  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}
const SAFE_HEX = h => /^#[0-9a-fA-F]{6}$/.test(h) ? h : "#c8a96a";
function plate(art, tint, opt = {}){
  const id = ++uid, t = SAFE_HEX(tint);
  return `<svg viewBox="0 0 400 500" role="img" aria-hidden="true">
    <defs>
      <radialGradient id="bd${id}" cx="42%" cy="38%" r="70%"><stop offset="0" stop-color="${shade(t,.28)}"/><stop offset=".55" stop-color="${t}"/><stop offset="1" stop-color="${shade(t,-.55)}"/></radialGradient>
      <linearGradient id="br${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7f5f28"/><stop offset=".35" stop-color="#f3dca0"/><stop offset=".6" stop-color="#b38a43"/><stop offset="1" stop-color="#e9cd8c"/></linearGradient>
      <linearGradient id="cr${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8e9296"/><stop offset=".4" stop-color="#f4f6f7"/><stop offset=".7" stop-color="#a7abaf"/><stop offset="1" stop-color="#e3e6e8"/></linearGradient>
      <linearGradient id="mp${id}" x1="0" x2="1"><stop offset="0" stop-color="#c99a58"/><stop offset=".5" stop-color="#e8c286"/><stop offset="1" stop-color="#b98845"/></linearGradient>
      <linearGradient id="rw${id}" x1="0" x2="1"><stop offset="0" stop-color="#2a170d"/><stop offset=".5" stop-color="#46291a"/><stop offset="1" stop-color="#22130b"/></linearGradient>
      <radialGradient id="kn${id}" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#4a3f38"/><stop offset=".7" stop-color="#161210"/><stop offset="1" stop-color="#050404"/></radialGradient>
      <radialGradient id="led${id}" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#ffd8cf"/><stop offset=".35" stop-color="#ff3b2c"/><stop offset="1" stop-color="#6b0a10"/></radialGradient>
      <pattern id="wv${id}" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="${t}"/><path d="M0 0h2v2H0zM2 2h2v2H2z" fill="${shade(t,-.25)}"/><path d="M0 2h2v1H0z" fill="${shade(t,.18)}" opacity=".6"/></pattern>
      <pattern id="tw${id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#c3a675"/><rect width="3" height="6" fill="#9c7f50"/><rect y="2" width="6" height="1" fill="#e0c79a" opacity=".5"/></pattern>
      <filter id="sh${id}" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="10" stdDeviation="9" flood-color="#000" flood-opacity=".55"/></filter>
      <radialGradient id="gl${id}" cx="50%" cy="42%" r="55%"><stop offset="0" stop-color="${t}" stop-opacity=".35"/><stop offset="1" stop-color="${t}" stop-opacity="0"/></radialGradient>
    </defs>
    ${opt.bare ? "" : `<rect width="400" height="500" fill="url(#gl${id})"/>`}
    <ellipse cx="200" cy="462" rx="150" ry="12" fill="#000" opacity="${opt.bare ? .6 : .35}"/>
    <g filter="url(#sh${id})" transform="translate(200 262) scale(${opt.bare ? .95 : .86}) translate(-200 -244)">${art(id, t)}</g>
  </svg>`;
}
const STRAT_BODY = "M200 272 C168 262 140 270 138 300 C136 322 146 334 136 352 C122 376 116 400 128 422 C142 446 172 452 200 450 C232 452 264 444 276 418 C286 396 278 372 266 352 C256 336 266 320 264 300 C262 270 238 258 222 268 C214 273 208 275 200 272 Z";
const LP_BODY = "M198 276 C164 274 138 294 140 326 C141 348 126 362 126 390 C126 430 160 452 200 452 C242 452 276 430 276 390 C276 364 262 350 262 330 C262 304 250 288 234 288 C222 288 222 302 212 300 C204 298 208 276 198 276 Z";
const fretY = (top, len, i) => top + len * (1 - Math.pow(2, -i / 12)) * 1.9;
function fretboard(id, x, w, top, len, wood, n){
  let f = "";
  for (let i = 1; i <= n; i++){ const y = fretY(top, len, i); if (y < top + len - 2) f += `<line x1="${x}" y1="${y.toFixed(1)}" x2="${x+w}" y2="${y.toFixed(1)}" stroke="#ddd6c8" stroke-width=".9"/>`; }
  const dot = c => (wood === "maple" ? "#2a1a10" : "#efe5d0");
  const d = [3,5,7,9,15].map(i => { const y = (fretY(top,len,i-1)+fretY(top,len,i))/2; return y < top+len ? `<circle cx="${x+w/2}" cy="${y.toFixed(1)}" r="1.7" fill="${dot()}"/>` : ""; }).join("");
  const y12 = (fretY(top,len,11)+fretY(top,len,12))/2;
  return `<rect x="${x}" y="${top}" width="${w}" height="${len}" fill="url(#${wood === "maple" ? "mp" : "rw"}${id})"/>${f}${d}<circle cx="${x+w/2-4}" cy="${y12.toFixed(1)}" r="1.7" fill="${dot()}"/><circle cx="${x+w/2+4}" cy="${y12.toFixed(1)}" r="1.7" fill="${dot()}"/><rect x="${x-1}" y="${top-3}" width="${w+2}" height="3" fill="#f1ead8"/>`;
}
const strings = (n, x0, gap, y1, y2) => Array.from({length:n}, (_,i) => `<line x1="${x0+i*gap}" y1="${y1}" x2="${x0+i*gap}" y2="${y2}" stroke="#f3efe6" stroke-opacity=".9" stroke-width="${(.45 + (n-1-i)*.14).toFixed(2)}"/>`).join("");
const singleCoil = (id, x, y) => `<rect x="${x}" y="${y}" width="40" height="10" rx="5" fill="#f6f0e2" stroke="#b9ab92" stroke-width=".6"/>${[0,1,2,3,4,5].map(i=>`<circle cx="${x+6+i*5.6}" cy="${y+5}" r="1" fill="url(#cr${id})"/>`).join("")}`;
function guitar(type){
  return (id) => {
    const tilt = type === "lp" ? 6 : -6;
    if (type === "lp") return `<g transform="rotate(${tilt} 200 300)">
      <path d="M186 104 L180 50 Q200 36 220 50 L214 104 Z" fill="#17100c" stroke="#3a2a1e"/>
      <text x="200" y="66" fill="url(#br${id})" font-family="Archivo,sans-serif" font-size="9" font-weight="700" text-anchor="middle">NOISE</text>
      ${[62,77,92].map(y=>`<rect x="168" y="${y-3}" width="10" height="6" rx="3" fill="url(#br${id})"/><rect x="222" y="${y-3}" width="10" height="6" rx="3" fill="url(#br${id})"/>`).join("")}
      <path d="${LP_BODY}" fill="url(#bd${id})" stroke="#f1e7cf" stroke-width="2.2"/>
      <path d="M150 340 C160 300 190 284 214 296" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="5" stroke-linecap="round"/>
      ${fretboard(id,188,24,104,190,"rose",20)}
      <rect x="187" y="104" width="26" height="190" fill="none" stroke="#f1e7cf" stroke-width=".8"/>
      ${[318,360].map(y=>`<rect x="178" y="${y}" width="44" height="22" rx="3" fill="url(#br${id})" stroke="#5a4118" stroke-width=".6"/>${[0,1,2,3,4,5].map(i=>`<circle cx="${186+i*5.6}" cy="${y+7}" r="1.1" fill="#6a5020"/><circle cx="${186+i*5.6}" cy="${y+15}" r="1.1" fill="#6a5020"/>`).join("")}`).join("")}
      <rect x="178" y="394" width="44" height="7" rx="3" fill="url(#cr${id})"/><rect x="180" y="412" width="40" height="8" rx="3" fill="url(#cr${id})"/>
      ${[[238,392],[254,406],[236,420],[252,434]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="url(#br${id})" stroke="#5a4118" stroke-width=".5"/><circle cx="${x}" cy="${y}" r="3" fill="#f3dca0"/>`).join("")}
      <path d="M160 304 l-6 -10" stroke="url(#br${id})" stroke-width="3" stroke-linecap="round"/><circle cx="153" cy="292" r="3.5" fill="#f1e7cf"/>
      ${strings(6,192.5,3,104,416)}
    </g>`;
    return `<g transform="rotate(${tilt} 200 300)">
      <path d="M187 104 L184 44 Q186 34 198 34 L214 40 Q222 46 218 58 L214 104 Z" fill="url(#mp${id})" stroke="#9a733c" stroke-width=".8"/>
      <text x="201" y="66" fill="#2a1a10" font-family="Archivo,sans-serif" font-size="7" font-weight="700" text-anchor="middle" transform="rotate(-90 201 66)">NOISE</text>
      ${[48,60,72,84,96].map(y=>`<circle cx="222" cy="${y}" r="3.2" fill="url(#cr${id})"/><circle cx="214" cy="${y}" r="1.4" fill="#7a5a30"/>`).join("")}
      <path d="${STRAT_BODY}" fill="url(#bd${id})" stroke="${shade("#000000",.1)}" stroke-opacity=".5"/>
      <path d="M146 318 C150 290 176 272 200 280" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="6" stroke-linecap="round"/>
      <path d="M184 284 C164 292 158 316 164 340 C170 364 158 380 162 404 C166 424 196 430 216 420 L224 300 C224 288 206 280 184 284 Z" fill="#f4ecdc" stroke="#cbbd9f" stroke-width=".8"/>
      ${[[170,300],[166,360],[172,412],[214,418],[222,304]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.3" fill="url(#cr${id})"/>`).join("")}
      ${fretboard(id,188,24,104,186,"maple",21)}
      ${singleCoil(id,180,316)}${singleCoil(id,180,346)}<g transform="rotate(-8 200 384)">${singleCoil(id,180,379)}</g>
      <rect x="176" y="410" width="48" height="11" rx="2" fill="url(#cr${id})" stroke="#7d8287" stroke-width=".5"/>
      ${[[240,398],[248,418],[236,436]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6.5" fill="#f6f0e2" stroke="#b9ab92" stroke-width=".6"/><circle cx="${x}" cy="${y}" r="2.6" fill="none" stroke="#c9bda5" stroke-width=".6"/>`).join("")}
      <path d="M226 444 l12 7" stroke="#f6f0e2" stroke-width="2.4" stroke-linecap="round"/>
      ${strings(6,192.5,3,104,416)}
    </g>`;
  };
}
function bass(){
  return (id) => `<g transform="rotate(-5 200 300)">
    <path d="M190 64 L187 14 Q189 6 200 6 L213 10 Q219 16 215 28 L210 64 Z" fill="url(#mp${id})" stroke="#9a733c" stroke-width=".8"/>
    ${[16,30,44,58].map(y=>`<rect x="216" y="${y-4}" width="12" height="8" rx="2" fill="url(#cr${id})"/>`).join("")}
    <path d="${STRAT_BODY}" transform="translate(-6 8) scale(1.03)" fill="url(#bd${id})" stroke="#000" stroke-opacity=".4"/>
    <path d="M146 328 C150 300 176 282 200 290" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="6" stroke-linecap="round"/>
    <path d="M182 290 C160 300 154 330 160 356 C166 380 154 396 160 420 C166 438 200 440 220 430 L226 304 C226 292 206 286 182 290 Z" fill="#5a2a18" stroke="#2f140a" stroke-width=".8"/>
    <path d="M182 290 C160 300 154 330 160 356 C166 380 154 396 160 420" fill="none" stroke="#c98a52" stroke-opacity=".35" stroke-width="6"/>
    ${fretboard(id,189,22,64,228,"rose",20)}
    <rect x="178" y="336" width="24" height="12" rx="3" fill="#141110"/><rect x="198" y="352" width="24" height="12" rx="3" fill="#141110"/>
    <rect x="176" y="414" width="48" height="14" rx="2" fill="url(#cr${id})"/>
    ${[[244,404],[242,430]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="url(#cr${id})"/>`).join("")}
    ${strings(4,192.5,5,64,420)}
  </g>`;
}
function acoustic(){
  return (id) => `<g>
    <path d="M188 92 L184 36 Q200 26 216 36 L212 92 Z" fill="url(#rw${id})" stroke="#1a0e08"/>
    ${[46,60,74].map(y=>`<rect x="172" y="${y-3}" width="10" height="6" rx="3" fill="url(#br${id})"/><rect x="218" y="${y-3}" width="10" height="6" rx="3" fill="url(#br${id})"/>`).join("")}
    <path d="M200 244 C160 244 140 266 146 298 C150 318 126 334 122 372 C116 430 160 462 200 462 C240 462 284 430 278 372 C274 334 250 318 254 298 C260 266 240 244 200 244 Z" fill="url(#bd${id})" stroke="#efe2c4" stroke-width="2.4"/>
    <path d="M150 300 C156 270 178 256 200 258" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="7" stroke-linecap="round"/>
    <circle cx="200" cy="322" r="34" fill="none" stroke="#2a1a10" stroke-width="2"/><circle cx="200" cy="322" r="30" fill="none" stroke="#efe2c4" stroke-width="1.4"/><circle cx="200" cy="322" r="27" fill="none" stroke="#2a1a10" stroke-width="1"/>
    <circle cx="200" cy="322" r="24" fill="#120a06"/>
    <path d="M226 340 C250 340 262 364 252 388 C244 404 224 400 220 380 Z" fill="#2b120a" opacity=".92"/>
    ${fretboard(id,188,24,92,206,"rose",19)}
    <path d="M176 402 Q200 396 224 402 L222 416 Q200 412 178 416 Z" fill="url(#rw${id})"/>
    ${[0,1,2,3,4,5].map(i=>`<circle cx="${190+i*4}" cy="${409}" r="1.3" fill="#efe2c4"/>`).join("")}
    ${strings(6,192.5,3,92,408)}
  </g>`;
}
function amp(){
  return (id, t) => `<g>
    <path d="M168 128 Q168 112 184 112 L216 112 Q232 112 232 128" fill="none" stroke="#2b1a10" stroke-width="7" stroke-linecap="round"/>
    <path d="M168 128 Q168 112 184 112 L216 112 Q232 112 232 128" fill="none" stroke="#6a4a2e" stroke-width="3" stroke-linecap="round"/>
    <rect x="56" y="126" width="288" height="300" rx="10" fill="#1d1916" stroke="#000"/>
    <rect x="56" y="126" width="288" height="300" rx="10" fill="url(#tw${id})" opacity="${t && parseInt(t.slice(1,3),16) > 140 ? .9 : 0}"/>
    <rect x="58" y="128" width="284" height="8" rx="4" fill="#fff" opacity=".06"/>
    <rect x="72" y="140" width="256" height="56" rx="4" fill="#f1e8d4" stroke="#b8a888"/>
    ${[0,1,2,3,4,5].map(i=>`<g transform="translate(${100+i*38} 168)"><circle r="14" fill="#e3d6bc" stroke="#a8977a" stroke-width=".6"/>${Array.from({length:10},(_,k)=>{const a=(-135+k*30)*Math.PI/180;return `<line x1="${11*Math.sin(a)}" y1="${-11*Math.cos(a)}" x2="${13.5*Math.sin(a)}" y2="${-13.5*Math.cos(a)}" stroke="#6b5a45" stroke-width=".6"/>`}).join("")}<circle r="9" fill="url(#kn${id})"/><path d="M0 -8 L2.4 0 L-2.4 0 Z" fill="#f1e8d4" transform="rotate(${-100+i*37})"/></g>`).join("")}
    <circle cx="312" cy="168" r="8" fill="url(#led${id})" stroke="url(#cr${id})" stroke-width="2.5"/><circle cx="312" cy="168" r="14" fill="#ff3b2c" opacity=".18"/>
    <rect x="72" y="208" width="256" height="204" rx="6" fill="url(#wv${id})" stroke="#e8dcc0" stroke-width="2"/>
    <circle cx="200" cy="312" r="78" fill="#000" opacity=".14"/><circle cx="200" cy="312" r="30" fill="#000" opacity=".12"/>
    <rect x="150" y="222" width="100" height="26" rx="4" fill="url(#br${id})" stroke="#5a4118" stroke-width=".6"/>
    <text x="200" y="240.5" fill="#3a2811" font-family="Archivo,sans-serif" font-weight="700" font-size="14" letter-spacing="4" text-anchor="middle">NOISE</text>
    ${[[56,126],[344,126],[56,426],[344,426]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9" fill="url(#cr${id})" stroke="#555" stroke-width=".5"/>`).join("")}
    <rect x="80" y="426" width="22" height="10" rx="3" fill="#0a0908"/><rect x="298" y="426" width="22" height="10" rx="3" fill="#0a0908"/>
  </g>`;
}
function pedal(label){
  return (id, t) => {
    const light = parseInt(t.slice(1,3),16) > 170;
    const ink = light ? "#2a2420" : "#f4efe6";
    return `<g>
    <rect x="118" y="210" width="14" height="30" rx="3" fill="url(#cr${id})"/><rect x="268" y="210" width="14" height="30" rx="3" fill="url(#cr${id})"/>
    <rect x="128" y="118" width="144" height="300" rx="16" fill="url(#bd${id})" stroke="#000" stroke-opacity=".5"/>
    <rect x="132" y="122" width="136" height="292" rx="13" fill="none" stroke="#fff" stroke-opacity=".22"/>
    <path d="M134 140 Q134 124 150 124 L250 124" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/>
    ${[[160,166],[240,166],[200,202]].map(([x,y],i)=>`<g transform="translate(${x} ${y})"><circle r="${i===2?14:17}" fill="#0c0a09"/>${Array.from({length:24},(_,k)=>`<line x1="0" y1="${-(i===2?14:17)}" x2="0" y2="${-(i===2?12:15)}" stroke="#3b3430" stroke-width="1" transform="rotate(${k*15})"/>`).join("")}<circle r="${i===2?10:12.5}" fill="url(#kn${id})"/><line x1="0" y1="0" x2="0" y2="${-(i===2?9:11)}" stroke="#f4efe6" stroke-width="2" stroke-linecap="round" transform="rotate(${[-40,35,0][i]})"/></g>`).join("")}
    <text x="160" y="196" fill="${ink}" opacity=".75" font-family="Archivo,sans-serif" font-size="8" text-anchor="middle">LEVEL</text>
    <text x="240" y="196" fill="${ink}" opacity=".75" font-family="Archivo,sans-serif" font-size="8" text-anchor="middle">DRIVE</text>
    <text x="200" y="228" fill="${ink}" opacity=".75" font-family="Archivo,sans-serif" font-size="8" text-anchor="middle">TONE</text>
    <circle cx="200" cy="248" r="5" fill="url(#led${id})"/><circle cx="200" cy="248" r="11" fill="#ff3b2c" opacity=".22"/>
    <text x="200" y="286" fill="${ink}" font-family="Archivo,sans-serif" font-size="24" font-weight="700" letter-spacing="2" text-anchor="middle">${label}</text>
    <circle cx="200" cy="350" r="26" fill="#0c0a09" opacity=".35"/>
    <circle cx="200" cy="348" r="22" fill="url(#cr${id})" stroke="#6e7378"/>
    <circle cx="200" cy="348" r="14" fill="url(#cr${id})" stroke="#80858a" transform="rotate(180 200 348)"/>
    ${[[142,132],[258,132],[142,404],[258,404]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.6" fill="url(#cr${id})"/>`).join("")}
  </g>`;
  };
}
function artFor(item){
  if (item.kind === "strat" || item.kind === "lp") return guitar(item.kind);
  if (item.kind === "bass") return bass();
  if (item.kind === "acoustic") return acoustic();
  if (item.kind === "pedal") return pedal(esc(item.label || ""));
  return amp();
}

/* ================= 작은 아이콘 ================= */
const ICON = {
  pin:'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 15s5-4.6 5-8.5A5 5 0 0 0 3 6.5C3 10.4 8 15 8 15z" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="6.5" r="1.8" fill="currentColor"/></svg>',
  clock:'<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.3" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 4.5V8l2.4 1.6" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
  heart:'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13.6S2 10 2 6a3 3 0 0 1 6-1 3 3 0 0 1 6 1c0 4-6 7.6-6 7.6z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>',
  eye:'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="8" r="2" fill="currentColor"/></svg>',
  chat:'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 3.5h11v7h-6l-3 2.5v-2.5h-2z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>',
  cam:'<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1.5" y="4" width="13" height="9.5" rx="2" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="8.7" r="2.4" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M5.5 4l1-1.8h3l1 1.8" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>',
  save:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5S3.5 15.4 3.5 9.3A4.6 4.6 0 0 1 12 6.6a4.6 4.6 0 0 1 8.5 2.7c0 6.1-8.5 11.2-8.5 11.2z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>'
};
const plateClass = item => "pl-dark";
const glowTint = h => { const n = parseInt(SAFE_HEX(h).slice(1),16); const l = ((n>>16)*.3 + ((n>>8)&255)*.59 + (n&255)*.11); return l < 70 ? "#8c7a64" : SAFE_HEX(h); };
let HOT = new Set();
function computeHot(){ HOT = new Set([...market].filter(m => m.status === "판매중").sort((a,b) => b.likes - a.likes).slice(0,6).map(m => m.id)); }
const PICK = { "공지":"#ff5a36", "자유":"#e0b45a", "톤 질문":"#5aa9e6", "장비 리뷰":"#6cc56c", "공연 후기":"#f08a4b", "합주 구인":"#a78bfa", "레슨·팁":"#4fd1c5", "페달보드":"#ff8fb1" };
const pick = cat => `<svg class="pick" viewBox="0 0 13 15" aria-hidden="true"><path d="M6.5 14.5C4 12 .5 7.5.5 4.2.5 1.8 3.2.5 6.5.5s6 1.3 6 3.7c0 3.3-3.5 7.8-6 10.3z" fill="${PICK[cat] || "#8a6a2e"}"/></svg>`;
const AV = ["#6b1622","#8a6a2e","#2f5d7c","#4f7a3a","#9c4a1c","#5b3f7a","#2d6b62","#7a3b4e"];
const avatar = name => { let h = 0; for (const ch of String(name)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return `<span class="avatar" style="background:${AV[h % AV.length]}" aria-hidden="true">${esc(String(name).slice(0,1))}</span>`; };
// 앰프 노브: value 0~1을 바늘 각도로
function knob(value, big, label){
  const v = Math.max(0, Math.min(1, value || 0));
  const ticks = Array.from({length:11}, (_,i) => { const a = (-135 + i*27) * Math.PI/180; const r1 = 44, r2 = i % 5 === 0 ? 38 : 40.5;
    return `<line x1="${50+r1*Math.sin(a)}" y1="${50-r1*Math.cos(a)}" x2="${50+r2*Math.sin(a)}" y2="${50-r2*Math.cos(a)}" stroke="#5a4532" stroke-width="${i%5===0?1.6:1}"/>`; }).join("");
  return `<div class="knob"><svg viewBox="0 0 100 100" role="img" aria-label="${esc(label)} ${esc(big)}">
    ${ticks}
    <circle cx="50" cy="52" r="31" fill="#000" opacity=".25"/>
    <circle cx="50" cy="50" r="30" fill="url(#kb)"/>
    <circle cx="50" cy="50" r="30" fill="none" stroke="#000" stroke-opacity=".5"/>
    <g class="ptr" data-deg="${-135 + v*270}" style="transform:rotate(-135deg)">
      <path d="M50 18 L55 44 Q50 50 45 44 Z" fill="#efe5d0"/><circle cx="50" cy="50" r="9" fill="#1b1512"/><circle cx="50" cy="50" r="3" fill="#c9a25a"/>
    </g>
    <defs><radialGradient id="kb" cx="40%" cy="32%" r="75%"><stop offset="0" stop-color="#4a3d35"/><stop offset=".6" stop-color="#1c1613"/><stop offset="1" stop-color="#0b0807"/></radialGradient></defs>
  </svg><div><b>${esc(big)}</b><span>${esc(label)}</span></div></div>`;
}
function turnKnobs(){
  requestAnimationFrame(() => requestAnimationFrame(() => {
    document.querySelectorAll(".knob .ptr").forEach(p => p.style.transform = `rotate(${p.dataset.deg}deg)`);
  }));
}

/* ================= 상태 ================= */
const CFG = window.NOISE_CONFIG || {};
const CONFIGURED = !!CFG.SUPABASE_URL && !CFG.SUPABASE_URL.includes("여기에");
const LIB_FAIL = CONFIGURED && !window.supabase;        // 라이브러리(CDN)를 못 불러온 경우
const DEMO = !CONFIGURED || LIB_FAIL;
// 로그인 잠금을 탭끼리 나눠 쓰지 않게 해요. 다른 탭이 멈춰 있어도 이 탭의 로그인·로그아웃이 막히지 않아요.
const sb = DEMO ? null : window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY, {
  auth:{ persistSession:true, autoRefreshToken:true, lock: async (name, acquireTimeout, fn) => await fn() }
});
const withTimeout = (p, ms, text) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error(text)), ms))]);
const SLOW_AUTH = "서버 응답이 늦어요. 열려 있는 NOISE 탭을 모두 닫고 다시 열어 주세요.";
const ID_DOMAIN = CFG.ID_EMAIL_DOMAIN || "noise.local";   // 아이디를 Supabase 로그인용 이메일 형식으로 바꿀 때 쓰는 꼬리
let me = null;          // { id, username, nickname }
let market = [];
let posts = [];
const won = n => `${n.toLocaleString("ko-KR")}<small>원</small>`;
const num = n => (n || 0).toLocaleString("ko-KR");
function kstDate(iso){
  const d = new Date(new Date(iso).getTime() + 9 * 3600e3);
  return `${d.getUTCFullYear()}.${String(d.getUTCMonth()+1).padStart(2,"0")}.${String(d.getUTCDate()).padStart(2,"0")}`;
}
const TODAY = kstDate(new Date().toISOString());
function daysAgo(dstr){
  const [y,m,d] = dstr.split(".").map(Number);
  const [ty,tm,td] = TODAY.split(".").map(Number);
  return Math.round((Date.UTC(ty,tm-1,td) - Date.UTC(y,m-1,d)) / 864e5);
}
function when(dstr){
  const n = daysAgo(dstr);
  if (n <= 0) return "오늘";
  if (n === 1) return "어제";
  if (n < 7) return `${n}일 전`;
  return dstr;
}

/* ================= Supabase 연결 ================= */
// Supabase 에러 메시지를 한국어로
function errText(err){
  const m = (err && (err.message || err.error_description)) || "";
  if (/Invalid login credentials/i.test(m)) return "아이디 또는 비밀번호가 올바르지 않습니다.";
  if (/already registered|already exists/i.test(m)) return "이미 사용 중인 아이디입니다.";
  if (/email.*invalid|invalid.*email/i.test(m)) return "가입용 주소 형식이 거절됐어요. config.js의 ID_EMAIL_DOMAIN을 내 pages.dev 주소로 바꿔 주세요. (README 문제 해결)";
  if (/Database error saving new user/i.test(m)) return "이미 사용 중인 아이디나 닉네임일 수 있어요. 다른 값으로 다시 시도해 주세요.";
  if (/Email not confirmed/i.test(m)) return "Supabase 설정에서 'Confirm email'을 꺼 주세요. (README 2-4 참고)";
  if (/rate limit|too many/i.test(m)) return "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.";
  if (/row-level security/i.test(m)) return "권한이 없습니다. 다시 로그인해 주세요.";
  if (/Failed to fetch|NetworkError/i.test(m)) return "서버에 연결할 수 없습니다. 인터넷 연결을 확인해 주세요.";
  if (/duplicate key|unique constraint/i.test(m)) return "이미 처리된 요청이에요.";
  if (/Bucket not found/i.test(m)) return "사진 저장소가 아직 없어요. schema.sql을 다시 실행해 주세요. (README 1-3)";
  if (/[가-힣]/.test(m)) return m;            // 우리 DB 함수가 보낸 한국어 메시지
  return "오류가 발생했습니다. 잠시 후 다시 시도해 주세요.";
}
const must = r => { if (r.error) throw r.error; return r.data; };

const BUCKET = "listing-photos";
const SAMPLE_PHOTOS = CFG.SAMPLE_PHOTOS || {};
function photoUrl(p){
  if (/^https:\/\//.test(p) || /^images\/[\w\-./]+$/.test(p) || /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(p)) return p;
  return sb ? sb.storage.from(BUCKET).getPublicUrl(p).data.publicUrl : "";
}
function mapListing(r){
  return { id:r.id, category:r.category, title:r.title, kind:r.kind, label:r.label, tint:r.tint, price:r.price,
    condition:r.condition, content:r.content, region:r.region, status:r.status, views:r.views, likes:r.likes,
    date:kstDate(r.created_at), seller:(r.profiles && r.profiles.nickname) || r.seller_name || "탈퇴한 회원",
    mine: !!(me && r.user_id === me.id), hasContact: !r.is_sample, sample: r.is_sample, sellerId: r.user_id || null,
    prevPrice: r.prev_price || null, createdAt: r.created_at, bumpedAt: r.bumped_at || null, sortAt: r.bumped_at || r.created_at, photoPaths: (r.photos || []).filter(p => !/^https?:|^images\//.test(p)),
    photos: ((r.photos && r.photos.length) ? r.photos : (SAMPLE_PHOTOS[r.id] ? [].concat(SAMPLE_PHOTOS[r.id]) : [])).map(photoUrl).filter(Boolean) };
}
function mapPost(r){
  const cs = r.comments || [];
  const count = cs.length && cs[0].count !== undefined ? cs[0].count : cs.length;
  return { id:r.id, cat:r.cat, title:r.title, body:r.body, views:r.views, likes:r.likes, pinned:r.pinned,
    date:kstDate(r.created_at), author:(r.profiles && r.profiles.nickname) || r.author_name || "탈퇴한 회원",
    commentCount:count, sample:r.is_sample, board: r.board && r.board.length ? r.board : null, userId: r.user_id || null,
    photos:(r.photos || []).map(photoUrl).filter(Boolean), photoPaths:r.photos || [], accepted:r.accepted_comment || null,
    likeCount:(r.likes || 0) + ((r.post_likes && r.post_likes[0] && r.post_likes[0].count) || 0) };
}
let reviews = [];
function mapReview(r){
  return { id:r.id, listingId:r.listing_id, rating:r.rating, body:r.body, date:kstDate(r.created_at),
    seller:(r.seller && r.seller.nickname) || r.seller_name || "탈퇴한 회원", sellerId:r.seller_id || null,
    reviewer:(r.reviewer && r.reviewer.nickname) || r.reviewer_name || "탈퇴한 회원", reviewerId:r.reviewer_id || null };
}
let loadErr = "";
async function loadData(){
  loadErr = "";
  if (DEMO) {
    if (!LS) lsInit();
    market = LS.listings.map(mapListing);
    posts = LS.posts.map(p => mapPost({ ...p, post_likes:[{ count:LB.likeCount("post", p.id) }] }));
    reviews = LS.reviews.map(mapReview);
  } else {
    try {
      market = must(await sb.from("listings")
        .select("id,user_id,seller_name,category,title,kind,label,tint,price,condition,content,region,status,views,likes,is_sample,photos,created_at,prev_price,price_dropped_at,bumped_at,profiles!listings_user_id_fkey(nickname)")
        .order("created_at", { ascending:false })).map(mapListing);
    } catch(e){ market = []; loadErr = "매물: " + ((e && e.message) || e); toast(errText(e)); }
    try {
      posts = must(await sb.from("posts")
        .select("id,user_id,author_name,cat,title,body,views,likes,pinned,is_sample,board,photos,accepted_comment,created_at,profiles!posts_user_id_fkey(nickname),comments!comments_post_id_fkey(count),post_likes!post_likes_post_id_fkey(count)")
        .order("created_at", { ascending:false })).map(mapPost);
    } catch(e){ posts = []; loadErr = (loadErr ? loadErr + " / " : "") + "글: " + ((e && e.message) || e); }
    try {
      reviews = must(await sb.from("reviews")
        .select("id,listing_id,rating,body,created_at,seller_id,reviewer_id,seller_name,reviewer_name,seller:profiles!reviews_seller_id_fkey(nickname),reviewer:profiles!reviews_reviewer_id_fkey(nickname)")
        .order("created_at", { ascending:false })).map(mapReview);
    } catch(e){ reviews = []; }
  }
}
async function loadMe(){
  if (DEMO) { if (!LS) lsInit(); const u = LS.session && lsUser(LS.session); me = u ? { id:u.id, username:u.username, nickname:u.nickname, isAdmin:!!u.isAdmin } : null; return; }
  const { data } = await sb.auth.getSession();
  const user = data.session && data.session.user;
  if (!user) { me = null; return; }
  const { data: p } = await sb.from("profiles").select("username,nickname,is_admin").eq("id", user.id).maybeSingle();
  me = { id:user.id, username:p ? p.username : "", nickname:p ? p.nickname : "회원", isAdmin:!!(p && p.is_admin) };
}
const sortPosts = list => [...list].sort((a,b) => (b.pinned - a.pinned) || b.date.localeCompare(a.date) || b.id - a.id);
const DEMO_MSG = "미리보기에서는 할 수 없는 동작이에요.";
/* =========================================================
   미리보기용 로컬 서버 (Supabase를 연결하지 않았을 때만 사용)
   실제 서버와 같은 규칙으로 동작하지만, 데이터는 이 브라우저에만 저장돼요.
   ========================================================= */
const LS_KEY = "noise-preview-v2";
let LS = null;
const nowISO = () => new Date().toISOString();
function lsSave(){ try { localStorage.setItem(LS_KEY, JSON.stringify(LS)); } catch(e){} }
function lsInit(){
  try { const raw = localStorage.getItem(LS_KEY); if (raw) { const v = JSON.parse(raw); if (v && v.v === 2) { LS = v; return; } } } catch(e){}
  const D = JSON.parse(JSON.stringify(window.NOISE_DEMO || { listings:[], posts:[], reviews:[] }));
  let seq = 900000;
  D.posts.forEach(p => {
    p.comments = (p.comments || []).map((c, i) => ({ ...c, id:++seq, user_id:null, base:(i * 7 + p.id) % 5 }));
    p.accepted_comment = p.cat === "톤 질문" && p.id % 2 === 0 && p.comments.length > 1 ? p.comments[1].id : null;
  });
  LS = { v:2, seq, users:[], session:null, listings:D.listings, posts:D.posts, reviews:D.reviews || [],
    contacts:{}, saves:{}, convs:[], notes:{}, postLikes:{}, commentLikes:{},
    reports:[
      { id:++seq, reporter_id:null, reporter:"블루노트", target_type:"listing", target_id:1066, reason:"허위 매물", detail:"같은 사진으로 다른 지역에도 올라와 있어요.", status:"접수", created_at:"2026-11-30T19:20:00+09:00" },
      { id:++seq, reporter_id:null, reporter:"픽가드", target_type:"post", target_id:30, reason:"광고·도배", detail:"", status:"접수", created_at:"2026-11-29T13:05:00+09:00" }
    ] };
  LS.seq = seq;
}
const lsId = () => ++LS.seq;
const lsUser = id => LS.users.find(u => u.id === id);
const lsErr = m => { throw new Error(m); };
const lsHash = s => { let h = 5381; for (const ch of s) h = ((h << 5) + h + ch.charCodeAt(0)) >>> 0; return h.toString(36); };
function lsNotify(uid, kind, title, body, link){
  if (!uid) return;
  (LS.notes[uid] = LS.notes[uid] || []).unshift({ id:lsId(), kind, title, body:(body || "").slice(0, 120), link, at:nowISO(), read:false });
}
const blobToDataURL = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
async function lsPhotos(list, max){
  const out = [];
  for (const p of list.slice(0, max)) { const { blob } = await shrink(p.file, 1000); out.push(await blobToDataURL(blob)); }
  return out;
}
const SAMPLE_REPLIES = ["안녕하세요! 네 아직 판매 중이에요.", "주말 오후면 직접 보여 드릴 수 있어요. 어디쯤 사세요?", "네고는 조금 가능해요. 직접 보시고 말씀 주세요.", "좋아요, 그때 뵐게요!"];
const LB = {
  signup(id, nick, pw){
    if (LS.users.some(u => u.username === id)) lsErr("이미 사용 중인 아이디입니다.");
    if (LS.users.some(u => u.nickname === nick) || LS.listings.some(l => l.seller_name === nick)) lsErr("이미 사용 중인 닉네임입니다.");
    const u = { id:"u" + lsId(), username:id, nickname:nick, pw:lsHash(pw), isAdmin:LS.users.length === 0, created_at:nowISO() };
    LS.users.push(u); LS.session = u.id;
    lsNotify(u.id, "notice", "NOISE에 오신 걸 환영해요", u.isAdmin ? "미리보기에서는 처음 가입한 계정이 운영자예요. 헤더의 '운영자'를 눌러 보세요." : "마음에 드는 매물에서 '판매자와 채팅'을 눌러 보세요.", u.isAdmin ? "#admin" : "#market");
    lsSave(); return u;
  },
  login(id, pw){
    const u = LS.users.find(x => x.username === id.toLowerCase());
    if (!u || u.pw !== lsHash(pw)) lsErr("아이디 또는 비밀번호가 올바르지 않습니다.");
    LS.session = u.id; lsSave(); return u;
  },
  logout(){ LS.session = null; lsSave(); },
  async createListing(d, photos){
    const kinds = { "베이스":"bass", "어쿠스틱":"acoustic", "앰프":"amp", "이펙터":"pedal" };
    const id = lsId(), digits = d.contact.replace(/[^0-9]/g, "");
    LS.listings.unshift({ id, user_id:me.id, seller_name:null, profiles:{ nickname:me.nickname }, category:d.category, title:d.title, kind:kinds[d.category] || "strat",
      label:d.category === "이펙터" ? d.title.split(" ")[0].slice(0, 6).toUpperCase() : null, tint:"#c8a96a", price:d.price, condition:d.condition, content:d.content, region:d.region,
      status:"판매중", views:0, likes:0, is_sample:false, created_at:nowISO(), prev_price:null, bumped_at:null, photos:await lsPhotos(photos, 5) });
    LS.contacts[id] = { phone:digits.replace(/^(\d{3})(\d{3,4})(\d{4})$/, "$1-$2-$3"), safe:d.useSafe ? `0507-${1000 + Math.floor(Math.random() * 9000)}-${1000 + Math.floor(Math.random() * 9000)}` : null };
    lsSave(); return id;
  },
  getContact(id){
    const l = LS.listings.find(x => x.id === id), c = LS.contacts[id];
    if (!l) lsErr("매물을 찾을 수 없습니다.");
    if (!c) lsErr("등록된 연락처가 없습니다.");
    if (l.status === "판매완료" && l.user_id !== me.id) lsErr("판매가 완료된 매물입니다.");
    return c.safe ? { phone:c.safe, safe:true } : { phone:c.phone, safe:false };
  },
  owned(id){ const l = LS.listings.find(x => x.id === id); if (!l) lsErr("매물을 찾을 수 없습니다."); if (l.user_id !== me.id) lsErr("본인 매물만 바꿀 수 있어요."); return l; },
  savers(id){ return Object.entries(LS.saves).filter(([uid, ids]) => uid !== me.id && ids.includes(id)).map(([uid]) => uid); },
  setStatus(id, st){
    const l = this.owned(id), was = l.status; l.status = st;
    if (st === "판매완료" && was !== "판매완료") this.savers(id).forEach(uid => lsNotify(uid, "sold", "찜한 매물이 판매완료됐어요", l.title, "#item-" + id));
    lsSave();
  },
  updateListing(id, d){
    const l = this.owned(id), old = l.price;
    if (d.price < old) { l.prev_price = old; this.savers(id).forEach(uid => lsNotify(uid, "price", "찜한 매물 가격이 내려갔어요", `${d.title} · ${old.toLocaleString("ko-KR")}원 → ${d.price.toLocaleString("ko-KR")}원`, "#item-" + id)); }
    else if (d.price >= (l.prev_price || 0)) l.prev_price = null;
    Object.assign(l, { title:d.title, price:d.price, condition:d.condition, region:d.region, content:d.content });
    lsSave();
  },
  bump(id){
    const l = this.owned(id);
    if (l.status === "판매완료") lsErr("판매완료된 매물은 끌어올릴 수 없어요.");
    if (l.bumped_at && Date.parse(l.bumped_at) > Date.now() - 864e5) lsErr("끌어올리기는 하루에 한 번만 할 수 있어요.");
    l.bumped_at = nowISO(); lsSave();
  },
  deleteListing(id){
    const l = LS.listings.find(x => x.id === id); if (!l) lsErr("매물을 찾을 수 없습니다.");
    if (l.user_id !== me.id && !me.isAdmin) lsErr("본인 매물만 삭제할 수 있어요.");
    LS.listings = LS.listings.filter(x => x.id !== id); lsSave();
  },
  view(id){ const l = LS.listings.find(x => x.id === id); if (l) { l.views++; lsSave(); } },
  setSaves(ids){ if (me) { LS.saves[me.id] = ids; lsSave(); } },
  async createPost(d, photos, board){
    const id = lsId();
    LS.posts.unshift({ id, user_id:me.id, author_name:null, profiles:{ nickname:me.nickname }, cat:d.cat, title:d.title, body:d.body, views:0, likes:0,
      pinned:!!d.pinned, is_sample:false, created_at:nowISO(), comments:[], board:board || null, photos:photos && photos.length ? await lsPhotos(photos, 4) : null, accepted_comment:null });
    lsSave(); return id;
  },
  post(id){ return LS.posts.find(p => p.id === id); },
  addComment(pid, body){
    const p = this.post(pid); if (!p) lsErr("글을 찾을 수 없습니다.");
    p.comments.push({ id:lsId(), user_id:me.id, profiles:{ nickname:me.nickname }, body, created_at:nowISO(), base:0 });
    if (p.user_id && p.user_id !== me.id) lsNotify(p.user_id, "comment", "내 글에 댓글이 달렸어요", `${p.title} · ${body}`, "#post-" + pid);
    lsSave();
  },
  updatePost(id, d){ const p = this.post(id); if (!p || p.user_id !== me.id) lsErr("본인 글만 수정할 수 있어요."); if (d.cat === "공지" && !me.isAdmin) lsErr("공지는 운영자만 쓸 수 있어요."); Object.assign(p, d); lsSave(); },
  deletePost(id){ const p = this.post(id); if (!p) lsErr("글을 찾을 수 없습니다."); if (p.user_id !== me.id && !me.isAdmin) lsErr("본인 글만 삭제할 수 있어요."); LS.posts = LS.posts.filter(x => x.id !== id); lsSave(); },
  deleteComment(cid){
    for (const p of LS.posts) { const c = p.comments.find(x => x.id === cid); if (c) { if (c.user_id !== me.id && !me.isAdmin) lsErr("본인 댓글만 삭제할 수 있어요."); p.comments = p.comments.filter(x => x.id !== cid); if (p.accepted_comment === cid) p.accepted_comment = null; lsSave(); return; } }
  },
  accept(pid, cid){
    const p = this.post(pid); if (!p || p.user_id !== me.id) lsErr("글쓴이만 답변을 채택할 수 있어요.");
    if (p.cat !== "톤 질문") lsErr("톤 질문 글에서만 채택할 수 있어요.");
    if (p.accepted_comment) lsErr("이미 채택한 답변이 있어요.");
    const c = p.comments.find(x => x.id === cid); if (!c) lsErr("이 글의 댓글이 아니에요."); if (c.user_id === me.id) lsErr("내 댓글은 채택할 수 없어요.");
    p.accepted_comment = cid; lsNotify(c.user_id, "answer", "내 답변이 채택됐어요", p.title, "#post-" + pid); lsSave();
  },
  likeCount(kind, id){ const m = kind === "post" ? LS.postLikes : LS.commentLikes; return Object.values(m).filter(ids => ids.includes(id)).length; },
  myLikes(kind){ return new Set(((kind === "post" ? LS.postLikes : LS.commentLikes)[me && me.id] || [])); },
  toggleLike(kind, id){ const m = kind === "post" ? LS.postLikes : LS.commentLikes; const a = m[me.id] = m[me.id] || []; const i = a.indexOf(id); i >= 0 ? a.splice(i, 1) : a.push(id); lsSave(); return i < 0; },
  sellerName(c){ return c.seller_id ? (lsUser(c.seller_id) || {}).nickname || "탈퇴한 회원" : c.seller_name; },
  startChat(lid){
    const l = LS.listings.find(x => x.id === lid); if (!l) lsErr("매물을 찾을 수 없습니다.");
    if (l.user_id === me.id) lsErr("내 매물에는 채팅을 걸 수 없어요.");
    if (l.status === "판매완료") lsErr("판매가 완료된 매물입니다.");
    let c = LS.convs.find(x => x.listing_id === lid && x.buyer_id === me.id);
    if (!c) { c = { id:lsId(), listing_id:lid, buyer_id:me.id, seller_id:l.user_id || null, seller_name:l.user_id ? null : l.seller_name, last_at:nowISO(), msgs:[] }; LS.convs.unshift(c); lsSave(); }
    return c.id;
  },
  myConvs(){ return LS.convs.filter(c => c.buyer_id === me.id || c.seller_id === me.id).sort((a, b) => b.last_at.localeCompare(a.last_at)); },
  send(cid, body){
    const c = LS.convs.find(x => x.id === cid); if (!c) lsErr("대화를 찾을 수 없어요.");
    const first = !c.msgs.length;
    c.msgs.push({ id:lsId(), sender:me.id, body, at:nowISO(), read:false }); c.last_at = nowISO();
    const other = c.buyer_id === me.id ? c.seller_id : c.buyer_id;
    if (first && other) lsNotify(other, "chat", "새 채팅이 왔어요", body, "#chat-" + cid);
    lsSave();
    if (!c.seller_id && c.buyer_id === me.id) {
      const n = c.msgs.filter(m => m.sender === "sample").length;
      setTimeout(() => { c.msgs.push({ id:lsId(), sender:"sample", body:SAMPLE_REPLIES[Math.min(n, SAMPLE_REPLIES.length - 1)], at:nowISO(), read:false }); c.last_at = nowISO(); lsSave();
        if (location.hash === "#chat-" + cid) { chatMsgs = loadMsgsLocal(cid); drawMsgs(); LB.markRead(cid); } else { loadConvs(); toast("새 메시지가 왔어요."); } }, 1400 + Math.random() * 1200);
    }
  },
  markRead(cid){ const c = LS.convs.find(x => x.id === cid); if (c) { c.msgs.forEach(m => { if (m.sender !== me.id) m.read = true; }); lsSave(); } },
  review(lid, rating, body){
    const l = LS.listings.find(x => x.id === lid);
    if (!l || !l.user_id) lsErr("후기를 남길 수 없는 매물이에요.");
    if (l.status !== "판매완료") lsErr("판매완료된 매물에만 후기를 남길 수 있어요.");
    if (!LS.convs.some(c => c.listing_id === lid && c.buyer_id === me.id)) lsErr("이 매물로 판매자와 채팅한 구매자만 후기를 남길 수 있어요.");
    if (LS.reviews.some(r => r.listing_id === lid && r.reviewer_id === me.id)) lsErr("이미 후기를 남겼어요.");
    LS.reviews.unshift({ id:lsId(), listing_id:lid, rating, body, created_at:nowISO(), seller_id:l.user_id, reviewer_id:me.id, seller:{ nickname:(lsUser(l.user_id) || {}).nickname }, reviewer:{ nickname:me.nickname } });
    lsNotify(l.user_id, "review", "새 거래 후기를 받았어요", "★".repeat(rating) + " " + body, "#me"); lsSave();
  },
  report(type, id, reason, detail){
    if (LS.reports.some(r => r.reporter_id === me.id && r.target_type === type && r.target_id === id)) lsErr("이미 신고한 내용이에요.");
    LS.reports.unshift({ id:lsId(), reporter_id:me.id, reporter:me.nickname, target_type:type, target_id:id, reason, detail, status:"접수", created_at:nowISO() }); lsSave();
  },
  handleReport(rid, status, del){
    if (!me.isAdmin) lsErr("운영자만 처리할 수 있어요.");
    const r = LS.reports.find(x => x.id === rid); if (!r) lsErr("신고를 찾을 수 없습니다.");
    if (del) { if (r.target_type === "listing") LS.listings = LS.listings.filter(x => x.id !== r.target_id); else if (r.target_type === "post") LS.posts = LS.posts.filter(x => x.id !== r.target_id); else LS.posts.forEach(p => p.comments = p.comments.filter(c => c.id !== r.target_id)); }
    LS.reports.filter(x => x.target_type === r.target_type && x.target_id === r.target_id && x.status === "접수").forEach(x => { x.status = status; x.handled_at = nowISO(); });
    lsNotify(r.reporter_id, "report", "신고가 처리됐어요", status === "처리완료" ? "신고한 내용을 확인하고 조치했어요." : "확인 결과 규칙 위반이 아니었어요.", null); lsSave();
  },
  clearSamples(){
    if (!me.isAdmin) lsErr("운영자만 할 수 있어요.");
    const a = LS.reviews.filter(r => r.is_sample).length, b = LS.listings.filter(l => l.is_sample).length, c = LS.posts.filter(p => p.is_sample).length;
    LS.reviews = LS.reviews.filter(r => !r.is_sample); LS.listings = LS.listings.filter(l => !l.is_sample); LS.posts = LS.posts.filter(p => !p.is_sample);
    lsSave(); return { reviews:a, listings:b, posts:c };
  },
  reset(){ try { localStorage.removeItem(LS_KEY); } catch(e){} LS = null; lsInit(); }
};
function loadMsgsLocal(cid){ const c = LS.convs.find(x => x.id === cid); return c ? c.msgs.map(m => ({ id:m.id, mine:m.sender === me.id, body:m.body, at:m.at, read:m.read })) : []; }


/* ================= 헤더 / 계정 ================= */
function renderAccount(){
  const box = $("#account");
  box.innerHTML = me
    ? `${me.isAdmin ? `<a class="admin-link" href="#admin">운영자</a>` : ""}<a class="me" href="#me">${avatar(me.nickname)}<span>${esc(me.nickname)}</span></a><button type="button" id="logout">로그아웃</button>`
    : `<a href="#login">로그인</a><a class="join" href="#signup">회원가입</a>`;
  if ($("#hero-join")) $("#hero-join").hidden = !!me;
  $("#admin-foot").hidden = !(me && me.isAdmin);
  renderWriteBox();
}
function clearMyState(){
  arFavs = new Set(); arMyNoteLikes = new Set(); convs = []; unread = {}; notes = []; myPostLikes = new Set(); myCommentLikes = new Set();
  if (sb) { if (rtChannel) { sb.removeChannel(rtChannel); rtChannel = null; } if (noteChannel) { sb.removeChannel(noteChannel); noteChannel = null; } }
  if (noteTimer) { clearInterval(noteTimer); noteTimer = null; }
  renderChatBadge(); renderBellCount();
}
let loggingOut = false;
async function logout(){
  if (loggingOut) return; loggingOut = true;
  try {
    if (sb) {
      // 서버 응답이 늦어도 화면은 바로 로그아웃되게 3초까지만 기다려요
      try { await Promise.race([sb.auth.signOut({ scope:"local" }), new Promise(r => setTimeout(r, 3000))]); } catch(e){}
      try { Object.keys(localStorage).filter(k => /^sb-.*-auth-token$/.test(k)).forEach(k => localStorage.removeItem(k)); } catch(e){}
    } else if (DEMO) LB.logout();
    me = null; clearMyState();
    await loadData(); renderAccount(); renderAll(); route(); toast("로그아웃되었습니다.");
  } finally { loggingOut = false; }
}

/* ================= 홈 ================= */
let homeCat = "전체";
function renderHome(){
  const sold = market.filter(m => m.status === "판매완료").length;
  const onsale = market.filter(m => m.status === "판매중").length;
  const comments = posts.reduce((t,p) => t + p.commentCount, 0);
  const AR = window.NOISE_ARTISTS || [];
  $("#stats").innerHTML = [[AR.length,"기타리스트"],[AR.reduce((t, x) => t + x.songs.length, 0),"대표곡"],[onsale,"판매 중인 장비"],[posts.length,"커뮤니티 글"]]
    .map(([n,l]) => `<div class="stat"><b>${num(n)}</b><span>${l}</span></div>`).join("");
  $("#home-tabs").innerHTML = cats.map(c => `<button class="tab ${c===homeCat?"on":""}" data-homecat="${c}" role="tab" aria-selected="${c===homeCat}">${c}</button>`).join("");
  const live = market.filter(m => m.status !== "판매완료" && (homeCat === "전체" || m.category === homeCat));
  $("#recent").innerHTML = live.slice(0,8).map(cardHTML).join("") || `<p class="empty">이 카테고리에는 판매 중인 매물이 없어요.</p>`;
  // 좌우 교차 소개: 카테고리가 서로 다른 인기 매물 3개
  const seen = new Set(), picks = [];
  [...market].filter(m => m.status === "판매중").sort((a,b) => (b.likes*10+b.views) - (a.likes*10+a.views))
    .forEach(m => { const g = m.kind === "amp" ? "amp" : m.kind === "pedal" ? "pedal" : "guitar"; if (!seen.has(g) && picks.length < 3) { seen.add(g); picks.push(m); } });
  $("#features").innerHTML = picks.map((m, i) => `<section class="feature ${i % 2 ? "flip" : ""}" style="--tint:${glowTint(m.tint)}">
    <div class="wrap feature-in">
      <div class="feature-art ${m.photos.length ? "is-photo" : ""}">${m.photos.length ? visual(m) : `<div class="rd feat">${renderImg(m)}</div>`}</div>
      <div class="feature-copy">
        <span class="chip">${esc(m.category)}</span>
        <h2>${esc(m.title)}</h2>
        <p>${esc(m.content)}</p>
        <dl class="feature-spec"><div><dt>상태</dt><dd>${esc(m.condition)}</dd></div><div><dt>거래 지역</dt><dd>${esc(m.region)}</dd></div><div><dt>찜</dt><dd>${num(m.likes)}</dd></div></dl>
        <div class="feature-buy"><span class="price">${won(m.price)}</span><button class="btn primary" type="button" data-open="${m.id}">자세히 보기</button></div>
      </div>
    </div></section>`).join("");
  $("#home-news").innerHTML = sortPosts(posts.filter(p => !p.pinned)).slice(0,3).map(p => `<a class="news-card" href="#post-${esc(p.id)}" style="--pc:${PICK[p.cat] || "#8a6a2e"}">
      <div class="news-thumb"><span>${esc(p.cat)}</span>${pick(p.cat)}</div>
      <time>${esc(p.date)}</time><h3>${esc(p.title)}</h3><p>${esc(p.body)}</p>
      <span class="news-meta">${esc(p.author)}, 댓글 ${num(p.commentCount)}개</span></a>`).join("") || `<p class="empty">아직 글이 없어요.</p>`;
  $("#join-band").hidden = !!me;
  observeReveal();
}
let revealObs = null;
function observeReveal(){
  const els = document.querySelectorAll(".feature:not(.shown)");
  if (!("IntersectionObserver" in window)) { els.forEach(e => e.classList.add("shown")); return; }
  revealObs = revealObs || new IntersectionObserver(entries => entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("shown"); revealObs.unobserve(en.target); } }), { threshold:.2 });
  els.forEach(e => revealObs.observe(e));
}
function popular(days){
  let list = posts.filter(p => !p.pinned && daysAgo(p.date) <= days);
  if (list.length < 5) list = posts.filter(p => !p.pinned);
  return [...list].sort((a,b) => (b.views + b.commentCount*30) - (a.views + a.commentCount*30)).slice(0,5);
}
const rankHTML = p => `<li><a href="#post-${esc(p.id)}"><span class="rt">${esc(p.title)}</span><span class="rm">${esc(p.cat)}, 조회 ${num(p.views)}회</span></a></li>`;

/* ================= 마켓 ================= */
const cats = ["전체","일렉기타","베이스","어쿠스틱","앰프","이펙터"];
let cat = "전체", shown = 12;
let saved = store.get("noise-saved", []);

/* ---------- 모델별 렌더 이미지 ---------- */
const GEAR_BY_TITLE = {"Fender Custom Shop '60s Stratocaster Relic": "cs-60s-strat-relic", "Fender American Professional II Stratocaster": "am-pro2-strat", "Fender Player Telecaster": "player-tele", "Squier Classic Vibe '60s Stratocaster": "cv-60s-strat", "Ibanez AZ2204": "az2204", "Gibson Les Paul Standard '50s Goldtop": "lp-50s-goldtop", "Gibson SG Standard": "sg-standard", "PRS SE Custom 24": "prs-se-custom24", "Sire Marcus Miller V7": "sire-v7", "Fender American Performer Jazz Bass": "am-perf-jazz", "Fender Player Precision Bass": "player-pbass", "Taylor 314ce": "taylor-314ce", "Yamaha FG830": "yamaha-fg830", "Martin D-18": "martin-d18", "Fender '65 Deluxe Reverb 22W": "deluxe-reverb", "Vox AC15 C1": "vox-ac15", "Marshall DSL20CR": "marshall-dsl20", "Boss Katana-50 MkII": "katana-50", "Fender Rumble 100 (베이스 앰프)": "rumble-100", "Ibanez TS9 Tube Screamer": "ts9", "Electro-Harmonix Big Muff Pi": "big-muff", "MXR Phase 90": "phase-90", "Klon KTR": "klon-ktr", "Boss BD-2 Blues Driver": "bd-2", "Boss DD-3T Digital Delay": "dd-3t", "Strymon BigSky": "bigsky", "Line 6 HX Stomp": "hx-stomp"};
const GEAR_RULES = [[/tele/i,"player-tele"],[/les ?paul|레스폴/i,"lp-50s-goldtop"],[/\bsg\b/i,"sg-standard"],[/prs/i,"prs-se-custom24"],[/jazz ?bass|재즈 ?베이스/i,"am-perf-jazz"],[/precision|p ?bass|프레시전/i,"player-pbass"],
  [/strat|스트랫/i,"am-pro2-strat"],[/ibanez.*az|superstrat/i,"az2204"],[/ts-?9|ts-?808|tube ?screamer/i,"ts9"],[/big ?muff|fuzz|퍼즈/i,"big-muff"],[/phase|페이저/i,"phase-90"],[/klon|ktr|centaur/i,"klon-ktr"],
  [/bd-?2|blues ?driver|overdrive|오버드라이브/i,"bd-2"],[/dd-?\d|delay|딜레이/i,"dd-3t"],[/bigsky|reverb pedal|strymon/i,"bigsky"],[/hx|helix|multi|멀티/i,"hx-stomp"],[/deluxe|twin|princeton|fender.*amp/i,"deluxe-reverb"],
  [/vox|ac ?15|ac ?30/i,"vox-ac15"],[/marshall|마샬/i,"marshall-dsl20"],[/katana|카타나|boss.*amp/i,"katana-50"],[/rumble|bass amp|베이스 ?앰프/i,"rumble-100"],[/martin|마틴/i,"martin-d18"],[/taylor|테일러/i,"taylor-314ce"],[/yamaha|야마하/i,"yamaha-fg830"]];
const GENERIC = { strat:"generic-strat", lp:"generic-lp", bass:"generic-bass", acoustic:"generic-acoustic", amp:"generic-amp", pedal:"generic-pedal" };
function gearSlug(item){
  if (GEAR_BY_TITLE[item.title]) return GEAR_BY_TITLE[item.title];
  const cat = item.category;
  for (const [re, slug] of GEAR_RULES) {
    if (!re.test(item.title)) continue;
    const isAmp = /deluxe|vox|marshall|katana|rumble/.test(slug), isPedal = /ts9|muff|phase|klon|bd-2|dd-3t|bigsky|hx/.test(slug), isAc = /martin|taylor|yamaha/.test(slug), isBass = /jazz|pbass|sire/.test(slug);
    if ((cat === "앰프") === isAmp && (cat === "이펙터") === isPedal && (cat === "어쿠스틱") === isAc && (cat === "베이스") === isBass) return slug;
  }
  return GENERIC[item.kind] || "generic-strat";
}
const gearSrc = item => `gear-${gearSlug(item)}.webp`;
const renderImg = (item, cls = "") => `<img class="render ${cls}" src="${gearSrc(item)}" alt="${esc(item.title)} 일러스트" loading="lazy" decoding="async">`;

// 사진이 있으면 사진, 없으면 모델별 렌더 이미지
function visual(item, opt = {}){
  const art = `<div class="rd ${/amp|pedal/.test(item.kind) ? "" : "tall"}">${renderImg(item)}</div>`;
  if (!item.photos || !item.photos.length) return art;
  return `<div class="ph has-photo"><img class="photo" src="${esc(item.photos[0])}" alt="${esc(item.title)} 사진" loading="lazy" decoding="async"><div class="art-fallback">${art}</div></div>`;
}
document.addEventListener("error", e => {
  const img = e.target;
  if (img && img.classList && img.classList.contains("photo")) { const w = img.closest(".has-photo"); if (w) w.classList.remove("has-photo"); }
}, true);
function cardHTML(item){
  const on = saved.includes(item.id);
  const done = item.status === "판매완료";
  const badges = (HOT.has(item.id) && !done ? `<span class="b b-hot">인기</span>` : "") + (item.prevPrice > item.price && !done ? `<span class="b b-drop">가격 내림</span>` : "") +
    (done ? `<span class="b b-done">판매완료</span>` : item.status === "예약중" ? `<span class="b b-hold">예약중</span>` : "");
  return `<article class="card ${done?"done":""}" data-id="${item.id}" tabindex="0" aria-label="${esc(item.title)}, ${esc(item.status)}" style="--tint:${glowTint(item.tint)}">
    <div class="plate pl-dark ${item.photos.length ? "is-photo" : ""}">${visual(item)}<div class="badges">${badges}</div>${item.photos.length > 1 ? `<span class="pcount">${ICON.cam}${item.photos.length}</span>` : ""}</div>
    <div class="info">
      <div class="chips"><span>${esc(item.category)}</span><span>${esc(item.condition)}</span>${item.mine ? `<span class="chip-mine">내 매물</span>` : ""}</div>
      <h3>${esc(item.title)}</h3>
      <p class="tl">${esc(item.content)}</p>
      <div class="price-row"><span class="price">${won(item.price)}</span>${item.prevPrice > item.price && !done ? `<s class="was">${num(item.prevPrice)}원</s>` : ""}</div>
      <div class="meta"><span>${ICON.pin}${esc(item.region)}</span><span>${ICON.clock}${esc(when(item.date))}</span><span>${ICON.eye}${num(item.views)}</span></div>
      <div class="actions">
        <button class="btn primary sm" type="button" data-open="${item.id}">자세히 보기</button>
        <button class="btn outline sm save ${on?"on":""}" type="button" data-save="${item.id}" aria-pressed="${on}" aria-label="${on?"찜 해제":"찜하기"}">${ICON.save}<span>${num(item.likes + (on?1:0))}</span></button>
      </div>
    </div></article>`;
}
function marketList(){
  const q = $("#q").value.trim().toLowerCase();
  const s = $("#sort").value, onsale = $("#onsale").checked, mine = me && $("#mine").checked, only = $("#saved-only").checked;
  return market
    .filter(i => (cat === "전체" || i.category === cat) && (!onsale || i.status !== "판매완료") && (!mine || i.mine) && (!only || saved.includes(i.id)) && (i.title + i.content).toLowerCase().includes(q))
    .sort((a,b) => s === "low" ? a.price - b.price : s === "high" ? b.price - a.price : s === "pop" ? (b.likes*10 + b.views) - (a.likes*10 + a.views) : String(b.sortAt).localeCompare(String(a.sortAt)));
}
function renderMarket(){
  const list = marketList();
  $("#tabs").innerHTML = cats.map(c => `<button class="tab ${c===cat?"on":""}" data-cat="${c}" role="tab" aria-selected="${c===cat}">${c}</button>`).join("");
  $("#mine-wrap").hidden = !me;
  $("#m-count").textContent = `매물 ${num(list.length)}개`;
  $("#market-list").innerHTML = list.length ? list.slice(0, shown).map(cardHTML).join("") : (loadErr ? `<p class="empty load-err">매물을 불러오지 못했어요.<br><small>${esc(loadErr)}</small></p>` : `<p class="empty">조건에 맞는 매물이 없습니다.</p>`);
  $("#m-more").hidden = list.length <= shown;
}
let openId = null, pendingOpen = null;
function contactHTML(item){
  if (!item.hasContact) return `<div id="contact-area"><button class="btn primary full" type="button" disabled>연락처 보기</button><p class="note tight">샘플 매물이라 연락처가 없어요.</p></div>`;
  if (item.status === "판매완료" && !item.mine) return `<button class="btn outline full" disabled>판매가 완료된 매물입니다</button>`;
  return `<div id="contact-area"><button class="btn primary full" id="show-contact" type="button">연락처 보기</button></div>`;
}
function ownerHTML(item){
  if (!item.mine) return "";
  return `<div class="owner"><p>내 매물 거래 상태</p><div class="seg">${["판매중","예약중","판매완료"].map(st =>
    `<button type="button" data-status="${st}" class="${item.status===st?"on":""}">${st}</button>`).join("")}</div></div>`;
}
const reflect = svg => `<div class="refl"><div class="refl-main">${svg}</div><div class="refl-mirror" aria-hidden="true">${svg}</div></div>`;
function openItem(id){ location.hash = "#item-" + id; }
let viewedId = null;
function renderItem(id){
  const box = $("#item-view");
  const item = market.find(i => i.id === id);
  if (!item) { box.innerHTML = market.length ? `<a class="back" href="#market">마켓으로 돌아가기</a><p class="empty">매물을 찾을 수 없어요. 삭제됐거나 주소가 잘못됐을 수 있어요.</p>` : `<p class="empty">매물을 불러오는 중이에요.</p>`; return; }
  openId = id;
  if (viewedId !== id) { viewedId = id; if (sb) sb.rpc("increment_listing_view", { p_listing:id }).then(() => {}); else if (DEMO) LB.view(id); }
  const on = saved.includes(item.id);
  const done = item.status === "판매완료";
  const badges = (HOT.has(item.id) && !done ? `<span class="b b-hot">인기</span>` : "") + (done ? `<span class="b b-done">판매완료</span>` : item.status === "예약중" ? `<span class="b b-hold">예약중</span>` : `<span class="b b-live">판매중</span>`);
  const similar = market.filter(m => m.id !== id && m.category === item.category && m.status !== "판매완료").slice(0, 4);
  box.innerHTML = `<div class="crumbs" role="navigation" aria-label="위치"><a href="#market">마켓</a><span aria-hidden="true">/</span><a href="#market" data-cat="${esc(item.category)}">${esc(item.category)}</a><span aria-hidden="true">/</span><span>${esc(item.title)}</span></div>
    <div class="item-grid" style="--tint:${glowTint(item.tint)}">
      <div class="item-stage ${done ? "done" : ""} ${item.photos.length ? "is-photo" : ""}">
        <div class="badges">${badges}</div>
        ${item.photos.length ? `<div class="gallery has-photo">
            <div class="g-main"><img class="g-bg" src="${esc(item.photos[0])}" alt="" aria-hidden="true"><img class="photo" id="g-main" src="${esc(item.photos[0])}" alt="${esc(item.title)} 사진 1"><div class="art-fallback"><div class="rd big">${renderImg(item)}</div></div></div>
            ${item.photos.length > 1 ? `<div class="g-thumbs">${item.photos.map((p,i) => `<button type="button" class="g-thumb ${i===0?"on":""}" data-gimg="${esc(p)}" data-gi="${i+1}" aria-label="사진 ${i+1} 보기"><img src="${esc(p)}" alt="" loading="lazy"></button>`).join("")}</div>` : ""}
          </div>` : `<div class="rd big">${renderImg(item)}</div>`}
      </div>
      <aside class="item-info">
        <div class="chips"><span>${esc(item.category)}</span><span>${esc(item.condition)}</span>${item.mine ? `<span class="chip-mine">내 매물</span>` : ""}</div>
        <h1>${esc(item.title)}</h1>
        <div class="item-price">${won(item.price)}${item.prevPrice > item.price ? `<span class="drop-tag"><s>${num(item.prevPrice)}원</s> ${Math.round((1 - item.price / item.prevPrice) * 100)}% 내림</span>` : ""}</div>
        <p class="item-lead">${esc(item.content).replace(/\n/g,"<br>")}</p>
        ${chatButtonHTML(item)}
        ${contactHTML(item).replace('btn primary full', item.mine || item.status === "판매완료" ? 'btn primary full lg' : 'btn outline full')}
        <button class="btn outline full save ${on?"on":""}" type="button" data-save="${item.id}" aria-pressed="${on}">${ICON.save}<span>${on ? "찜한 매물" : "찜하기"}</span></button>
        ${ownerHTML(item)}
        ${ownerToolsHTML(item)}
        <dl class="spec-grid">
          <div><dt>상태 등급</dt><dd>${esc(item.condition)}</dd></div>
          <div><dt>거래 상태</dt><dd>${esc(item.status)}</dd></div>
          <div><dt>거래 지역</dt><dd>${esc(item.region)}</dd></div>
          <div><dt>등록일</dt><dd>${esc(item.date)}</dd></div>
          <div><dt>조회</dt><dd>${num(item.views)}회</dd></div>
          <div><dt>찜</dt><dd>${num(item.likes + (on?1:0))}명</dd></div>
        </dl>
        ${sellerBoxHTML(item)}
        ${!item.mine ? `<button class="link-btn report-link" type="button" data-report="listing:${item.id}">이 매물 신고하기</button>` : ""}
      </aside>
    </div>
    ${priceStatsHTML(item)}
    <section class="tips">
      <h2>거래 전에 꼭 확인하세요</h2>
      <ul>
        <li><b>직접 시연</b><span>가능하면 만나서 소리와 잡음, 넥 상태를 직접 확인하세요.</span></li>
        <li><b>선입금 주의</b><span>확인 전 송금을 요구하면 거래를 멈추세요.</span></li>
        <li><b>구성품 확인</b><span>케이스, 전원 어댑터, 박스 등 설명과 같은지 확인하세요.</span></li>
      </ul>
    </section>
    ${similar.length ? `<section class="similar"><div class="head-row"><h2>비슷한 매물</h2><a class="link" href="#market" data-cat="${esc(item.category)}">${esc(item.category)} 전체 보기</a></div><div class="grid">${similar.map(cardHTML).join("")}</div></section>` : ""}`;
  drawPriceChart(item);
}
async function revealContact(){
  const area = $("#contact-area");
  if (!me) { area.innerHTML = `<p class="sub">연락처는 회원만 볼 수 있어요. <a class="more" href="#login">로그인</a></p>`; return; }
  try {
    const r = DEMO ? LB.getContact(openId) : must(await sb.rpc("get_contact", { p_listing:openId }));
    area.innerHTML = `<div class="contact"><div class="num"><b>${esc(r.phone)}</b><span class="tag ${r.safe?"":"plain"}">${r.safe ? "안심번호" : "판매자 번호"}</span></div>
      <small>${r.safe ? "판매자의 실제 번호 대신 안심번호로 연결됩니다." : "거래 전 상품 상태를 꼭 확인하고, 선입금 요구에 주의하세요."}</small></div>`;
  } catch(err){ area.innerHTML = `<p class="msg">${esc(errText(err))}</p>`; }
}
async function changeStatus(status){
  try {
    if (DEMO) LB.setStatus(openId, status); else must(await sb.rpc("set_listing_status", { p_listing:openId, p_status:status }));
    const item = market.find(i => i.id === openId);
    if (item) item.status = status;
    toast(`'${status}'(으)로 변경했습니다.`);
    renderMarket(); renderHome(); renderItem(openId);
  } catch(err){ toast(errText(err)); }
}
/* ---------- 사진 올리기 ---------- */
let pending = [];            // { file, url }
const MAX_PHOTOS = 5;
function renderThumbs(){
  $("#thumbs").innerHTML = pending.map((p, i) => `<div class="thumb">
    <img src="${p.url}" alt="올릴 사진 ${i+1}">
    ${i === 0 ? `<span class="t-main">대표</span>` : `<button type="button" class="t-first" data-firstphoto="${i}">대표로</button>`}
    <button type="button" class="t-x" data-rmphoto="${i}" aria-label="사진 ${i+1} 빼기">×</button></div>`).join("");
  $("#pf-count").textContent = pending.length ? `${pending.length} / ${MAX_PHOTOS}장, 첫 번째 사진이 대표 사진이 돼요.` : "최대 5장, 첫 번째 사진이 대표 사진이 돼요.";
  $("#drop").hidden = pending.length >= MAX_PHOTOS;
}
function addFiles(list){
  const files = [...list].filter(f => /^image\//.test(f.type) || /\.heic$/i.test(f.name));
  let skipped = 0;
  for (const f of files) {
    if (pending.length >= MAX_PHOTOS) { skipped++; continue; }
    if (f.size > 20 * 1024 * 1024) { toast("20MB보다 큰 사진은 올릴 수 없어요."); continue; }
    pending.push({ file:f, url:URL.createObjectURL(f) });
  }
  if (skipped) toast(`사진은 ${MAX_PHOTOS}장까지만 올릴 수 있어요.`);
  renderThumbs();
}
function removePhoto(i){ URL.revokeObjectURL(pending[i].url); pending.splice(i, 1); renderThumbs(); }
function makeFirst(i){ const [p] = pending.splice(i, 1); pending.unshift(p); renderThumbs(); }
// 긴 변 1600px로 줄이고 WebP(안 되면 JPEG)로 바꿔서 용량을 줄임
async function shrink(file, max = 1600){
  let bmp;
  try { bmp = await createImageBitmap(file, { imageOrientation:"from-image" }); }
  catch(e){ throw new Error("이 사진 형식은 열 수 없어요. JPG나 PNG로 바꿔서 올려 주세요."); }
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas"); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise(r => c.toBlob(r, "image/webp", .85));
  if (blob && blob.type === "image/webp") return { blob, ext:"webp", type:"image/webp" };
  const jpg = await new Promise(r => c.toBlob(r, "image/jpeg", .85));
  return { blob:jpg, ext:"jpg", type:"image/jpeg" };
}
async function uploadPhotos(btn){
  const paths = [];
  for (let i = 0; i < pending.length; i++) {
    btn.textContent = `사진 올리는 중 (${i+1}/${pending.length})`;
    const { blob, ext, type } = await shrink(pending[i].file);
    const id = (crypto.randomUUID ? crypto.randomUUID() : Date.now() + "-" + i).replace(/[^A-Za-z0-9_-]/g, "");
    const path = `${me.id}/${id}.${ext}`;
    const r = await sb.storage.from(BUCKET).upload(path, blob, { contentType:type, upsert:false, cacheControl:"31536000" });
    if (r.error) { if (paths.length) sb.storage.from(BUCKET).remove(paths); throw r.error; }
    paths.push(path);
  }
  return paths;
}
{
  const drop = $("#drop"), input = $("#i-photos");
  input.addEventListener("change", () => { addFiles(input.files); input.value = ""; });
  ["dragenter","dragover"].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add("over"); }));
  ["dragleave","drop"].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove("over"); }));
  drop.addEventListener("drop", e => addFiles(e.dataTransfer.files));
}
async function submitSell(e){
  e.preventDefault();
  const msg = $("#sell-msg");
  const data = {
    category: $("#i-cat").value, condition: $("#i-cond").value, title: $("#i-title").value.trim(),
    price: Number($("#i-price").value.replace(/[^0-9]/g, "")), region: $("#i-region").value.trim(),
    content: $("#i-content").value.trim(), contact: $("#i-phone").value.trim(), useSafe: $("#i-safe").checked
  };
  if (!data.category) return msg.textContent = "카테고리를 선택해 주세요.";
  if (!data.title) return msg.textContent = "상품명을 입력해 주세요.";
  if (!(data.price >= 1000)) return msg.textContent = "가격을 1,000원 이상으로 입력해 주세요.";
  if (!data.region) return msg.textContent = "거래 지역을 입력해 주세요.";
  if (!data.content) return msg.textContent = "상품 설명을 입력해 주세요.";
  if (!/^01[016789]\d{7,8}$/.test(data.contact.replace(/[^0-9]/g, ""))) return msg.textContent = "휴대폰 번호를 정확히 입력해 주세요. (예: 010-1234-5678)";
  if (DEMO) {
    const btn = e.target.querySelector("button[type=submit]"); btn.disabled = true;
    try { const id = await LB.createListing(data, pending); pending.forEach(p => URL.revokeObjectURL(p.url)); pending = []; renderThumbs(); e.target.reset();
      await loadData(); renderAll(); toast(data.useSafe ? "등록했어요. 안심번호가 발급됐어요." : "등록했어요."); location.hash = "#item-" + id; }
    catch(err){ msg.textContent = errText(err); }
    btn.disabled = false; return;
  }
  const btn = e.target.querySelector("button[type=submit]"); const label = btn.textContent; btn.disabled = true; msg.textContent = "";
  let paths = [];
  try {
    paths = await uploadPhotos(btn);
    btn.textContent = "등록하는 중";
    const newId = must(await sb.rpc("create_listing", { p_category:data.category, p_title:data.title, p_price:data.price,
      p_condition:data.condition, p_region:data.region, p_content:data.content, p_phone:data.contact, p_use_safe:data.useSafe, p_photos:paths }));
    pending.forEach(p => URL.revokeObjectURL(p.url)); pending = []; renderThumbs();
    e.target.reset();
    await loadData(); renderAll();
    toast(data.useSafe ? "등록했습니다. 안심번호가 발급되었어요." : "등록했습니다.");
    location.hash = "#item-" + newId;
  } catch(err){
    if (paths.length) sb.storage.from(BUCKET).remove(paths);   // 글 등록이 실패하면 올린 사진도 지움
    msg.textContent = /mime|type/i.test(err.message || "") ? "JPG, PNG, WebP 사진만 올릴 수 있어요." : /size|large/i.test(err.message || "") ? "사진 용량이 너무 커요." : errText(err);
  }
  btn.disabled = false; btn.textContent = label;
}
const closeItem = () => $("#modal").classList.remove("on");

/* ================= 커뮤니티 ================= */
const pcats = ["전체","공지","페달보드","자유","톤 질문","장비 리뷰","공연 후기","합주 구인","레슨·팁"];
const writeCats = pcats.slice(3);
let pcat = "전체", page = 1;
const PER = 15;
function rowHTML(p){
  return `<a class="row ${p.pinned?"pin":""}" href="#post-${esc(p.id)}">
    <span class="rc">${pick(p.cat)}${esc(p.cat)}</span>
    <span class="rtitle">${p.accepted ? `<i class="solved">해결</i>` : ""}${esc(p.title)}${p.photos && p.photos.length ? `<i class="has-ph" aria-label="사진 있음">${ICON.cam}</i>` : ""}${p.commentCount ? `<em aria-label="댓글 ${p.commentCount}개">${p.commentCount}</em>` : ""}</span>
    <span class="rmeta"><span>${esc(p.author)}</span><span>${esc(when(p.date))}</span><span>조회 ${num(p.views)}</span></span>
  </a>`;
}
function renderPosts(){
  const q = $("#pq").value.trim().toLowerCase();
  $("#ptabs").innerHTML = pcats.map(c => `<button class="tab ${c===pcat?"on":""}" data-pcat="${c}">${c}</button>`).join("");
  const list = sortPosts(posts.filter(p => (pcat === "전체" || p.cat === pcat) && (p.title + p.body).toLowerCase().includes(q)));
  const pages = Math.max(1, Math.ceil(list.length / PER));
  page = Math.min(page, pages);
  $("#posts").innerHTML = list.length ? list.slice((page-1)*PER, page*PER).map(rowHTML).join("") : (loadErr ? `<p class="empty load-err">글을 불러오지 못했어요.<br><small>${esc(loadErr)}</small></p>` : `<p class="empty">글이 없습니다.</p>`);
  $("#pager").innerHTML = pages > 1 ? Array.from({length:pages}, (_,i) => `<button class="pg ${i+1===page?"on":""}" data-page="${i+1}">${i+1}</button>`).join("") : "";
  $("#side-popular").innerHTML = popular(30).map(rankHTML).join("");
  $("#p-note").hidden = !posts.some(p => p.sample);
}
function renderWriteBox(){
  const box = $("#write-box");
  if (!me) {
    box.innerHTML = `<strong>글쓰기</strong><p class="sub" style="margin-bottom:20px">글을 쓰려면 로그인이 필요합니다.</p>
      <a class="btn primary full" href="#login">로그인</a>
      <p class="switch">아직 회원이 아니신가요? <a href="#signup">회원가입</a></p>`;
    return;
  }
  box.innerHTML = `<form id="write"><strong>글쓰기</strong>
    <label for="w-cat">말머리</label>
    <select id="w-cat">${writeCats.map(c => `<option>${c}</option>`).join("")}</select>
    <label for="w-title">제목</label><input id="w-title" maxlength="60" required>
    <label for="w-body">내용</label><textarea id="w-body" maxlength="2000" required></textarea>
    <label>사진 (선택, 최대 4장)</label><input type="file" id="w-photos" class="sr" accept="image/jpeg,image/png,image/webp" multiple>
    <div class="uploader small" id="w-thumbs"></div>
    <p class="msg" id="write-msg" role="alert"></p>
    <button class="btn primary full" type="submit">등록</button></form>`;
  renderPostThumbs();
}

/* ================= 글 상세 ================= */
let currentPost = null;
async function showPost(id){
  const box = $("#post-view");
  box.innerHTML = `<p class="empty">불러오는 중…</p>`;
  let p = null;
  const pid = Number(id);
  let row = null;
  if (DEMO) { const raw = LB.post(pid); if (raw) { raw.views++; lsSave(); row = { ...raw, post_likes:[{ count:LB.likeCount("post", pid) }], comments:raw.comments.map(c => ({ ...c, profiles:c.user_id ? { nickname:(lsUser(c.user_id) || {}).nickname || (c.profiles || {}).nickname } : null, comment_likes:[{ count:(c.base || 0) + LB.likeCount("comment", c.id) }] })) }; } }
  else {
    try {
      sb.rpc("increment_post_view", { p_post:pid }).then(() => {});
      row = must(await sb.from("posts")
        .select("id,user_id,author_name,cat,title,body,views,likes,pinned,is_sample,board,photos,accepted_comment,created_at,profiles!posts_user_id_fkey(nickname),post_likes!post_likes_post_id_fkey(count),comments!comments_post_id_fkey(id,user_id,body,created_at,author_name,profiles!comments_user_id_fkey(nickname),comment_likes!comment_likes_comment_id_fkey(count))")
        .eq("id", pid).order("created_at", { referencedTable:"comments", ascending:true }).maybeSingle());
    } catch(e){}
  }
  if (row) {
    p = mapPost(row);
    p.comments = (row.comments || []).map((c, i) => ({ id:c.id || null, userId:c.user_id || null, author:(c.profiles && c.profiles.nickname) || c.author_name || "탈퇴한 회원", body:c.body, date:kstDate(c.created_at),
      likes:((c.comment_likes && c.comment_likes[0] && c.comment_likes[0].count) || 0) }));
  }
  if (p) p.acceptedIdx = -1;
  currentPost = p;
  if (!p) { box.innerHTML = `<p class="empty">글을 찾을 수 없습니다. <a class="more" href="#community">목록으로</a></p>`; return; }
  const cform = me
    ? `<form id="comment-form"><label for="c-body">댓글 쓰기</label><textarea id="c-body" maxlength="500" required style="min-height:90px"></textarea><p class="msg" id="c-msg" role="alert"></p><button class="btn primary" type="submit">댓글 등록</button></form>`
    : `<p class="sub">댓글을 쓰려면 <a class="more" href="#login">로그인</a>하세요.</p>`;
  box.innerHTML = `<a class="back" href="#community">목록으로 돌아가기</a>
    <article class="article">
      <div class="rc">${pick(p.cat)}${esc(p.cat)}</div>
      <h1>${esc(p.title)}</h1>
      <div class="by"><b>${esc(p.author)}</b><span>${esc(p.date)}</span><span>조회 ${num(p.views)}</span>${p.accepted || p.acceptedIdx >= 0 ? `<span class="solved">해결됨</span>` : ""}${postToolsHTML(p)}</div>
      <div class="text">${esc(p.body).replace(/\n/g,"<br>")}</div>
      ${p.photos.length ? `<div class="post-photos n${Math.min(p.photos.length, 4)}">${p.photos.map((u, i) => `<a href="${esc(u)}" target="_blank" rel="noopener"><img src="${esc(u)}" alt="첨부 사진 ${i + 1}" loading="lazy"></a>`).join("")}</div>` : ""}
      ${p.board ? boardMini(p.board, true) : ""}
      <div class="post-like"><button class="like-btn ${myPostLikes.has(p.id) ? "on" : ""}" type="button" data-like="post:${p.id}" aria-label="좋아요">${ICON.save}<span>${num(p.likeCount)}</span></button></div>
    </article>
    <section class="comments">
      <h3>댓글 ${p.comments.length}</h3>
      ${commentsHTML(p)}
      ${cform}
    </section>`;
}
function commentsHTML(p){
  if (!p.comments.length) return `<p class="sub">아직 댓글이 없어요. 첫 댓글을 남겨 보세요.</p>`;
  const accIdx = p.acceptedIdx >= 0 ? p.acceptedIdx : p.comments.findIndex(c => c.id && c.id === p.accepted);
  const order = accIdx >= 0 ? [p.comments[accIdx], ...p.comments.filter((_, i) => i !== accIdx)] : p.comments;
  const iAmAuthor = me && p.userId === me.id, canAccept = iAmAuthor && p.cat === "톤 질문" && accIdx < 0;
  return order.map(c => { const acc = accIdx >= 0 && c === p.comments[accIdx], mine = me && c.userId === me.id;
    return `<div class="comment ${acc ? "accepted" : ""}">${avatar(c.author)}<div class="c-body">
      ${acc ? `<span class="acc-badge">✔ 채택된 답변</span>` : ""}
      <div class="by"><b>${esc(c.author)}</b><span>${esc(c.date)}</span></div><p>${esc(c.body)}</p>
      <div class="c-tools">
        <button class="like-btn sm ${c.id && myCommentLikes.has(c.id) ? "on" : ""}" type="button" ${c.id ? `data-like="comment:${c.id}"` : "disabled"} aria-label="댓글 좋아요">${ICON.save}<span>${num(c.likes)}</span></button>
        ${canAccept && c.id && !mine && c.userId ? `<button class="link-btn" type="button" data-accept="${c.id}">채택하기</button>` : ""}
        ${c.id && (mine || (me && me.isAdmin)) ? `<button class="link-btn" type="button" data-delcomment="${c.id}">삭제</button>` : ""}
        ${c.id && me && !mine ? `<button class="link-btn" type="button" data-report="comment:${c.id}">신고</button>` : ""}
      </div></div></div>`; }).join("");
}
async function submitComment(e){
  e.preventDefault();
  const body = $("#c-body").value.trim(), msg = $("#c-msg");
  if (!body) { msg.textContent = "댓글 내용을 입력해 주세요."; return; }
  try {
    if (DEMO) LB.addComment(currentPost.id, body);
    else must(await sb.from("comments").insert({ post_id:currentPost.id, user_id:me.id, body }));
    toast("댓글이 등록되었습니다.");
    await loadData(); showPost(currentPost.id);
  } catch(err){ msg.textContent = errText(err); }
}

/* ================= 회원가입 / 로그인 ================= */
const rules = {
  id: v => /^[a-z0-9_]{4,20}$/.test(v),
  nick: v => v.length >= 2 && v.length <= 12,
  pw: v => v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v)
};
function hint(id, ok, goodText, badText){
  const h = $(id);
  h.className = "hint " + (ok === null ? "" : ok ? "good" : "bad");
  h.textContent = ok === null ? badText : ok ? goodText : badText;
}
function checkSignup(){
  const id = $("#s-id").value.trim().toLowerCase(), nick = $("#s-nick").value.trim();
  const pw = $("#s-pw").value, pw2 = $("#s-pw2").value;
  hint("#h-id", id ? rules.id(id) : null, "사용할 수 있는 형식입니다.", "영문 소문자, 숫자, _ 로 4~20자");
  hint("#h-nick", nick ? rules.nick(nick) : null, "좋아요.", "2~12자");
  hint("#h-pw", pw ? rules.pw(pw) : null, "안전한 형식입니다.", "영문과 숫자를 포함해 8자 이상");
  hint("#h-pw2", pw2 ? pw === pw2 : null, "비밀번호가 일치합니다.", pw2 ? "비밀번호가 일치하지 않습니다." : "");
  return { id, nick, pw, valid: rules.id(id) && rules.nick(nick) && rules.pw(pw) && pw === pw2 };
}
async function submitSignup(e){
  e.preventDefault();
  const f = checkSignup(), msg = $("#signup-msg");
  if (!f.valid) { msg.textContent = "입력한 내용을 다시 확인해 주세요."; return; }
  if (DEMO) {
    try { LB.signup(f.id, f.nick, f.pw); await loadMe(); e.target.reset(); checkSignup(); await loadData(); await afterAuth();
      toast(me.isAdmin ? `${me.nickname} 님, 환영해요! 미리보기에서는 첫 가입 계정이 운영자예요.` : `${me.nickname} 님, 가입을 환영합니다.`); location.hash = "#home"; }
    catch(err){ msg.textContent = errText(err); }
    return;
  }
  const btn = e.target.querySelector("button[type=submit]"); btn.disabled = true; msg.textContent = "";
  try {
    const avail = must(await sb.rpc("is_available", { p_username:f.id, p_nickname:f.nick }));
    if (!avail.username) throw new Error("이미 사용 중인 아이디입니다.");
    if (!avail.nickname) throw new Error("이미 사용 중인 닉네임입니다.");
    const r = must(await withTimeout(sb.auth.signUp({ email:`${f.id}@${ID_DOMAIN}`, password:f.pw, options:{ data:{ username:f.id, nickname:f.nick } } }), 12000, SLOW_AUTH));
    if (!r.session) throw new Error("가입은 됐지만 로그인되지 않았어요. Supabase에서 'Confirm email'을 꺼 주세요. (README 2-4)");
    await loadMe();
    e.target.reset(); checkSignup(); await loadData(); renderAccount(); renderAll();
    toast(`${me.nickname} 님, 가입을 환영합니다.`);
    location.hash = "#community";
  } catch(err){ msg.textContent = errText(err); }
  btn.disabled = false;
}
async function submitLogin(e){
  e.preventDefault();
  const id = $("#l-id").value.trim(), pw = $("#l-pw").value, msg = $("#login-msg");
  if (!id || !pw) { msg.textContent = "아이디와 비밀번호를 입력해 주세요."; return; }
  if (DEMO) {
    try { LB.login(id, pw); await loadMe(); e.target.reset(); await loadData(); await afterAuth(); toast(`${me.nickname} 님, 환영합니다.`); location.hash = "#home"; }
    catch(err){ msg.textContent = errText(err); }
    return;
  }
  const btn = e.target.querySelector("button[type=submit]"); btn.disabled = true; msg.textContent = "";
  try {
    must(await withTimeout(sb.auth.signInWithPassword({ email:`${id.toLowerCase()}@${ID_DOMAIN}`, password:pw }), 12000, SLOW_AUTH));
    await loadMe();
    e.target.reset(); await loadData(); renderAccount(); renderAll();
    toast(`${me.nickname} 님, 환영합니다.`);
    location.hash = "#home";
  } catch(err){ msg.textContent = errText(err); }
  btn.disabled = false;
}
async function submitPost(e){
  e.preventDefault();
  const msg = $("#write-msg");
  const data = { cat:$("#w-cat").value, title:$("#w-title").value.trim(), body:$("#w-body").value.trim() };
  if (!data.title || !data.body) { msg.textContent = "제목과 내용을 입력해 주세요."; return; }
  try {
    if (DEMO) { const id = await LB.createPost(data, postPending); postPending.forEach(p => URL.revokeObjectURL(p.url)); postPending = []; await loadData(); renderAll(); renderWriteBox(); toast("글이 등록되었습니다."); location.hash = "#post-" + id; return; }
    const btn = e.target.querySelector("button[type=submit]"); btn.disabled = true;
    let paths = [];
    try { paths = postPending.length ? await uploadPostPhotos() : []; }
    catch(err){ btn.disabled = false; throw err; }
    const ins = await sb.from("posts").insert({ user_id:me.id, cat:data.cat, title:data.title, body:data.body, photos:paths.length ? paths : null }).select("id").single();
    btn.disabled = false;
    if (ins.error) { if (paths.length) sb.storage.from(BUCKET).remove(paths); throw ins.error; }
    const r = ins.data; postPending.forEach(p => URL.revokeObjectURL(p.url)); postPending = [];
    await loadData(); renderAll(); renderWriteBox();
    toast("글이 등록되었습니다.");
    location.hash = "#post-" + r.id;
  } catch(err){
    msg.textContent = errText(err);
  }
}

/* ================= 이벤트 ================= */
document.addEventListener("click", e => {
  const t = e.target;
  const sv = t.closest("[data-save]");
  if (sv) {
    const id = +sv.dataset.save;
    toggleSave(id); renderMarket(); renderHome(); renderSaved(); if (location.hash.startsWith("#item-")) renderItem(openId); toast(saved.includes(id) ? "찜 목록에 담았어요." : "찜 목록에서 뺐어요."); return;
  }
  const hc = t.closest("[data-homecat]"); if (hc) { homeCat = hc.dataset.homecat; renderHome(); return; }
  const op = t.closest("[data-open]"); if (op) { openItem(+op.dataset.open); return; }
  const c = t.closest("[data-cat]"); if (c) { cat = c.dataset.cat; shown = 12; renderMarket(); if (c.tagName !== "A") return; }
  const pc = t.closest("[data-pcat]"); if (pc) { pcat = pc.dataset.pcat; page = 1; renderPosts(); return; }
  const pg = t.closest("[data-page]"); if (pg) { page = +pg.dataset.page; renderPosts(); $("#v-community").scrollIntoView(); return; }
  const eye = t.closest("[data-eye]");
  if (eye) { const inp = document.getElementById(eye.dataset.eye); const show = inp.type === "password"; inp.type = show ? "text" : "password"; eye.textContent = show ? "숨김" : "보기"; return; }
  if (t.id === "logout") { logout(); return; }
  if (t.id === "m-more") { shown += 12; renderMarket(); return; }
  if (t.closest("#bell-btn")) { toggleBell(); return; }
  const rs0 = t.closest("#lb-reset"); if (rs0) { if (!armed(rs0, "한 번 더 누르면 모든 미리보기 데이터를 지워요")) return; LB.reset(); me = null; saved = []; store.set("noise-saved", []); loadData().then(async () => { await afterAuth(); route(); toast("처음 상태로 되돌렸어요."); }); return; }
  const bp = t.closest("[data-bump]"); if (bp) { bumpItem(+bp.dataset.bump); return; }
  const di = t.closest("[data-delitem]"); if (di) { deleteItem(di, +di.dataset.delitem); return; }
  const lk = t.closest("[data-like]"); if (lk) { const [k, id] = lk.dataset.like.split(":"); toggleLike(k, +id, lk); return; }
  const rmp = t.closest("[data-rmpost]"); if (rmp) { const i = +rmp.dataset.rmpost; URL.revokeObjectURL(postPending[i].url); postPending.splice(i, 1); renderPostThumbs(); return; }
  const ep = t.closest("[data-editpost]"); if (ep) { editPostForm(currentPost); return; }
  if (t.closest("[data-canceledit]")) { showPost(currentPost.id); return; }
  const dp = t.closest("[data-delpost]"); if (dp) { deletePost(dp, +dp.dataset.delpost); return; }
  const dc = t.closest("[data-delcomment]"); if (dc) { deleteComment(dc, +dc.dataset.delcomment); return; }
  const ac = t.closest("[data-accept]"); if (ac) { acceptAnswer(+ac.dataset.accept); return; }
  const rpb = t.closest("[data-report]"); if (rpb) { openReport(rpb.dataset.report); return; }
  if (t.id === "repclose" || t.id === "repmodal") { closeReport(); return; }
  const at = t.closest("[data-admintab]"); if (at) { adminTab = at.dataset.admintab; renderAdmin(); return; }
  const hd = t.closest("[data-handle]"); if (hd) { handleReport(hd.dataset.handle); return; }
  if (t.closest("#clear-samples")) { clearSamples(t.closest("#clear-samples")); return; }
  const ch = t.closest("[data-chat]"); if (ch) { startChatWith(+ch.dataset.chat); return; }
  if (t.closest("#chat-btn")) { location.hash = me ? "#chat" : "#login"; if (!me) toast("채팅은 로그인 후 쓸 수 있어요."); return; }
  const rv = t.closest("[data-review]"); if (rv) { openReview(+rv.dataset.review); return; }
  if (t.id === "rclose" || t.id === "rmodal") { closeReview(); return; }
  const mt = t.closest("[data-metab]"); if (mt) { meTab = mt.dataset.metab; renderMe(); return; }
  const pr = t.closest("[data-preset]"); if (pr) { board = [...PRESETS[+pr.dataset.preset][1]]; saveBoard(); toast(`'${PRESETS[+pr.dataset.preset][0]}' 보드를 불러왔어요.`); return; }
  const ap = t.closest("[data-addpedal]"); if (ap) { if (board.length < MAX_BOARD) { board.push(ap.dataset.addpedal); saveBoard(); } return; }
  const mvb = t.closest("[data-mv]"); if (mvb) { const i = +mvb.dataset.mv, j = i + +mvb.dataset.dir; if (j >= 0 && j < board.length) { [board[i], board[j]] = [board[j], board[i]]; saveBoard(); } return; }
  const rs = t.closest("[data-rmslot]"); if (rs) { board.splice(+rs.dataset.rmslot, 1); saveBoard(); return; }
  if (t.id === "pb-sort") { board.sort((a, b) => pedalInfo(a).order - pedalInfo(b).order); saveBoard(); toast("드라이브 → 모듈레이션 → 딜레이 → 리버브 순으로 정렬했어요."); return; }
  if (t.id === "pb-clear") { board = []; saveBoard(); return; }
  const lb = t.closest("[data-loadboard]"); if (lb) { board = lb.dataset.loadboard.split(",").filter(pedalInfo).slice(0, MAX_BOARD); saveBoard(); location.hash = "#board"; toast("보드를 불러왔어요. 마음대로 고쳐 보세요."); return; }
  const bq = t.closest("[data-buyq]"); if (bq) { cat = "이펙터"; $("#q").value = bq.dataset.buyq; $("#onsale").checked = true; shown = 12; renderMarket(); return; }
  const fp = t.closest("[data-fillprice]"); if (fp) { $("#i-price").value = Number(fp.dataset.fillprice).toLocaleString("ko-KR"); return; }
  const gt = t.closest("[data-gimg]");
  if (gt) { const m = $("#g-main"); m.src = gt.dataset.gimg; m.alt = m.alt.replace(/\d+$/, gt.dataset.gi); document.querySelector(".g-bg").src = gt.dataset.gimg;
    document.querySelectorAll(".g-thumb").forEach(b => b.classList.toggle("on", b === gt)); return; }
  const rm = t.closest("[data-rmphoto]"); if (rm) { removePhoto(+rm.dataset.rmphoto); return; }
  const mv = t.closest("[data-firstphoto]"); if (mv) { makeFirst(+mv.dataset.firstphoto); return; }
  if (t.closest("#search-btn")) { location.hash = "#market"; setTimeout(() => $("#q").focus(), 60); return; }
  if (t.closest("#saved-btn")) { $("#saved-only").checked = true; shown = 12; location.hash = "#market"; renderMarket(); return; }
  if (t.id === "promo-x") { try { localStorage.setItem("noise-promo", TODAY); } catch(e){} $("#promo").hidden = true; return; }
  if (t.id === "promo-link") { $("#sort").value = "new"; $("#onsale").checked = true; renderMarket(); }
  if (t.id === "show-contact") { revealContact(); return; }
  const st = t.closest("[data-status]"); if (st) { changeStatus(st.dataset.status); return; }
  const card = t.closest(".card"); if (card) { openItem(+card.dataset.id); return; }
  if (t.id === "modal" || t.id === "close") closeItem();
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") { closeItem(); closeReview(); closeReport(); toggleBell(false); }
  if (e.key === "Enter" && e.target.classList.contains("card")) openItem(+e.target.dataset.id);
});
document.addEventListener("submit", e => {
  if (e.target.id === "signup-form") submitSignup(e);
  if (e.target.id === "login-form") submitLogin(e);
  if (e.target.id === "write") submitPost(e);
  if (e.target.id === "comment-form") submitComment(e);
  if (e.target.id === "sell-form") { if (editingId !== null) { e.preventDefault(); submitEdit(e); } else submitSell(e); }
  if (e.target.id === "report-form") submitReport(e);
  if (e.target.id === "edit-post") submitEditPost(e);
  if (e.target.id === "notice-form") submitNotice(e);
  if (e.target.id === "composer") sendMsg(e);
  if (e.target.id === "review-form") submitReview(e);
  if (e.target.id === "pb-share") shareBoard(e);
});
["#s-id","#s-nick","#s-pw","#s-pw2"].forEach(s => $(s).addEventListener("input", checkSignup));
$("#q").addEventListener("input", () => { shown = 12; renderMarket(); });
$("#sort").addEventListener("change", renderMarket);
$("#onsale").addEventListener("change", () => { shown = 12; renderMarket(); });
$("#mine").addEventListener("change", () => { shown = 12; renderMarket(); });
$("#saved-only").addEventListener("change", () => { shown = 12; renderMarket(); });
$("#i-price").addEventListener("input", e => { const d = e.target.value.replace(/[^0-9]/g, ""); e.target.value = d ? Number(d).toLocaleString("ko-KR") : ""; });
$("#pq").addEventListener("input", () => { page = 1; renderPosts(); });
document.addEventListener("change", e => {
  if (e.target.id !== "w-photos") return;
  for (const f of [...e.target.files]) { if (postPending.length >= MAX_POST_PHOTOS) { toast("사진은 4장까지 올릴 수 있어요."); break; } if (/^image\//.test(f.type)) postPending.push({ file:f, url:URL.createObjectURL(f) }); }
  e.target.value = ""; renderPostThumbs();
});
{ let ht; const run = () => { clearTimeout(ht); ht = setTimeout(priceHint, 250); }; $("#i-title").addEventListener("input", run); $("#i-cat").addEventListener("change", run); }

/* =========================================================
   추가 기능: 별점·판매자 프로필 / 1:1 채팅 / 마이페이지 / 페달보드 / 시세
   ========================================================= */
const starRow = (avg, size = "") => {
  const full = Math.round(avg * 2) / 2;
  return `<span class="stars ${size}" aria-label="별점 ${avg.toFixed(1)}점"><span class="s-bg">★★★★★</span><span class="s-fg" style="width:${(full / 5) * 100}%">★★★★★</span></span>`;
};
function sellerStats(name){
  const rs = reviews.filter(r => r.seller === name);
  const avg = rs.length ? rs.reduce((t, r) => t + r.rating, 0) / rs.length : 0;
  const items = market.filter(m => m.seller === name);
  return { rs, avg, count:rs.length, sold:items.filter(m => m.status === "판매완료").length, live:items.filter(m => m.status !== "판매완료"), items };
}
const sellerLink = name => `#seller-${encodeURIComponent(name)}`;
function reviewHTML(r){
  const l = market.find(m => m.id === r.listingId);
  return `<article class="review">${avatar(r.reviewer)}<div>
    <div class="by"><b>${esc(r.reviewer)}</b>${starRow(r.rating, "sm")}<span>${esc(r.date)}</span></div>
    <p>${esc(r.body)}</p>${l ? `<a class="r-item" href="#item-${l.id}">${esc(l.title)}</a>` : ""}</div></article>`;
}
function sellerBoxHTML(item){
  const st = sellerStats(item.seller);
  return `<a class="seller" href="${sellerLink(item.seller)}">${avatar(item.seller)}<div class="s-main"><b>${esc(item.seller)}</b>
    <span>${st.count ? `${starRow(st.avg, "sm")} ${st.avg.toFixed(1)} · 후기 ${num(st.count)}개 · ` : "아직 후기가 없어요 · "}거래 완료 ${num(st.sold)}건</span></div><span class="s-go" aria-hidden="true"></span></a>`;
}

/* ---------- 판매자 프로필 ---------- */
function renderSeller(name){
  const box = $("#seller-view");
  const st = sellerStats(name);
  if (!st.items.length && !st.count) { box.innerHTML = `<a class="back" href="#market">마켓으로 돌아가기</a><p class="empty">판매자를 찾을 수 없어요.</p>`; return; }
  const dist = [5,4,3,2,1].map(n => { const c = st.rs.filter(r => r.rating === n).length; return `<div class="dist-row"><span>${n}점</span><i><b style="width:${st.count ? c / st.count * 100 : 0}%"></b></i><em>${c}</em></div>`; }).join("");
  box.innerHTML = `<a class="back" href="#market">마켓으로 돌아가기</a>
    <header class="profile">
      <span class="avatar xl" style="background:${AV[[...name].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 0) % AV.length]}">${esc(name.slice(0,1))}</span>
      <div class="p-main"><h1>${esc(name)}</h1>
        <p class="sub">${st.count ? `${starRow(st.avg)} <b>${st.avg.toFixed(1)}</b> · 후기 ${num(st.count)}개` : "아직 받은 후기가 없어요"}</p></div>
      <dl class="p-stats"><div><dt>판매 중</dt><dd>${num(st.live.length)}</dd></div><div><dt>거래 완료</dt><dd>${num(st.sold)}</dd></div><div><dt>평점</dt><dd>${st.count ? st.avg.toFixed(1) : "-"}</dd></div></dl>
    </header>
    <section class="p-sec"><div class="head-row"><h2>판매 중인 매물</h2></div>
      ${st.live.length ? `<div class="grid">${st.live.map(cardHTML).join("")}</div>` : `<p class="empty">지금 판매 중인 매물이 없어요.</p>`}</section>
    <section class="p-sec two-col"><div><h2>받은 후기</h2><div class="dist">${dist}</div></div>
      <div class="reviews">${st.rs.map(reviewHTML).join("") || `<p class="empty">아직 받은 후기가 없어요.</p>`}</div></section>`;
}

/* ---------- 1:1 채팅 ---------- */
let convs = [], unread = {}, openConv = null, chatMsgs = [], chatTimer = null, rtChannel = null;
// 데모 모드에서 화면을 보여 주기 위한 예시 대화 (저장되지 않음)
const DEMO_CONVS = [
  { id:-1, listingId:1037, other:"카포장인", role:"buyer", last:"2026-11-30T21:10:00+09:00", msgs:[
    ["me","안녕하세요! Taylor 314ce 아직 판매 중인가요?","2026-11-30T20:58:00+09:00"],
    ["other","네 아직 있어요. 주말에 마포 합주실에서 시연 가능해요.","2026-11-30T21:02:00+09:00"],
    ["me","토요일 오후 3시 괜찮으세요?","2026-11-30T21:05:00+09:00"],
    ["other","좋아요. 케이스랑 보증서도 같이 가져갈게요.","2026-11-30T21:10:00+09:00"]] },
  { id:-2, listingId:1049, other:"싱글코일", role:"buyer", last:"2026-11-28T14:20:00+09:00", msgs:[
    ["me","디럭스 리버브 진공관 교체 이력 있나요?","2026-11-28T14:01:00+09:00"],
    ["other","작년에 파워관만 교체했어요. 영수증 있어요.","2026-11-28T14:20:00+09:00"]] }
];
const fmtTime = iso => { const d = new Date(iso); const k = kstDate(iso); const t = new Date(d.getTime() + 9*3600e3); const hm = `${String(t.getUTCHours()).padStart(2,"0")}:${String(t.getUTCMinutes()).padStart(2,"0")}`; return k === TODAY ? hm : `${k.slice(5)} ${hm}`; };
async function loadConvs(){
  if (DEMO) {
    if (me) {
      convs = LB.myConvs().map(c => { const iBuy = c.buyer_id === me.id; return { id:c.id, listingId:c.listing_id, role:iBuy ? "buyer" : "seller", other:iBuy ? LB.sellerName(c) : (lsUser(c.buyer_id) || {}).nickname || "탈퇴한 회원", last:c.last_at, listing:market.find(m => m.id === c.listing_id) }; });
      unread = {}; LB.myConvs().forEach(c => { const n = c.msgs.filter(m => m.sender !== me.id && !m.read).length; if (n) unread[c.id] = n; });
    } else { convs = []; unread = {}; }
  } else if (me) {
    try {
      const rows = must(await sb.from("conversations")
        .select("id,listing_id,buyer_id,seller_id,last_at,buyer:profiles!conversations_buyer_id_fkey(nickname),seller:profiles!conversations_seller_id_fkey(nickname)")
        .order("last_at", { ascending:false }));
      convs = rows.map(r => { const iBuy = r.buyer_id === me.id;
        return { id:r.id, listingId:r.listing_id, role:iBuy ? "buyer" : "seller", other:((iBuy ? r.seller : r.buyer) || {}).nickname || "탈퇴한 회원", last:r.last_at, listing:market.find(m => m.id === r.listing_id) }; });
      const un = must(await sb.from("messages").select("conversation_id").is("read_at", null).neq("sender_id", me.id));
      unread = {}; un.forEach(u => unread[u.conversation_id] = (unread[u.conversation_id] || 0) + 1);
    } catch(e){ convs = []; unread = {}; }
  } else { convs = []; unread = {}; }
  renderChatBadge();
}
function renderChatBadge(){
  const n = Object.values(unread).reduce((t, v) => t + v, 0), b = $("#chat-count");
  b.hidden = !n; b.textContent = n > 99 ? "99+" : n;
}
function convItemHTML(c){
  const l = c.listing, n = unread[c.id] || 0;
  return `<a class="conv ${openConv === c.id ? "on" : ""}" href="#chat-${c.id}">
    <span class="c-thumb">${l ? `<img src="${(l.photos && l.photos[0]) ? esc(l.photos[0]) : gearSrc(l)}" alt="">` : ""}</span>
    <span class="c-main"><b>${esc(c.other)}</b><span class="c-role">${c.role === "buyer" ? "판매자" : "구매자"}</span><span class="c-title">${l ? esc(l.title) : "삭제된 매물"}</span></span>
    <span class="c-side"><time>${esc(fmtTime(c.last))}</time>${n ? `<em>${n}</em>` : ""}</span></a>`;
}
async function renderChat(id){
  const box = $("#chat-view");
  if (!me) { box.innerHTML = `<div class="chat-empty"><p>채팅은 로그인한 회원만 쓸 수 있어요.</p><a class="btn primary" href="#login">로그인</a></div>`; return; }
  await loadConvs();
  openConv = id || (window.innerWidth > 960 && convs[0] ? convs[0].id : null);
  if (!convs.length) { box.innerHTML = `<div class="chat-empty"><p>아직 대화가 없어요. 마음에 드는 매물에서 '판매자와 채팅'을 눌러 보세요.</p><a class="btn primary" href="#market">매물 둘러보기</a></div>`; return; }
  box.classList.toggle("thread-open", !!id);
  box.innerHTML = `<aside class="conv-list">${convs.map(convItemHTML).join("")}</aside><section class="thread" id="thread"></section>`;
  if (openConv) await openThread(openConv);
  else $("#thread").innerHTML = `<div class="chat-empty"><p>왼쪽에서 대화를 고르세요.</p></div>`;
}
async function loadMsgs(cid){
  if (DEMO) return loadMsgsLocal(cid);
  const rows = must(await sb.from("messages").select("id,sender_id,body,created_at,read_at").eq("conversation_id", cid).order("created_at"));
  return rows.map(r => ({ id:r.id, mine:r.sender_id === me.id, body:r.body, at:r.created_at, read:!!r.read_at }));
}
async function openThread(cid){
  const c = convs.find(x => x.id === cid), th = $("#thread");
  if (!c) { th.innerHTML = `<div class="chat-empty"><p>대화를 찾을 수 없어요.</p></div>`; return; }
  const l = c.listing;
  const canReview = l && c.role === "buyer" && l.status === "판매완료" && !reviews.some(r => r.listingId === l.id && r.reviewerId === (me && me.id));
  th.innerHTML = `<header class="t-head">
      <a class="t-back" href="#chat" aria-label="대화 목록으로"></a>
      ${l ? `<a class="t-item" href="#item-${l.id}"><img src="${(l.photos && l.photos[0]) ? esc(l.photos[0]) : gearSrc(l)}" alt=""><span><b>${esc(l.title)}</b><span>${won(l.price)} · ${esc(l.status)}</span></span></a>` : `<span class="t-item"><b>삭제된 매물</b></span>`}
      <div class="t-other">${avatar(c.other)}<span>${esc(c.other)}</span></div>
      ${canReview ? `<button class="btn outline sm" type="button" data-review="${l.id}">후기 남기기</button>` : ""}
    </header>
    <div class="msgs" id="msgs" aria-live="polite"></div>
    <form class="composer" id="composer"><label class="sr" for="m-body">메시지</label><textarea id="m-body" rows="1" maxlength="1000" placeholder="메시지를 입력하세요"></textarea><button class="btn primary" type="submit" aria-label="보내기">보내기</button></form>`;
  chatMsgs = await loadMsgs(cid).catch(() => []);
  drawMsgs();
  if (!DEMO) { sb.rpc("mark_read", { p_conversation:cid }).then(() => { delete unread[cid]; renderChatBadge(); document.querySelectorAll(`.conv[href="#chat-${cid}"] em`).forEach(e => e.remove()); }); }
  else { LB.markRead(cid); delete unread[cid]; renderChatBadge(); document.querySelectorAll(`.conv[href="#chat-${cid}"] em`).forEach(e => e.remove()); }
  const ta = $("#m-body");
  ta.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); $("#composer").requestSubmit(); } });
  ta.addEventListener("input", () => { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 140) + "px"; });
  if (window.innerWidth > 960) ta.focus({ preventScroll:true });
  startChatSync(cid);
}
function drawMsgs(){
  const box = $("#msgs"); if (!box) return;
  let lastDay = "";
  box.innerHTML = chatMsgs.map(m => { const d = kstDate(m.at); const sep = d !== lastDay ? `<div class="day">${esc(d)}</div>` : ""; lastDay = d;
    return `${sep}<div class="msg-row ${m.mine ? "mine" : ""}"><div class="bubble">${esc(m.body).replace(/\n/g, "<br>")}</div><time>${m.mine && m.read ? "읽음 · " : ""}${esc(fmtTime(m.at).slice(-5))}</time></div>`; }).join("")
    || `<p class="chat-hint">첫 메시지를 보내 보세요. 거래 장소와 시간을 정할 때 이곳을 쓰면 편해요.</p>`;
  box.scrollTop = box.scrollHeight;
}
async function sendMsg(e){
  e.preventDefault();
  const ta = $("#m-body"), body = ta.value.trim();
  if (!body || !openConv) return;
  ta.value = ""; ta.style.height = "auto";
  if (DEMO) { try { LB.send(openConv, body); chatMsgs = loadMsgsLocal(openConv); drawMsgs(); } catch(err){ ta.value = body; toast(errText(err)); } return; }
  try {
    must(await sb.from("messages").insert({ conversation_id:openConv, sender_id:me.id, body }));
    chatMsgs = await loadMsgs(openConv); drawMsgs();
  } catch(err){ ta.value = body; toast(errText(err)); }
}
function stopChatSync(){ if (chatTimer) { clearInterval(chatTimer); chatTimer = null; } }
function startChatSync(cid){
  stopChatSync();
  if (DEMO) return;
  chatTimer = setInterval(async () => {
    if (!location.hash.startsWith("#chat")) return stopChatSync();
    const before = chatMsgs.length;
    try { chatMsgs = await loadMsgs(cid); } catch(e){ return; }
    if (chatMsgs.length !== before) { drawMsgs(); sb.rpc("mark_read", { p_conversation:cid }); }
  }, 5000);
}
function startRealtime(){
  if (!sb || !me || rtChannel) return;
  try {
    rtChannel = sb.channel("noise-msgs").on("postgres_changes", { event:"INSERT", schema:"public", table:"messages" }, async payload => {
      const m = payload.new; if (!m || m.sender_id === me.id) return;
      if (location.hash === `#chat-${m.conversation_id}`) { chatMsgs = await loadMsgs(m.conversation_id); drawMsgs(); sb.rpc("mark_read", { p_conversation:m.conversation_id }); }
      else { unread[m.conversation_id] = (unread[m.conversation_id] || 0) + 1; renderChatBadge(); toast("새 메시지가 왔어요."); }
    }).subscribe();
  } catch(e){ rtChannel = null; }
}
async function startChatWith(listingId){
  if (!me) { toast("채팅은 로그인 후 쓸 수 있어요."); location.hash = "#login"; return; }
  try { const cid = DEMO ? LB.startChat(listingId) : must(await sb.rpc("start_conversation", { p_listing:listingId })); location.hash = "#chat-" + cid; }
  catch(err){ toast(errText(err)); }
}
function chatButtonHTML(item){
  if (item.mine) return "";
  if (item.status === "판매완료") return "";
  if (item.sample && !DEMO) return `<button class="btn primary full lg" type="button" disabled>판매자와 채팅</button><p class="note tight">샘플 매물이라 채팅할 수 없어요.</p>`;
  return `<button class="btn primary full lg" type="button" data-chat="${item.id}">${ICON.chat}<span>판매자와 채팅</span></button>`;
}

/* ---------- 후기 남기기 ---------- */
let reviewListing = null;
function openReview(listingId){
  const l = market.find(m => m.id === listingId);
  reviewListing = listingId;
  $("#r-target").textContent = l ? `${l.seller} 님과의 거래 · ${l.title}` : "";
  $("#r-body").value = ""; $("#r-msg").textContent = ""; $("#r5").checked = true;
  $("#rmodal").classList.add("on"); $("#r-body").focus();
}
const closeReview = () => $("#rmodal").classList.remove("on");
async function submitReview(e){
  e.preventDefault();
  const rating = +document.querySelector('input[name="rate"]:checked').value, body = $("#r-body").value.trim(), msg = $("#r-msg");
  if (!body) return msg.textContent = "후기 내용을 입력해 주세요.";
  try {
    if (DEMO) LB.review(reviewListing, rating, body); else must(await sb.rpc("leave_review", { p_listing:reviewListing, p_rating:rating, p_body:body }));
    closeReview(); toast("후기를 남겼어요. 고마워요!");
    await loadData(); renderAll(); route();
  } catch(err){ msg.textContent = errText(err); }
}

/* ---------- 마이페이지 ---------- */
let meTab = "artists";
function renderMe(){
  const box = $("#me-view");
  if (!me) { box.innerHTML = `<div class="chat-empty"><p>마이페이지는 로그인 후 볼 수 있어요.</p><a class="btn primary" href="#login">로그인</a></div>`; return; }
  const mine = market.filter(m => m.mine), st = sellerStats(me.nickname);
  const myPosts = posts.filter(p => p.userId === me.id);
  const savedItems = market.filter(m => saved.includes(m.id));
  const favArtists = ARTISTS.filter(x => arFavs.has(x.id));
  const tabs = [["artists","즐겨찾기 기타리스트",favArtists.length],["items","내 매물",mine.length],["saved","찜한 매물",savedItems.length],["posts","내 글",myPosts.length],["reviews","받은 후기",st.count]];
  const body = meTab === "artists" ? (favArtists.length ? `<div class="ar-grid">${favArtists.map(arCardHTML).join("")}</div>` : `<div class="chat-empty"><p>아직 즐겨찾기한 기타리스트가 없어요.</p><a class="btn primary" href="#artists">기타리스트 둘러보기</a></div>`)
    : meTab === "items" ? (mine.length ? `<div class="grid">${mine.map(cardHTML).join("")}</div>` : `<div class="chat-empty"><p>아직 올린 매물이 없어요.</p><a class="btn primary" href="#sell">판매 글 쓰기</a></div>`)
    : meTab === "saved" ? (savedItems.length ? `<div class="grid">${savedItems.map(cardHTML).join("")}</div>` : `<p class="empty">찜한 매물이 없어요. 매물의 하트를 눌러 담아 보세요.</p>`)
    : meTab === "posts" ? (myPosts.length ? `<div class="list">${sortPosts(myPosts).map(rowHTML).join("")}</div>` : `<p class="empty">아직 쓴 글이 없어요.</p>`)
    : (st.count ? `<div class="reviews">${st.rs.map(reviewHTML).join("")}</div>` : `<p class="empty">아직 받은 후기가 없어요. 거래를 마친 구매자가 후기를 남길 수 있어요.</p>`);
  box.innerHTML = `<header class="profile">
      ${avatar(me.nickname).replace('class="avatar"', 'class="avatar xl"')}
      <div class="p-main"><h1>${esc(me.nickname)}</h1><p class="sub">@${esc(me.username)}${st.count ? ` · ${starRow(st.avg, "sm")} ${st.avg.toFixed(1)}` : ""}</p></div>
      <div class="p-actions"><a class="btn outline sm" href="#chat">${ICON.chat}<span>채팅${Object.keys(unread).length ? ` ${Object.values(unread).reduce((a,b)=>a+b,0)}` : ""}</span></a><a class="btn primary sm" href="#sell">판매 글 쓰기</a></div>
    </header>
    <div class="tabs me-tabs" role="tablist">${tabs.map(([k, l, n]) => `<button class="tab ${meTab === k ? "on" : ""}" data-metab="${k}" role="tab" aria-selected="${meTab === k}">${l} <span class="tab-n">${n}</span></button>`).join("")}</div>
    <div class="me-body">${body}</div>`;
}

/* ---------- 페달보드 빌더 ---------- */
const PEDALS = [
  { slug:"klon-ktr", name:"Klon KTR", type:"부스트", order:1 },
  { slug:"ts9", name:"Ibanez TS9", type:"오버드라이브", order:2 },
  { slug:"bd-2", name:"Boss BD-2", type:"오버드라이브", order:2 },
  { slug:"big-muff", name:"EHX Big Muff", type:"퍼즈", order:3 },
  { slug:"phase-90", name:"MXR Phase 90", type:"페이저", order:4 },
  { slug:"dd-3t", name:"Boss DD-3T", type:"딜레이", order:5 },
  { slug:"bigsky", name:"Strymon BigSky", type:"리버브", order:6 },
  { slug:"hx-stomp", name:"Line 6 HX Stomp", type:"멀티", order:7 }
];
const PRESETS = [["블루스", ["ts9","bd-2","dd-3t"]], ["앰비언트", ["big-muff","phase-90","dd-3t","bigsky"]], ["가벼운 합주", ["klon-ktr","hx-stomp"]]];
const MAX_BOARD = 8;
let board = store.get("noise-board", ["ts9","dd-3t","bigsky"]).filter(s => PEDALS.some(p => p.slug === s)).slice(0, MAX_BOARD);
const pedalInfo = slug => PEDALS.find(p => p.slug === slug);
function pedalMarket(slug){
  const ls = market.filter(m => m.category === "이펙터" && gearSlug(m) === slug);
  const prices = ls.map(m => m.price).sort((a, b) => a - b);
  return { all:ls, live:ls.filter(m => m.status !== "판매완료"), avg:prices.length ? Math.round(prices.reduce((a, b) => a + b, 0) / prices.length / 1000) * 1000 : 0 };
}
function saveBoard(){ store.set("noise-board", board); renderBoard(); }
function renderBoard(){
  $("#presets").innerHTML = `<span class="sub">추천 보드</span>` + PRESETS.map(([n], i) => `<button class="tab" type="button" data-preset="${i}">${esc(n)}</button>`).join("");
  const slots = board.map((s, i) => { const p = pedalInfo(s);
    return `<div class="slot" draggable="true" data-slot="${i}">
      <div class="slot-img"><img src="gear-${s}.webp" alt="${esc(p.name)}" draggable="false"></div>
      <span class="slot-n">${i + 1}</span>
      <div class="slot-name"><b>${esc(p.name)}</b><span>${esc(p.type)}</span></div>
      <div class="slot-ctl"><button type="button" data-mv="${i}" data-dir="-1" aria-label="${esc(p.name)} 앞으로" ${i === 0 ? "disabled" : ""}>‹</button><button type="button" data-rmslot="${i}" aria-label="${esc(p.name)} 빼기">×</button><button type="button" data-mv="${i}" data-dir="1" aria-label="${esc(p.name)} 뒤로" ${i === board.length - 1 ? "disabled" : ""}>›</button></div>
    </div>`; }).join(`<span class="cable" aria-hidden="true"></span>`);
  $("#pb").innerHTML = `<div class="pb-chain">
      <div class="pb-end"><img src="gear-generic-strat.webp" alt=""><span>기타</span></div><span class="cable" aria-hidden="true"></span>
      ${board.length ? slots : `<div class="slot empty-slot"><p>아래에서 이펙터를 골라 보드에 올려 보세요.</p></div>`}
      <span class="cable" aria-hidden="true"></span><div class="pb-end amp"><img src="gear-deluxe-reverb.webp" alt=""><span>앰프</span></div>
    </div>
    <div class="pb-tools"><span class="sub">${board.length} / ${MAX_BOARD}개 · 소리는 왼쪽에서 오른쪽으로 흘러요</span>
      <div><button class="btn outline sm" type="button" id="pb-sort" ${board.length < 2 ? "disabled" : ""}>추천 순서로 정렬</button><button class="btn outline sm" type="button" id="pb-clear" ${board.length ? "" : "disabled"}>비우기</button></div></div>`;
  let total = 0, missing = 0;
  const rows = board.map(s => { const p = pedalInfo(s), pm = pedalMarket(s); if (pm.avg) total += pm.avg; else missing++;
    return `<li><img src="gear-${s}.webp" alt=""><span class="ps-name"><b>${esc(p.name)}</b><span>${esc(p.type)}</span></span><span class="ps-price">${pm.avg ? won(pm.avg) : "시세 없음"}</span>${pm.live.length ? `<a class="ps-buy" href="#market" data-buyq="${esc(p.name.split(" ").slice(-1)[0])}">매물 ${pm.live.length}</a>` : `<span class="ps-buy off">매물 없음</span>`}</li>`; }).join("");
  $("#pb-summary").innerHTML = `<h3>이 보드, 중고로 맞추면</h3>
    <div class="ps-total">${board.length ? won(total) : "0<small>원</small>"}</div>
    <p class="sub">NOISE 매물 평균 가격 기준${missing ? `, 시세 없는 ${missing}개 제외` : ""}</p>
    <ul class="ps-list">${rows || `<li class="ps-empty">보드가 비어 있어요.</li>`}</ul>`;
  $("#palette").innerHTML = PEDALS.map(p => { const pm = pedalMarket(p.slug), on = board.includes(p.slug);
    return `<button class="pedal-card ${on ? "on" : ""}" type="button" data-addpedal="${p.slug}" ${board.length >= MAX_BOARD ? "disabled" : ""}>
      <span class="pc-img"><img src="gear-${p.slug}.webp" alt=""></span>
      <span class="pc-type">${esc(p.type)}</span><b>${esc(p.name)}</b>
      <span class="pc-meta">${pm.avg ? `시세 ${won(pm.avg)}` : "시세 없음"}</span>
      <span class="pc-add">${on ? "보드에 있음 · 한 번 더 추가" : "보드에 추가"}</span></button>`; }).join("");
}
function boardMini(list, withLoad){
  return `<div class="board-mini"><div class="bm-chain">${list.filter(pedalInfo).map(s => `<figure><img src="gear-${s}.webp" alt="${esc(pedalInfo(s).name)}"><figcaption>${esc(pedalInfo(s).name)}</figcaption></figure>`).join(`<span class="cable" aria-hidden="true"></span>`)}</div>
    ${withLoad ? `<button class="btn outline sm" type="button" data-loadboard="${esc(list.join(","))}">이 보드 불러와서 고쳐 보기</button>` : ""}</div>`;
}
let dragFrom = null;
{
  const pb = $("#pb");
  pb.addEventListener("dragstart", e => { const s = e.target.closest("[data-slot]"); if (!s) return; dragFrom = +s.dataset.slot; s.classList.add("dragging"); e.dataTransfer.effectAllowed = "move"; try { e.dataTransfer.setData("text/plain", String(dragFrom)); } catch(_){} });
  pb.addEventListener("dragend", e => { document.querySelectorAll(".slot.dragging,.slot.over").forEach(x => x.classList.remove("dragging", "over")); });
  pb.addEventListener("dragover", e => { const s = e.target.closest("[data-slot]"); if (!s || dragFrom === null) return; e.preventDefault(); document.querySelectorAll(".slot.over").forEach(x => x.classList.remove("over")); s.classList.add("over"); });
  pb.addEventListener("drop", e => { const s = e.target.closest("[data-slot]"); if (!s || dragFrom === null) return; e.preventDefault(); const to = +s.dataset.slot; const [p] = board.splice(dragFrom, 1); board.splice(to, 0, p); dragFrom = null; saveBoard(); });
}
async function shareBoard(e){
  e.preventDefault();
  const msg = $("#pb-msg"), title = $("#pb-title").value.trim(), body = $("#pb-body").value.trim();
  if (!board.length) return msg.textContent = "보드에 이펙터를 하나 이상 올려 주세요.";
  if (!title || !body) return msg.textContent = "제목과 설명을 입력해 주세요.";
  if (!me) { msg.textContent = ""; toast("공유하려면 로그인이 필요해요."); location.hash = "#login"; return; }
  try {
    const r = DEMO ? { id:await LB.createPost({ cat:"페달보드", title, body }, [], [...board]) } : must(await sb.from("posts").insert({ user_id:me.id, cat:"페달보드", title, body, board }).select("id").single());
    e.target.reset(); toast("페달보드를 공유했어요."); await loadData(); renderAll(); location.hash = "#post-" + r.id;
  } catch(err){ msg.textContent = errText(err); }
}

/* ---------- 시세 그래프 ---------- */
function priceSeries(item){
  return market.filter(m => m.title === item.title && m.category === item.category)
    .map(m => ({ id:m.id, t:Date.parse(m.date.replace(/\./g, "-")), price:m.price, sold:m.status === "판매완료", date:m.date }))
    .sort((a, b) => a.t - b.t);
}
function priceStatsHTML(item){
  const pts = priceSeries(item);
  if (pts.length < 2) return `<section class="pricebox"><h2>시세</h2><p class="sub">같은 모델 거래가 아직 적어서 시세를 보여 주기 어려워요.</p></section>`;
  const ps = pts.map(p => p.price), avg = Math.round(ps.reduce((a, b) => a + b, 0) / ps.length / 1000) * 1000;
  const diff = Math.round((item.price - avg) / avg * 100);
  const verdict = Math.abs(diff) < 3 ? "평균 시세와 비슷한 가격이에요." : diff < 0 ? `평균 시세보다 <b class="good">${-diff}% 저렴</b>해요.` : `평균 시세보다 <b class="warn">${diff}% 비싸요</b>.`;
  return `<section class="pricebox" data-chart="${item.id}">
    <div class="head-row"><div><h2>${esc(item.title)} 시세</h2><p class="sub">NOISE에 올라온 같은 모델 ${pts.length}건 · ${verdict}</p></div></div>
    <dl class="pstats"><div><dt>최저</dt><dd>${won(Math.min(...ps))}</dd></div><div><dt>평균</dt><dd>${won(avg)}</dd></div><div><dt>최고</dt><dd>${won(Math.max(...ps))}</dd></div><div><dt>거래 완료</dt><dd>${pts.filter(p => p.sold).length}건</dd></div></dl>
    <div class="fig" id="pchart"><svg role="img" aria-label="${esc(item.title)} 가격 변화 그래프"></svg></div>
    <p class="legend"><span class="lgd sold"></span>거래 완료 <span class="lgd live"></span>판매 중·예약중 <span class="lgd cur"></span>이 매물 <span class="lgd avg"></span>평균</p>
  </section>`;
}
let chartObs = null;
function drawPriceChart(item){
  const fig = $("#pchart"); if (!fig) return;
  const svg = fig.querySelector("svg"), pts = priceSeries(item);
  const draw = () => {
    const W = fig.clientWidth, H = fig.clientHeight; if (!W) return;
    const pad = { l:W < 520 ? 52 : 70, r:16, t:16, b:30 };
    const ps = pts.map(p => p.price), lo = Math.min(...ps), hi = Math.max(...ps), span = (hi - lo) || hi * .2;
    const y0 = lo - span * .25, y1 = hi + span * .25;
    const t0 = pts[0].t, t1 = pts[pts.length - 1].t, ts = (t1 - t0) || 864e5;
    const X = t => pad.l + (t - t0) / ts * (W - pad.l - pad.r), Y = v => pad.t + (1 - (v - y0) / (y1 - y0)) * (H - pad.t - pad.b);
    const avg = ps.reduce((a, b) => a + b, 0) / ps.length;
    const ticks = [0, .5, 1].map(k => y0 + (y1 - y0) * (.15 + k * .7));
    const fmtK = v => v >= 10000 ? `${Math.round(v / 10000)}만` : num(v);
    const line = pts.map((p, i) => `${i ? "L" : "M"}${X(p.t).toFixed(1)} ${Y(p.price).toFixed(1)}`).join(" ");
    const area = `${line} L${X(pts[pts.length-1].t).toFixed(1)} ${H - pad.b} L${X(pts[0].t).toFixed(1)} ${H - pad.b} Z`;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = `<defs><linearGradient id="pa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".14"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
      ${ticks.map(v => `<line x1="${pad.l}" x2="${W - pad.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="#222"/><text x="${pad.l - 10}" y="${Y(v) + 4}" text-anchor="end" fill="#777" font-size="12">${fmtK(v)}원</text>`).join("")}
      <text x="${pad.l}" y="${H - 8}" fill="#777" font-size="12">${esc(pts[0].date)}</text><text x="${W - pad.r}" y="${H - 8}" text-anchor="end" fill="#777" font-size="12">${esc(pts[pts.length - 1].date)}</text>
      <path d="${area}" fill="url(#pa)"/><path d="${line}" fill="none" stroke="#bbb" stroke-width="1.5"/>
      <line x1="${pad.l}" x2="${W - pad.r}" y1="${Y(avg)}" y2="${Y(avg)}" stroke="#f2b84b" stroke-dasharray="5 5" stroke-width="1.4"/>
      ${pts.map(p => p.id === item.id
        ? `<circle cx="${X(p.t)}" cy="${Y(p.price)}" r="11" fill="#ff5a36" opacity=".25"/><circle cx="${X(p.t)}" cy="${Y(p.price)}" r="6.5" fill="#ff5a36" stroke="#000" stroke-width="2"/>`
        : `<circle cx="${X(p.t)}" cy="${Y(p.price)}" r="5" fill="${p.sold ? "#fff" : "#000"}" stroke="#fff" stroke-width="2"><title>${esc(p.date)} ${num(p.price)}원 ${p.sold ? "거래 완료" : "판매 중"}</title></circle>`).join("")}`;
  };
  if (chartObs) chartObs.disconnect();
  chartObs = new ResizeObserver(draw); chartObs.observe(fig); draw();
}
// 판매 글 쓰기: 비슷한 매물 시세로 가격 추천
function priceHint(){
  const box = $("#price-hint"), title = $("#i-title").value.trim(), cat = $("#i-cat").value;
  if (title.length < 2) { box.hidden = true; return; }
  const probe = { title, category:cat, kind:{ "베이스":"bass", "어쿠스틱":"acoustic", "앰프":"amp", "이펙터":"pedal" }[cat] || "strat" };
  const slug = gearSlug(probe);
  let ls = market.filter(m => m.title.toLowerCase() === title.toLowerCase());
  if (!ls.length && !slug.startsWith("generic")) ls = market.filter(m => gearSlug(m) === slug && (!cat || m.category === cat));
  if (!ls.length) { box.hidden = true; return; }
  const ps = ls.map(m => m.price), avg = Math.round(ps.reduce((a, b) => a + b, 0) / ps.length / 10000) * 10000;
  box.hidden = false;
  box.innerHTML = `<span>비슷한 매물 ${ls.length}건 · ${num(Math.min(...ps))}~${num(Math.max(...ps))}원</span><button type="button" data-fillprice="${avg}">평균 ${num(avg)}원으로 채우기</button>`;
}

/* =========================================================
   추가 기능 2: 알림 센터 / 찜 동기화 / 매물 수정·끌올·삭제 /
               좋아요·글 사진·수정·채택 / 신고·관리자
   ========================================================= */
// 두 번 눌러야 실행되는 버튼 (confirm 창 대신)
function armed(btn, label){
  if (btn.dataset.armed) return true;
  btn.dataset.armed = "1"; const old = btn.innerHTML; btn.innerHTML = label; btn.classList.add("danger");
  setTimeout(() => { if (btn.isConnected) { delete btn.dataset.armed; btn.innerHTML = old; btn.classList.remove("danger"); } }, 3500);
  return false;
}

/* ---------- 찜: 로그인하면 서버와 동기화 ---------- */
async function syncSaves(){
  if (DEMO && me) { saved = [...new Set([...(LS.saves[me.id] || []), ...saved.filter(id => market.some(m => m.id === id))])]; LB.setSaves(saved); store.set("noise-saved", saved); renderSaved(); return; }
  if (!sb || !me) return;
  try {
    const rows = must(await sb.from("saves").select("listing_id"));
    const server = rows.map(r => r.listing_id), local = saved.filter(id => !server.includes(id) && market.some(m => m.id === id));
    if (local.length) await sb.from("saves").insert(local.map(listing_id => ({ user_id:me.id, listing_id })));
    saved = [...new Set([...server, ...local])]; store.set("noise-saved", saved); renderSaved();
  } catch(e){}
}
function toggleSave(id){
  const on = !saved.includes(id);
  saved = on ? [...saved, id] : saved.filter(x => x !== id);
  store.set("noise-saved", saved);
  if (DEMO && me) LB.setSaves(saved);
  if (sb && me) (on ? sb.from("saves").insert({ user_id:me.id, listing_id:id }) : sb.from("saves").delete().eq("user_id", me.id).eq("listing_id", id)).then(() => {});
  return on;
}

/* ---------- 알림 센터 ---------- */
let notes = [], noteTimer = null, noteChannel = null;
const NOTE_ICON = { price:"↓", sold:"✓", comment:"💬", review:"★", chat:"✉", answer:"✔", report:"!", notice:"i" };
const DEMO_NOTES = [
  { id:-1, kind:"price", title:"찜한 매물 가격이 내려갔어요", body:"Fender '65 Deluxe Reverb 22W · 1,590,000원 → 1,490,000원", link:"#item-1049", at:"2026-12-01T09:12:00+09:00", read:false },
  { id:-2, kind:"comment", title:"내 글에 댓글이 달렸어요", body:"TS9 앞에 컴프 두는 게 맞을까요? · 앰프 먼저 바꾸시는 게 체감이 큽니다.", link:"#community", at:"2026-11-30T22:40:00+09:00", read:false },
  { id:-3, kind:"answer", title:"내 답변이 채택됐어요", body:"합주 때 제 소리만 묻혀요", link:"#community", at:"2026-11-29T18:02:00+09:00", read:true },
  { id:-4, kind:"sold", title:"찜한 매물이 판매완료됐어요", body:"Klon KTR", link:"#market", at:"2026-11-27T11:30:00+09:00", read:true }
];
async function loadNotes(){
  if (DEMO) notes = me ? (LS.notes[me.id] || []).map(n => ({ ...n })) : [];
  else if (me) {
    try { notes = must(await sb.from("notifications").select("id,kind,title,body,link,read_at,created_at").order("created_at", { ascending:false }).limit(40))
      .map(n => ({ id:n.id, kind:n.kind, title:n.title, body:n.body, link:n.link, at:n.created_at, read:!!n.read_at })); } catch(e){ notes = []; }
  } else notes = [];
  renderBellCount();
}
function renderBellCount(){
  const n = notes.filter(x => !x.read).length, b = $("#bell-count");
  b.hidden = !n; b.textContent = n > 99 ? "99+" : n;
}
function renderBellPanel(){
  const p = $("#bell-panel");
  p.innerHTML = `<div class="bp-head"><b>알림</b></div>` +
    (!me ? `<p class="bp-empty">로그인하면 찜한 매물 가격 내림, 내 글의 댓글, 새 채팅을 알려 드려요.<br><a class="more" href="#login">로그인</a></p>`
    : notes.length ? `<ul class="bp-list">${notes.map(n => `<li class="${n.read ? "" : "new"}"><a href="${n.link && /^#[\w-]+$/.test(n.link) ? esc(n.link) : "#me"}" data-note="${n.id}">
        <span class="bp-ic k-${esc(n.kind)}" aria-hidden="true">${NOTE_ICON[n.kind] || "•"}</span>
        <span class="bp-main"><b>${esc(n.title)}</b>${n.body ? `<span>${esc(n.body)}</span>` : ""}<time>${esc(fmtTime(n.at))}</time></span></a></li>`).join("")}</ul>`
    : `<p class="bp-empty">새 알림이 없어요.</p>`);
}
async function toggleBell(force){
  const p = $("#bell-panel"), btn = $("#bell-btn");
  const open = force !== undefined ? force : p.hidden;
  p.hidden = !open; btn.setAttribute("aria-expanded", open);
  if (!open) return;
  renderBellPanel();
  if (notes.some(n => !n.read)) {
    if (DEMO) { notes.forEach(n => n.read = true); (LS.notes[me.id] || []).forEach(n => n.read = true); lsSave(); }
    else if (me) { sb.rpc("mark_notifications_read").then(() => {}); notes.forEach(n => n.read = true); }
    setTimeout(renderBellCount, 600);
  }
}
function startNotes(){
  if (noteTimer) clearInterval(noteTimer);
  if (!sb || !me) return;
  noteTimer = setInterval(loadNotes, 60000);
  if (!noteChannel) try {
    noteChannel = sb.channel("noise-notes").on("postgres_changes", { event:"INSERT", schema:"public", table:"notifications", filter:`user_id=eq.${me.id}` }, async payload => {
      await loadNotes(); if (payload.new && payload.new.kind !== "chat") toast(payload.new.title);
    }).subscribe();
  } catch(e){ noteChannel = null; }
}
document.addEventListener("click", e => {
  const p = $("#bell-panel");
  if (p.hidden) return;
  if (!e.target.closest(".bell-wrap") || e.target.closest("[data-note]")) toggleBell(false);
});

/* ---------- 매물 수정·끌어올리기·삭제 ---------- */
let editingId = null;
function ownerToolsHTML(item){
  if (!item.mine) return "";
  const bumpAt = item.bumpedAt ? Date.parse(item.bumpedAt) : DEMO ? 0 : Date.parse(item.createdAt);
  const left = bumpAt + 864e5 - Date.now();
  const canBump = item.status !== "판매완료" && left <= 0;
  return `<div class="owner-tools">
    <a class="btn outline sm" href="#edit-${item.id}">수정</a>
    <button class="btn outline sm" type="button" data-bump="${item.id}" ${canBump ? "" : "disabled"} title="${canBump ? "목록 맨 위로 올려요" : item.status === "판매완료" ? "판매완료된 매물" : `${Math.ceil(left / 3600e3)}시간 뒤에 가능`}">끌어올리기${canBump ? "" : ` · ${item.status === "판매완료" ? "불가" : Math.ceil(left / 3600e3) + "시간 뒤"}`}</button>
    <button class="btn outline sm" type="button" data-delitem="${item.id}">삭제</button></div>`;
}
function openEdit(id){
  const item = market.find(m => m.id === id);
  if (!item || !item.mine) { toast("본인 매물만 수정할 수 있어요."); location.hash = "#item-" + id; return false; }
  editingId = id;
  $("#sell-title").textContent = "판매 글 수정";
  $("#sell-submit").textContent = "수정 내용 저장";
  $("#sell-back").href = "#item-" + id; $("#sell-back").textContent = "상품 페이지로 돌아가기";
  $("#contact-box").hidden = true; $("#photo-field").hidden = true;
  $("#i-cat").value = item.category; $("#i-cat").disabled = true;
  $("#i-cond").value = item.condition; $("#i-title").value = item.title;
  $("#i-price").value = item.price.toLocaleString("ko-KR"); $("#i-region").value = item.region; $("#i-content").value = item.content;
  $("#sell-msg").textContent = item.price ? "가격을 내리면 찜한 사람들에게 알림이 가고, 목록에 '가격 내림'이 표시돼요." : "";
  $("#sell-msg").classList.add("info");
  return true;
}
function resetSellForm(){
  if (editingId === null) return;
  editingId = null; $("#sell-form").reset();
  $("#sell-title").textContent = "판매 글 쓰기"; $("#sell-submit").textContent = "판매 글 등록";
  $("#sell-back").href = "#market"; $("#sell-back").textContent = "마켓으로 돌아가기";
  $("#contact-box").hidden = false; $("#photo-field").hidden = false; $("#i-cat").disabled = false;
  $("#sell-msg").textContent = ""; $("#sell-msg").classList.remove("info");
}
async function submitEdit(e){
  const msg = $("#sell-msg"); msg.classList.remove("info");
  const d = { title:$("#i-title").value.trim(), price:Number($("#i-price").value.replace(/[^0-9]/g, "")), condition:$("#i-cond").value, region:$("#i-region").value.trim(), content:$("#i-content").value.trim() };
  if (!d.title) return msg.textContent = "상품명을 입력해 주세요.";
  if (!(d.price >= 1000)) return msg.textContent = "가격을 1,000원 이상으로 입력해 주세요.";
  if (!d.region || !d.content) return msg.textContent = "거래 지역과 상품 설명을 입력해 주세요.";
  const id = editingId, before = market.find(m => m.id === id);
  try {
    if (DEMO) LB.updateListing(id, d); else must(await sb.rpc("update_listing", { p_listing:id, p_title:d.title, p_price:d.price, p_condition:d.condition, p_region:d.region, p_content:d.content }));
    await loadData(); renderAll(); resetSellForm();
    toast(before && d.price < before.price ? "가격을 내렸어요. 찜한 사람들에게 알림이 갔어요." : "수정했어요.");
    location.hash = "#item-" + id;
  } catch(err){ msg.textContent = errText(err); }
}
async function bumpItem(id){
  try { if (DEMO) LB.bump(id); else must(await sb.rpc("bump_listing", { p_listing:id })); await loadData(); renderAll(); renderItem(id); toast("끌어올렸어요. 마켓 최신순 맨 위에 보여요."); }
  catch(err){ toast(errText(err)); }
}
async function deleteItem(btn, id){
  if (!armed(btn, "한 번 더 누르면 삭제")) return;
  try {
    const item = market.find(m => m.id === id);
    if (DEMO) LB.deleteListing(id); else must(await sb.from("listings").delete().eq("id", id).select("id"));
    if (sb && item && item.photoPaths && item.photoPaths.length) sb.storage.from(BUCKET).remove(item.photoPaths);
    await loadData(); renderAll(); toast("매물을 삭제했어요."); location.hash = me && me.isAdmin && !(item && item.mine) ? "#admin" : "#me";
  } catch(err){ toast(errText(err)); }
}

/* ---------- 커뮤니티: 좋아요 ---------- */
let myPostLikes = new Set(), myCommentLikes = new Set();
async function loadMyLikes(){
  await loadArtistMeta();
  if (DEMO && me) { myPostLikes = LB.myLikes("post"); myCommentLikes = LB.myLikes("comment"); return; }
  if (!sb || !me) { myPostLikes = new Set(); myCommentLikes = new Set(); return; }
  try {
    myPostLikes = new Set(must(await sb.from("post_likes").select("post_id").eq("user_id", me.id)).map(r => r.post_id));
    myCommentLikes = new Set(must(await sb.from("comment_likes").select("comment_id").eq("user_id", me.id)).map(r => r.comment_id));
  } catch(e){}
}
async function toggleLike(kind, id, btn){
  if (!me) { toast("좋아요는 로그인 후 누를 수 있어요."); return; }
  const set = kind === "post" ? myPostLikes : myCommentLikes, table = kind === "post" ? "post_likes" : "comment_likes", col = kind === "post" ? "post_id" : "comment_id";
  const on = !set.has(id);
  on ? set.add(id) : set.delete(id);
  btn.classList.toggle("on", on); const n = btn.querySelector("span"); n.textContent = Math.max(0, (+n.textContent || 0) + (on ? 1 : -1));
  if (DEMO) { LB.toggleLike(kind, id); return; }
  try { must(on ? await sb.from(table).insert({ user_id:me.id, [col]:id }) : await sb.from(table).delete().eq("user_id", me.id).eq(col, id)); }
  catch(err){ on ? set.delete(id) : set.add(id); toast(errText(err)); }
}

/* ---------- 커뮤니티: 글 사진 ---------- */
let postPending = [];
const MAX_POST_PHOTOS = 4;
function renderPostThumbs(){
  const box = $("#w-thumbs"); if (!box) return;
  box.innerHTML = postPending.map((p, i) => `<div class="thumb sm"><img src="${p.url}" alt="첨부 사진 ${i+1}"><button type="button" class="t-x" data-rmpost="${i}" aria-label="사진 ${i+1} 빼기">×</button></div>`).join("") +
    (postPending.length < MAX_POST_PHOTOS ? `<label class="drop sm" for="w-photos"><b>+ 사진</b><span>${postPending.length}/${MAX_POST_PHOTOS}</span></label>` : "");
}
async function uploadPostPhotos(){
  const paths = [];
  for (const p of postPending) {
    const { blob, ext, type } = await shrink(p.file);
    const id = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + paths.length).replace(/[^A-Za-z0-9_-]/g, "");
    const path = `${me.id}/${id}.${ext}`;
    const r = await sb.storage.from(BUCKET).upload(path, blob, { contentType:type, upsert:false, cacheControl:"31536000" });
    if (r.error) { if (paths.length) sb.storage.from(BUCKET).remove(paths); throw r.error; }
    paths.push(path);
  }
  return paths;
}

/* ---------- 커뮤니티: 글 수정·삭제, 댓글 삭제, 답변 채택 ---------- */
function postToolsHTML(p){
  const mine = me && p.userId === me.id, admin = me && me.isAdmin;
  if (!mine && !admin) return me ? `<button class="link-btn" type="button" data-report="post:${p.id}">신고</button>` : "";
  return `<div class="post-tools">${mine ? `<button class="link-btn" type="button" data-editpost="${p.id}">수정</button>` : ""}<button class="link-btn" type="button" data-delpost="${p.id}">삭제</button>${!mine ? `<button class="link-btn" type="button" data-report="post:${p.id}">신고</button>` : ""}</div>`;
}
function editPostForm(p){
  const art = document.querySelector(".article"); if (!art) return;
  const cats = writeCats.concat(me && me.isAdmin ? ["공지"] : []);
  art.innerHTML = `<form id="edit-post" class="edit-post"><h2>글 수정</h2>
    <label for="ep-cat">말머리</label><select id="ep-cat">${cats.map(c => `<option ${c === p.cat ? "selected" : ""}>${c}</option>`).join("")}</select>
    <label for="ep-title">제목</label><input id="ep-title" maxlength="60" value="${esc(p.title)}">
    <label for="ep-body">내용</label><textarea id="ep-body" maxlength="2000">${esc(p.body)}</textarea>
    <p class="msg" id="ep-msg" role="alert"></p>
    <div class="row-btns"><button class="btn primary" type="submit">저장</button><button class="btn outline" type="button" data-canceledit="1">취소</button></div></form>`;
}
async function submitEditPost(e){
  e.preventDefault();
  const msg = $("#ep-msg"), d = { cat:$("#ep-cat").value, title:$("#ep-title").value.trim(), body:$("#ep-body").value.trim() };
  if (!d.title || !d.body) return msg.textContent = "제목과 내용을 입력해 주세요.";
  try { if (DEMO) LB.updatePost(currentPost.id, d); else must(await sb.rpc("update_post", { p_post:currentPost.id, p_cat:d.cat, p_title:d.title, p_body:d.body })); toast("글을 수정했어요."); await loadData(); renderAll(); showPost(currentPost.id); }
  catch(err){ msg.textContent = errText(err); }
}
async function deletePost(btn, id){
  if (!armed(btn, "한 번 더 누르면 삭제")) return;
  try {
    const p = posts.find(x => x.id === id);
    if (DEMO) LB.deletePost(id); else must(await sb.from("posts").delete().eq("id", id).select("id"));
    if (sb && p && p.photoPaths && p.photoPaths.length && p.userId === (me && me.id)) sb.storage.from(BUCKET).remove(p.photoPaths);
    await loadData(); renderAll(); toast("글을 삭제했어요."); location.hash = "#community";
  } catch(err){ toast(errText(err)); }
}
async function deleteComment(btn, id){
  if (!armed(btn, "삭제할까요?")) return;
  try { if (DEMO) LB.deleteComment(id); else must(await sb.from("comments").delete().eq("id", id).select("id")); toast("댓글을 삭제했어요."); await loadData(); showPost(currentPost.id); }
  catch(err){ toast(errText(err)); }
}
async function acceptAnswer(cid){
  try { if (DEMO) LB.accept(currentPost.id, cid); else must(await sb.rpc("accept_answer", { p_post:currentPost.id, p_comment:cid })); toast("답변을 채택했어요. 답변한 분에게 알림이 갔어요."); await loadData(); renderAll(); showPost(currentPost.id); }
  catch(err){ toast(errText(err)); }
}

/* ---------- 신고 ---------- */
let reportTarget = null;
const REPORT_NAME = { listing:"매물", post:"글", comment:"댓글" };
function openReport(spec){
  if (!me) { toast("신고는 로그인 후 할 수 있어요."); location.hash = "#login"; return; }
  const [type, id] = spec.split(":"); reportTarget = { type, id:Number(id) };
  const name = type === "listing" ? (market.find(m => m.id === +id) || {}).title : type === "post" ? (posts.find(p => p.id === +id) || currentPost || {}).title : "댓글";
  $("#rep-target").textContent = `${REPORT_NAME[type]} · ${name || ""}`;
  $("#rep-detail").value = ""; $("#rep-msg").textContent = ""; document.querySelector('input[name="rep"]').checked = true;
  $("#repmodal").classList.add("on");
}
const closeReport = () => $("#repmodal").classList.remove("on");
async function submitReport(e){
  e.preventDefault();
  const msg = $("#rep-msg"), reason = document.querySelector('input[name="rep"]:checked').value, detail = $("#rep-detail").value.trim();
  try {
    if (DEMO) LB.report(reportTarget.type, reportTarget.id, reason, detail || null); else must(await sb.from("reports").insert({ reporter_id:me.id, target_type:reportTarget.type, target_id:reportTarget.id, reason, detail:detail || null }));
    closeReport(); toast("신고를 접수했어요. 운영자가 확인할게요.");
  } catch(err){ msg.textContent = /duplicate|unique/i.test(err.message || "") ? "이미 신고한 내용이에요." : errText(err); }
}

/* ---------- 관리자 페이지 ---------- */
let adminTab = "reports", adminReports = [];
const DEMO_REPORTS = [
  { id:-1, target_type:"listing", target_id:1066, reason:"허위 매물", detail:"같은 사진으로 다른 지역에도 올라와 있어요.", status:"접수", created_at:"2026-11-30T19:20:00+09:00", reporter:"블루노트", targetTitle:"Boss Katana-50 MkII" },
  { id:-2, target_type:"post", target_id:30, reason:"광고·도배", detail:"", status:"접수", created_at:"2026-11-29T13:05:00+09:00", reporter:"픽가드", targetTitle:"커뮤니티 글" },
  { id:-3, target_type:"comment", target_id:0, reason:"욕설·비방", detail:"다른 회원을 비하하는 댓글이에요.", status:"처리완료", created_at:"2026-11-25T09:44:00+09:00", reporter:"톤헌터", targetTitle:"댓글" }
];
async function loadAdminReports(){
  if (DEMO) {
    const allComments = LS.posts.flatMap(p => p.comments.map(c => ({ ...c, post_id:p.id })));
    adminReports = LS.reports.map(r => { const c = r.target_type === "comment" ? allComments.find(x => x.id === r.target_id) : null;
      return { ...r, targetTitle:r.target_type === "listing" ? (market.find(m => m.id === r.target_id) || {}).title : r.target_type === "post" ? (posts.find(p => p.id === r.target_id) || {}).title : c && c.body, postId:c ? c.post_id : null }; });
    return;
  }
  try {
    const rows = must(await sb.from("reports").select("id,target_type,target_id,reason,detail,status,created_at,reporter:profiles!reports_reporter_id_fkey(nickname)").order("created_at", { ascending:false }).limit(100));
    const cids = rows.filter(r => r.target_type === "comment").map(r => r.target_id);
    let cmap = {};
    if (cids.length) { const cs = must(await sb.from("comments").select("id,body,post_id").in("id", cids)); cs.forEach(c => cmap[c.id] = c); }
    adminReports = rows.map(r => ({ ...r, reporter:(r.reporter || {}).nickname || "탈퇴한 회원",
      targetTitle:r.target_type === "listing" ? (market.find(m => m.id === r.target_id) || {}).title : r.target_type === "post" ? (posts.find(p => p.id === r.target_id) || {}).title : (cmap[r.target_id] || {}).body,
      postId:r.target_type === "comment" ? (cmap[r.target_id] || {}).post_id : null }));
  } catch(e){ adminReports = []; toast(errText(e)); }
}
async function renderAdmin(){
  const box = $("#admin-view");
  if (!(me && me.isAdmin)) { box.innerHTML = `<div class="chat-empty"><p>운영자만 볼 수 있는 페이지예요.</p><a class="btn primary" href="#home">홈으로</a></div>`; return; }
  await loadAdminReports();
  const pending = adminReports.filter(r => r.status === "접수");
  const samples = market.filter(m => m.sample).length + posts.filter(p => p.sample).length;
  const link = r => r.target_type === "listing" ? `#item-${r.target_id}` : r.target_type === "post" ? `#post-${r.target_id}` : r.postId ? `#post-${r.postId}` : "";
  const reportRows = adminReports.length ? adminReports.map(r => `<article class="rep ${r.status === "접수" ? "open" : ""}">
      <div class="rep-head"><span class="chip">${esc(REPORT_NAME[r.target_type])}</span><b>${esc(r.reason)}</b><span class="rep-st st-${r.status === "접수" ? "open" : r.status === "반려" ? "no" : "done"}">${esc(r.status)}</span><time>${esc(fmtTime(r.created_at))}</time></div>
      <p class="rep-target">${link(r) && r.targetTitle ? `<a href="${link(r)}">${esc(r.targetTitle)}</a>` : `<span class="dim">${r.targetTitle ? esc(r.targetTitle) : "삭제된 대상"}</span>`}</p>
      ${r.detail ? `<p class="rep-detail">${esc(r.detail)}</p>` : ""}
      <p class="rep-by">신고한 회원 ${esc(r.reporter)}</p>
      ${r.status === "접수" ? `<div class="rep-act"><button class="btn primary sm" type="button" data-handle="${r.id}:처리완료:1">대상 삭제</button><button class="btn outline sm" type="button" data-handle="${r.id}:처리완료:0">경고만 (유지)</button><button class="btn outline sm" type="button" data-handle="${r.id}:반려:0">반려</button></div>` : ""}
    </article>`).join("") : `<p class="empty">접수된 신고가 없어요.</p>`;
  const tabs = [["reports",`신고 ${pending.length ? `<span class="tab-n">${pending.length}</span>` : ""}`],["notice","공지 쓰기"],["data","데이터 관리"]];
  const body = adminTab === "reports" ? `<div class="reps">${reportRows}</div>`
    : adminTab === "notice" ? `<form class="card-form admin-form" id="notice-form"><h2>공지 쓰기</h2><p class="sub">커뮤니티 맨 위에 고정돼요.</p>
        <label for="n-title">제목</label><input id="n-title" maxlength="60"><label for="n-body">내용</label><textarea id="n-body" maxlength="2000"></textarea>
        <p class="msg" id="n-msg" role="alert"></p><button class="btn primary full" type="submit">공지 등록</button></form>`
    : `<div class="admin-data"><div class="side-box"><h3 class="side-title">샘플 데이터 지우기</h3>
        <p class="sub">화면 확인용 샘플 매물·글·후기 ${num(samples)}개를 지워요. 실제 회원이 올린 데이터는 그대로예요. 되돌릴 수 없어요.</p>
        <button class="btn outline full" type="button" id="clear-samples" ${samples ? "" : "disabled"}>샘플 데이터 지우기</button></div></div>`;
  box.innerHTML = `<div class="title-row"><div><h2 class="page-title">운영자</h2><p class="sub">신고 처리, 공지, 데이터 관리</p></div></div>
    <dl class="p-stats admin-stats"><div><dt>처리 대기 신고</dt><dd>${num(pending.length)}</dd></div><div><dt>매물</dt><dd>${num(market.length)}</dd></div><div><dt>커뮤니티 글</dt><dd>${num(posts.length)}</dd></div><div><dt>샘플 데이터</dt><dd>${num(samples)}</dd></div></dl>
    <div class="tabs me-tabs" role="tablist">${tabs.map(([k, l]) => `<button class="tab ${adminTab === k ? "on" : ""}" data-admintab="${k}" role="tab" aria-selected="${adminTab === k}">${l}</button>`).join("")}</div>
    ${body}`;
}
async function handleReport(spec){
  const [id, status, del] = spec.split(":");
  try { if (DEMO) LB.handleReport(+id, status, del === "1"); else must(await sb.rpc("handle_report", { p_report:+id, p_status:status, p_delete:del === "1" })); toast(del === "1" ? "대상을 삭제하고 신고를 처리했어요." : `신고를 '${status}'로 처리했어요.`); await loadData(); renderAll(); renderAdmin(); }
  catch(err){ toast(errText(err)); }
}
async function submitNotice(e){
  e.preventDefault();
  const msg = $("#n-msg"), title = $("#n-title").value.trim(), body = $("#n-body").value.trim();
  if (!title || !body) return msg.textContent = "제목과 내용을 입력해 주세요.";
  try { const r = DEMO ? { id:await LB.createPost({ cat:"공지", title, body, pinned:true }) } : must(await sb.from("posts").insert({ user_id:me.id, cat:"공지", title, body, pinned:true }).select("id").single()); toast("공지를 올렸어요."); await loadData(); renderAll(); location.hash = "#post-" + r.id; }
  catch(err){ msg.textContent = errText(err); }
}
async function clearSamples(btn){
  if (!armed(btn, "되돌릴 수 없어요. 한 번 더 누르면 삭제")) return;
  try { const r = DEMO ? LB.clearSamples() : must(await sb.rpc("admin_clear_samples")); toast(`샘플을 지웠어요. 매물 ${r.listings}개, 글 ${r.posts}개, 후기 ${r.reviews}개`); await loadData(); renderAll(); renderAdmin(); }
  catch(err){ toast(errText(err)); }
}

/* ================= 기타리스트 사전 ================= */
const ARTISTS = window.NOISE_ARTISTS || [];
const AR_TAGS = ["전체","록","블루스","메탈","재즈","펑크(Funk)","어쿠스틱","컨트리","국내","일본"];
let arTag = "전체";
const arNorm = t => String(t).toLowerCase().replace(/[\s'’.\-·/]/g, "");
const arInitials = a => a.name.replace(/^The /, "").split(/\s+/).map(w => w[0]).join("").slice(0, 2).toUpperCase();
function arMatch(a, q){
  if (!q) return true;
  const n = arNorm(q);
  return [a.name, a.ko, ...a.aka, ...a.acts, ...a.tags].some(x => arNorm(x).includes(n));
}
function arList(){
  const q = $("#ar-q").value.trim();
  return ARTISTS.filter(a => (arTag === "전체" || a.tags.includes(arTag) || (arTag === "어쿠스틱" && a.tags.includes("핑거스타일"))) && (!arOnlyFav || arFavs.has(a.id)) && arMatch(a, q));
}
function arCardHTML(a){
  const g = a.gear[0];
  return `<a class="ar-card" href="#artist-${a.id}">
    <span class="ar-mono" aria-hidden="true">${esc(arInitials(a))}</span>${arFavs.has(a.id) ? `<span class="ar-favmark" title="즐겨찾기한 기타리스트">${ICON.heart}</span>` : ""}
    <img class="ar-gear" src="gear-${g.r}.webp" alt="" loading="lazy" decoding="async">
    <span class="ar-meta"><b>${esc(a.ko)}</b><span class="ar-en">${esc(a.name)}</span></span>
    <span class="ar-line">${esc(a.line)}</span>
    <span class="chips">${a.tags.slice(0, 3).map(t => `<span>${esc(t)}</span>`).join("")}</span>
  </a>`;
}
function renderArtists(){
  $("#ar-tabs").innerHTML = AR_TAGS.map(t => `<button class="tab ${t === arTag ? "on" : ""}" type="button" data-artag="${esc(t)}" role="tab" aria-selected="${t === arTag}">${esc(t)}</button>`).join("") + `<button class="tab fav-only ${arOnlyFav ? "on" : ""}" type="button" data-arfavonly aria-pressed="${arOnlyFav}">${ICON.heart} 즐겨찾기만${arFavs.size ? ` ${arFavs.size}` : ""}</button>`;
  const list = arList(), q = $("#ar-q").value.trim();
  $("#ar-count").textContent = q ? `‘${q}’ 검색 결과 ${list.length}명` : arOnlyFav ? `즐겨찾기한 기타리스트 ${list.length}명` : arTag !== "전체" ? `${arTag} 기타리스트 ${list.length}명` : `NOISE 기타리스트 사전 ${ARTISTS.length}명`;
  if (arOnlyFav && !list.length && !q) { $("#ar-list").innerHTML = `<p class="empty">아직 즐겨찾기한 기타리스트가 없어요. 기타리스트 페이지에서 하트를 눌러 보세요.</p>`; $("#ar-wiki").innerHTML = ""; return; }
  $("#ar-list").innerHTML = list.map(arCardHTML).join("");
  if (!q) { $("#ar-wiki").innerHTML = ""; return; }
  $("#ar-wiki").innerHTML = list.length
    ? `<p class="ar-more">찾는 사람이 아니면 <button type="button" class="linkish" data-wiki="${esc(q)}">위키백과에서 ‘${esc(q)}’ 찾기</button></p>`
    : `<div class="ar-miss"><p>사전에 아직 없는 이름이에요.</p><button class="btn primary sm" type="button" data-wiki="${esc(q)}">위키백과에서 찾아보기</button></div>`;
}
// 사전에 없는 사람은 위키백과 요약을 가져와 보여 줘요(글만, 사진은 안 씀)
async function wikiSearch(q){
  const box = $("#ar-wiki");
  box.innerHTML = `<div class="wiki-card"><p class="sub">위키백과에서 ‘${esc(q)}’ 찾는 중…</p></div>`;
  const api = (lang, params) => fetch(`https://${lang}.wikipedia.org/w/api.php?${new URLSearchParams({ format:"json", origin:"*", ...params })}`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
  try {
    let lang = "ko";
    let hits = (await api("ko", { action:"query", list:"search", srsearch:`${q} 기타리스트`, srlimit:"5" })).query.search;
    if (!hits.length) hits = (await api("ko", { action:"query", list:"search", srsearch:q, srlimit:"5" })).query.search;
    if (!hits.length) { lang = "en"; hits = (await api("en", { action:"query", list:"search", srsearch:`${q} guitarist`, srlimit:"5" })).query.search; }
    if (!hits.length) { box.innerHTML = `<div class="wiki-card"><p>위키백과에서도 ‘${esc(q)}’을(를) 찾지 못했어요. 철자나 띄어쓰기를 바꿔 보세요.</p></div>`; return; }
    await wikiShow(lang, hits[0].title, hits.slice(1).map(h => h.title));
  } catch(e) {
    box.innerHTML = `<div class="wiki-card"><p>위키백과에 연결하지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.</p><button class="btn outline sm" type="button" data-wiki="${esc(q)}">다시 시도</button></div>`;
  }
}
async function wikiShow(lang, title, others = []){
  const box = $("#ar-wiki");
  try {
    const d = (await fetch(`https://${lang}.wikipedia.org/w/api.php?${new URLSearchParams({ format:"json", origin:"*", action:"query", prop:"extracts|info", exintro:"1", explaintext:"1", exsentences:"5", inprop:"url", redirects:"1", titles:title })}`).then(r => r.json())).query.pages;
    const p = Object.values(d)[0];
    if (!p || p.missing !== undefined) throw new Error("missing");
    const text = (p.extract || "").trim() || "요약이 없는 문서예요. 아래 링크에서 전체 문서를 볼 수 있어요.";
    box.innerHTML = `<article class="wiki-card">
      <p class="wiki-src">위키백과${lang === "en" ? " (영어)" : ""} 요약</p>
      <h3>${esc(p.title)}</h3>
      <p class="wiki-text">${esc(text)}</p>
      <p class="wiki-foot">출처: <a href="${esc(p.fullurl)}" target="_blank" rel="noopener">위키백과 ‘${esc(p.title)}’</a> · CC BY-SA 4.0</p>
      ${others.length ? `<div class="wiki-others"><span class="sub">이 사람이 아니면</span>${others.map(o => `<button class="tab" type="button" data-wikit="${esc(o)}" data-wikil="${lang}">${esc(o)}</button>`).join("")}</div>` : ""}
    </article>`;
  } catch(e) {
    box.innerHTML = `<div class="wiki-card"><p>문서를 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요.</p></div>`;
  }
}
function gearCount(q){
  if (!q) return 0;
  const n = q.toLowerCase();
  return market.filter(m => m.status !== "판매완료" && (m.title + " " + m.content).toLowerCase().includes(n)).length;
}
function renderArtist(id){
  const a = ARTISTS.find(x => x.id === id), v = $("#artist-view");
  if (!a) { v.innerHTML = `<p class="empty">찾는 기타리스트가 없어요. <a class="link" href="#artists">기타리스트 목록으로</a></p>`; return; }
  const main = a.gear[0];
  const names = [a.ko, a.name, ...a.aka].map(x => x.toLowerCase());
  const related = posts.filter(p => names.some(n => n.length > 1 && (p.title + " " + p.body).toLowerCase().includes(n))).slice(0, 4);
  const similar = ARTISTS.filter(x => x.id !== a.id && x.tags.some(t => a.tags.includes(t))).sort((x, y) => y.tags.filter(t => a.tags.includes(t)).length - x.tags.filter(t => a.tags.includes(t)).length || ((x.id.length * 7 + a.id.length) % 5) - ((y.id.length * 7 + a.id.length) % 5)).slice(0, 4);
  const relA = (a.rel || []).map(r => ARTISTS.find(x => x.id === r)).filter(Boolean);
  const similarAll = [...relA, ...similar.filter(x => !relA.includes(x))].slice(0, 4);
  const yt = s => `https://www.youtube.com/results?search_query=${encodeURIComponent(a.name + " " + s.replace(/\s*\(.*\)$/, ""))}`;
  v.innerHTML = `
    <a class="back" href="#artists">기타리스트 목록으로</a>
    <header class="ar-hero">
      <div class="ar-hero-copy">
        <p class="ar-tags">${a.tags.map(t => `<span>${esc(t)}</span>`).join("")}</p>
        <h1>${esc(a.ko)}</h1>
        <p class="ar-en-big">${esc(a.name)}</p>
        <p class="ar-lede">${esc(a.line)}</p>
        <div class="ar-actions">${favBtnHTML(a)}</div>
        <dl class="ar-facts">
          <div><dt>활동</dt><dd>${esc(a.life)}</dd></div>
          <div><dt>출신</dt><dd>${esc(a.from)}</dd></div>
          ${a.acts.length ? `<div><dt>밴드·활동</dt><dd>${a.acts.map(esc).join(", ")}</dd></div>` : ""}
        </dl>
      </div>
      <div class="ar-hero-art" aria-hidden="true">
        <span class="ar-mono big">${esc(arInitials(a))}</span>
        <img src="gear-${main.r}.webp" alt="">
        <span class="ar-cap">${esc(main.n)}</span>
      </div>
    </header>
    <div class="ar-body">
      <section class="ar-sec">
        <h2>어떤 사람인가요</h2>
        <p class="ar-bio">${esc(a.bio)}</p>
        <h3>이런 소리를 내요</h3>
        <p class="ar-sound">${esc(a.sound)}</p>
      </section>
      <section class="ar-sec">
        <h2>대표곡</h2>
        <ol class="ar-songs">${a.songs.map(s => `<li><span>${esc(s)}</span><a href="${yt(s)}" target="_blank" rel="noopener" aria-label="${esc(s)} 유튜브에서 듣기">유튜브에서 듣기</a></li>`).join("")}</ol>
      </section>
    </div>
    <section class="ar-sec wide">
      <div class="head-row"><div><h2>쓰는 장비</h2><p class="sub">비슷한 장비가 NOISE 마켓에 있으면 바로 볼 수 있어요.</p></div></div>
      <ul class="ar-gearlist">${a.gear.map(g => { const c = gearCount(g.q);
        return `<li><div class="ag-img"><img src="gear-${g.r}.webp" alt="" loading="lazy"></div>
          <div class="ag-txt"><span class="ag-type">${esc(g.t)}</span><b>${esc(g.n)}</b></div>
          ${c ? `<button class="btn outline sm" type="button" data-gearq="${esc(g.q)}">마켓 매물 ${c}개</button>` : `<span class="ag-none">마켓에 비슷한 매물 없음</span>`}</li>`; }).join("")}</ul>
    </section>
    ${a.board.length ? `<section class="ar-sec wide">
      <div class="head-row"><div><h2>비슷한 소리 페달보드</h2><p class="sub">NOISE 페달보드에 있는 이펙터로 비슷한 느낌을 내 봤어요. 실제 사용 장비와는 달라요.</p></div></div>
      ${boardMini(a.board, true)}
    </section>` : ""}
    ${related.length ? `<section class="ar-sec wide">
      <div class="head-row"><h2>커뮤니티에서 이야기 중</h2><a class="link" href="#community">커뮤니티 가기</a></div>
      <ul class="ar-posts">${related.map(p => `<li><a href="#post-${p.id}"><span class="ag-type">${esc(p.cat)}</span><b>${esc(p.title)}</b></a></li>`).join("")}</ul>
    </section>` : ""}
    ${arNotesSectionHTML(a)}
    <section class="ar-sec wide">
      <div class="head-row"><h2>비슷한 기타리스트</h2></div>
      <div class="ar-grid">${similarAll.map(arCardHTML).join("")}</div>
    </section>
    <p class="ar-note">소개 글은 NOISE가 공개된 자료를 바탕으로 짧게 정리했어요. 틀린 내용이 있으면 커뮤니티 질문 게시판에 알려 주세요.</p>`;
  drawArNotes(a.id);
}
/* ---------- 기타리스트: 즐겨찾기 · 한줄평 ---------- */
const AR_NOTE_SAMPLES = window.NOISE_ARTIST_NOTES || [];
let arFavs = new Set(), arFavCounts = {}, arMyNoteLikes = new Set(), arOnlyFav = false;
function lsArt(){ LS.artistFavs = LS.artistFavs || {}; LS.artistNotes = LS.artistNotes || []; LS.artistNoteLikes = LS.artistNoteLikes || {}; LS.artistNotesHidden = LS.artistNotesHidden || []; }
async function loadArtistMeta(){
  if (DEMO) {
    lsArt();
    arFavs = new Set(me ? LS.artistFavs[me.id] || [] : []);
    arFavCounts = {}; Object.values(LS.artistFavs).forEach(ids => ids.forEach(id => arFavCounts[id] = (arFavCounts[id] || 0) + 1));
    arMyNoteLikes = new Set(me ? LS.artistNoteLikes[me.id] || [] : []);
    return;
  }
  if (!sb) return;
  try {
    const counts = must(await sb.rpc("artist_fav_counts")) || [];
    arFavCounts = Object.fromEntries(counts.map(r => [r.artist_id, Number(r.n)]));
    if (me) {
      arFavs = new Set(must(await sb.from("artist_favs").select("artist_id").eq("user_id", me.id)).map(r => r.artist_id));
      arMyNoteLikes = new Set(must(await sb.from("artist_note_likes").select("note_id").eq("user_id", me.id)).map(r => r.note_id));
    } else { arFavs = new Set(); arMyNoteLikes = new Set(); }
  } catch(e){}
}
async function toggleArFav(id){
  if (!me) { toast("즐겨찾기는 로그인 후 쓸 수 있어요."); location.hash = "#login"; return null; }
  const on = !arFavs.has(id);
  on ? arFavs.add(id) : arFavs.delete(id);
  arFavCounts[id] = Math.max(0, (arFavCounts[id] || 0) + (on ? 1 : -1));
  try {
    if (DEMO) { lsArt(); LS.artistFavs[me.id] = [...arFavs]; lsSave(); }
    else must(on ? await sb.from("artist_favs").insert({ user_id:me.id, artist_id:id }) : await sb.from("artist_favs").delete().eq("user_id", me.id).eq("artist_id", id));
  } catch(err) { on ? arFavs.delete(id) : arFavs.add(id); arFavCounts[id] = Math.max(0, (arFavCounts[id] || 0) + (on ? -1 : 1)); toast(errText(err)); return null; }
  return on;
}
async function loadArtistNotes(aid){
  if (DEMO) {
    lsArt();
    const likeN = nid => Object.values(LS.artistNoteLikes).filter(ids => ids.includes(nid)).length;
    const mine = LS.artistNotes.filter(n => n.artist_id === aid).map(n => ({ id:n.id, name:(lsUser(n.user_id) || {}).nickname || "회원", userId:n.user_id, body:n.body, at:n.created_at, likes:likeN(n.id) }));
    const samples = AR_NOTE_SAMPLES.filter(n => n.artist_id === aid && !LS.artistNotesHidden.includes(n.id)).map(n => ({ id:n.id, name:n.author_name, userId:null, body:n.body, at:n.created_at, likes:n.base + likeN(n.id) }));
    return [...mine, ...samples].sort((a, b) => String(b.at).localeCompare(String(a.at)));
  }
  if (!sb) return AR_NOTE_SAMPLES.filter(n => n.artist_id === aid).map(n => ({ id:n.id, name:n.author_name, userId:null, body:n.body, at:n.created_at, likes:n.base }));
  const rows = must(await sb.from("artist_notes").select("id,user_id,author_name,body,created_at,profiles!artist_notes_user_id_fkey(nickname),artist_note_likes!artist_note_likes_note_id_fkey(count)").eq("artist_id", aid).order("created_at", { ascending:false }).limit(60));
  return rows.map(r => ({ id:r.id, name:(r.profiles && r.profiles.nickname) || r.author_name || "회원", userId:r.user_id, body:r.body, at:r.created_at, likes:(r.artist_note_likes && r.artist_note_likes[0] && r.artist_note_likes[0].count) || 0 }));
}
async function addArNote(aid, body){
  body = body.trim();
  if (!body) throw new Error("한줄평을 적어 주세요.");
  if (body.length > 200) throw new Error("한줄평은 200자까지 쓸 수 있어요.");
  if (DEMO) {
    lsArt();
    if (LS.artistNotes.filter(n => n.user_id === me.id && Date.parse(n.created_at) > Date.now() - 36e5).length >= 10) throw new Error("한줄평은 1시간에 10개까지 쓸 수 있어요.");
    LS.artistNotes.unshift({ id:lsId(), artist_id:aid, user_id:me.id, body, created_at:nowISO() }); lsSave(); return;
  }
  must(await sb.from("artist_notes").insert({ artist_id:aid, user_id:me.id, body }));
}
async function delArNote(id){
  if (DEMO) {
    lsArt();
    const n = LS.artistNotes.find(x => x.id === id);
    if (n) { if (n.user_id !== me.id && !me.isAdmin) throw new Error("내 한줄평만 지울 수 있어요."); LS.artistNotes = LS.artistNotes.filter(x => x.id !== id); }
    else { if (!me.isAdmin) throw new Error("내 한줄평만 지울 수 있어요."); LS.artistNotesHidden.push(id); }
    lsSave(); return;
  }
  must(await sb.from("artist_notes").delete().eq("id", id));
}
async function toggleArNoteLike(id, btn){
  if (!me) { toast("좋아요는 로그인 후 누를 수 있어요."); return; }
  const on = !arMyNoteLikes.has(id);
  on ? arMyNoteLikes.add(id) : arMyNoteLikes.delete(id);
  btn.classList.toggle("on", on); btn.setAttribute("aria-pressed", on); const n = btn.querySelector("span"); n.textContent = Math.max(0, (+n.textContent || 0) + (on ? 1 : -1));
  try {
    if (DEMO) { lsArt(); LS.artistNoteLikes[me.id] = [...arMyNoteLikes]; lsSave(); }
    else must(on ? await sb.from("artist_note_likes").insert({ user_id:me.id, note_id:id }) : await sb.from("artist_note_likes").delete().eq("user_id", me.id).eq("note_id", id));
  } catch(err){ on ? arMyNoteLikes.delete(id) : arMyNoteLikes.add(id); btn.classList.toggle("on", !on); n.textContent = Math.max(0, (+n.textContent || 0) + (on ? -1 : 1)); toast(errText(err)); }
}
function favBtnHTML(a){
  const on = arFavs.has(a.id), n = arFavCounts[a.id] || 0;
  return `<button class="btn ${on ? "primary" : "outline"} sm ar-fav" type="button" data-arfav="${a.id}" aria-pressed="${on}">${ICON.heart}<b>${on ? "즐겨찾기 중" : "즐겨찾기"}</b>${n ? `<span class="ar-fav-n">${num(n)}</span>` : ""}</button>`;
}
async function drawArNotes(aid){
  const box = $("#ar-notes"); if (!box) return;
  let list = [];
  try { list = await loadArtistNotes(aid); } catch(e){ box.querySelector(".an-list").innerHTML = `<p class="empty">한줄평을 불러오지 못했어요.</p>`; return; }
  if (!$("#ar-notes") || location.hash !== "#artist-" + aid) return;
  $("#an-count").textContent = list.length ? ` ${list.length}` : "";
  box.querySelector(".an-list").innerHTML = list.length ? list.map(n => `<li>
      ${avatar(n.name)}
      <div class="an-main"><p class="an-head"><b>${esc(n.name)}</b><span>${esc(when(kstDate(n.at)))}</span></p><p class="an-body">${esc(n.body)}</p></div>
      <div class="an-act">
        <button type="button" class="an-like ${arMyNoteLikes.has(n.id) ? "on" : ""}" data-arnlike="${n.id}" aria-pressed="${arMyNoteLikes.has(n.id)}" aria-label="좋아요">${ICON.heart}<span>${n.likes}</span></button>
        ${me && (n.userId === me.id || me.isAdmin) ? `<button type="button" class="an-del" data-arndel="${n.id}">삭제</button>` : ""}
      </div></li>`).join("") : `<p class="empty">아직 한줄평이 없어요. 첫 번째로 남겨 보세요.</p>`;
}
function arNotesSectionHTML(a){
  return `<section class="ar-sec wide" id="ar-notes">
    <div class="head-row"><div><h2>한줄평<span id="an-count"></span></h2><p class="sub">이 기타리스트에 대한 생각을 짧게 남겨 주세요.</p></div></div>
    ${me ? `<form class="an-form" id="an-form" data-aid="${a.id}">
        <label class="sr" for="an-body">${esc(a.ko)} 한줄평</label>
        <input id="an-body" maxlength="200" placeholder="예: 이 사람 때문에 기타를 시작했어요." autocomplete="off">
        <button class="btn primary sm" type="submit">남기기</button>
      </form>`
      : `<div class="an-login"><p>한줄평은 로그인 후 남길 수 있어요.</p><a class="btn outline sm" href="#login">로그인</a></div>`}
    <ul class="an-list"><li class="an-loading"><p class="sub">불러오는 중…</p></li></ul>
  </section>`;
}
{
  document.addEventListener("click", async e => {
    const t = e.target;
    const f = t.closest("[data-arfav]");
    if (f) { const id = f.dataset.arfav, on = await toggleArFav(id); if (on === null) return;
      const a = ARTISTS.find(x => x.id === id); if (a) f.outerHTML = favBtnHTML(a);
      toast(on ? "즐겨찾기에 담았어요. 내 페이지에서 모아 볼 수 있어요." : "즐겨찾기에서 뺐어요."); return; }
    const lk = t.closest("[data-arnlike]"); if (lk) { toggleArNoteLike(Number(lk.dataset.arnlike), lk); return; }
    const dl = t.closest("[data-arndel]");
    if (dl) { if (!armed(dl, "정말 삭제")) return;
      try { await delArNote(Number(dl.dataset.arndel)); toast("한줄평을 지웠어요."); drawArNotes(location.hash.slice(8)); } catch(err){ toast(errText(err)); } return; }
    if (t.closest("[data-arfavonly]")) { if (!me) { toast("즐겨찾기는 로그인 후 쓸 수 있어요."); return; } arOnlyFav = !arOnlyFav; renderArtists(); return; }
  });
  document.addEventListener("submit", async e => {
    if (e.target.id !== "an-form") return;
    e.preventDefault();
    const form = e.target, input = form.querySelector("#an-body"), btn = form.querySelector("button");
    btn.disabled = true;
    try { await addArNote(form.dataset.aid, input.value); input.value = ""; toast("한줄평을 남겼어요."); await drawArNotes(form.dataset.aid); }
    catch(err){ toast(errText(err)); }
    finally { btn.disabled = false; }
  });
}

/* ---------- 나랑 맞는 기타리스트 테스트 ---------- */
const arBirth = a => parseInt(a.life, 10);
function arFeat(a){
  if (a._f) return a._f;
  const tone = new Set(), style = new Set(), b = a.board, txt = a.sound + " " + a.line;
  if (a.tags.includes("메탈") || b.includes("hx-stomp") && a.tags.includes("메탈")) tone.add("heavy");
  if (b.includes("big-muff")) { tone.add("heavy"); tone.add("crunch"); }
  if (b.some(s => ["ts9","bd-2","klon-ktr"].includes(s))) tone.add("crunch");
  if (b.some(s => ["bigsky","dd-3t"].includes(s))) tone.add("space");
  if (!b.length || a.tags.some(t => ["어쿠스틱","재즈","클래식","컨트리","핑거스타일"].includes(t)) || /클린|맑/.test(txt)) tone.add("clean");
  if (/리프/.test(txt)) style.add("riff");
  if (/솔로|속주|레가토|스윕|빠른|피킹/.test(txt)) style.add("solo");
  if (/멜로디|비브라토|노래|서정|감정|선율/.test(txt)) style.add("melody");
  if (/리듬|커팅|그루브|16비트|코드/.test(txt)) style.add("rhythm");
  if (/핑거|손가락|엄지|트래비스|태핑|퍼커션/.test(txt) || a.tags.includes("핑거스타일")) style.add("finger");
  const by = arBirth(a), era = by <= 1950 ? "classic" : by <= 1970 ? "mid" : "modern";
  const r = a.gear[0].r, shape = /strat|az2204/.test(r) ? "strat" : /tele/.test(r) ? "tele" : /acoustic|martin|taylor|yamaha/.test(r) ? "acoustic" : "lp";
  return a._f = { tone, style, era, shape };
}
const QUIZ = [
  { q:"요즘 제일 많이 듣는 음악은?", w:3, k:"genre", opts:[
    ["록", ["록","하드록","얼터너티브","펑크 록"]], ["블루스", ["블루스"]], ["메탈", ["메탈"]], ["재즈·퓨전", ["재즈","퓨전","집시 재즈"]],
    ["펑크·팝·소울", ["펑크(Funk)","팝","소울","디스코"]], ["어쿠스틱·클래식", ["어쿠스틱","핑거스타일","클래식","플라멩코","컨트리"]]] },
  { q:"끌리는 기타 소리는?", w:2, k:"tone", opts:[["맑고 깨끗한 소리","clean"],["살짝 찌그러진 크런치","crunch"],["거칠고 두꺼운 디스토션","heavy"],["넓게 퍼지는 공간감","space"]] },
  { q:"기타로 해 보고 싶은 건?", w:2, k:"style", opts:[["귀에 꽂히는 리프","riff"],["화려한 솔로","solo"],["노래하는 멜로디","melody"],["그루브 있는 리듬","rhythm"],["손가락으로 혼자 연주","finger"]] },
  { q:"어느 시대 음악이 좋아요?", w:1, k:"era", opts:[["1960~70년대 고전","classic"],["1980~90년대","mid"],["2000년대 이후","modern"],["상관없어요",null]] },
  { q:"들고 싶은 기타는?", w:1.5, k:"shape", opts:[["스트랫","strat"],["레스폴·SG","lp"],["텔레캐스터","tele"],["어쿠스틱","acoustic"],["상관없어요",null]] }
];
let quizStep = 0, quizAns = [];
function quizScore(){
  return ARTISTS.map((a, idx) => {
    const f = arFeat(a), why = []; let s = 0;
    QUIZ.forEach((Q, i) => { const pick = quizAns[i]; if (pick == null) return; const [label, v] = Q.opts[pick]; if (v == null) return;
      let hit = false;
      if (Q.k === "genre") hit = a.tags.some(t => v.includes(t));
      else if (Q.k === "tone") hit = f.tone.has(v);
      else if (Q.k === "style") hit = f.style.has(v);
      else hit = f[Q.k] === v;
      if (hit) { s += Q.w; why.push(label); } });
    return { a, s:s - idx * 0.004, why };
  }).sort((x, y) => y.s - x.s);
}
function renderQuiz(){
  const v = $("#quiz-view");
  if (quizStep < QUIZ.length) {
    const Q = QUIZ[quizStep];
    v.innerHTML = `<div class="qz">
      <div class="qz-top"><a class="back" href="#artists">기타리스트로</a><span class="qz-step">${quizStep + 1} / ${QUIZ.length}</span></div>
      <div class="qz-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${QUIZ.length}" aria-valuenow="${quizStep}"><span style="width:${quizStep / QUIZ.length * 100}%"></span></div>
      <h2 class="qz-q">${esc(Q.q)}</h2>
      <div class="qz-opts">${Q.opts.map(([label], i) => `<button type="button" class="qz-opt ${quizAns[quizStep] === i ? "on" : ""}" data-qz="${i}">${esc(label)}</button>`).join("")}</div>
      ${quizStep ? `<button type="button" class="linkish qz-prev" data-qzprev>이전 질문</button>` : ""}
    </div>`;
    const first = v.querySelector(".qz-opt"); if (first && document.activeElement && document.activeElement.closest && document.activeElement.closest(".qz")) first.focus();
    return;
  }
  const ranked = quizScore(), top = ranked[0], a = top.a, rest = ranked.slice(1, 4).map(r => r.a);
  try { localStorage.setItem("noise-quiz", a.id); } catch(e){}
  v.innerHTML = `<div class="qz qz-done">
    <div class="qz-top"><a class="back" href="#artists">기타리스트로</a><span class="qz-step">결과</span></div>
    <p class="qz-kicker">당신과 가장 잘 맞는 기타리스트는</p>
    <a class="qz-result" href="#artist-${a.id}">
      <span class="ar-mono big" aria-hidden="true">${esc(arInitials(a))}</span>
      <span class="qr-copy"><b>${esc(a.ko)}</b><span class="ar-en">${esc(a.name)}</span><span class="qr-line">${esc(a.line)}</span>
        ${top.why.length ? `<span class="qr-why">${top.why.map(w => `<em>${esc(w)}</em>`).join("")}</span>` : ""}</span>
      <img src="gear-${a.gear[0].r}.webp" alt="">
    </a>
    <div class="qr-actions">
      <a class="btn primary" href="#artist-${a.id}">${esc(a.ko)} 페이지 보기</a>
      ${a.board.length ? `<button class="btn outline" type="button" data-loadboard="${esc(a.board.join(","))}">비슷한 소리 페달보드 불러오기</button>` : ""}
      <button class="btn outline" type="button" data-qzshare="${a.id}">결과 링크 복사</button>
      <button class="btn outline" type="button" data-qzagain>다시 하기</button>
    </div>
    <h3 class="qr-sub">이런 기타리스트도 잘 맞아요</h3>
    <div class="ar-grid">${rest.map(arCardHTML).join("")}</div>
  </div>`;
}
{
  document.addEventListener("click", async e => {
    const t = e.target;
    const o = t.closest("[data-qz]"); if (o) { quizAns[quizStep] = Number(o.dataset.qz); quizStep++; renderQuiz(); window.scrollTo(0, 0); return; }
    if (t.closest("[data-qzprev]")) { quizStep = Math.max(0, quizStep - 1); renderQuiz(); return; }
    if (t.closest("[data-qzagain]")) { quizStep = 0; quizAns = []; renderQuiz(); window.scrollTo(0, 0); return; }
    const sh = t.closest("[data-qzshare]");
    if (sh) { const url = location.href.split("#")[0] + "#artist-" + sh.dataset.qzshare;
      try { await navigator.clipboard.writeText(url); toast("링크를 복사했어요. 친구에게 보내 보세요."); }
      catch(err){ toast("복사하지 못했어요. 주소창의 링크를 직접 복사해 주세요."); } return; }
  });
}

/* ---------- 연대별 타임라인 ---------- */
const DECADE_NOTE = {
  1890:"클래식 기타를 콘서트홀로 올린 세대예요.",
  1910:"델타 블루스와 집시 재즈, 일렉 기타의 시작을 만든 세대예요.",
  1920:"일렉 기타가 처음 무대에 오르던 시절, 블루스·재즈·컨트리의 거장들이에요.",
  1930:"로큰롤, 시카고 블루스, 서프 기타를 만든 세대예요.",
  1940:"1960~70년대 록의 황금기를 연 세대예요.",
  1950:"하드록과 헤비메탈, 재즈 퓨전이 꽃핀 1970~80년대의 주인공들이에요.",
  1960:"1980~90년대 메탈, 얼터너티브, 속주 붐을 이끈 세대예요.",
  1970:"1990년대 말부터 2000년대 록과 블루스 록을 이끈 세대예요.",
  1980:"유튜브와 함께 새로운 연주법을 보여 준 세대예요.",
  1990:"가장 젊은 세대예요."
};
function renderTimeline(){
  const groups = {};
  [...ARTISTS].sort((a, b) => arBirth(a) - arBirth(b) || a.ko.localeCompare(b.ko, "ko")).forEach(a => { const d = Math.floor(arBirth(a) / 10) * 10; (groups[d] = groups[d] || []).push(a); });
  const ds = Object.keys(groups).map(Number).sort((a, b) => a - b);
  $("#tl-nav").innerHTML = ds.map(d => `<a href="#timeline" data-tlgo="${d}">${d}년대</a>`).join("");
  $("#tl-list").innerHTML = ds.map(d => `<section class="tl-dec" id="tl-${d}">
      <header class="tl-head"><h3>${d}<small>년대생</small></h3><p>${esc(DECADE_NOTE[d] || "")}</p><span class="tl-n">${groups[d].length}명</span></header>
      <ol class="tl-row">${groups[d].map(a => `<li><a href="#artist-${a.id}">
        <span class="tl-year">${arBirth(a)}</span>
        <img src="gear-${a.gear[0].r}.webp" alt="" loading="lazy">
        <b>${esc(a.ko)}</b><span class="tl-en">${esc(a.name)}</span>
        <span class="tl-tags">${a.tags.slice(0, 2).map(esc).join(" · ")}</span>
      </a></li>`).join("")}</ol>
    </section>`).join("");
}
document.addEventListener("click", e => { const g = e.target.closest("[data-tlgo]"); if (!g) return; e.preventDefault(); const s = $("#tl-" + g.dataset.tlgo); if (s) s.scrollIntoView({ behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block:"start" }); });

const HOME_PICKS = ["john-mayer","jimi-hendrix","stevie-ray-vaughan","slash","philip-sayce","shin-joong-hyun"];
const GENRE_TILES = [["록","록"],["블루스","블루스"],["메탈","메탈"],["재즈","재즈"],["펑크(Funk)","펑크(Funk)"],["어쿠스틱","어쿠스틱"],["컨트리","컨트리"],["국내","국내"],["일본","일본"]];
function arByTag(t){ return ARTISTS.filter(a => a.tags.includes(t) || (t === "어쿠스틱" && a.tags.includes("핑거스타일"))); }
function renderHomeArtist(){
  if (!ARTISTS.length) return;
  $("#home-picks").innerHTML = `<span>많이 찾는 기타리스트</span>` + HOME_PICKS.map(id => ARTISTS.find(a => a.id === id)).filter(Boolean).map(a => `<a href="#artist-${a.id}">${esc(a.ko)}</a>`).join("");
  $("#home-genres").innerHTML = GENRE_TILES.map(([t, label]) => { const list = arByTag(t); if (!list.length) return "";
    return `<a class="genre" href="#artists" data-argo="${esc(t)}"><b>${esc(label)}</b><span>${list.length}명</span><span class="g-names">${list.slice(0, 3).map(x => esc(x.ko)).join(", ")}</span><img src="gear-${list[0].gear[0].r}.webp" alt="" loading="lazy"></a>`; }).join("");
  const d = Math.floor(Date.now() / 86400000), a = ARTISTS[d % ARTISTS.length];
  $("#home-artist").innerHTML = `<div class="head-row"><div><h2>오늘의 기타리스트</h2><p class="sub">매일 한 명씩, 그 사람의 소리와 장비를 소개해요.</p></div><a class="link" href="#artists">전체 보기</a></div>
    <a class="today-ar" href="#artist-${a.id}">
      <span class="ar-mono big" aria-hidden="true">${esc(arInitials(a))}</span>
      <span class="ta-copy"><span class="ar-tags">${a.tags.map(t => `<span>${esc(t)}</span>`).join("")}</span><b>${esc(a.ko)}</b><span class="ar-en">${esc(a.name)}</span><span class="ta-line">${esc(a.line)}</span><span class="ta-songs">대표곡 · ${a.songs.slice(0, 3).map(esc).join(", ")}</span></span>
      <img src="gear-${a.gear[0].r}.webp" alt="" loading="lazy">
    </a>`;
}
{
  const hq = $("#home-ar-q"), sug = $("#home-ar-sug");
  let sel = -1;
  const hits = () => { const q = hq.value.trim(); return q ? ARTISTS.filter(x => arMatch(x, q)).slice(0, 6) : []; };
  const drawSug = () => { const h = hits(); sel = -1;
    if (!hq.value.trim()) { sug.hidden = true; return; }
    sug.innerHTML = h.length ? h.map((x, i) => `<a href="#artist-${x.id}" role="option" data-i="${i}"><b>${esc(x.ko)}</b><span>${esc(x.name)}</span><em>${esc(x.tags.slice(0, 2).join(" · "))}</em></a>`).join("")
      : `<p>사전에 없는 이름이에요. 찾기를 누르면 위키백과에서 찾아볼게요.</p>`;
    sug.hidden = false; };
  hq.addEventListener("input", drawSug);
  hq.addEventListener("keydown", e => { const items = [...sug.querySelectorAll("a")]; if (!items.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length; items.forEach((it, i) => it.classList.toggle("on", i === sel)); }
    if (e.key === "Escape") sug.hidden = true; });
  $("#home-ar-form").addEventListener("submit", e => { e.preventDefault();
    const items = [...sug.querySelectorAll("a")], q = hq.value.trim();
    if (sel >= 0 && items[sel]) { location.hash = items[sel].getAttribute("href"); }
    else if (!q) { location.hash = "#artists"; }
    else { const h = hits(); if (h.length === 1) location.hash = "#artist-" + h[0].id; else { $("#ar-q").value = q; arTag = "전체"; location.hash = "#artists"; if (!h.length) setTimeout(() => wikiSearch(q), 50); } }
    sug.hidden = true; hq.value = ""; });
  document.addEventListener("click", e => { if (!e.target.closest("#home-ar-form")) sug.hidden = true;
    const g = e.target.closest("[data-argo]"); if (g) { arTag = g.dataset.argo; $("#ar-q").value = ""; } });
}
{
  let t = null;
  $("#ar-q").addEventListener("input", () => { clearTimeout(t); t = setTimeout(renderArtists, 120); });
  $("#ar-form").addEventListener("submit", e => { e.preventDefault(); const q = $("#ar-q").value.trim(); renderArtists(); if (q && !arList().length) wikiSearch(q); else if (arList().length === 1) location.hash = "#artist-" + arList()[0].id; });
  document.addEventListener("click", e => {
    const t = e.target;
    const tg = t.closest("[data-artag]"); if (tg) { arTag = tg.dataset.artag; renderArtists(); return; }
    const w = t.closest("[data-wiki]"); if (w) { wikiSearch(w.dataset.wiki); return; }
    const wt = t.closest("[data-wikit]"); if (wt) { wikiShow(wt.dataset.wikil, wt.dataset.wikit); return; }
    const gq = t.closest("[data-gearq]"); if (gq) { cat = "전체"; $("#q").value = gq.dataset.gearq; $("#onsale").checked = true; shown = 12; location.hash = "#market"; renderMarket(); return; }
  });
}

/* ================= 페이지 전환 ================= */
const views = ["home","market","community","login","signup","sell","chat","me","board","admin","artists","quiz","timeline"];
function route(){
  const h = location.hash.slice(1);
  let v = h.startsWith("post-") ? "post" : h.startsWith("item-") ? "item" : h.startsWith("chat-") ? "chat" : h.startsWith("seller-") ? "seller" : h.startsWith("edit-") ? "sell" : h.startsWith("artist-") ? "artist" : (views.includes(h) ? h : "home");
  if (h.startsWith("edit-")) { if (!openEdit(Number(h.slice(5)))) return; } else resetSellForm();
  if (v !== "chat") stopChatSync();
  if (me && (v === "login" || v === "signup")) v = "home";
  if (v === "sell" && !me) { toast("판매 글은 로그인 후 쓸 수 있어요."); location.hash = "#login"; return; }
  document.querySelectorAll(".view").forEach(s => s.classList.toggle("on", s.id === "v-" + v));
  const navV = v === "post" ? "community" : v === "item" || v === "seller" ? "market" : v === "artist" || v === "quiz" || v === "timeline" ? "artists" : v;
  document.querySelectorAll("#nav a").forEach(a => a.classList.toggle("on", a.dataset.v === navV));
  closeItem(); window.scrollTo(0, 0);
  if (v === "post") showPost(h.slice(5));
  if (v === "item") renderItem(Number(h.slice(5)));
  if (v === "chat") renderChat(h.startsWith("chat-") ? Number(h.slice(5)) : null);
  if (v === "me") renderMe();
  if (v === "seller") { let n = h.slice(7); try { n = decodeURIComponent(n); } catch(e){} renderSeller(n); }
  if (v === "board") renderBoard();
  if (v === "artists") renderArtists();
  if (v === "quiz") { if (quizStep >= QUIZ.length && !quizAns.length) quizStep = 0; renderQuiz(); }
  if (v === "timeline") renderTimeline();
  if (v === "artist") renderArtist(h.slice(7));
  if (v === "admin") renderAdmin();
  const on = document.querySelector(".view.on"); if (on) { on.classList.remove("enter"); void on.offsetWidth; on.classList.add("enter"); }

}
window.addEventListener("hashchange", route);
function renderSaved(){
  const n = saved.length, b = $("#saved-count");
  b.hidden = !n; b.textContent = n > 99 ? "99+" : n;
}
function renderPromo(){
  let closed = false; try { closed = localStorage.getItem("noise-promo") === TODAY; } catch(e){}
  const n = market.filter(m => daysAgo(m.date) <= 14 && m.status !== "판매완료").length;
  $("#promo-count").textContent = num(n);
  $("#promo").hidden = closed || !n;
}
function renderAll(){ computeHot(); renderHome(); renderHomeArtist(); renderMarket(); renderPosts(); renderSaved(); renderPromo(); renderBoard(); }

/* ================= 홈 그림 ================= */
$("#hero-art").innerHTML = `<div class="stage-in">
  <div class="spot s1"></div><div class="spot s2"></div><div class="spot s3"></div>
  <div class="gear g-strat"><img class="render" src="gear-cv-60s-strat.webp" alt=""></div>
  <div class="gear g-lp"><img class="render" src="gear-lp-50s-goldtop.webp" alt=""></div>
  <div class="gear g-amp"><img class="render" src="gear-deluxe-reverb.webp" alt=""></div>
  <div class="gear g-p1"><img class="render" src="gear-bd-2.webp" alt=""></div>
  <div class="gear g-p2"><img class="render" src="gear-ts9.webp" alt=""></div>
  <div class="floor"></div>
</div>`;;
{
  const bar = $("#topbar");
  const onScroll = () => bar.classList.toggle("scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive:true }); onScroll();
}

async function afterAuth(){ await Promise.all([loadConvs(), syncSaves(), loadNotes(), loadMyLikes()]); startRealtime(); startNotes(); renderAccount(); renderAll(); }
/* ================= 시작 ================= */
renderAccount(); renderAll(); route();
(async () => {
  if (DEMO) { const pb = $("#preview-bar"); pb.hidden = false; pb.innerHTML = `미리보기예요. 가입·판매·채팅 모두 써 볼 수 있고, 여기서 한 일은 이 브라우저에만 저장돼요. 처음 가입한 계정은 운영자가 돼요. <button type="button" class="link-btn" id="lb-reset">처음 상태로 되돌리기</button>`; }
  if (LIB_FAIL) $("#preview-bar").textContent = "로그인 기능을 불러오지 못했어요. 네트워크를 확인하고 새로고침해 주세요.";
  await loadMe(); await loadData(); await Promise.all([loadConvs(), syncSaves(), loadNotes(), loadMyLikes()]); startRealtime(); startNotes(); renderAccount(); renderAll(); route();
  if (sb) sb.auth.onAuthStateChange(async (event) => {
    // 이 안에서 Supabase를 바로 기다리면 로그인 잠금이 서로 막혀 멈출 수 있어서, 한 박자 뒤에 처리해요
    if (event === "SIGNED_OUT" && me && !loggingOut) { setTimeout(async () => { me = null; clearMyState(); await loadData(); renderAccount(); renderAll(); route(); }, 0); }
    if (event === "SIGNED_IN") { setTimeout(async () => { if (!me) await loadMe(); await Promise.all([loadConvs(), syncSaves(), loadNotes(), loadMyLikes()]); startRealtime(); startNotes(); renderAccount(); renderAll(); }, 300); }
  });
})();
}
