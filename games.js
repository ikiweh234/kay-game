(()=>{
const rnd=n=>Math.random()*n|0,mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const levels=(id,names)=>{const s=$(id);names.forEach((n,i)=>el('option',s,'Level '+(i+1)+': '+n).value=i);const v=store(id);if(v!=null&&v<names.length)s.value=v;s.addEventListener('change',()=>store(id,+s.value));return s};
const up=id=>{const s=$(id);if(+s.value<s.options.length-1){s.value=+s.value+1;store(id,+s.value)}};

/* ===== rotasi balok 3D ===== */
const rx=([x,y,z])=>[x,-z,y],ry=([x,y,z])=>[z,y,-x],rz=([x,y,z])=>[-y,x,z];
const ROT=(()=>{const seen=new Map(),q=[c=>c];const probe=f=>f([1,2,3]).join();seen.set(probe(q[0]),q[0]);while(q.length){const f=q.shift();for(const r of[rx,ry,rz]){const h=c=>r(f(c)),k=probe(h);if(!seen.has(k)){seen.set(k,h);q.push(h)}}}return[...seen.values()]})();
const norm=s=>{const m=[0,1,2].map(i=>Math.min(...s.map(c=>c[i])));return s.map(c=>c.map((v,i)=>v-m[i]))};
const key=s=>norm(s).map(c=>c.join('')).sort().join('|');
const canon=s=>ROT.map(r=>key(s.map(r))).sort()[0];
const DIR=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
const has=(s,p)=>s.some(c=>c[0]==p[0]&&c[1]==p[1]&&c[2]==p[2]),add=(a,b)=>a.map((v,i)=>v+b[i]);
function grow(n){const s=[[0,0,0]];while(s.length<n){const p=add(s[rnd(s.length)],DIR[rnd(6)]);if(!has(s,p))s.push(p)}return s}
const connected=s=>{const seen=[s[0]];for(let i=0;i<seen.length;i++)for(const d of DIR){const p=add(seen[i],d);if(has(s,p)&&!has(seen,p))seen.push(p)}return seen.length==s.length};
function mutate(s){for(let t=0;t<200;t++){const o=s.slice();o.splice(rnd(o.length),1);const p=add(o[rnd(o.length)],DIR[rnd(6)]);if(has(s,p))continue;o.push(p);if(connected(o))return o}return null}
/* gambar: proyeksi sisi yang terlihat */
function view(yaw,pitch){const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);return([x,y,z])=>{const X=x*cy+z*sy,Z=-x*sy+z*cy;return[X,y*cp-Z*sp,y*sp+Z*cp]}}
function faces(s,yaw,pitch){const V=view(yaw,pitch),m=[0,1,2].map(i=>(Math.min(...s.map(c=>c[i]))+Math.max(...s.map(c=>c[i])))/2),out=[];
s.forEach((c,ci)=>DIR.forEach(d=>{if(has(s,add(c,d)))return;const n=V(d);if(n[2]<=.01)return;const a=d.findIndex(v=>v),u=(a+1)%3,w=(a+2)%3;
const pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{const p=c.map((v,k)=>v-m[k]);p[a]+=d[a]/2;p[u]+=i/2;p[w]+=j/2;return V(p)});
out.push({ci,pts,z:pts.reduce((t,p)=>t+p[2],0)/4,fill:a==1?'#f6d58e':a==0?'#e5ac45':'#a87526'})}));return out.sort((a,b)=>a.z-b.z)}
const YAW=.65,PIT=.55;
const rad=s=>{const m=[0,1,2].map(i=>(Math.min(...s.map(c=>c[i]))+Math.max(...s.map(c=>c[i])))/2);return Math.max(...s.map(c=>Math.hypot(...c.map((v,i)=>v-m[i]))))+.9};
const svg=(s,R,yaw=YAW,pit=PIT)=>`<svg viewBox="${-R} ${-R} ${2*R} ${2*R}" aria-hidden="true">${faces(s,yaw,pit).map(f=>`<polygon points="${f.pts.map(p=>p[0].toFixed(3)+','+(-p[1]).toFixed(3)).join(' ')}" fill="${f.fill}" stroke="#2a1b04" stroke-width=".07" stroke-linejoin="round"/>`).join('')}</svg>`;
/* semua balok harus terlihat supaya gambarnya tidak menipu */
const clear=s=>new Set(faces(s,YAW,PIT).map(f=>f.ci)).size==s.length&&Math.max(...norm(s).flat())<6;
function pose(s,rots,not){for(const r of mix(rots)){const t=norm(s.map(r));if(clear(t)&&key(t)!=not)return t}return null}
const LV=[{n:4,d:'4 balok'},{n:6,d:'6 balok'},{n:8,d:'8 balok'}];
function round(lv){const{n}=LV[lv];for(;;){const base=norm(grow(n));const mirror=base.map(([x,y,z])=>[-x,y,z]);if(!clear(base)||canon(mirror)==canon(base))continue;
const rots=lv==0?ROT.filter(r=>r([0,1,0]).join()=='0,1,0'):ROT;const good=pose(base,rots,key(base));if(!good)continue;
const used=new Set([canon(base)]),opts=[{s:good,ok:true,why:'benar'}];
for(let t=0;t<300&&opts.length<4;t++){const mir=opts.length==1;let c=mir?mirror:mutate(t%2?base:mirror);if(!c||used.has(canon(c)))continue;const p=pose(c,rots);if(!p)continue;used.add(canon(c));opts.push({s:p,ok:false,why:mir?'cermin':'bentuk lain'})}
if(opts.length==4)return{base,opts:mix(opts)}}}
window.rotasiTest={round,canon};
const rl=levels('rlv',LV.map(l=>l.d));let run=0,ok10=0;
function spin(node,s,R){let d=null,y=YAW,p=PIT;node.onpointerdown=e=>{d=[e.clientX,e.clientY,y,p];node.setPointerCapture(e.pointerId)};node.onpointermove=e=>{if(!d)return;y=d[2]+(e.clientX-d[0])*.015;p=Math.max(-1.4,Math.min(1.4,d[3]+(e.clientY-d[1])*.015));node.innerHTML=svg(s,R,y,p)};node.onpointerup=node.onpointercancel=()=>d=null;node.classList.add('spin')}
function rnew(){const q=round(+rl.value),t=$('rt'),o=$('ro'),m=$('rm');const R=Math.max(...[q.base,...q.opts.map(o=>o.s)].map(rad));t.innerHTML=svg(q.base,R);t.onpointerdown=t.onpointermove=null;t.classList.remove('spin');o.innerHTML='';m.textContent='';$('rnext').style.display='none';let done=false;
q.opts.forEach((c,i)=>{const b=el('button',o);b.className='shape';b.setAttribute('aria-label','Pilihan '+(i+1));b.innerHTML=svg(c.s,R);const cap=el('small',b,'Pilihan '+(i+1));
b.onclick=()=>{if(done)return;done=true;[...o.children].forEach((x,j)=>{const z=q.opts[j];x.classList.add(z.ok?'benar':'redup');x.querySelector('small').textContent=z.why;spin(x,z.s,R)});spin(t,q.base,R);
if(c.ok){run++;best('rotasi',run);m.className='good';m.textContent='Benar. Beruntun: '+run;if(run%5==0&&+rl.value<2){up('rlv');m.textContent+='. Naik ke level '+(+rl.value+1)+'!'}}else{run=0;m.className='bad';m.textContent='Belum tepat. Itu '+c.why+'.'}
m.textContent+=' Geser gambar untuk memutar dan membandingkan.';$('rnext').style.display=''}})}
$('rnext').onclick=rnew;rl.addEventListener('change',()=>{run=0;rnew()});rnew();

/* ===== stroop ===== */
const C=[['MERAH','#ff5c5c'],['BIRU','#5aa8ff'],['HIJAU','#4ade80'],['KUNING','#ffe14d'],['UNGU','#c58bff'],['PUTIH','#ffffff']];
const SL=[{c:4,ms:4000,d:'4 warna, 4 detik'},{c:5,ms:2500,d:'5 warna, 2,5 detik'},{c:6,ms:2200,d:'6 warna, aturan bergantian',sw:true}],N=20;
const sl=levels('slvl',SL.map(l=>l.d));let st=null;
function sstop(msg){if(st){clearTimeout(st.t);st=null}$('sword').textContent='–';$('sword').style.color='';$('srule').textContent='';$('sopt').innerHTML='';$('smsg').textContent=msg||'';$('sgo').textContent='Mulai'}
function snext(){const L=SL[+sl.value];if(st.i==N){const a=Math.round(st.ok/N*100),av=st.ok?(st.time/st.ok/1000).toFixed(2):'–';let m='Benar '+st.ok+' dari '+N+' ('+a+'%). Rata-rata '+av+' detik.';if(a>=85){best('stroop',+sl.value+1);if(+sl.value<2){up('slvl');m+=' Lulus, naik ke level '+(+sl.value+1)+'.'}else m+=' Lulus level tertinggi.'}else m+=' Butuh 85% untuk naik level.';return sstop(m)}
st.i++;const w=rnd(L.c);let k=rnd(L.c);if(Math.random()<.75)while(k==w)k=rnd(L.c);const byWord=L.sw&&Math.random()<.35;st.a=byWord?w:k;st.from=performance.now();
$('srule').textContent=st.i+' / '+N+'. Pilih '+(byWord?'ARTI KATA':'WARNA TULISAN');$('sword').textContent=C[w][0];$('sword').style.color=C[k][1];
clearTimeout(st.t);st.t=setTimeout(()=>{$('smsg').textContent='Waktu habis.';snext()},L.ms)}
$('sgo').onclick=()=>{if(st)return sstop('Dihentikan.');st={i:0,ok:0,time:0};$('sgo').textContent='Berhenti';$('smsg').textContent='';const o=$('sopt');o.innerHTML='';C.slice(0,SL[+sl.value].c).forEach(([n],j)=>{el('button',o,n).onclick=()=>{if(!st)return;if(j==st.a){st.ok++;st.time+=performance.now()-st.from;$('smsg').textContent='Benar.'}else $('smsg').textContent='Salah.';snext()}});snext()};
sl.addEventListener('change',()=>sstop());addEventListener('hashchange',()=>{if(st&&location.hash!='#stroop')sstop('Dihentikan karena pindah halaman.')});sstop();

/* ===== menara hanoi ===== */
const hl=levels('hlv',[3,4,5,6,7,8].map(n=>n+' cakram'));let P,hs,hm,hdone;
function hdraw(){const n=+hl.value+3,b=$('hb');b.innerHTML='';P.forEach((p,i)=>{const d=el('button',b);d.className='peg'+(hs===i?' sel':'');d.setAttribute('aria-label','Tiang '+'ABC'[i]+', '+p.length+' cakram');p.forEach(v=>{const x=el('span',d);x.style.width=(28+72*v/n)+'%';x.style.background=`hsl(${38+v*22} 75% 62%)`});el('small',d,'ABC'[i]);d.onclick=()=>htap(i)});$('hn').textContent='Langkah '+hm+'. Minimum '+(2**n-1)+'.'}
function hnew(){const n=+hl.value+3;P=[[...Array(n)].map((_,i)=>n-i),[],[]];hs=null;hm=0;hdone=false;$('hmsg').textContent='';hdraw()}
function htap(i){if(hdone)return;const m=$('hmsg');if(hs===null){if(P[i].length)hs=i}else if(hs===i)hs=null;else{const v=P[hs].at(-1),t=P[i].at(-1);if(t&&t<v){m.className='bad';m.textContent='Cakram besar tidak boleh di atas cakram kecil.';hs=null}else{P[i].push(P[hs].pop());hm++;hs=null;m.textContent=''}}
const n=+hl.value+3;if(P[2].length==n){hdone=true;best('hanoi',n);m.className='good';m.textContent=hm==2**n-1?'Sempurna, langkah minimum!':'Selesai dalam '+hm+' langkah. Coba capai '+(2**n-1)+'.';if(hm==2**n-1&&+hl.value<5){hdraw();up('hlv');m.textContent+=' Tekan Mulai ulang untuk level berikutnya.';return}}hdraw()}
$('hnew').onclick=hnew;hl.addEventListener('change',hnew);hnew();

/* ===== puzzle geser ===== */
const gl=levels('glv',['3 × 3','4 × 4','5 × 5']);let T,gm,gdone,gt;
const solved=()=>T.every((v,i)=>v==(i+1)%T.length);
const near=(a,b,n)=>Math.abs((a/n|0)-(b/n|0))+Math.abs(a%n-b%n)==1;
function gsave(){store('geser',{l:+gl.value,T,gm,s:gt?Date.now()-gt:0,gdone})}
function gdraw(){const n=+gl.value+3,b=$('gb');b.innerHTML='';b.style.gridTemplateColumns=`repeat(${n},1fr)`;T.forEach((v,i)=>{const d=el('button',b,v||'');d.className='tile'+(v?'':' kosong')+(v&&v==i+1?' pas':'');if(!v)d.setAttribute('aria-label','Kosong');d.onclick=()=>gtap(i)});$('gn').textContent='Langkah '+gm}
function gnew(){const n=+gl.value+3;T=[...Array(n*n)].map((_,i)=>(i+1)%(n*n));let e=n*n-1,prev=-1;for(let k=0;k<n*n*n*6||solved();k++){const o=T.map((_,i)=>i).filter(i=>i!=prev&&near(i,e,n)),i=o[rnd(o.length)];[T[e],T[i]]=[T[i],T[e]];prev=e;e=i}gm=0;gdone=false;gt=0;$('gmsg').textContent='';gdraw();gsave()}
function gtap(i){const n=+gl.value+3,e=T.indexOf(0);if(gdone||!near(i,e,n))return;if(!gt)gt=Date.now();[T[e],T[i]]=[T[i],T[e]];gm++;if(solved()){gdone=true;const s=(Date.now()-gt)/1000|0;best('geser'+n,gm,true);$('gmsg').className='good';$('gmsg').textContent='Selesai! '+gm+' langkah, '+s+' detik.'+(n<5?' Pilih level berikutnya.':'')}gdraw();gsave()}
$('gnew').onclick=gnew;gl.addEventListener('change',gnew);
const sv=store('geser');if(sv&&!sv.gdone&&sv.T&&sv.T.length==(sv.l+3)**2){gl.value=sv.l;T=sv.T;gm=sv.gm;gt=sv.s?Date.now()-sv.s:0;gdone=false;gdraw()}else gnew();
window.geserTest=()=>({T,n:+gl.value+3});
})();
