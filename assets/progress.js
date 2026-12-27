/* Riwayat skor, grafik kemajuan, dan latihan per topik untuk semua simulasi.
 *
 * Dipakai oleh skd-cpns/, skb-cpns/, toefl-itp/, dan bahasa-jepang/. Semua data disimpan di
 * localStorage browser dengan kunci "sp-<key>" (key per simulasi atau per ujian).
 *
 * API:
 *   SimProgress.id(pack, ...teks)   -> id soal yang stabil (paket + hash isi soal)
 *   SimProgress.record(key, entry)  -> catat hasil tes. entry = {m, ml, p, s, x, lo?, ref?, refl?, items:[{id,topic,group,ok,a}]}
 *        m: kode mode, ml: nama mode, p: nama paket, s: skor, x: skor maksimum, lo: skor minimum skala,
 *        ref/refl: garis acuan (mis. ambang batas) dan labelnya, items: hasil per soal (a=false artinya tidak dijawab).
 *   SimProgress.panel(el, cfg)      -> tampilkan panel riwayat + latihan di elemen el.
 *        cfg = {key, name, letters, loadAll: async () => [item]}
 *        item = {id, topic, group, stem, opts:[html], key, ok(i), mark?(i), explain(i), audio?:[{label,url}], after?}
 */
(function(){
'use strict';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lget=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
const lset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const MAXH=300;

function hash(s){let h=5381;for(const ch of String(s))h=(Math.imul(h,33)+ch.codePointAt(0))>>>0;return h.toString(36)}
function db(key){const d=lget('sp-'+key,{});d.h=d.h||[];d.t=d.t||{};d.w=d.w||{};return d}
function put(key,d){if(d.h.length>MAXH)d.h=d.h.slice(-MAXH);lset('sp-'+key,d)}
function tally(d,list){
 const ts=Date.now();
 list.forEach(x=>{
  if(x.a===false||!x.topic)return;
  const T=d.t[x.topic]||(d.t[x.topic]={c:0,n:0});T.n++;if(x.ok)T.c++;if(x.group)T.g=x.group;
  if(x.ok)delete d.w[x.id];else d.w[x.id]=ts;
 });
}
function record(key,e){
 const d=db(key);
 const it=e.items||[];
 d.h.push({ts:Date.now(),m:String(e.m),ml:e.ml,p:e.p,s:e.s,x:e.x,lo:e.lo||0,ref:e.ref,refl:e.refl,c:it.filter(x=>x.ok).length,n:it.length});
 tally(d,it);put(key,d);
}

/* ---------- gaya ---------- */
const CSS=`
.sp{padding-block:clamp(26px,4vw,48px);border-bottom:2px solid var(--line)}
.sp h2{font-size:clamp(24px,3.6vw,32px)}
.sp-lead{color:var(--mut);margin:6px 0 18px;max-width:70ch}
.sp-grid{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:clamp(20px,4vw,44px);align-items:start}
@media(max-width:900px){.sp-grid{grid-template-columns:minmax(0,1fr)}}
.sp h3{font-size:20px;margin-bottom:10px}
.sp-tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}
.sp-tabs button,.sp-seg button{min-height:40px;border-radius:99px;border:2px solid var(--line);background:transparent;padding:4px 14px;font-weight:700;font-size:15px}
.sp-tabs button.on,.sp-seg button.on{background:var(--fill);color:var(--bg);border-color:var(--fill)}
.sp-stats{display:flex;gap:26px;flex-wrap:wrap;margin:4px 0 10px}
.sp-stats div{font-family:Archivo,sans-serif;font-weight:800;font-size:30px;line-height:1;font-variant-numeric:tabular-nums}
.sp-stats small{display:block;font-family:"Atkinson Hyperlegible",sans-serif;font-weight:700;font-size:14px;color:var(--mut);margin-top:5px}
.sp-chart{position:relative}
.sp-chart svg{display:block;width:100%;height:auto;overflow:visible}
.sp-chart text{font:13px "Atkinson Hyperlegible",system-ui,sans-serif;fill:var(--mut)}
.sp-tip{position:absolute;pointer-events:none;background:var(--fill);color:var(--bg);border-radius:8px;padding:5px 10px;font-size:14px;line-height:1.35;white-space:nowrap;transform:translate(-50%,calc(-100% - 12px))}
.sp details{margin-top:8px;font-size:15px}
.sp summary{cursor:pointer;font-weight:700;min-height:32px}
.sp table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}
.sp td,.sp th{text-align:left;padding:4px 8px 4px 0;border-bottom:1px solid var(--line)}
.sp-empty{background:var(--soft);border-radius:12px;padding:14px 16px;color:var(--mut);margin:0}
.sp-wrong{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;background:var(--soft);border-radius:12px;padding:12px 14px;margin-bottom:14px}
.sp-wrong b{font-size:17px}
.sp-wrong span{display:block;font-size:14px;color:var(--mut)}
.sp-seg{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:10px;font-size:15px;color:var(--mut)}
.sp-g{font-weight:700;font-size:14px;color:var(--mut);margin:14px 0 4px;text-transform:uppercase;letter-spacing:.04em}
.sp-t{display:grid;grid-template-columns:minmax(0,1fr) 5.2em auto;gap:10px;align-items:center;padding:6px 0;border-top:1px solid var(--line)}
.sp-t>span{font-size:16px;line-height:1.3}
.sp-t small{display:block;color:var(--mut);font-size:13px}
.sp-acc{font-size:14px;font-variant-numeric:tabular-nums;text-align:right;color:var(--mut)}
.sp-acc i{display:block;height:6px;border-radius:99px;background:var(--line);margin-top:3px;overflow:hidden}
.sp-acc i b{display:block;height:100%;border-radius:99px;background:var(--fill)}
.sp-t .b{min-height:40px;padding:4px 14px;font-size:15px}
.spx{position:fixed;inset:0;z-index:30;background:var(--bg);color:var(--ink);overflow:auto;overscroll-behavior:contain}
.spx-top{position:sticky;top:0;z-index:2;background:var(--band);color:#fff;padding-block:12px}
.spx-top .wrap{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.spx-top h2{font-size:18px;flex:1;line-height:1.2}
.spx-top .chip{background:rgba(0,0,0,.22);border-radius:99px;padding:3px 12px;font-weight:700;font-variant-numeric:tabular-nums}
.spx-top .b{border-color:#fff;color:#fff;min-height:40px;padding:4px 14px}
.spx-body{max-width:780px;margin:0 auto;padding:20px 0 60px}
.spx-src{color:var(--mut);font-size:15px;margin:0 0 8px}
.spx-stem{font-size:19px;line-height:1.7;margin:0 0 16px}
.spx-stem .spx-pas{max-height:44vh;overflow:auto;background:var(--soft);border-radius:12px;padding:12px 16px;font-size:16.5px;margin-bottom:14px}
.spx-stem .spx-pas p{margin:0 0 8px}
.spx-stem .spx-big{font-size:56px;line-height:1.2;margin:0 0 6px}
.spx-au{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}
.spx-au .b{min-height:40px;padding:4px 14px;font-size:15px}
.spx-opts{display:grid;gap:10px}
.spx-opt{display:flex;gap:14px;align-items:center;text-align:left;background:var(--bg);border:2px solid var(--line);border-radius:12px;padding:9px 14px;min-height:54px;font:inherit;color:inherit;cursor:pointer}
.spx-opt:hover:not(:disabled){border-color:var(--band)}
.spx-opt:disabled{cursor:default}
.spx-opt .bub{flex:none;width:34px;height:34px;border-radius:50%;border:2px solid var(--band);color:var(--band);display:grid;place-items:center;font-weight:700;font-size:15px}
.spx-opt .pt{margin-left:auto;font-size:14px;font-weight:700;color:var(--mut);white-space:nowrap}
.spx-opt.key{border-color:var(--ok)}
.spx-opt.key .bub{background:var(--ok);border-color:var(--ok);color:var(--bg)}
.spx-opt.bad{border-color:var(--band)}
.spx-opt.bad .bub{background:var(--band);color:#fff}
.spx-fb{margin:16px 0 0;border-radius:12px;padding:12px 16px;background:var(--soft);font-size:16px}
.spx-fb>b{display:block;font-size:18px;margin-bottom:4px}
.spx-fb details{margin-top:8px}
.spx-fb summary{cursor:pointer;font-weight:700}
.spx-nav{display:flex;gap:10px;margin-top:18px;flex-wrap:wrap}
.spx-nav .b{flex:1 1 140px}
.spx-big2{font-family:Archivo,sans-serif;font-weight:800;font-size:clamp(56px,12vw,96px);line-height:1;margin:10px 0}
.spx-list{list-style:none;padding:0;margin:16px 0}
.spx-list li{display:flex;gap:10px;padding:8px 0;border-top:1px solid var(--line);font-size:16px}
.spx-list li b{flex:none;width:4.2em}
.spx-list .ok{color:var(--ok)}.spx-list .no{color:var(--band)}
`;
function style(){if(document.getElementById('sp-css'))return;const s=document.createElement('style');s.id='sp-css';s.textContent=CSS;document.head.appendChild(s)}

/* ---------- grafik ---------- */
const dfmt=ts=>new Date(ts).toLocaleDateString('id-ID',{day:'numeric',month:'short'});
function chart(H,W){
 W=Math.round(Math.max(280,Math.min(W||600,640)));const HT=W<420?200:230,pl=44,pr=14,pt=14,pb=30,iw=W-pl-pr,ih=HT-pt-pb;
 const last=H[H.length-1],lo=last.lo||0,hi=last.x||100;
 const xs=i=>pl+(H.length===1?iw/2:i*iw/(H.length-1));
 const ys=v=>pt+ih-(Math.max(lo,Math.min(hi,v))-lo)/(hi-lo||1)*ih;
 const ticks=[0,1,2,3,4].map(k=>Math.round(lo+(hi-lo)*k/4));
 let g=ticks.map(t=>`<line x1="${pl}" x2="${W-pr}" y1="${ys(t)}" y2="${ys(t)}" stroke="var(--line)" stroke-width="1"/><text x="${pl-8}" y="${ys(t)+4}" text-anchor="end">${t}</text>`).join('');
 if(last.ref!=null)g+=`<line x1="${pl}" x2="${W-pr}" y1="${ys(last.ref)}" y2="${ys(last.ref)}" stroke="var(--mut)" stroke-width="1.5" stroke-dasharray="5 4"/><text x="${pl+6}" y="${ys(last.ref)-6}" style="stroke:var(--bg);stroke-width:4px;paint-order:stroke">${esc(last.refl||'Acuan')} ${last.ref}</text>`;
 const pts=H.map((h,i)=>[xs(i),ys(h.s)]);
 if(pts.length>1)g+=`<path d="M${pts.map(p=>p.join(',')).join('L')}" fill="none" stroke="var(--band)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
 g+=pts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="var(--band)" stroke="var(--bg)" stroke-width="2"/>`).join('');
 const lab=[0];if(H.length>1)lab.push(H.length-1);
 g+=lab.map(i=>`<text x="${xs(i)}" y="${HT-8}" text-anchor="${H.length===1?'middle':i?'end':'start'}">${dfmt(H[i].ts)}</text>`).join('');
 const lbl=H.map(h=>`${h.p?h.p+', ':''}${dfmt(h.ts)}: ${h.s}`).join('; ');
 return `<div class="sp-chart"><svg viewBox="0 0 ${W} ${HT}" role="img" aria-label="Grafik skor ${H.length} tes terakhir. ${esc(lbl)}">${g}<rect x="${pl}" y="0" width="${iw}" height="${HT}" fill="transparent" data-sphit="1"/></svg><div class="sp-tip" hidden></div></div>`;
}
function bindTip(root,H){
 const box=root.querySelector('.sp-chart');if(!box)return;
 const svg=box.querySelector('svg'),tip=box.querySelector('.sp-tip'),cs=[...svg.querySelectorAll('circle')];
 const move=ev=>{
  const r=svg.getBoundingClientRect(),sx=svg.viewBox.baseVal.width/r.width,x=(ev.clientX-r.left)*sx;
  let bi=0,bd=1e9;cs.forEach((c,i)=>{const d=Math.abs(+c.getAttribute('cx')-x);if(d<bd){bd=d;bi=i}});
  const c=cs[bi],h=H[bi];cs.forEach((k,i)=>k.setAttribute('r',i===bi?7:5));
  tip.hidden=false;tip.innerHTML=`<b>${h.s}</b> dari ${h.x}${h.n?` · ${h.c}/${h.n} benar`:''}<br>${esc(h.p||'')}${h.p?' · ':''}${dfmt(h.ts)}`;
  tip.style.left=(+c.getAttribute('cx')/sx)+'px';tip.style.top=(+c.getAttribute('cy')/sx)+'px';
 };
 svg.addEventListener('pointermove',move);svg.addEventListener('pointerdown',move);
 svg.addEventListener('pointerleave',()=>{tip.hidden=true;cs.forEach(k=>k.setAttribute('r',5))});
}

/* ---------- panel ---------- */
const CACHE={},VIEW={};
async function items(cfg){
 if(!CACHE[cfg.key])CACHE[cfg.key]=cfg.loadAll().catch(()=>{delete CACHE[cfg.key];return null});
 return CACHE[cfg.key];
}
let CUR=null,COUNT=lget('sp-count',10);
function panel(el,cfg){
 if(!el)return;style();CUR=cfg;el.classList.add('sp');
 const v=VIEW[cfg.key]||(VIEW[cfg.key]={});
 const d=db(cfg.key),modes=[];d.h.forEach(h=>{if(!modes.some(m=>m.m===h.m))modes.push({m:h.m,ml:h.ml})});
 if(!modes.some(m=>m.m===v.m))v.m=d.h.length?d.h[d.h.length-1].m:null;
 const H=d.h.filter(h=>h.m===v.m).slice(-20);
 let left=`<h3>Riwayat skor</h3>`;
 if(!H.length)left+=`<p class="sp-empty">Belum ada riwayat ${esc(cfg.name)}. Selesaikan satu tes, lalu skornya muncul di sini sebagai grafik kemajuan.</p>`;
 else{
  const all=d.h.filter(h=>h.m===v.m),best=Math.max(...all.map(h=>h.s)),lastS=H[H.length-1].s,prev=H.length>1?H[H.length-2].s:null;
  left+=(modes.length>1?`<div class="sp-tabs" role="group" aria-label="Pilih jenis tes">${modes.map(m=>`<button data-spm="${esc(m.m)}" class="${m.m===v.m?'on':''}" aria-pressed="${m.m===v.m}">${esc(m.ml)}</button>`).join('')}</div>`:`<p class="sp-src" style="margin:0 0 6px;color:var(--mut)">${esc(modes[0].ml)}</p>`)+
  `<div class="sp-stats"><div>${lastS}<small>Terakhir${prev!=null?` (${lastS-prev>=0?'+':''}${lastS-prev})`:''}</small></div><div>${best}<small>Terbaik</small></div><div>${all.length}<small>Tes</small></div></div>`+
  '<div class="sp-cbox"></div>'+
  `<details><summary>Lihat tabel riwayat</summary><table><thead><tr><th>Tanggal</th><th>Paket</th><th>Skor</th><th>Benar</th></tr></thead><tbody>${all.slice().reverse().map(h=>`<tr><td>${dfmt(h.ts)}</td><td>${esc(h.p||'-')}</td><td>${h.s} / ${h.x}</td><td>${h.n?`${h.c}/${h.n}`:'-'}</td></tr>`).join('')}</tbody></table></details>`;
 }
 const nw=Object.keys(d.w).length;
 let right=`<h3>Latihan per topik</h3><div class="sp-wrong"><div><b>Ulang soal yang salah</b><span>${nw?`${nw} soal salah dari tes dan latihan sebelumnya. Soal hilang dari daftar setelah kamu menjawabnya dengan benar.`:'Belum ada soal salah yang tersimpan.'}</span></div><button class="b" data-spw="1" ${nw?'':'disabled'}>Ulang ${nw||''}</button></div>`+
 `<div class="sp-seg" role="group" aria-label="Jumlah soal latihan">Jumlah soal: ${[10,20,0].map(n=>`<button data-spn="${n}" class="${COUNT===n?'on':''}" aria-pressed="${COUNT===n}">${n||'Semua'}</button>`).join('')}</div><div class="sp-topics"><p class="sp-empty">Memuat daftar topik…</p></div>`;
 el.innerHTML=`<div class="wrap"><h2>Kemajuan &amp; latihan</h2><p class="sp-lead">Skor setiap tes tersimpan di browser ini. Latihan per topik mengambil soal dari semua paket dan langsung menunjukkan kunci serta pembahasannya, tanpa timer.</p><div class="sp-grid"><div>${left}</div><div>${right}</div></div></div>`;
 const cb=el.querySelector('.sp-cbox');if(cb){cb.innerHTML=chart(H,cb.clientWidth);bindTip(el,H)}
 if(!el.dataset.spb){el.dataset.spb=1;el.addEventListener('click',onPanel)}
 items(cfg).then(all=>{if(CUR!==cfg||!el.isConnected)return;topics(el,cfg,all)});
}
function topics(el,cfg,all){
 const box=el.querySelector('.sp-topics');if(!box)return;
 if(!all){box.innerHTML='<p class="sp-empty">Soal gagal dimuat. Periksa koneksi internet lalu muat ulang halaman.</p>';return}
 const d=db(cfg.key),G=[];
 all.forEach(q=>{let g=G.find(x=>x.g===q.group);if(!g)G.push(g={g:q.group,t:[]});let t=g.t.find(x=>x.t===q.topic);if(!t)g.t.push(t={t:q.topic,n:0});t.n++});
 box.innerHTML=G.map(g=>`<p class="sp-g">${esc(g.g)}</p>`+g.t.map(t=>{const T=d.t[t.t],p=T&&T.n?Math.round(T.c/T.n*100):null;
  return `<div class="sp-t"><span>${esc(t.t)}<small>${t.n} soal</small></span><div class="sp-acc" title="Persentase benar dari semua jawabanmu di topik ini">${p==null?'belum':p+'%'}${p==null?'':`<i><b style="width:${p}%"></b></i>`}</div><button class="b" data-spt="${esc(t.t)}" aria-label="Latih ${esc(t.t)}">Latih</button></div>`}).join('')).join('');
}
function onPanel(e){
 const t=e.target.closest('button');if(!t||!CUR)return;
 const cfg=CUR,el=e.currentTarget;
 if(t.dataset.spm!=null){e.stopPropagation();VIEW[cfg.key].m=t.dataset.spm;panel(el,cfg);return}
 if(t.dataset.spn!=null){e.stopPropagation();COUNT=+t.dataset.spn;lset('sp-count',COUNT);el.querySelectorAll('[data-spn]').forEach(b=>{const on=+b.dataset.spn===COUNT;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});return}
 if(t.dataset.spt!=null){e.stopPropagation();practice(cfg,el,{topic:t.dataset.spt});return}
 if(t.dataset.spw){e.stopPropagation();practice(cfg,el,{wrong:true});return}
}

/* ---------- sesi latihan ---------- */
let S=null;
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
async function practice(cfg,el,opt,list){
 const all=await items(cfg);if(!all)return;
 let pool;
 if(list)pool=list;
 else if(opt.wrong){const w=db(cfg.key).w;pool=all.filter(q=>w[q.id]);
  const gone=Object.keys(w).filter(id=>!all.some(q=>q.id===id));if(gone.length){const d=db(cfg.key);gone.forEach(id=>delete d.w[id]);put(cfg.key,d)}}
 else pool=all.filter(q=>q.topic===opt.topic);
 if(!pool.length){panel(el,cfg);return}
 pool=shuffle(pool.slice());if(COUNT&&!list)pool=pool.slice(0,COUNT);
 S={cfg,el,title:opt.wrong?'Ulang soal yang salah':opt.topic,q:pool,i:0,ans:[],opt};
 let ov=document.getElementById('spx');
 if(!ov){ov=document.createElement('div');ov.id='spx';ov.className='spx';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');document.body.appendChild(ov);
  ov.addEventListener('click',onOv);document.addEventListener('keydown',onKey,true)}
 ov.hidden=false;document.documentElement.style.overflow='hidden';
 draw();
}
const au=new Audio();
function draw(){
 const ov=document.getElementById('spx'),L=S.cfg.letters;au.pause();
 const top=`<div class="spx-top band"><div class="wrap"><h2>Latihan: ${esc(S.title)}</h2>${S.i<S.q.length?`<span class="chip">${S.i+1} / ${S.q.length}</span>`:''}<button class="b" data-spx="close">Keluar</button></div></div>`;
 if(S.i>=S.q.length){
  const c=S.ans.filter(a=>a.ok).length,n=S.ans.length,wrong=S.ans.filter(a=>!a.ok).map(a=>a.q);
  ov.innerHTML=top+`<div class="band"><div class="spx-body"><h2>Latihan selesai</h2><div class="spx-big2">${c}<small style="font-size:.4em"> / ${n}</small></div><p>${n?Math.round(c/n*100):0}% benar. Hasilnya sudah masuk ke persentase per topik dan daftar soal salah.</p>
  <ul class="spx-list">${S.ans.map((a,k)=>`<li><b class="${a.ok?'ok':'no'}">${a.ok?'Benar':'Salah'}</b><span>${k+1}. ${esc(S.opt.topic?(a.q.src||a.q.topic):a.q.topic)}</span></li>`).join('')}</ul>
  <div class="spx-nav">${wrong.length?`<button class="b" data-spx="redo">Ulang ${wrong.length} yang salah</button>`:''}<button class="b" data-spx="more">Latihan lagi</button><button class="b pri" data-spx="close">Selesai</button></div></div></div>`;
  ov.scrollTop=0;ov.querySelector('.pri').focus();return;
 }
 const q=S.q[S.i],a=S.ans[S.i],done=!!a;
 const opts=q.opts.map((o,i)=>{const cls=done?(q.ok(i)?' key':i===a.c?' bad':''):'';const mk=done&&q.mark?`<span class="pt">${esc(q.mark(i))}</span>`:'';
  return `<button class="spx-opt${cls}" data-spo="${i}" ${done?'disabled':''} aria-label="Pilihan ${L[i]}"><span class="bub">${L[i]}</span><span>${o}</span>${mk}</button>`}).join('');
 const audio=(q.audio||[]).map((x,k)=>`<button class="b" data-spa="${k}">${esc(x.label)}</button>`).join('');
 const fb=done?`<div class="spx-fb" role="status"><b>${a.ok?'Benar':a.c<0?'Dilewati':'Belum tepat'}</b>${q.explain(a.c)}${q.after?q.after:''}</div>`:'';
 ov.innerHTML=top+`<div class="band"><div class="spx-body"><p class="spx-src">${esc(q.group)} · ${esc(q.topic)}${q.src?` · ${esc(q.src)}`:''}</p>${audio?`<div class="spx-au">${audio}</div>`:''}<div class="spx-stem">${q.stem}</div><div class="spx-opts" role="group" aria-label="Pilihan jawaban">${opts}</div>${fb}
 <div class="spx-nav">${done?`<button class="b pri" data-spx="next">${S.i===S.q.length-1?'Lihat hasil':'Berikutnya'}</button>`:`<button class="b" data-spx="skip">Lewati</button>`}</div></div></div>`;
 ov.scrollTop=0;
 const f=ov.querySelector(done?'[data-spx=next]':'.spx-opt');if(f)f.focus({preventScroll:true});
}
function answer(c){
 const q=S.q[S.i];if(S.ans[S.i])return;
 const ok=c>=0&&q.ok(c);S.ans[S.i]={c,ok,q};
 if(c>=0){const d=db(S.cfg.key);tally(d,[{id:q.id,topic:q.topic,group:q.group,ok}]);put(S.cfg.key,d)}
 draw();
 const fb=document.querySelector('.spx-fb');if(fb)fb.scrollIntoView({block:'nearest'});
}
function close(){
 au.pause();const ov=document.getElementById('spx');if(ov)ov.hidden=true;document.documentElement.style.overflow='';
 const {el,cfg}=S;S=null;if(el.isConnected&&CUR===cfg)panel(el,cfg);
}
function onOv(e){
 const t=e.target.closest('button');if(!t||!S)return;e.stopPropagation();
 if(t.dataset.spo!=null){answer(+t.dataset.spo);return}
 if(t.dataset.spa!=null){const x=S.q[S.i].audio[+t.dataset.spa];au.src=x.url;au.play().catch(()=>{});return}
 const k=t.dataset.spx;
 if(k==='close')close();
 else if(k==='skip'){S.ans[S.i]={c:-1,ok:false,q:S.q[S.i]};draw()}
 else if(k==='next'){S.i++;draw()}
 else if(k==='redo'){practice(S.cfg,S.el,S.opt,S.ans.filter(a=>!a.ok).map(a=>a.q))}
 else if(k==='more'){practice(S.cfg,S.el,S.opt)}
}
function onKey(e){
 const ov=document.getElementById('spx');if(!S||!ov||ov.hidden)return;
 if(e.key==='Escape'){e.stopPropagation();close();return}
 if(e.target.closest&&e.target.closest('input,textarea,select'))return;
 const q=S.q[S.i];if(!q)return;
 const k=S.cfg.letters.indexOf(e.key.toUpperCase());
 if(k>=0&&k<q.opts.length&&!S.ans[S.i]){e.preventDefault();e.stopPropagation();answer(k)}
 else if(e.key==='ArrowRight'&&S.ans[S.i]){e.preventDefault();e.stopPropagation();S.i++;draw()}
}

window.SimProgress={id:(pack,...p)=>pack+':'+hash(p.join('\u0001')),record,panel,esc};
})();
