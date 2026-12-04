/* ===== أخبار التموين — app ===== */
const C = window.CFG || {};
const CATS = C.CATS || ["الأخبار","أسعار السلع","البطاقات التموينية","الأسواق","قرارات وزارية","تحقيقات"];
const SECTIONS = C.SECTIONS || ["أخبار مصر","أخبار رئاسة الجمهورية","أخبار مجلس الوزراء","أخبار وزارة التموين","أخبار حماية المستهلك"];
const CATCOL = C.CAT_COLORS || {};
const SLOTS = [["","تلقائي (حسب الأحدث)"],["hero","الخبر الرئيسي (سلايدر أعلى الصفحة)"],["ticker","شريط العاجل"],["sidebar","الأكثر قراءة"],["video","فيديوهات"],["photo","صور من الحدث"]];
const LIVE = !!(C.SUPABASE_URL && C.ANON_KEY);

/* ---------- helpers ---------- */
const esc = s => String(s==null?"":s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const num = n => n==null ? "-" : Number(n).toLocaleString("ar-EG");
const fdate = d => new Date(d).toLocaleDateString("ar-EG",{day:"numeric",month:"long",year:"numeric"});
const fday  = d => new Date(d).toLocaleDateString("ar-EG",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
const tok = () => localStorage.getItem("tw_tok");
const S = (tag,path,sw) => `<svg viewBox="0 0 24 24" width="${sw||16}" height="${sw||16}" fill="currentColor">${path}</svg>`;

const ICO = {
  home:S("home",'<path d="M12 3 2 11h3v9h5v-6h4v6h5v-9h3z"/>',15),
  search:S("search",'<path d="M10.5 3a7.5 7.5 0 1 0 4.6 13.4l4.2 4.2 1.4-1.4-4.2-4.2A7.5 7.5 0 0 0 10.5 3zm0 2a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11z"/>',15),
  play:S("play",'<path d="M7 4.5 19 12 7 19.5z"/>',15),
  cam:S("cam",'<path d="M9 3h6l1.5 2H21a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h4.5zM12 8a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6z"/>',15),
  chart:S("chart",'<path d="M4 13h3v8H4zM10.5 7h3v14h-3zM17 3h3v18h-3z"/>',15),
  bolt:S("bolt",'<path d="M13 2 4 14h6l-1 8 9-12h-6z"/>',14),
  cal:S("cal",'<path d="M7 2v2H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-3V2h-2v2H9V2zm13 8v10H4V10zM7 12h4v4H7z"/>',19),
  chat:S("chat",'<path d="M12 3c5 0 9 3.4 9 7.6 0 4.2-4 7.6-9 7.6-1 0-2-.1-2.9-.4L4 20l1.2-3.2C3.8 15.5 3 13.2 3 10.6 3 6.4 7 3 12 3z"/>',19),
  shield:S("shield",'<path d="M12 2 4 5v7c0 5 3.4 8.4 8 10 4.6-1.6 8-5 8-10V5zm-1.2 13.2-3.3-3.3 1.4-1.4 1.9 1.9 4.3-4.3 1.4 1.4z"/>',19),
  cart:S("cart",'<path d="M7 4h2l1 2h11l-2 8H9L7.4 6H4V4zm2 12a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm9 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/>',19),
  mail:S("mail",'<path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm9 7.2L4.6 7v10.5h14.8V7z"/>',15),
  check:S("check",'<path d="M12 2 4 5v7c0 5 3.4 8.4 8 10 4.6-1.6 8-5 8-10V5zm-1.2 13.2-3.3-3.3 1.4-1.4 1.9 1.9 4.3-4.3 1.4 1.4z"/>',17),
  scale:S("scale",'<path d="M11 3h2v2h5l3 8h-6a3 3 0 0 0 3 3v2H6v-2a3 3 0 0 0 3-3H3l3-8h5zm-5.2 8h3.6L7.7 6.6zm8.4 0h3.6L15.3 6.6zM11 20h2v2h-2z"/>',17),
  people:S("people",'<path d="M9 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8zm8 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM9 14c3.3 0 6 1.8 6 4v2H3v-2c0-2.2 2.7-4 6-4zm8 0c2.8 0 5 1.4 5 3.3V20h-4v-2c0-1.5-.7-2.9-1.9-3.9.3 0 .6-.1.9-.1z"/>',17),
  fb:S("fb",'<path d="M13.5 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.3-1.5 1.6-1.5h1.6V3.6c-.3 0-1.3-.1-2.4-.1-2.4 0-4.1 1.5-4.1 4.2v2.2H7.5V13h2.7v8z"/>',14),
  yt:S("yt",'<path d="M22 8.2s-.2-1.5-.8-2.1c-.8-.8-1.7-.8-2.1-.9C16.9 5 12 5 12 5s-4.9 0-7.1.2c-.4 0-1.3 0-2.1.9C2.2 6.7 2 8.2 2 8.2S1.8 10 1.8 11.8v1.6C1.8 15.2 2 17 2 17s.2 1.5.8 2.1c.8.8 1.8.8 2.2.9 1.6.1 6.9.2 6.9.2s4.9 0 7.1-.2c.4 0 1.3 0 2.1-.9.6-.6.8-2.1.8-2.1s.2-1.8.2-3.6v-1.6c0-1.8-.2-3.6-.2-3.6zM9.8 15V9.2l6.2 2.9z"/>',14),
  x:S("x",'<path d="M17.5 3h3.1l-6.8 7.8L21.7 21h-5.6l-4.4-5.7L6.6 21H3.5l7.2-8.2L2.8 3h5.7l4 5.2zm-1 16h1.7L7.6 4.7H5.8z"/>',13),
  ig:S("ig",'<path d="M12 2.2c3.2 0 3.6 0 4.9.1 1.2.1 1.8.3 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1 .4 2.2.1 1.3.1 1.7.1 4.9s0 3.6-.1 4.9c-.1 1.2-.3 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1 .4-2.2.4-1.3.1-1.7.1-4.9.1s-3.6 0-4.9-.1c-1.2-.1-1.8-.3-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1-.4-2.2C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.9c.1-1.2.3-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1-.4 2.2-.4C8.4 2.2 8.8 2.2 12 2.2zm0 3.1a6.7 6.7 0 1 0 0 13.4 6.7 6.7 0 0 0 0-13.4zm0 11a4.3 4.3 0 1 1 0-8.6 4.3 4.3 0 0 1 0 8.6zm8.5-11.3a1.6 1.6 0 1 1-3.2 0 1.6 1.6 0 0 1 3.2 0z"/>',14),
  tg:S("tg",'<path d="M21.9 4.3 18.7 20c-.2 1-.9 1.3-1.8.8l-4.8-3.5-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.9 9-8.1c.4-.3-.1-.5-.6-.2L6.3 13.4 1.6 12c-1-.3-1-1 .2-1.5L20.5 3.3c.9-.3 1.6.2 1.4 1z"/>',14),
  pen:S("pen",'<path d="M3 17.2 14.4 5.8l3.8 3.8L6.8 21H3zM15.8 4.4l1.6-1.6a1.4 1.4 0 0 1 2 0l1.8 1.8a1.4 1.4 0 0 1 0 2l-1.6 1.6z"/>',22),
  eagle:S("eagle",'<path d="M12 2c1.4 0 2.5 1.1 2.5 2.5 0 .6-.2 1.1-.5 1.5l1 .9-.9.3.3 1.5-2.4-1.4-2.4 1.4.3-1.5-.9-.3 1-.9c-.3-.4-.5-.9-.5-1.5C9.5 3.1 10.6 2 12 2zM6 8l-4 3 4.6-.6zM18 8l4 3-4.6-.6zM12 9c3 0 5.5 1.6 6.6 4H17l-1.4 2h-7.2L7 13H5.4C6.5 10.6 9 9 12 9zm-3 8h6l-1 2h-4z"/>',20),
  pin:S("pin",'<path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/>',15)
};
const svcIco = k => ICO[k] || ICO.cart;
const ICON_FOR = cat => /سعر|أسعار|الأسواق/.test(cat) ? ICO.chart : /حماي|تحقيق/.test(cat) ? ICO.shield : /بطاق/.test(cat) ? ICO.cal : ICO.bolt;
const catColor = c => CATCOL[c] || "#123a70";

/* ---------- data ---------- */
async function api(path, opt={}){
  if(opt.json) opt.body = JSON.stringify(opt.json);
  const send = (t) => {
    const h = {apikey:C.ANON_KEY, Authorization:"Bearer " + t, ...(opt.headers||{})};
    if(opt.json) h["Content-Type"]="application/json";
    return fetch(C.SUPABASE_URL + path, {method:opt.method||"GET", headers:h, body:opt.body});
  };
  const useAuth = !!(opt.auth && tok());
  let r = await send(useAuth ? tok() : C.ANON_KEY);
  if(r.status === 401 && useAuth){
    localStorage.removeItem("tw_tok"); localStorage.removeItem("tw_rt");
    r = await send(C.ANON_KEY);
  }
  if(!r.ok) throw new Error(await r.text());
  const t = await r.text(); return t ? JSON.parse(t) : null;
}
const SAMPLE = [{id:1,title:"عنوان تجريبي",category:"الأخبار",summary:"نص تجريبي",body:"نص تجريبي",created_at:new Date().toISOString(),published:true}];
const getArticles = () => LIVE ? api("/rest/v1/articles?select=*&order=created_at.desc&limit=200",{auth:true}) : Promise.resolve(SAMPLE);
const getPrices = () => LIVE ? api("/rest/v1/prices?select=*&order=sort.asc") : Promise.resolve([]);
const getCerts = async () => LIVE ? (await api("/rest/v1/certs?select=*&order=id.asc")||[]).filter(k=>k.title!=="__home__") : [];
let PROF = null;
async function getProfile(){
  if(PROF) return PROF;
  if(!LIVE) return (PROF={});
  try{ const r = await api("/rest/v1/profile?select=*&id=eq.1"); PROF = (r&&r[0]) || {}; }catch(x){ PROF = {}; }
  return PROF;
}
/* الصفحة الرئيسية: خريطة توزيع الأخبار (خبر رئيسي / شريط عاجل / أهم الأخبار / فيديو / صور)
   تُحفظ داخل صف الإعدادات في جدول الملف الشخصي (id=2) لتظل قابلة للتعديل من لوحة التحكم بدون أي تعديل بالكود. */
let HOMECFG = null, CFGID = null, BOARD = null;
async function getHomeCfg(){
  if(HOMECFG) return HOMECFG;
  let o = {};
  try{
    const r = await api("/rest/v1/certs?select=id,image_url&title=eq.__home__");
    if(r && r[0]){ CFGID = r[0].id; o = r[0].image_url ? JSON.parse(r[0].image_url) : {}; }
  }catch(e){ o = {}; }
  HOMECFG = {slots:(o && o.slots) || {}, govs:(o && o.govs) || {}, board:(o && o.board) || null, wf:(o && o.wf) || {}, roles:(o && o.roles) || {}};
  BOARD = HOMECFG.board;
  return HOMECFG;
}
const slotOf = (a, M) => (M && M.slots && M.slots[String(a.id)]) || "";
const govOf  = (a, M) => (M && M.govs  && M.govs[String(a.id)])  || "";
async function saveHomeCfg(M){
  const payload = JSON.stringify(M);
  if(CFGID) await api("/rest/v1/certs?id=eq."+CFGID, {method:"PATCH", auth:true, json:{image_url:payload}});
  else {
    const r = await api("/rest/v1/certs", {method:"POST", auth:true, headers:{Prefer:"return=representation"},
      json:{title:"__home__", image_url:payload}});
    CFGID = (r && r[0] && r[0].id) || null;
  }
  HOMECFG = M;
}
async function setMeta(id, kind, val){
  const M = await getHomeCfg();
  const box = kind === "gov" ? M.govs : M.slots;
  if(val) box[String(id)] = val; else delete box[String(id)];
  await saveHomeCfg(M);
}
const authorName = P => (P && P.name) ? P.name : (C.AUTHOR || "");
const avatar = (P, cls) => (P && P.photo_url)
  ? `<div class="${cls||"av"}"><img src="${esc(P.photo_url)}" alt="" loading="lazy" decoding="async"></div>`
  : `<div class="${cls||"av"}">${esc((authorName(P)||"ع").trim()[0]||"ع")}</div>`;

/* ---------- chrome ---------- */
const dateStr = () => fday(new Date());
function timeStr(){
  const d = new Date(), h = d.getHours(), m = String(d.getMinutes()).padStart(2,"0");
  const hh = h % 12 === 0 ? 12 : h % 12;
  const part = h < 12 ? "صباحًا" : h < 16 ? "ظهرًا" : "مساءً";
  return "الساعة " + hh + ":" + m + " " + part;
}
function tickClock(){
  const a = document.getElementById("ck-d"), b = document.getElementById("ck-t");
  if(a) a.textContent = dateStr(); if(b) b.textContent = timeStr();
}
setInterval(tickClock, 30000);

function socialStrip(){
  const list = (C.SOCIAL && C.SOCIAL.length) ? C.SOCIAL.map(s=>`<a href="${esc(s[1])}" target="_blank" rel="noopener" aria-label="${esc(s[0])}">${ICO[s[0]]||""}</a>`).join("")
    : ["fb","yt","x","ig","tg"].map(k=>`<span aria-hidden="true">${ICO[k]}</span>`).join("");
  return `<div class="tb-soc">${list}</div>`;
}
function topbar(){
  return `<div class="topbar"><div class="wrap">
    <div class="tb-links"><a href="#/about">من نحن</a><a href="#/about">اتصل بنا</a><a href="#/sitemap">خريطة الموقع</a></div>
    <form class="tb-search" onsubmit="return doSearch(event)"><input id="q" type="search" placeholder="ابحث في الموقع ..." aria-label="بحث"><button type="submit" aria-label="بحث">${ICO.search}</button></form>
    <div class="tb-clock"><span id="ck-d">${dateStr()}</span><span class="sep">•</span><span id="ck-t">${timeStr()}</span></div>
  </div></div>`;
}
function masthead(Pr){
  const n = String(C.SITE_NAME||"\u0623\u062e\u0628\u0627\u0631 \u0627\u0644\u062a\u0645\u0648\u064a\u0646").trim().split(/\s+/);
  const board = (BOARD && BOARD.length) ? BOARD : (C.BOARD||[]).map(b=>({title:b[0], name:b[1], photo:""}));
  const cards = board.map((b,i)=>{
    const img = b.photo ? b.photo : (i===0 && Pr && Pr.photo_url ? Pr.photo_url : "");
    const ini = esc(String(b.name||"\u0639").replace(/^\u0627\u0644?\u062f\u0643\u062a\u0648\u0631\s*/,"").trim()[0]||"\u0639");
    return `<a class="bcard" href="#/about"><span class="ph">${img?`<img src="${esc(img)}" alt="">`:ini}</span><span class="tx"><i>${esc(b.title||"")}</i><b>${esc(b.name||"")}</b></span></a>`;
  }).join("");
  return `<header class="masthead"><div class="wrap">
    <img class="mh-art" src="masthead.svg" alt="">
    <a class="brand" href="#/">
      <span class="brand-txt"><span class="b1">${esc(n[0]||"")}</span><span class="b2">${esc(n.slice(1).join(" "))}</span></span>
      <span class="brand-sub">${esc(C.TAGLINE||"")}</span>
    </a>
    <div class="mh-left"><img class="mh-build" src="ministry.svg" alt="ministry"></div>
  </div>
  <div class="board-row">${cards}</div></header>`;
}
function nav(on){
  const items = C.NAV || [];
  return `<nav class="mainnav"><div class="wrap">
    <a class="home ${on==="home"?"on":""}" href="#/" aria-label="الرئيسية">${ICO.home}</a>
    ${items.map(it=>`<a href="${it[1]}" class="${on===it[0]?"on":""}">${esc(it[0])}</a>`).join("")}
  </div></nav>`;
}
function breaking(A, M){
  const t = A.filter(a => slotOf(a, M) === "ticker");
  const items = (t.length ? t : A).slice(0,6).map(a => esc(a.title));
  if(!items.length) return "";
  const line = items.join(" &nbsp;•&nbsp; ") + " &nbsp;•&nbsp; ";
  return `<div class="breaking">
    <div class="lbl">${ICO.bolt} شريط عاجل</div>
    <div class="tick"><div class="track" id="ticktrack"><span>${line}</span><span aria-hidden="true">${line}</span></div></div>
    <div class="arrows"><button type="button" onclick="tickStep(-1)" aria-label="السابق">«</button><button type="button" onclick="tickStep(1)" aria-label="التالي">»</button></div>
  </div>`;
}
let tickOff = 0;
function tickStep(d){
  const tr = document.getElementById("ticktrack"); if(!tr) return;
  tickOff = (tickOff + d * 6 + 40) % 40;
  tr.style.animationDelay = (-tickOff) + "s";
}
function foot(){
  const board = C.BOARD || [], feats = C.FEATURES || [];
  const soc = (C.SOCIAL && C.SOCIAL.length)
    ? C.SOCIAL.map(s=>`<a href="${esc(s[1])}" target="_blank" rel="noopener" aria-label="${esc(s[0])}">${ICO[s[0]]||""}</a>`).join("")
    : ["fb","yt","x","ig","tg"].map(k=>`<span aria-hidden="true">${ICO[k]}</span>`).join("");
  return `<footer>
    <div class="ribbon"></div>
    <div class="wrap ftop">
      <div class="fl"><b>أخبار <i>التموين</i></b><span>${esc(C.SUBTAG||C.TAGLINE||"")}</span></div>
      <div class="feats">${feats.map(f=>`<div>${ICO[f[1]]||ICO.check}${esc(f[0])}</div>`).join("")}</div>
    </div>
    <div class="wrap fnames"><span class="fe">${ICO.pen}</span>${board.map(b=>`<div><span>${esc(b[0])}</span><b>${esc(b[1])}</b></div>`).join("")}<span class="fe">${ICO.eagle}</span></div>
    <div class="wrap fbot">
      <span>جميع الحقوق محفوظة <b>${esc(FULL())}</b> ${new Date().getFullYear()} ©</span>
      <span class="motto">${esc(C.MOTTO||"")}</span>
      <div class="fsoc">${soc}</div>
    </div>
  </footer>${C.WA?`<a class="wa" href="https://wa.me/${esc(C.WA)}">واتساب</a>`:""}`;
}
const page = (on, A, Pr, inner, M) => `<div class="pub">${topbar()}${masthead(Pr)}${nav(on)}${breaking(A, M)}${inner}${foot()}</div>`;

/* ---------- pieces ---------- */
function thumb(a, cls){
  if(a.image_url) return `<span class="${cls||"im"}"><img src="${esc(a.image_url)}" alt="${esc(a.title)}" loading="lazy" decoding="async"></span>`;
  return `<span class="${cls||"im"}" style="display:grid;place-items:center;height:100%;background:linear-gradient(135deg,${catColor(a.category)},#0a2547);color:#fff;font-weight:800;font-size:12px">${esc(a.category||"")}</span>`;
}
function sideNews(A, title){
  const items = A.slice(0,5);
  return `<aside class="panel side-news">
    <div class="sec-h red">${ICO.chart} ${esc(title||"أهم الأخبار")}</div>
    <ul class="side-list">${items.map((a,i)=>`<li><span class="n">${i+1}</span><a href="#/a/${a.id}">${esc(a.title)}</a>${a.image_url?`<span class="th"><img src="${esc(a.image_url)}" alt="" loading="lazy" decoding="async"></span>`:""}</li>`).join("") || `<li class="empty">لا توجد أخبار بعد</li>`}</ul>
  </aside>`;
}
function pricePanel(P, link){
  if(!P.length) return "";
  return `<div class="panel"><div class="sec-h navy">${ICO.chart} أسعار اليوم${link?`<a class="more-link" href="#/prices">كل الأسعار ←</a>`:""}</div>
    <table class="price"><tr><th>السلعة</th><th>اليوم</th><th>أمس</th><th></th></tr>
    ${P.slice(0,8).map(p=>{const d=(p.today==null||p.yesterday==null)?null:p.today-p.yesterday;
      return `<tr><td>${esc(p.name)}</td><td>${num(p.today)}</td><td>${num(p.yesterday)}</td><td class="${d>0?"up":d<0?"dn":"fl"}">${d>0?"▲":d<0?"▼":"–"}</td></tr>`}).join("")}
    </table></div>`;
}
const ncard = a => `<a class="ncard" href="#/a/${a.id}">${thumb(a)}<div class="nb"><span class="chip">${esc(a.category)}</span><h3>${esc(a.title)}</h3><div class="meta">${fdate(a.created_at)}</div></div></a>`;
function video(u){
  if(!u) return ""; let m; const e = esc(u);
  if(m = u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/|live\/))([\w-]{11})/))
    return `<div class="vid"><iframe loading="lazy" src="https://www.youtube-nocookie.com/embed/${m[1]}" allowfullscreen title="video"></iframe></div>`;
  if(/facebook\.com|fb\.watch/.test(u))
    return `<div class="vid"><iframe loading="lazy" src="https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(u)}&show_text=false" allowfullscreen title="video"></iframe></div>`;
  return `<video class="vidf" controls preload="none" playsinline src="${e}"></video>`;
}
const paras = t => String(t||"").split(/\n\s*\n|\n/).filter(x=>x.trim()).map(p=>`<p>${esc(p)}</p>`).join("");

function heroSlider(slides){
  if(!slides.length) return "";
  return `<div class="hero" id="hero">${slides.map((a,i)=>`
    <a class="slide ${i===0?"on":""}" href="#/a/${a.id}">
      ${a.image_url?`<img src="${esc(a.image_url)}" alt="${esc(a.title)}" ${i?"loading=\"lazy\"":"loading=\"eager\""} decoding="async">`
        :`<span style="display:block;width:100%;height:100%;background:linear-gradient(135deg,${catColor(a.category)},#0a2547)"></span>`}
      <span class="ov"></span>
      <span class="cap"><span class="kick">${esc(a.category)}</span><h1>${esc(a.title)}</h1>
        ${a.summary?`<span class="sum">${esc(a.summary)}</span>`:""}
        <span class="rd">اقرأ المزيد ←</span></span>
    </a>`).join("")}
    ${slides.length>1?`<div class="dots">${slides.map((a,i)=>`<button class="dot ${i===0?"on":""}" type="button" onclick="goSlide(${i})" aria-label="خبر ${i+1}"></button>`).join("")}</div>`:""}
  </div>`;
}
let heroTimer = null, heroIdx = 0;
function goSlide(i){
  const h = document.getElementById("hero"); if(!h) return;
  const sl = h.querySelectorAll(".slide"), dt = h.querySelectorAll(".dot");
  if(!sl.length) return;
  heroIdx = (i + sl.length) % sl.length;
  sl.forEach((s,k)=>s.classList.toggle("on", k===heroIdx));
  dt.forEach((d,k)=>d.classList.toggle("on", k===heroIdx));
  clearInterval(heroTimer);
  if(sl.length>1) heroTimer = setInterval(()=>goSlide(heroIdx+1), 7000);
}

function sectionBlocks(pub){
  return `<div class="secblocks">`+SECTIONS.map(c=>{
    const list = pub.filter(a => a.category === c).slice(0,3);
    return `<section class="panel secblock">
      <div class="sec-h" style="background:${catColor(c)}">${ICON_FOR(c)} ${esc(c)}<a class="more-link" href="#/c/${encodeURIComponent(c)}">المزيد ←</a></div>
      ${list.length?`<div class="ngrid">${list.map(ncard).join("")}</div>`:`<div class="empty">لا توجد أخبار في هذا القسم بعد.</div>`}
    </section>`;}).join("")+`</div>`;
}
function sideVid(vid){
  if(!vid.length) return "";
  const v = vid[0];
  return `<div class="panel side-media">
    <div class="sec-h red">${ICO.play} فيديوهات أخبار التموين<a class="more-link" href="#/videos">المزيد ←</a></div>
    <a class="vbig" href="#/a/${v.id}">${v.image_url?`<img src="${esc(v.image_url)}" alt="" loading="lazy" decoding="async">`:""}<span class="play"><i></i></span><span class="vcap">${esc(v.title)}</span></a>
  </div>`;
}
function sidePhotos(photos){
  if(!photos.length) return "";
  return `<div class="panel side-media">
    <div class="sec-h navy">${ICO.cam} صور من الحدث<a class="more-link" href="#/photos">المزيد ←</a></div>
    <div class="phgrid sm">${photos.slice(0,4).map(a=>`<a class="pcard" href="#/a/${a.id}"><img src="${esc(a.image_url)}" alt="" loading="lazy" decoding="async"><span>${esc(a.title)}</span></a>`).join("")}</div>
  </div>`;
}
function servicesPanel(){
  const svc = C.SERVICES || [];
  return `<div class="panel" style="margin-bottom:12px">
    <div class="sec-h navy">${ICO.people} خدمات القارئ</div>
    <div class="svc">${svc.map(s=>`<a href="${esc(s[2])}"><i>${svcIco(s[1])}</i><span>${esc(s[0])}</span></a>`).join("")}</div>
  </div>`;
}
function newsBox(){
  return `<div class="panel news-box">
    <div class="sec-h red">${ICO.mail} تواصل مع التحرير</div>
    <div class="body">
      <p>عندك خبر أو صورة من الشارع؟ ابعتلنا</p>
      <a class="biglink" href="${C.WA?("https://wa.me/"+esc(C.WA)):"#/about"}">${C.WA?"واتساب التحرير":"صفحة التواصل"}</a>
      <div class="hint2">يتم نشر الأخبار بعد التحقق منها</div>
    </div>
  </div>`;
}

/* ---------- governorates + media pages ---------- */
function govStrip(){
  const g = C.GOVS || [];
  if(!g.length) return "";
  return `<section class="panel govstrip">
    <div class="gov-h">${ICO.pin} أخبار التموين في المحافظات<a class="more-link" href="#/govs" style="margin-right:auto;font-size:12px">كل المحافظات ←</a></div>
    <div class="gov-list">${g.map(x=>`<a href="#/g/${encodeURIComponent(x)}">${esc(x)}</a>`).join("")}</div>
  </section>`;
}
async function govsPage(){
  const [A,Pr,M] = await Promise.all([getArticles(),getProfile(),getHomeCfg()]);
  const pub = A.filter(a => a.published !== false);
  const g = C.GOVS || [];
  const count = n => pub.filter(a => govOf(a,M) === n).length;
  const inner = `<main class="wrap main">
    <div class="panel" style="margin-bottom:12px"><div class="sec-h red">${ICO.pin} محافظات مصر</div>
      <div style="padding:10px 12px;font-size:13px;color:var(--mut)">اختر المحافظة لعرض أخبار التموين الخاصة بها</div></div>
    <div class="govgrid">${g.map(n=>`<a href="#/g/${encodeURIComponent(n)}"><b>${esc(n)}</b><span>${count(n)?count(n)+" خبر":"لا توجد أخبار"}</span></a>`).join("")}</div>
  </main>`;
  return page("govs", A, Pr, inner);
}
async function govPage(name){
  const [A,Pr,M] = await Promise.all([getArticles(),getProfile(),getHomeCfg()]);
  const hit = A.filter(a => a.published !== false && (govOf(a,M) === name || (a.title+" "+a.summary+" "+a.body).includes(name)));
  const inner = `<main class="wrap main">
    <div class="panel" style="margin-bottom:12px"><div class="sec-h red">${ICO.pin} أخبار التموين في ${esc(name)}</div>
      <div style="padding:10px 12px;font-size:13px;color:var(--mut)">عدد الأخبار: <b>${hit.length}</b></div></div>
    <div class="ngrid" style="padding:0">${hit.length?hit.map(ncard).join(""):`<div class="panel empty">لا توجد أخبار منشورة عن ${esc(name)} بعد. أخبار المحافظة هتظهر هنا أول ما يتم نشرها.</div>`}</div>
  </main>`;
  return page("", A, Pr, inner);
}
async function videosPage(){
  const [A,Pr] = await Promise.all([getArticles(),getProfile()]);
  const list = A.filter(a => a.published !== false && (a.slot === "video" || a.video_url));
  const inner = `<main class="wrap main"><div class="panel" style="margin-bottom:12px"><div class="sec-h navy">${ICO.play} فيديوهات أخبار التموين</div>
    <div style="padding:10px 12px;font-size:13px;color:var(--mut)">عدد الفيديوهات: <b>${list.length}</b></div></div>
    <div class="vidrow" style="padding:0">${list.length?list.map(a=>`<a class="vcard" href="#/a/${a.id}"><span class="body">${a.image_url?`<img src="${esc(a.image_url)}" alt="" loading="lazy">`:""}<span class="play"><i></i></span></span><span class="cap">${esc(a.title)}</span></a>`).join(""):`<div class="panel empty">لا توجد فيديوهات منشورة بعد.</div>`}</div>
  </main>`;
  return page("", A, Pr, inner);
}
async function photosPage(){
  const [A,Pr] = await Promise.all([getArticles(),getProfile()]);
  const list = A.filter(a => a.published !== false && a.image_url);
  const inner = `<main class="wrap main"><div class="panel" style="margin-bottom:12px"><div class="sec-h navy">${ICO.cam} صور من الحدث</div>
    <div style="padding:10px 12px;font-size:13px;color:var(--mut)">عدد الصور: <b>${list.length}</b></div></div>
    <div class="phgrid" style="padding:0;grid-template-columns:repeat(auto-fit,minmax(190px,1fr))">${list.map(a=>`<a class="pcard" href="#/a/${a.id}"><img src="${esc(a.image_url)}" alt="" loading="lazy" style="height:130px"><span>${esc(a.title)}</span></a>`).join("")}</div>
  </main>`;
  return page("", A, Pr, inner);
}
function goNewsletter(e){
  if(e) e.preventDefault();
  const jump = () => { const i = document.getElementById("nmail"); if(i){ i.scrollIntoView({behavior:"smooth", block:"center"}); i.focus(); } };
  if(document.getElementById("nmail")) jump(); else { location.hash = "#/"; setTimeout(jump, 900); }
  return false;
}

/* ---------- home ---------- */
async function home(){
  const [A,P,Pr,M] = await Promise.all([getArticles(),getPrices(),getProfile(),getHomeCfg()]);
  const pub = A.filter(a => a.published !== false);
  if(!pub.length) return page("home", A, Pr, `<main class="wrap main"><div class="panel empty">لا توجد أخبار منشورة بعد. ادخل لوحة التحكم وضيف أول خبر.</div></main>`);

  let slides = pub.filter(a => slotOf(a,M) === "hero").slice(0,5);
  if(!slides.length) slides = pub.slice(0,4);
  let most = pub.filter(a => slotOf(a,M) === "sidebar").slice(0,5);
  if(!most.length) most = pub.filter(a => slides.indexOf(a) === -1).slice(0,5);
  const vid = pub.filter(a => slotOf(a,M) === "video" || a.video_url).slice(0,3);
  const photos = pub.filter(a => a.image_url && (slotOf(a,M) === "photo" || vid.indexOf(a) === -1)).slice(0,4);
  const used = slides.concat(most, vid, photos);
  let rest = pub.filter(a => used.indexOf(a) === -1);
  if(rest.length < 6) rest = rest.concat(pub.filter(a => rest.indexOf(a) === -1 && slides.indexOf(a) === -1));
  rest = rest.slice(0,9);

  const CARD5 = C.CARDS5 || [];
  const pick = cat => { const a = pub.find(x => x.category === cat && x.image_url); return a ? a.image_url : ((pub.find(x=>x.image_url)||{}).image_url || ""); };
  const cards = CARD5.map(c=>{
    const img = pick(c[3]);
    return `<div class="c5">
      <div class="c5-h">${esc(c[0])}</div>
      <div class="c5-b">
        ${img?`<img src="${esc(img)}" alt="" loading="lazy" decoding="async">`:""}
        ${c[4]?`<ul class="c5-l">${c[4].map(b=>`<li>${esc(b)}</li>`).join("")}</ul>`:`<p class="c5-cap">${esc(c[2]||"")}</p>`}
      </div>
      <a class="c5-m" href="${c[1]}">المزيد «</a>
    </div>`;
  }).join("");

  const media = (vid.length||photos.length) ? `<div class="mediagrid">
      <section class="panel"><div class="sec-h navy">${ICO.play} فيديوهات أخبار التموين<a class="more-link" href="#/videos">المزيد من الفيديوهات ←</a></div>
        <div class="vidrow">${vid.length?vid.map(a=>`<a class="vcard" href="#/a/${a.id}"><span class="body">${a.image_url?`<img src="${esc(a.image_url)}" alt="" loading="lazy" decoding="async">`:""}<span class="play"><i></i></span></span><span class="cap">${esc(a.title)}</span></a>`).join(""):`<div class="empty">لا توجد فيديوهات بعد</div>`}</div>
      </section>
      <section class="panel"><div class="sec-h navy">${ICO.cam} صور من الحدث<a class="more-link" href="#/photos">المزيد من الصور ←</a></div>
        <div class="phgrid">${photos.map(a=>`<a class="pcard" href="#/a/${a.id}"><img src="${esc(a.image_url)}" alt="" loading="lazy" decoding="async"><span>${esc(a.title)}</span></a>`).join("")}</div>
      </section>
    </div>` : "";

  const inner = `<main class="wrap main">
    <div class="homegrid">
      ${sideNews(most,"أهم الأخبار الآن")}
      ${heroSlider(slides)}
      <div class="leftcol">${sideVid(vid)}${sidePhotos(photos)}</div>
    </div>
    <div class="cards5">${cards}</div>
    ${sectionBlocks(pub)}
    <div class="lowgrid">
      <section class="panel"><div class="sec-h red">${ICO.bolt} أحدث الأخبار</div>
        <div class="ngrid">${rest.length?rest.map(ncard).join(""):`<div class="empty">لا مزيد من الأخبار</div>`}</div></section>
      <div>${pricePanel(P,true)}</div>
    </div>
  </main>`;
  return page("home", A, Pr, inner, M);
}

/* ---------- category / prices ---------- */
async function cat(c){
  const [A,Pr] = await Promise.all([getArticles(),getProfile()]);
  const list = A.filter(a => a.category === c && a.published !== false);
  const inner = `<main class="wrap main">
    <div class="panel" style="margin-bottom:12px"><div class="sec-h red">${ICON_FOR(c)} قسم ${esc(c)}</div>
      <div style="padding:10px 12px;font-size:13px;color:var(--mut)">عدد الأخبار: <b>${list.length}</b></div></div>
    <div class="ngrid" style="padding:0">${list.length?list.map(ncard).join(""):`<div class="panel empty">لا توجد أخبار في هذا القسم بعد.</div>`}</div>
  </main>`;
  return page(c, A, Pr, inner);
}
async function pricesPage(){
  const [A,P,Pr] = await Promise.all([getArticles(),getPrices(),getProfile()]);
  const inner = `<main class="wrap main"><div class="artgrid">
    <article class="art"><h1>أسعار السلع التموينية اليوم</h1>
      <p class="lead">جدول أسعار السلع الأساسية في الأسواق، ويتم تحديثه من إدارة الموقع يوميًا.</p>
      ${P.length?`<table class="price" style="margin-top:10px"><tr><th>السلعة</th><th>سعر اليوم</th><th>أمس</th><th>التغير</th></tr>
        ${P.map(p=>{const d=(p.today==null||p.yesterday==null)?null:p.today-p.yesterday;
          return `<tr><td>${esc(p.name)}</td><td><b>${num(p.today)}</b></td><td>${num(p.yesterday)}</td><td class="${d>0?"up":d<0?"dn":"fl"}">${d>0?"▲ زيادة":d<0?"▼ انخفاض":"– ثابت"}</td></tr>`}).join("")}</table>
        <p style="font-size:12.5px;color:var(--mut);margin-top:10px">الأسعار استرشادية وتختلف من محافظة لأخرى بحسب المنطقة ونوع المنتج.</p>`:`<p>لا توجد أسعار مسجلة حاليًا.</p>`}
    </article>
    <div>${sideNews(A.filter(x=>x.published!==false))}</div>
  </div></main>`;
  return page("prices", A, Pr, inner);
}

/* ---------- article ---------- */
async function art(id){
  const [A,P,Pr] = await Promise.all([getArticles(),getPrices(),getProfile()]);
  const a = A.find(x => x.id == id);
  if(!a) return page("", A, Pr, `<main class="wrap main"><div class="panel empty">الخبر غير موجود.</div></main>`);
  const side = A.filter(x => x !== a && x.published !== false).slice(0,5);
  const inner = `<main class="wrap main"><div class="artgrid">
    <article class="art">
      <div class="crumb"><a href="#/">الرئيسية</a> › <a href="#/c/${encodeURIComponent(a.category)}">${esc(a.category)}</a></div>
      <h1>${esc(a.title)}</h1>
      <div class="byline">${avatar(Pr)}<div><b>${esc(authorName(Pr))}</b><div class="meta">${fdate(a.created_at)}</div></div></div>
      ${a.summary?`<p class="lead">${esc(a.summary)}</p>`:""}
      ${a.image_url?`<img class="cover" src="${esc(a.image_url)}" alt="${esc(a.title)}" loading="eager" decoding="async">`:""}
      ${video(a.video_url)}
      ${paras(a.body)}
      <div class="tagrow"><a href="#/c/${encodeURIComponent(a.category)}">#${esc(a.category)}</a><a href="#/c/${encodeURIComponent(a.category)}">#أخبار_التموين</a></div>
    </article>
    <div style="display:flex;flex-direction:column;gap:12px">${sideNews(side)}${pricePanel(P)}</div>
  </div></main>`;
  return page(a.category, A, Pr, inner);
}

/* ---------- about / sitemap / search ---------- */
async function about(){
  const [A,K,Pr] = await Promise.all([getArticles(),getCerts(),getProfile()]);
  const inner = `<main class="wrap main"><div class="artgrid">
    <article class="art">
      <div class="byline" style="border-top:0"><div class="pav">${Pr&&Pr.photo_url?`<img src="${esc(Pr.photo_url)}" alt="">`:esc((authorName(Pr)||"ع").trim()[0])}</div>
        <div><b style="font-size:20px">${esc(authorName(Pr))}</b><div class="meta">${esc((C.AUTHOR_ROLE||[]).join(" — "))}</div></div></div>
      <p class="lead">${esc(C.BIO||"كاتب صحفي متخصص في تغطية أخبار التموين والأسواق وأسعار السلع.")}</p>
      <p>نتابع من خلال هذه البوابة كل ما يخص أخبار التموين والسلع التموينية وأسعار الأسواق المحلية وقرارات وزارة التموين والتجارة الداخلية، وما يتصل بحماية المستهلك وضبط الأسواق، مع تغطية مستمرة لخدمات المواطنين ومقررات البطاقات التموينية.</p>
      ${K.length?`<h2 class="sec-h navy" style="margin-top:16px">${ICO.cam} الأوراق والشهادات</h2><div class="cert">${K.map(k=>`<a href="${esc(k.image_url)}" target="_blank" rel="noopener"><img src="${esc(k.image_url)}" alt="${esc(k.title)}" loading="lazy"><b>${esc(k.title)}</b></a>`).join("")}</div>`:""}
      <h2 class="sec-h navy" style="margin-top:16px">للتواصل</h2>
      <p>لإرسال الأخبار أو الاستفسار عن الإعلانات يمكنكم التواصل من خلال إدارة الموقع${C.WA?` أو على واتساب <a href="https://wa.me/${esc(C.WA)}"><b>${esc(C.WA)}</b></a>`:""}.</p>
    </article>
    <div>${sideNews(A.filter(x=>x.published!==false))}</div>
  </div></main>`;
  return page("about", A, Pr, inner);
}
async function sitemap(){
  const [A,Pr] = await Promise.all([getArticles(),getProfile()]);
  const pub = A.filter(a => a.published !== false);
  const inner = `<main class="wrap main"><div class="art">
    <h1 style="font-size:24px">خريطة الموقع</h1>
    <h2 class="sec-h navy" style="margin-top:12px">الأقسام</h2>
    <div class="tagrow" style="border:0">${CATS.map(c=>`<a href="#/c/${encodeURIComponent(c)}">${esc(c)}</a>`).join("")}<a href="#/prices">أسعار اليوم</a></div>
    <h2 class="sec-h navy" style="margin-top:16px">كل الأخبار</h2>
    <ul style="padding-right:18px;line-height:2.1">${pub.map(a=>`<li><a href="#/a/${a.id}">${esc(a.title)}</a></li>`).join("")}</ul>
  </div></main>`;
  return page("", A, Pr, inner);
}
async function search(q){
  const [A,Pr] = await Promise.all([getArticles(),getProfile()]);
  const pub = A.filter(a => a.published !== false);
  const s = String(q||"").trim();
  const hit = !s ? [] : pub.filter(a => (a.title+" "+a.summary+" "+a.body+" "+a.category).toLowerCase().includes(s.toLowerCase()));
  const inner = `<main class="wrap main">
    <div class="panel" style="margin-bottom:12px"><div class="sec-h red">${ICO.search} نتائج البحث عن: ${esc(s)}</div>
      <div style="padding:10px 12px;font-size:13px;color:var(--mut)">عدد النتائج: <b>${hit.length}</b></div></div>
    <div class="ngrid" style="padding:0">${hit.length?hit.map(ncard).join(""):`<div class="panel empty">لا توجد نتائج مطابقة. جرّب كلمة أخرى.</div>`}</div>
  </main>`;
  return page("", A, Pr, inner);
}
function doSearch(e){ e.preventDefault(); const v=(document.getElementById("q")||{}).value||""; location.hash="#/s/"+encodeURIComponent(v.trim()); return false; }

/* ================= ADMIN · ROLES ================= */
const DEF_PINS = {editor:"5150", desk:"7332", chief:"9041"};
const ROLE_META = {
  editor:{t:"محرر", i:"✍️", d:"يكتب الخبر ويرسله للدسك — مش بينشر"},
  desk:{t:"الدسك والمراجعة", i:"🔎", d:"يراجع الأخبار ويعتمدها — مش بينشر"},
  chief:{t:"رئيس التحرير ومجلس الإدارة", i:"👑", d:"ينشر ويتحكم في كل حاجة"}
};
const ST = {
  draft:["مسودة","st-draft"], review:["بانتظار المراجعة","st-review"],
  approved:["تمت المراجعة","st-approved"], published:["منشور","st-pub"]
};
let PINS = null;
const role = () => sessionStorage.getItem("tw_role") || "";
const setRole = r => sessionStorage.setItem("tw_role", r);
async function hpin(s){
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("tw|" + s));
  return [...new Uint8Array(d)].map(x=>x.toString(16).padStart(2,"0")).join("").slice(0,24);
}
async function loadPins(){ try{ const M = await getHomeCfg(); PINS = M.roles || {}; }catch(e){ PINS = {}; } }
async function checkPin(r, pin){
  const h = await hpin(pin);
  if(PINS && PINS[r]) return PINS[r] === h;
  return h === await hpin(DEF_PINS[r]);
}
function wfOf(a, M){
  if(a.published) return "published";
  const w = (M && M.wf) || {}, x = w[String(a.id)];
  return (x && x.s) || "draft";
}
async function setWf(id, s){
  const M = await getHomeCfg();
  M.wf = M.wf || {};
  if(s === "published") delete M.wf[String(id)];
  else M.wf[String(id)] = {s:s, ts:Date.now(), by:role()};
  await saveHomeCfg(M);
}
const stChip = s => { const m = ST[s] || ST.draft; return `<span class="stb ${m[1]}">${m[0]}</span>`; };
const slotLabel = v => (SLOTS.find(s => s[0] === (v||"")) || SLOTS[0])[1];

function FULL(){
  return String(C.FULL_NAME || ("بوابة " + (C.SITE_NAME||"أخبار التموين"))).trim();
}
function loginScreen(msg){
  return `<div class="pub"><div class="adm-top"><div class="wrap"><b><img src="${esc(C.LOGO||"")}" alt="" style="height:26px;vertical-align:middle;margin-left:8px">${esc(FULL())} — لوحة التحكم</b><a href="#/">عرض الموقع</a></div></div>
  <div class="login"><div class="lg"><img src="${esc(C.LOGO||"")}" alt="" style="width:116px;height:116px;object-fit:contain;display:block;margin:0 auto 6px"><b>${esc(FULL())}</b><span>اختر صفتك واكتب رقم الدخول</span></div>
  ${["editor","desk","chief"].map(r=>`<div class="rcard">
    <div class="rh"><span class="ri">${ROLE_META[r].i}</span><div class="rt"><b>${ROLE_META[r].t}</b><span>${ROLE_META[r].d}</span></div></div>
    <div class="rrow"><input id="pin_${r}" type="password" inputmode="numeric" autocomplete="off" placeholder="رقم الدخول" onkeydown="if(event.key==='Enter')enterRole('${r}')">
    <button class="btn red" onclick="enterRole('${r}')">دخول</button></div></div>`).join("")}
  <div id="msg" class="err">${esc(msg||"")}</div>
  <div id="pwbox" style="display:none;margin-top:6px">
    <label>كلمة مرور الحساب (مرة واحدة على هذا الجهاز)</label>
    <input id="pw" type="password" autocomplete="off" onkeydown="if(event.key==='Enter')doLogin()">
    <button class="btn red" style="width:100%;margin-top:8px" onclick="doLogin()">دخول</button>
  </div></div></div>`;
}
async function enterRole(r){
  const el = document.getElementById("pin_"+r), m = document.getElementById("msg");
  const pin = ((el && el.value) || "").trim();
  if(!pin){ if(m) m.textContent = "اكتب رقم الدخول"; return; }
  await loadPins();
  if(!(await checkPin(r, pin))){ if(m) m.textContent = "رقم الدخول غير صحيح"; if(el) el.value = ""; return; }
  setRole(r);
  if(tok()){ route(); return; }
  const pb = document.getElementById("pwbox");
  if(pb){ pb.style.display = "block"; const p = document.getElementById("pw"); if(p) p.focus(); }
  if(m) m.textContent = "تمام ✔ اكتب كلمة مرور الحساب مرة واحدة على الجهاز ده";
}
async function doLogin(){
  const p = (document.getElementById("pw")||{}).value || "";
  try{
    const r = await api("/auth/v1/token?grant_type=password",{method:"POST",json:{email:C.ADMIN_EMAIL,password:p}});
    localStorage.setItem("tw_tok", r.access_token); localStorage.setItem("tw_rt", r.refresh_token); route();
  }catch(x){ const m = document.getElementById("msg"); if(m) m.textContent = "كلمة المرور غير صحيحة"; }
}
const login = doLogin;
function logout(){ localStorage.removeItem("tw_tok"); localStorage.removeItem("tw_rt"); sessionStorage.removeItem("tw_role"); PROF=null; route(); }
function switchRole(){ sessionStorage.removeItem("tw_role"); route(); }

let editing = null;
const toast = t => sessionStorage.setItem("tw_toast", t);

function artForm(e, R, M){
  const locked = e && R === "desk" && wfOf(e, M) === "published";
  const tail = R === "chief"
    ? `<label style="font-weight:400"><input type="checkbox" id="pub" style="width:auto;margin-left:6px" ${!e||e.published?"checked":""}> انشر الآن (لو شلت العلامة يتحفظ كمسودة ومحدش يشوفه)</label>`
    : R === "desk"
      ? `<label style="font-weight:400"><input type="checkbox" id="approve" style="width:auto;margin-left:6px" ${e&&wfOf(e,M)==="approved"?"checked":""}> اعتماد الخبر — تمت المراجعة</label>`
      : `<label style="font-weight:400"><input type="checkbox" id="tosub" style="width:auto;margin-left:6px" checked> إرسال للدسك للمراجعة بعد الحفظ</label>`;
  return `<div class="box">
    <h3>${e?"✏️ تعديل خبر":"✍️ خبر جديد"}</h3>
    ${locked?`<p class="hint">الخبر منشور بالفعل — تعديله من صلاحية رئيس التحرير.</p>`:""}
    <label>عنوان الخبر</label><input id="t" type="text" placeholder="اكتب العنوان هنا" value="${esc(e?e.title:"")}">
    <label>القسم</label><select id="c">${CATS.map(c=>`<option ${e&&e.category===c?"selected":""}>${esc(c)}</option>`).join("")}</select>
    <label>مكان الخبر في الصفحة الرئيسية</label>
    <select id="slot">${SLOTS.map(s=>`<option value="${s[0]}" ${e&&slotOf(e,M)===s[0]?"selected":""}>${esc(s[1])}</option>`).join("")}</select>
    <p class="hint">«الخبر الرئيسي» = السلايدر الكبير أعلى الصفحة. «شريط العاجل» = الشريط المتحرك. «الأكثر قراءة» = القائمة المرقّمة. «تلقائي» = حسب الأحدث.</p>
    <label>المحافظة (لو الخبر خاص بمحافظة معينة)</label>
    <select id="gov"><option value="">بدون محافظة</option>${(C.GOVS||[]).map(g=>`<option value="${esc(g)}" ${e&&govOf(e,M)===g?"selected":""}>${esc(g)}</option>`).join("")}</select>
    <label>ملخص قصير (سطر يظهر تحت العنوان)</label><input id="s" type="text" value="${esc(e?e.summary:"")}">
    <label>نص الخبر (سطر فاضي بين كل فقرة)</label><textarea id="b" rows="9">${esc(e?e.body:"")}</textarea>
    <label>صورة الغلاف ${e&&e.image_url?"(سيبها فاضية للإبقاء على الحالية)":"(مطلوبة)"}</label><input type="file" id="f" accept="image/*" data-has="${e&&e.image_url?1:0}">
    <label style="font-weight:400"><input type="checkbox" id="wm" style="width:auto;margin-left:6px" checked> علامة البوابة على الصورة (شيل العلامة لو الصورة من الوزارة أو ممنوع عليها الشعار)</label>
    <label>فيديو (اختياري): الصق رابط يوتيوب أو فيسبوك</label><input id="vu" type="text" placeholder="https://youtube.com/..." value="${esc(e&&e.video_url&&!e.video_url.includes("/storage/v1/")?e.video_url:"")}">
    <label>أو ارفع فيديو من الجهاز (حد أقصى 50 ميجا)</label><input type="file" id="vf" accept="video/*">
    ${tail}
    <div id="msg" class="err"></div>
    <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap">
      <button class="btn red" onclick="saveArt()">${e?"حفظ التعديل":(R==="editor"?"حفظ وإرسال للدسك":"حفظ الخبر")}</button>
      ${e?`<button class="btn ghost" onclick="editing=null;route()">إلغاء</button>`:""}
    </div>
  </div>`;
}

function artList(A, M, R){
  return A.map(a=>{
    const st = wfOf(a, M), acts = [];
    if(R === "editor"){
      if(st === "draft" || st === "review") acts.push(`<a href="#/admin" onclick="editing=${a.id};route()">تعديل</a>`);
    } else if(R === "desk"){
      if(st !== "published") acts.push(`<a href="#/admin" onclick="editing=${a.id};route()">مراجعة</a>`);
      if(st === "draft" || st === "review") acts.push(`<a href="#/admin" onclick="quickSt(${a.id},'approved')">اعتماد</a>`);
      if(st === "review" || st === "approved") acts.push(`<a href="#/admin" onclick="quickSt(${a.id},'draft')">إرجاع</a>`);
    } else {
      acts.push(`<a href="#/admin" onclick="editing=${a.id};route()">تعديل</a>`);
      if(st !== "published") acts.push(`<a href="#/admin" onclick="quickSt(${a.id},'published')">نشر</a>`);
      else acts.push(`<a href="#/admin" onclick="quickSt(${a.id},'approved')">إلغاء النشر</a>`);
      acts.push(`<a href="#/admin" class="del" onclick="delArt(${a.id})">حذف</a>`);
    }
    return `<tr><td><a href="#/a/${a.id}" target="_blank">${esc((a.title||"").slice(0,42))}${(a.title||"").length>42?"…":""}</a><br>
      ${stChip(st)} ${govOf(a,M)?`<span class="stb st-draft">${esc(govOf(a,M))}</span>`:""}
      <span class="slotb ${slotOf(a,M)?"":"none"}">${esc(slotLabel(slotOf(a,M)))}</span></td>
      <td style="width:118px"><div class="act">${acts.join("")}</div></td></tr>`;
  }).join("");
}

async function quickSt(id, s){
  try{
    await api("/rest/v1/articles?id=eq."+id,{method:"PATCH",auth:true,json:{published: s === "published"}});
    await setWf(id, s);
    toast(s === "published" ? "تم نشر الخبر على الموقع" : "تم تحديث حالة الخبر");
    route();
  }catch(x){ alert("حصل خطأ: " + String(x.message||x).slice(0,120)); }
}

function pricesBox(P){
  return `<div class="box"><h3>💰 أسعار اليوم</h3>
    <table class="adm"><tr><th>السلعة</th><th>اليوم</th><th>أمس</th><th></th></tr>
    ${P.map(p=>`<tr><td>${esc(p.name)}</td>
      <td><input class="pt" data-id="${p.id}" type="number" value="${p.today??""}" style="width:72px;padding:4px 6px"></td>
      <td><input class="py" data-id="${p.id}" type="number" value="${p.yesterday??""}" style="width:72px;padding:4px 6px"></td>
      <td><a href="#/admin" class="del" onclick="delPrice(${p.id})">حذف</a></td></tr>`).join("")}</table>
    <div style="margin-top:10px"><button class="btn" onclick="savePrices()">حفظ الأسعار</button></div>
    <label>إضافة سلعة جديدة</label>
    <div style="display:flex;gap:6px"><input id="pn" type="text" placeholder="اسم السلعة"><button class="btn ghost" onclick="addPrice()">إضافة</button></div>
  </div>`;
}
function certsBox(K){
  return `<div class="box"><h3>📜 الأوراق والشهادات</h3>
    <table class="adm">${K.map(k=>`<tr><td>${esc(k.title)}</td><td style="width:50px"><a href="#/admin" class="del" onclick="delCert(${k.id})">حذف</a></td></tr>`).join("") || `<tr><td class="hint">لا توجد شهادات مضافة</td></tr>`}</table>
    <label>اسم الشهادة</label><input id="kt" type="text" placeholder="مثال: كارنيه نقابة الصحفيين">
    <label>صورة الشهادة</label><input type="file" id="kf" accept="image/*">
    <div style="margin-top:8px"><button class="btn" onclick="addCert()">إضافة شهادة</button></div>
  </div>`;
}
function profileBox(Pr){
  return `<div class="box"><h3>👤 الملف الشخصي (يظهر في الهيدر وصفحة عن الكاتب)</h3>
    <div class="prof">${avatar(Pr,"pav")}
      <div style="flex:1;min-width:200px">
        <label>الاسم</label><input id="pname" type="text" value="${esc(Pr.name||"")}" placeholder="${esc(C.AUTHOR||"")}">
        <label>الصورة الشخصية</label><input type="file" id="pphoto" accept="image/*">
        ${Pr.photo_url?`<label style="font-weight:400"><input type="checkbox" id="pdel" style="width:auto;margin-left:6px"> احذف الصورة الحالية</label>`:""}
      </div>
      <button class="btn" onclick="saveProfile()">حفظ</button>
    </div></div>`;
}
function boardBox(){
  return `<div class="box"><h3>أسماء الهيدر (هيئة التحرير)</h3>
    <p class="hint">تظهر هذه الأسماء أعلى الصفحة بجانب الشعار وفي الفوتر. عدّل الصفة والاسم والصورة ثم اضغط حفظ.</p>
    ${(BOARD && BOARD.length ? BOARD : (C.BOARD||[]).map(b=>({title:b[0],name:b[1],photo:""}))).slice(0,3).map((b,i)=>`
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:6px">
      <input id="bt${i}" type="text" value="${esc(b.title||"")}" placeholder="الصفة">
      <input id="bn${i}" type="text" value="${esc(b.name||"")}" placeholder="الاسم">
    </div>
    <div style="margin-bottom:10px"><input id="bf${i}" type="file" accept="image/*"><input id="bp${i}" type="hidden" value="${esc(b.photo||"")}"></div>`).join("")}
    <button class="btn" onclick="saveBoard()">حفظ أسماء الهيدر</button></div>`;
}
function pinBox(){
  return `<div class="box"><h3>🔑 أرقام الدخول (PIN)</h3>
    <p class="hint">لكل صفة رقم دخول خاص. غيّر أي رقم من هنا واضغط حفظ — الرقم القديم يبطُل فورًا.</p>
    <div class="pingrid">
      ${["editor","desk","chief"].map(r=>`<div><label>${ROLE_META[r].t}</label>
        <input id="pinnew_${r}" type="text" inputmode="numeric" autocomplete="off" placeholder="رقم جديد (4 أرقام على الأقل)"></div>`).join("")}
    </div>
    <button class="btn" onclick="savePins()">حفظ الأرقام</button></div>`;
}
async function savePins(){
  try{
    const M = await getHomeCfg();
    M.roles = M.roles || {};
    let n = 0;
    for(const r of ["editor","desk","chief"]){
      const el = document.getElementById("pinnew_"+r);
      const v = ((el && el.value) || "").trim();
      if(v){
        if(v.length < 4){ alert("الرقم لازم يكون 4 أرقام على الأقل"); return; }
        M.roles[r] = await hpin(v); n++;
      }
    }
    if(!n){ alert("اكتب رقم جديد الأول"); return; }
    await saveHomeCfg(M); PINS = M.roles;
    toast("تم حفظ أرقام الدخول"); route();
  }catch(x){ alert("حصل خطأ: " + String(x.message||x).slice(0,120)); }
}

async function admin(){
  if(!LIVE) return `<div class="panel" style="max-width:420px;margin:60px auto;padding:20px">قاعدة البيانات غير موصولة (config.js).</div>`;
  if(!tok() || !role()) return loginScreen();
  const R = role();
  let A,P,K,Pr,M;
  try{ [A,P,K,Pr,M] = await Promise.all([getArticles(),getPrices(),getCerts(),getProfile(),getHomeCfg()]); }
  catch(x){ logout(); return ""; }
  const e = editing ? A.find(a => a.id === editing) : null;
  const T = sessionStorage.getItem("tw_toast"); sessionStorage.removeItem("tw_toast");
  const cnt = s => A.filter(a=>wfOf(a,M)===s).length;
  const isChief = R === "chief";
  const queue = A.filter(a=>["draft","review","approved"].includes(wfOf(a,M)));

  return `<div class="pub">
  <div class="adm-top"><div class="wrap"><b><img src="${esc(C.LOGO||"")}" alt="" style="height:26px;vertical-align:middle;margin-left:8px">${esc(FULL())} — لوحة ${ROLE_META[R].t}</b>
    <span><a href="#/">عرض الموقع</a> <a href="#/admin" onclick="switchRole()">تغيير الصفة</a> <a href="#/admin" onclick="logout()">خروج</a></span></div></div>
  <div class="adm">
    ${T?`<div class="ok">✔ ${esc(T)}</div>`:""}
    <div class="stats">
      <div class="stat"><b>${cnt("draft")}</b><span>مسودة</span></div>
      <div class="stat"><b>${cnt("review")}</b><span>بانتظار المراجعة</span></div>
      <div class="stat"><b>${cnt("approved")}</b><span>تمت المراجعة</span></div>
      <div class="stat"><b>${cnt("published")}</b><span>منشور</span></div>
    </div>
    ${R === "desk" ? `<div class="box"><h3>🔎 شغل الدسك النهاردة</h3>
      <p class="hint">راجع الأخبار اللي المحررين بعتوها واعتمدها. النشر على الموقع من صلاحية رئيس التحرير.</p>
      <table class="adm">${queue.length?artList(queue, M, R):`<tr><td class="hint">مفيش أخبار مستنية المراجعة</td></tr>`}</table></div>` : ""}
    ${R === "editor" ? `<div class="box"><h3>✍️ شغل المحرر</h3>
      <p class="hint">اكتب الخبر واحفظه، وهيتبعت للدسك للمراجعة. مش من صلاحيتك النشر أو الحذف أو تعديل الأسعار وأسماء الهيدر.</p></div>` : ""}
    <div class="adm-cols">
      ${artForm(e, R, M)}
      <div>
        <div class="box"><h3>📝 الأخبار (${A.length})</h3>
          <table class="adm">${artList(A, M, R)}</table></div>
        ${isChief ? pricesBox(P) + certsBox(K) : ""}
      </div>
    </div>
    ${isChief ? boardBox() + profileBox(Pr) + pinBox() : ""}
  </div></div>`;
}

/* ---------- admin actions ---------- */
function wmLoad(u){
  return new Promise(res=>{ const i = new Image(); i.crossOrigin = "anonymous";
    i.onload = () => res(i); i.onerror = () => res(null); i.src = u; });
}
function stamp(c, lg){
  const tw = Math.round(c.width * 0.22), th = Math.round(lg.height * tw / lg.width);
  const m = Math.round(c.width * 0.03);
  const g = c.getContext("2d");
  g.globalAlpha = .9; g.drawImage(lg, m, c.height - th - m, tw, th); g.globalAlpha = 1;
}
function shrink(f, wm){
  return new Promise(async res=>{
    if(!f.type.startsWith("image/") || f.type === "image/gif") return res(f);
    const u = URL.createObjectURL(f), i = new Image();
    let lg = null;
    if(C.WATERMARK && wm !== false){
      try{ lg = await Promise.race([wmLoad(C.WATERMARK), new Promise(r=>setTimeout(()=>r(null),3000))]); }catch(e){ lg = null; }
    }
    const out = (cv) => cv.toBlob(b=>{ URL.revokeObjectURL(u);
      res(b ? new File([b], f.name.replace(/\.\w+$/,"")+".jpg",{type:"image/jpeg"}) : f); }, "image/jpeg", .72);
    i.onload = () => {
      const M = 1100, k = Math.min(1, M/Math.max(i.width,i.height));
      const c = document.createElement("canvas"); c.width = Math.round(i.width*k); c.height = Math.round(i.height*k);
      c.getContext("2d").drawImage(i,0,0,c.width,c.height);
      if(lg){ try{ stamp(c, lg); }catch(e){} }
      try{ out(c); }
      catch(e){
        const c2 = document.createElement("canvas"); c2.width = c.width; c2.height = c.height;
        c2.getContext("2d").drawImage(i,0,0,c.width,c.height);
        out(c2);
      }
    };
    i.onerror = () => res(f); i.src = u;
  });
}
async function upload(f, raw, wm){
  if(!raw) f = await shrink(f, wm);
  const n = Date.now() + "-" + f.name.replace(/[^\w.]/g,"_");
  const r = await fetch(C.SUPABASE_URL + "/storage/v1/object/images/" + n, {method:"POST",
    headers:{apikey:C.ANON_KEY, Authorization:"Bearer " + tok(), "Content-Type":f.type}, body:f});
  if(!r.ok) throw new Error(await r.text());
  return C.SUPABASE_URL + "/storage/v1/object/public/images/" + n;
}
async function saveArt(){
  const m = document.getElementById("msg");
  const t = document.getElementById("t").value.trim();
  if(!t){ m.textContent = "اكتب العنوان أولًا"; return; }
  const fi = document.getElementById("f");
  if(!fi.files[0] && fi.dataset.has !== "1"){ m.textContent = "اختر صورة الغلاف أولًا (كل خبر لازم يكون له صورة)"; return; }
  try{
    const slot = (document.getElementById("slot")||{}).value || "";
    const gov = (document.getElementById("gov")||{}).value || "";
    const R = role();
    const pubEl = document.getElementById("pub");
    const published = R === "chief" ? !!(pubEl && pubEl.checked) : false;
    const o = {title:t, category:document.getElementById("c").value, summary:document.getElementById("s").value,
      body:document.getElementById("b").value, published:published};
    const wmEl = document.getElementById("wm"); const wmOn = wmEl ? !!wmEl.checked : true;
    const f = fi.files[0]; if(f) o.image_url = await upload(f, false, wmOn);
    const vf = document.getElementById("vf").files[0], vu = document.getElementById("vu").value.trim();
    if(vf){
      if(vf.size > 50*1024*1024){ m.textContent = "الفيديو أكبر من 50 ميجا. ارفعه على يوتيوب والصق الرابط."; return; }
      m.textContent = "جاري رفع الفيديو..."; o.video_url = await upload(vf, true);
    } else o.video_url = vu || null;
    let id = editing;
    if(editing){ await api("/rest/v1/articles?id=eq."+editing,{method:"PATCH",auth:true,json:o}); }
    else{
      const r = await api("/rest/v1/articles",{method:"POST",auth:true,headers:{Prefer:"return=representation"},json:o});
      id = (r && r[0] && r[0].id) || null;
    }
    if(id){
      await setMeta(id,"slot",slot); await setMeta(id,"gov",gov);
      let st;
      if(R === "chief") st = published ? "published" : "approved";
      else if(R === "desk") st = ((document.getElementById("approve")||{}).checked) ? "approved" : "review";
      else st = ((document.getElementById("tosub")||{}).checked) ? "review" : "draft";
      await setWf(id, st);
    }
    toast(editing ? "تم حفظ التعديل" : (R === "editor" ? "تم حفظ الخبر وإرساله للدسك" : "تم حفظ الخبر")); editing = null; route();
  }catch(x){ m.textContent = "حصل خطأ: " + String(x.message||x).slice(0,140); }
}
async function delArt(id){ if(!confirm("حذف الخبر نهائيًا؟")) return;
  await api("/rest/v1/articles?id=eq."+id,{method:"DELETE",auth:true});
  try{ await setMeta(id,"slot",""); await setMeta(id,"gov",""); }catch(e){}
  toast("تم حذف الخبر"); route(); }
async function saveBoard(){
  try{
    const M = await getHomeCfg();
    const arr = [];
    for(let i=0;i<3;i++){
      const t = document.getElementById("bt"+i), n = document.getElementById("bn"+i);
      const f = document.getElementById("bf"+i), pv = document.getElementById("bp"+i);
      let photo = (pv && pv.value) || "";
      if(f && f.files && f.files[0]) photo = await upload(f.files[0], false, false);
      arr.push({title:(t&&t.value.trim())||"", name:(n&&n.value.trim())||"", photo:photo});
    }
    M.board = arr.filter(x=>x.name);
    await saveHomeCfg(M);
    BOARD = M.board;
    toast("saved"); route();
  }catch(x){ alert("error: " + String(x.message||x).slice(0,140)); }
}
async function saveProfile(){
  const o = {id:1, name:document.getElementById("pname").value.trim()||null, updated_at:new Date().toISOString()};
  try{
    const f = document.getElementById("pphoto").files[0];
    if(f) o.photo_url = await upload(f, false, false);
    else { const d = document.getElementById("pdel"); if(d && d.checked) o.photo_url = null; }
    await api("/rest/v1/profile",{method:"POST",auth:true,headers:{Prefer:"resolution=merge-duplicates"},json:o});
    PROF = null; toast("تم حفظ الملف الشخصي"); route();
  }catch(x){ alert("حصل خطأ: " + String(x.message||x).slice(0,140)); }
}
async function savePrices(){
  const ys = {}; document.querySelectorAll(".py").forEach(i=>ys[i.dataset.id]=i.value);
  for(const i of document.querySelectorAll(".pt")){
    const v = n => n===""?null:Number(n);
    await api("/rest/v1/prices?id=eq."+i.dataset.id,{method:"PATCH",auth:true,
      json:{today:v(i.value),yesterday:v(ys[i.dataset.id]),updated_at:new Date().toISOString()}});
  }
  toast("تم حفظ الأسعار"); route();
}
async function addPrice(){
  const n = document.getElementById("pn").value.trim(); if(!n) return;
  await api("/rest/v1/prices",{method:"POST",auth:true,json:{name:n,sort:99}}); toast("تمت إضافة السلعة"); route();
}
async function delPrice(id){ await api("/rest/v1/prices?id=eq."+id,{method:"DELETE",auth:true}); route(); }
async function addCert(){
  const t = document.getElementById("kt").value.trim(), f = document.getElementById("kf").files[0];
  if(!t||!f){ alert("اكتب الاسم واختار الصورة"); return; }
  try{ const u = await upload(f, false, false); await api("/rest/v1/certs",{method:"POST",auth:true,json:{title:t,image_url:u}});
    toast("تمت إضافة الشهادة"); route(); }catch(x){ alert("حصل خطأ أثناء الرفع"); }
}
async function delCert(id){ if(!confirm("حذف الشهادة؟")) return;
  await api("/rest/v1/certs?id=eq."+id,{method:"DELETE",auth:true}); toast("تم الحذف"); route(); }

/* ---------- router ---------- */
async function route(){
  const h = location.hash || "#/"; let m, o;
  try{
    if(h.startsWith("#/admin")) o = await admin();
    else if(m = h.match(/^#\/a\/(\d+)/)) o = await art(m[1]);
    else if(m = h.match(/^#\/c\/(.+)/)) o = await cat(decodeURIComponent(m[1]));
    else if(m = h.match(/^#\/s\/(.*)$/)) o = await search(decodeURIComponent(m[1]));
    else if(h === "#/about") o = await about();
    else if(h === "#/prices") o = await pricesPage();
    else if(h === "#/sitemap") o = await sitemap();
    else if(h === "#/videos") o = await videosPage();
    else if(h === "#/photos") o = await photosPage();
    else if(h === "#/govs") o = await govsPage();
    else if(m = h.match(/^#\/g\/(.+)/)) o = await govPage(decodeURIComponent(m[1]));
    else o = await home();
  }catch(x){ o = `<div class="panel empty" style="max-width:520px;margin:60px auto">تعذر تحميل البيانات. تأكد من الاتصال بالإنترنت.</div>`; }
  document.body.innerHTML = o;
  tickClock();
  const hv = document.getElementById("hero"); if(hv){ goSlide(0); }
}
addEventListener("hashchange", () => { route(); scrollTo(0,0); });
route();
