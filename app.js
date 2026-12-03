const C=window.CFG,CATS=["الأخبار","أسعار السلع","البطاقات التموينية","الأسواق","قرارات وزارية","تحقيقات"];
const COL={"الأخبار":"#0f6b3a","أسعار السلع":"#c0392b","البطاقات التموينية":"#2563a8","الأسواق":"#b9770e","قرارات وزارية":"#6c3483","تحقيقات":"#117a8b"};
const TH=(new URLSearchParams(location.search).get("theme"))||C.THEME||"classic";document.documentElement.className="t-"+TH;
const LIVE=!!(C.SUPABASE_URL&&C.ANON_KEY);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const num=n=>n==null?"-":Number(n).toLocaleString("ar-EG");
const fdate=d=>new Date(d).toLocaleDateString("ar-EG",{day:"numeric",month:"long",year:"numeric"});
const tok=()=>localStorage.getItem("tw_tok");
async function api(path,opt={}){
  const h={apikey:C.ANON_KEY,Authorization:"Bearer "+(opt.auth&&tok()?tok():C.ANON_KEY),...(opt.headers||{})};
  if(opt.json){h["Content-Type"]="application/json";opt.body=JSON.stringify(opt.json)}
  const r=await fetch(C.SUPABASE_URL+path,{method:opt.method||"GET",headers:h,body:opt.body});
  if(!r.ok){let m=await r.text();throw new Error(m)}
  const t=await r.text();return t?JSON.parse(t):null}
const SAMPLE=[{id:1,title:"عنوان تجريبي (الموقع غير موصول بقاعدة بيانات بعد)",category:"الأخبار",summary:"نص تجريبي",body:"نص تجريبي",created_at:new Date().toISOString()}];
async function getArticles(){return LIVE?api("/rest/v1/articles?select=*&order=created_at.desc&limit=100",{auth:true}):SAMPLE}
async function getCerts(){return LIVE?api("/rest/v1/certs?select=*&order=id.asc"):[]}
async function getPrices(){return LIVE?api("/rest/v1/prices?select=*&order=sort.asc"):[]}
let PROF=null;
async function getProfile(){if(PROF)return PROF;if(!LIVE)return PROF={};try{const r=await api("/rest/v1/profile?select=*&id=eq.1");PROF=(r&&r[0])||{}}catch(x){PROF={}}return PROF}
const authorName=P=>P&&P.name?P.name:C.AUTHOR;
const avatar=(P,cls)=>{const c=cls||"av";return P&&P.photo_url?`<div class="${c}"><img src="${esc(P.photo_url)}" alt="" loading="lazy" decoding="async"></div>`:`<div class="${c}">${esc(authorName(P).trim()[0]||"ع")}</div>`};
const img=a=>a.image_url?`<div class="img" style="background:#ddd"><img src="${esc(a.image_url)}" alt="" loading="lazy" decoding="async" style="width:100%;height:100%;object-fit:cover"></div>`:`<div class="img" style="background:linear-gradient(135deg,${COL[a.category]||"#0f6b3a"},#1c1f1d)"><span style="font-size:22px;font-weight:700">${esc(a.category)}</span></div>`;
const card=a=>`<a class="card" href="#/a/${a.id}">${img(a)}<div class="cb"><span class="tag">${esc(a.category)}</span><h3>${esc(a.title)}</h3><div class="meta">${fdate(a.created_at)}</div></div></a>`;
const head=(on,A,P)=>`<div class="top"><span>${esc(C.TAGLINE)}</span><span>${new Date().toLocaleDateString("ar-EG",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}</span></div>
<header class="h"><div class="hw"><a class="logo" href="#/"><i>ت</i><span>${esc(C.SITE_NAME)}<small>${esc(authorName(P))}</small></span></a>
<nav><a href="#/" class="${on==="home"?"on":""}">الرئيسية</a>${CATS.map(c=>`<a href="#/c/${encodeURIComponent(c)}" class="${on===c?"on":""}">${c}</a>`).join("")}<a href="#/about" class="${on==="about"?"on":""}">عن الكاتب</a></nav></div></header>
<div class="ticker"><div class="tw"><b>عاجل</b><span>${A.slice(0,3).map(a=>esc(a.title)).join(" • ")}</span></div></div>`;
const foot=P=>`<footer><div class="fw"><div><b>${esc(C.SITE_NAME)}</b><br>جميع الحقوق محفوظة ${esc(authorName(P))}.</div></div></footer>${C.WA?`<a class="wa" href="https://wa.me/${esc(C.WA)}">واتساب</a>`:""}`;
const ptable=P=>P.length?`<div class="card"><div class="cb"><b>أسعار اليوم</b></div><table><tr><th>السلعة</th><th>اليوم</th><th>أمس</th><th></th></tr>${P.map(p=>{const d=p.today-p.yesterday;return `<tr><td>${esc(p.name)}</td><td>${num(p.today)}</td><td>${num(p.yesterday)}</td><td class="${d>0?"up":d<0?"dn":""}">${d>0?"▲":d<0?"▼":"–"}</td></tr>`}).join("")}</table></div>`:"";
function video(u){if(!u)return "";let m;const e=esc(u);
 if(m=u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([\w-]{11})/))return `<div class="vid"><iframe loading="lazy" src="https://www.youtube-nocookie.com/embed/${m[1]}" allowfullscreen title="video"></iframe></div>`;
 if(/facebook\.com|fb\.watch/.test(u))return `<div class="vid"><iframe loading="lazy" src="https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(u)}&show_text=false" allowfullscreen title="video"></iframe></div>`;
 return `<video class="vidf" controls preload="none" playsinline src="${e}"></video>`}
const paras=t=>String(t||"").split(/\n\s*\n|\n/).filter(x=>x.trim()).map(p=>`<p>${esc(p)}</p>`).join("");
async function home(){const [A,P,Pr]=await Promise.all([getArticles(),getPrices(),getProfile()]);if(!A.length)return head("home",A,Pr)+`<main><p>لا توجد مقالات بعد.</p></main>`+foot(Pr);
return head("home",A,Pr)+`<main><div class="hero"><a class="card big" href="#/a/${A[0].id}">${img(A[0])}<div class="cb"><span class="tag">${esc(A[0].category)}</span><h3>${esc(A[0].title)}</h3><p>${esc(A[0].summary)}</p><div class="meta">${fdate(A[0].created_at)}</div></div></a><div class="side">${A.slice(1,4).map(a=>`<a class="card" href="#/a/${a.id}"><div class="img" style="background:${COL[a.category]}">${a.image_url?`<img src="${esc(a.image_url)}" alt="" loading="lazy" decoding="async" style="width:100%;height:100%;object-fit:cover">`:""}</div><div class="cb"><span class="tag">${esc(a.category)}</span><h3>${esc(a.title)}</h3></div></a>`).join("")}</div></div>
<div class="cols"><div><h2 class="s">أحدث الأخبار</h2><div class="grid" style="grid-template-columns:repeat(2,1fr)">${A.slice(1).map(card).join("")}</div></div><div><h2 class="s">أسعار السلع</h2>${ptable(P)}</div></div></main>`+foot(Pr)}
async function cat(c){const [A,Pr]=await Promise.all([getArticles(),getProfile()]);return head(c,A,Pr)+`<main><h2 class="s">${esc(c)}</h2><div class="grid">${A.filter(a=>a.category===c).map(card).join("")||"<p>لا توجد مقالات بعد.</p>"}</div></main>`+foot(Pr)}
async function art(id){const [A,P,Pr]=await Promise.all([getArticles(),getPrices(),getProfile()]);const a=A.find(x=>x.id==id);if(!a)return head("",A,Pr)+`<main><p>المقال غير موجود.</p></main>`+foot(Pr);
return head(a.category,A,Pr)+`<main><div class="cols"><article class="art"><span class="tag">${esc(a.category)}</span><h1>${esc(a.title)}</h1><div class="by">${avatar(Pr)}<div><b>${esc(authorName(Pr))}</b><div class="meta">${fdate(a.created_at)}</div></div></div>${img(a)}<p><b>${esc(a.summary)}</b></p>${video(a.video_url)}${paras(a.body)}</article><div>${ptable(P)}</div></div></main>`+foot(Pr)}
async function about(){const [A,K,Pr]=await Promise.all([getArticles(),getCerts(),getProfile()]);return head("about",A,Pr)+`<main><div class="art"><div class="by" style="margin-bottom:6px">${avatar(Pr,"pav")}<h1 style="margin:0">عن ${esc(authorName(Pr))}</h1></div><p>${esc(C.BIO||"كاتب صحفي متخصص في تغطية أخبار التموين والأسواق وأسعار السلع.")}</p>${K.length?`<h2 class="s">الأوراق والشهادات</h2><div class="cert">${K.map(k=>`<a class="card" href="${esc(k.image_url)}" target="_blank"><img src="${esc(k.image_url)}" alt="" loading="lazy" decoding="async" style="width:100%;height:200px;object-fit:cover"><div class="cb"><b>${esc(k.title)}</b></div></a>`).join("")}</div>`:""}</div></main>`+foot(Pr)}
// ---------- admin ----------
async function login(){const e=C.ADMIN_EMAIL,p=document.getElementById("pw").value;
 try{const r=await api("/auth/v1/token?grant_type=password",{method:"POST",json:{email:e,password:p}});localStorage.setItem("tw_tok",r.access_token);localStorage.setItem("tw_rt",r.refresh_token);route()}catch(x){document.getElementById("msg").textContent="كلمة المرور غلط"}}
function logout(){localStorage.removeItem("tw_tok");route()}
let editing=null;
function toast(t){sessionStorage.setItem("tw_toast",t)}

async function admin(){if(!LIVE)return `<div class="art" style="max-width:420px;margin:60px auto">قاعدة البيانات غير موصولة بعد (config.js).</div>`;
 if(!tok())return `<div style="max-width:380px;margin:80px auto" class="art"><h1 style="font-size:22px">لوحة التحكم</h1><label>كلمة المرور</label><input id="pw" type="password" onkeydown="if(event.key==='Enter')login()" autofocus><div id="msg" class="up"></div><button class="btn g" onclick="login()">دخول</button></div>`;
 let A,P,K,Pr;try{[A,P,K,Pr]=await Promise.all([getArticles(),getPrices(),getCerts(),getProfile()])}catch(x){logout();return ""}
 const e=editing?A.find(a=>a.id===editing):null;
 const T=sessionStorage.getItem("tw_toast");sessionStorage.removeItem("tw_toast");
 return `<div class="top"><span>لوحة تحكم ${esc(C.SITE_NAME)}</span><span><a href="#/">عرض الموقع</a> | <a href="#/admin" onclick="logout()">خروج</a></span></div><main>${T?`<div class="ok">✔ ${esc(T)}</div>`:""}
 <div class="card" style="margin-bottom:16px"><div class="cb" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap">${avatar(Pr,"pav")}<div style="flex:1;min-width:220px"><b style="font-size:17px">👤 الملف الشخصي</b> <span class="meta">الاسم والصورة يظهران على كل مقالاتك وصفحة «عن الكاتب»</span>
 <label>اسمك كما يظهر على المقالات</label><input id="pname" value="${esc(Pr.name||"")}" placeholder="${esc(C.AUTHOR)}">
 <label>صورتك الشخصية (اختياري)</label><input type="file" id="pphoto" accept="image/*" style="margin:4px 0 0">${Pr.photo_url?`<label style="margin:4px 0 0"><input type="checkbox" id="pdel" style="width:auto;margin-left:8px"> احذف الصورة الحالية</label>`:""}</div>
 <div><button class="btn g" onclick="saveProfile()">حفظ الملف الشخصي</button></div></div></div>
 <div class="cols"><div class="art"><h2 class="s" style="margin-top:0">${e?"✏️ تعديل مقال":"✍️ مقال جديد"}</h2>
 <label>عنوان الخبر</label><input id="t" placeholder="اكتب العنوان هنا" value="${esc(e?e.title:"")}"><label>القسم</label><select id="c">${CATS.map(c=>`<option ${e&&e.category===c?"selected":""}>${c}</option>`).join("")}</select>
 <label>ملخص قصير (سطر واحد يظهر تحت العنوان)</label><input id="s" value="${esc(e?e.summary:"")}"><label>النص (سطر فاضي بين كل فقرة)</label><textarea id="b" rows="8">${esc(e?e.body:"")}</textarea>
 <label>صورة الغلاف ${e&&e.image_url?"(سيبها فاضية للإبقاء على الحالية)":"(مطلوبة)"}</label><input type="file" id="f" accept="image/*" data-has="${e&&e.image_url?1:0}">
 <label>فيديو (اختياري): الصق رابط يوتيوب أو فيسبوك</label><input id="vu" placeholder="https://youtube.com/..." value="${esc(e&&e.video_url&&!e.video_url.includes("/storage/v1/")?e.video_url:"")}"><label>أو ارفع فيديو من الموبايل (حد أقصى 50 ميجا، يفضل رابط يوتيوب للفيديوهات الطويلة)</label><input type="file" id="vf" accept="video/*"><label><input type="checkbox" id="pub" style="width:auto;margin-left:8px" ${!e||e.published?"checked":""}> انشر الآن (لو شلت العلامة يتحفظ كمسودة ومحدش يشوفه)</label><div id="msg" class="up"></div>
 <button class="btn big" onclick="saveArt()">${e?"حفظ التعديل":"نشر المقال"}</button> ${e?`<button class="btn g" onclick="editing=null;route()">إلغاء</button>`:""}</div>
 <div><div class="card"><div class="cb"><b>📝 المقالات (${A.length})</b></div><table>${A.map(a=>`<tr><td>${esc(a.title.slice(0,38))}${a.published?"":" (مسودة)"}</td><td><span class="tag">${esc(a.category)}</span></td><td><a href="#/admin" onclick="editing=${a.id};route()">تعديل</a> | <a href="#/admin" onclick="delArt(${a.id})">حذف</a></td></tr>`).join("")}</table></div>
 <div class="card" style="margin-top:12px"><div class="cb"><b>💰 أسعار اليوم</b> <span class="meta">اليوم / أمس</span></div><table>${P.map(p=>`<tr><td>${esc(p.name)}</td><td><input class="pt" data-id="${p.id}" value="${p.today??""}" style="width:70px;margin:0"></td><td><input class="py" data-id="${p.id}" value="${p.yesterday??""}" style="width:70px;margin:0"></td><td><a href="#/admin" onclick="delPrice(${p.id})">حذف</a></td></tr>`).join("")}</table>
 <div class="cb"><button class="btn g" onclick="savePrices()">حفظ الأسعار</button><hr style="margin:10px 0;border:0;border-top:1px solid var(--line)"><input id="pn" placeholder="سلعة جديدة" style="margin:0 0 6px"><button class="btn" onclick="addPrice()">إضافة سلعة</button></div></div>
  <div class="card" style="margin-top:12px"><div class="cb"><b>📜 الأوراق والشهادات</b></div><table>${K.map(k=>`<tr><td>${esc(k.title)}</td><td><a href="#/admin" onclick="delCert(${k.id})">حذف</a></td></tr>`).join("")}</table><div class="cb"><input id="kt" placeholder="اسم الشهادة" style="margin:0 0 6px"><input type="file" id="kf" accept="image/*" style="margin:0 0 6px"><button class="btn" onclick="addCert()">إضافة شهادة</button></div></div></div></div></main>`}
function shrink(f){return new Promise(res=>{if(!f.type.startsWith("image/")||f.type==="image/gif")return res(f);const u=URL.createObjectURL(f),i=new Image();i.onload=()=>{const M=1100,k=Math.min(1,M/Math.max(i.width,i.height)),c=document.createElement("canvas");c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext("2d").drawImage(i,0,0,c.width,c.height);c.toBlob(b=>{URL.revokeObjectURL(u);res(b?new File([b],f.name.replace(/\.\w+$/,"")+".jpg",{type:"image/jpeg"}):f)},"image/jpeg",.72)};i.onerror=()=>res(f);i.src=u})}
async function upload(f,raw){if(!raw)f=await shrink(f);const n=Date.now()+"-"+f.name.replace(/[^\w.]/g,"_");const r=await fetch(C.SUPABASE_URL+"/storage/v1/object/images/"+n,{method:"POST",headers:{apikey:C.ANON_KEY,Authorization:"Bearer "+tok(),"Content-Type":f.type},body:f});if(!r.ok)throw new Error(await r.text());return C.SUPABASE_URL+"/storage/v1/object/public/images/"+n}
async function saveArt(){const m=document.getElementById("msg");const t=document.getElementById("t").value.trim();if(!t){m.textContent="اكتب العنوان";return}
 {const fi=document.getElementById("f");if(!fi.files[0]&&fi.dataset.has!=="1"){m.textContent="اختر صورة الغلاف أولا (كل خبر لازم له صورة)";return}}
 try{const o={title:t,category:document.getElementById("c").value,summary:document.getElementById("s").value,body:document.getElementById("b").value,published:document.getElementById("pub").checked};
 const f=document.getElementById("f").files[0];if(f)o.image_url=await upload(f);
 const vf=document.getElementById("vf").files[0],vu=document.getElementById("vu").value.trim();
 if(vf){if(vf.size>50*1024*1024){m.textContent="الفيديو أكبر من 50 ميجا. ارفعه على يوتيوب والصق الرابط.";return}m.textContent="جاري رفع الفيديو...";o.video_url=await upload(vf,true)}else o.video_url=vu||null;
 if(editing)await api("/rest/v1/articles?id=eq."+editing,{method:"PATCH",auth:true,json:o});else await api("/rest/v1/articles",{method:"POST",auth:true,json:o});
 toast(editing?"تم حفظ التعديل":"تم نشر المقال");editing=null;route()}catch(x){m.textContent="حصل خطأ: "+x.message.slice(0,120)}}
async function delArt(id){if(!confirm("حذف المقال؟"))return;await api("/rest/v1/articles?id=eq."+id,{method:"DELETE",auth:true});toast("تم حذف المقال");route()}
async function saveProfile(){const o={id:1,name:document.getElementById("pname").value.trim()||null,updated_at:new Date().toISOString()};
 try{const f=document.getElementById("pphoto").files[0];
 if(f)o.photo_url=await upload(f);
 else{const d=document.getElementById("pdel");if(d&&d.checked)o.photo_url=null}
 await api("/rest/v1/profile",{method:"POST",auth:true,headers:{Prefer:"resolution=merge-duplicates"},json:o});
 PROF=null;toast("تم حفظ الملف الشخصي");route()}catch(x){alert("حصل خطأ: "+x.message.slice(0,120))}}
async function savePrices(){const ys={};document.querySelectorAll(".py").forEach(i=>ys[i.dataset.id]=i.value);
 for(const i of document.querySelectorAll(".pt")){const v=n=>n===""?null:Number(n);await api("/rest/v1/prices?id=eq."+i.dataset.id,{method:"PATCH",auth:true,json:{today:v(i.value),yesterday:v(ys[i.dataset.id]),updated_at:new Date().toISOString()}})}toast("تم حفظ الأسعار");route()}
async function addCert(){const t=document.getElementById("kt").value.trim(),f=document.getElementById("kf").files[0];if(!t||!f){alert("اكتب الاسم واختار الصورة");return}try{const u=await upload(f);await api("/rest/v1/certs",{method:"POST",auth:true,json:{title:t,image_url:u}});toast("تمت إضافة الشهادة");route()}catch(x){alert("حصل خطأ")}}
async function delCert(id){if(!confirm("حذف الشهادة؟"))return;await api("/rest/v1/certs?id=eq."+id,{method:"DELETE",auth:true});toast("تم الحذف");route()}
async function addPrice(){const n=document.getElementById("pn").value.trim();if(!n)return;await api("/rest/v1/prices",{method:"POST",auth:true,json:{name:n,sort:99}});toast("تمت إضافة السلعة");route()}
async function delPrice(id){await api("/rest/v1/prices?id=eq."+id,{method:"DELETE",auth:true});route()}
async function route(){const h=location.hash||"#/";let m,o;
 try{if(h.startsWith("#/admin"))o=await admin();else if(m=h.match(/^#\/a\/(\d+)/))o=await art(m[1]);else if(m=h.match(/^#\/c\/(.+)/))o=await cat(decodeURIComponent(m[1]));else if(h==="#/about")o=await about();else o=await home()}catch(x){o=`<div class="art" style="margin:40px auto;max-width:500px">تعذر تحميل البيانات.</div>`}
 document.body.innerHTML=o}
addEventListener("hashchange",()=>{route();scrollTo(0,0)});route();
