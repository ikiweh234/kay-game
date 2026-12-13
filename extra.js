/* Pengaturan, cadangan data, suara/getar, tambahan Sudoku dan PGN, offline. */
(()=>{
const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const put_=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const mk=(tag,parent,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;parent&&parent.appendChild(e);return e};
const keys=()=>Object.keys(localStorage).filter(k=>k.startsWith('bl_'));
const opt=Object.assign({sfx:true,vib:true,app:'asli'},get('bl_opt'));

/* warna aplikasi */
const APP={asli:['Hijau benteng'],malam:['Biru malam','#0b1026','#161d3d','#343e72','#1d2650','#2a3566','#0a0e20'],hitam:['Hitam pekat','#000','#111416','#30363a','#191d20','#262c30','#000']};
function theme(){const s=document.documentElement.style;['--bg','--card','--line','--surf','--surf-hi','--well'].forEach((v,i)=>{const c=(APP[opt.app]||APP.asli)[i+1];c?s.setProperty(v,c):s.removeProperty(v)})}
theme();

/* suara dan getar */
let ac,last=0;
function fx(kind){
 if(Date.now()-last<150)return;last=Date.now();
 const [notes,buzz]={good:[[660,880],30],bad:[[220,160],[60,40,60]],win:[[523,659,784,1047],[40,40,90]]}[kind];
 if(opt.vib&&navigator.vibrate)navigator.vibrate(buzz);
 if(!opt.sfx)return;
 try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();
  notes.forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.09;o.frequency.value=f;g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.14);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.15)})}catch(e){}
}
let armed=false;addEventListener('pointerdown',()=>armed=true,{once:true});addEventListener('keydown',()=>armed=true,{once:true});
new MutationObserver(list=>{if(!armed)return;for(const m of list){
 for(const n of m.addedNodes)if(n.classList&&n.classList.contains('toast')&&/selesai/.test(n.textContent))return fx('win');
 const e=m.target.nodeType==1?m.target:m.target.parentElement;if(!e)continue;
 if(e.id=='cst'){if(/Kamu menang/.test(e.textContent))fx('win');continue}
 if(e.id=='sst'&&/^Selesai/.test(e.textContent)){fx('win');continue}
 if(e.matches('p,div,span')&&e.id!='slife'){if(e.classList.contains('bad'))fx('bad');else if(e.classList.contains('good'))fx('good')}
}}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class']});

/* Sudoku: urungkan, catatan otomatis, jeda */
const $=id=>document.getElementById(id);
if($('shint')){
 let hist=[],owner=null,paused=0;
 const snap=()=>({A:A.slice(),N:N.map(x=>[...x])});
 const keep=()=>{if(owner!==S){owner=S;hist=[]}hist.push(snap())};
 const orig=put;
 put=n=>{if(!S||done||paused||ss<0||S.p[ss])return;keep();orig(n)};
 const row=$('shint').parentNode,btn=(t,fn)=>{const b=mk('button',null,t);b.type='button';b.onclick=fn;row.appendChild(b);return b};
 btn('Urungkan',()=>{if(!S||done||paused||owner!==S||!hist.length)return;const h=hist.pop();A=h.A;N=h.N.map(x=>new Set(x));sdraw()});
 btn('Catatan otomatis',()=>{if(!S||done||paused)return;keep();used=true;A.forEach((v,i)=>{if(!v)N[i]=new Set([1,2,3,4,5,6,7,8,9].filter(k=>!peers[i].some(j=>A[j]==k)))});sdraw()});
 const pb=btn('Jeda',()=>{if(!S||done)return;paused?resume():(paused=Date.now(),$('sd').style.visibility='hidden',pb.textContent='Lanjutkan')});
 const resume=()=>{paused=0;$('sd').style.visibility='';pb.textContent='Jeda'};
 setInterval(()=>{if(!paused)return;if(owner&&owner!==S||done)return resume();const now=Date.now();t0+=now-paused;paused=now},200);
 ['snew','slv'].forEach(id=>$(id).addEventListener(id=='slv'?'change':'click',resume));
 $('shint').addEventListener('click',e=>{if(paused)e.stopImmediatePropagation()},true);
}

/* Catur: simpan PGN */
if($('ana'))mk('button',$('ana').parentNode,'Unduh PGN').onclick=()=>{const t=$('pgn').textContent;if(t)save('benteng-partai.pgn',t,'application/x-chess-pgn')};
function save(name,text,type){const a=mk('a',document.body);a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}

/* dialog Pengaturan */
const open=mk('button',document.body,'⚙');open.className='set-btn';open.setAttribute('aria-label','Pengaturan');
const d=mk('dialog',document.body);d.className='set';mk('h2',d,'Pengaturan');
function select(label,items,value,fn){const l=mk('label',d,label),s=mk('select',l);items.forEach(([v,t])=>mk('option',s,t).value=v);s.value=value;s.onchange=()=>fn(s.value)}
function check(label,key){const l=mk('label',d,label),c=mk('input',l);c.type='checkbox';c.checked=opt[key];c.onchange=()=>{opt[key]=c.checked;put_('bl_opt',opt)}}
select('Warna aplikasi',Object.entries(APP).map(([k,v])=>[k,v[0]]),opt.app,v=>{opt.app=v;put_('bl_opt',opt);theme()});
select('Tema papan',BL_theme.list.map(t=>[t.id,t.name]),BL_theme.cur.id,v=>BL_theme.set(v));
check('Suara','sfx');check('Getar (jika didukung perangkat)','vib');
mk('p',d,'Cadangan berisi progres dan skor. Simpan berkasnya untuk pindah perangkat.').className='mute';
mk('button',d,'Ekspor cadangan').onclick=()=>{const data={};keys().forEach(k=>data[k]=localStorage.getItem(k));save('benteng-cadangan-'+new Date().toLocaleDateString('sv')+'.json',JSON.stringify({app:'benteng-logika',data}),'application/json')};
const file=mk('input',d);file.type='file';file.accept='.json,application/json';file.hidden=true;
mk('button',d,'Impor cadangan').onclick=()=>file.click();
const msg=mk('p',null);msg.setAttribute('role','status');
/* ganti seluruh data lalu muat ulang; game berjalan tidak boleh menimpanya */
function replace(data){const old=keys().map(k=>[k,localStorage.getItem(k)]);
 try{old.forEach(([k])=>localStorage.removeItem(k));Object.entries(data).forEach(([k,v])=>localStorage.setItem(k,v))}
 catch(e){old.forEach(([k,v])=>localStorage.setItem(k,v));msg.textContent='Penyimpanan penuh atau diblokir. Data lama dipertahankan.';return}
 localStorage.setItem=()=>{};Storage.prototype.setItem=()=>{};location.reload()}
file.onchange=async()=>{try{const j=JSON.parse(await file.files[0].text());const e=Object.entries(j.data);
 if(j.app!='benteng-logika'||!e.length||!e.every(([k,v])=>k.startsWith('bl_')&&typeof v=='string'&&JSON.parse(v)!==undefined))throw 0;
 ask('Data di perangkat ini akan diganti dengan isi cadangan.','Ganti data',()=>replace(j.data))}catch(e){msg.textContent='Berkas itu bukan cadangan Benteng Logika yang valid.'}file.value=''};
function ask(text,label,fn){msg.textContent=text+' ';mk('button',msg,label).onclick=fn}
mk('button',d,'Reset semua data').onclick=()=>ask('Semua progres dan skor akan dihapus permanen.','Ya, hapus',()=>replace({}));
d.appendChild(msg);
mk('button',d,'Tutup').onclick=()=>d.close();
open.onclick=()=>{msg.textContent='';d.showModal()};

if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
