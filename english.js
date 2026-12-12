(()=>{
const V=`achieve|mencapai|She worked hard to achieve her goal.
improve|meningkatkan|Reading daily will improve your English.
require|membutuhkan|This job requires patience.
consider|mempertimbangkan|Please consider my offer.
avoid|menghindari|Avoid sleeping too late.
maintain|mempertahankan|We must maintain good quality.
provide|menyediakan|The library provides free internet.
increase|bertambah|Prices increase every year.
reduce|mengurangi|Exercise can reduce stress.
develop|mengembangkan|They develop mobile apps.
solve|memecahkan|Can you solve this puzzle?
explain|menjelaskan|Let me explain the rule.
borrow|meminjam|May I borrow your pen?
lend|meminjamkan|I can lend you some money.
schedule|jadwal|What is your schedule today?
deadline|tenggat waktu|The deadline is next Friday.
assignment|tugas|I finished my assignment.
knowledge|pengetahuan|Knowledge grows with practice.
behavior|perilaku|His behavior was polite.
opportunity|kesempatan|This is a great opportunity.
challenge|tantangan|Learning a language is a challenge.
evidence|bukti|There is no evidence for that claim.
purpose|tujuan|What is the purpose of this meeting?
available|tersedia|The room is available now.
accurate|akurat|We need accurate data.
efficient|efisien|This method is more efficient.
confident|percaya diri|Speak in a confident voice.
curious|ingin tahu|Children are very curious.
stubborn|keras kepala|He is too stubborn to ask for help.
reliable|dapat diandalkan|She is a reliable friend.
although|walaupun|Although it rained, we went out.
therefore|oleh karena itu|I was tired; therefore, I slept.
however|namun|It is cheap; however, it breaks easily.
meanwhile|sementara itu|Meanwhile, the water was boiling.
eventually|pada akhirnya|Eventually, he passed the test.
rarely|jarang|I rarely drink coffee.
recently|baru-baru ini|I recently moved to a new house.
struggle|berjuang|Many students struggle with grammar.
figure out|mencari tahu|I will figure out the answer.
give up|menyerah|Never give up.
look forward to|menantikan|I look forward to your reply.
run out of|kehabisan|We ran out of time.`.split('\n').map(x=>x.split('|'));
const G=[
['Simple present','Untuk kebiasaan dan fakta. He/she/it memakai kata kerja + s/es.',[['She ___ to campus by bus.','goes','go','going'],['Water ___ at 100 °C.','boils','boil','is boil'],['___ he play chess?','Does','Do','Is'],['They ___ like noise.',"don't","doesn't","aren't"]]],
['Present continuous','Sedang berlangsung: am/is/are + kata kerja-ing.',[['I ___ now.','am studying','study','studies'],['Look! It ___.','is raining','rains','rain'],['What ___ you doing?','are','do','is'],['He ___ this week.','is working from home','work from home','was work from home']]],
['Simple past','Kejadian selesai di masa lalu. Pakai bentuk kedua.',[['I ___ him yesterday.','saw','see','seen'],['She ___ come last night.',"didn't","doesn't","wasn't"],['We ___ a film last week.','watched','watch','have watch'],['___ you finish it?','Did','Do','Were']]],
['Present perfect','have/has + bentuk ketiga: pengalaman, atau masih berlanjut.',[['I have ___ here for two years.','lived','live','living'],['She has ___ her homework.','done','did','do'],['Have you ___ been to Bali?','ever','yesterday','ago'],['We ___ each other since 2020.','have known','know','knew']]],
['Future','will untuk keputusan spontan, be going to untuk rencana.',[['The phone is ringing. I ___ it.',"'ll answer",'am answer','answers'],['We ___ visit Bandung; tickets are booked.','are going to','will to','going'],['I think it ___ rain.','will','is','does'],['She will ___ tomorrow.','arrive','arrives','arriving']]],
['Conditional','If + present, will... (mungkin). If + past, would... (andaian).',[['If it rains, we ___ inside.','will stay','stayed','would stayed'],['If I ___ rich, I would travel.','were','am','will be'],['If you heat ice, it ___.','melts','melted','would melt'],['I would help if I ___ time.','had','have','will have']]],
['Passive voice','be + bentuk ketiga: fokus pada yang dikenai tindakan.',[['The code ___ by Ani.','was written','wrote','was write'],['English ___ worldwide.','is spoken','speaks','is speaking'],['The room is ___ every day.','cleaned','cleaning','clean'],['The results will be ___ soon.','announced','announce','announcing']]],
['Preposisi','at untuk jam, on untuk hari, in untuk bulan dan tahun.',[['The class starts ___ 8.','at','on','in'],['See you ___ Monday.','on','at','in'],['I was born ___ May.','in','on','at'],['She is good ___ math.','at','in','on']]]];
const S=[['I have never been to Japan.','Saya belum pernah ke Jepang.'],['Could you speak more slowly, please?','Bisakah Anda bicara lebih pelan?'],['What time does the class start?','Jam berapa kelas dimulai?'],['I am looking forward to the weekend.','Saya menantikan akhir pekan.'],['She has been studying since morning.','Dia sudah belajar sejak pagi.'],['If I had more time, I would read more.','Kalau punya lebih banyak waktu, saya akan lebih banyak membaca.'],['Let me know if you need any help.','Kabari saya kalau butuh bantuan.'],['The meeting was postponed until Friday.','Rapat ditunda sampai Jumat.'],['I would like a cup of tea.','Saya mau secangkir teh.'],['We should practice every day.','Kita sebaiknya berlatih setiap hari.'],['How long have you lived here?','Sudah berapa lama kamu tinggal di sini?'],['He is better at chess than me.','Dia lebih jago catur daripada saya.']];
const P=[['My morning','Rina wakes up at five every day. She exercises for twenty minutes, then reads an English article. She used to skip breakfast, but now she never does.',[['What does Rina do after exercising?','Reads an article','Skips breakfast','Goes to sleep'],['Does she skip breakfast now?','No','Yes','Only on Sunday']]],['The broken laptop','Dito’s laptop stopped working the night before a deadline. Instead of panicking, he borrowed his sister’s computer and finished the report from an online backup.',[['How did Dito get his files?','From an online backup','From a printed copy','He rewrote everything'],['Whose computer did he use?','His sister’s','His teacher’s','His own']]],['Learning slowly','Many learners study for five hours on Sunday and nothing for the rest of the week. Short daily practice usually works better, because memory fades and needs regular review.',[['Which habit is recommended?','Short daily practice','Five hours on Sunday','Studying once a month'],['Why?','Memory needs regular review','Sunday is too short','Books are expensive']]]];
const mix=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
let xp=store('xp')||0;const box=$('eb'),head=()=>$('exp').textContent=xp+' XP. Level '+(1+(xp/100|0))+'. Target harian yang pas: 10 kartu, 1 topik grammar, 5 kalimat dengar.';
const add=n=>{xp+=n;store('xp',xp);head()};
const say=(t,r)=>{try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=r||.9;speechSynthesis.speak(u);return true}catch(e){return false}};
const clr=()=>box.innerHTML='';
function quiz(to,list,done){let i=0,ok=0;const d=el('div',to);(function next(){d.innerHTML='';if(i==list.length){el('p',d,'Skor '+ok+' dari '+list.length+'.').className='good';done&&done(ok);return}
const[q,a,...w]=list[i++];el('p',d,q);const row=el('div',d);row.className='row';const out=el('p',d);let first=true,solved=false;mix([a,...w]).forEach(o=>el('button',row,o).onclick=()=>{if(solved)return;if(o==a){solved=true;if(first){ok++;add(5)}out.className='good';out.textContent='Benar.';el('button',d,'Lanjut').onclick=next}else{first=false;out.className='bad';out.textContent='Belum tepat, coba lagi.'}})})()}
const M={
Kosakata(){clr();const lv=store('vocab')||{},now=Date.now();const due=V.filter(v=>!lv[v[0]]||lv[v[0]][1]<=now);
if(!due.length){el('p',box,'Semua kartu sudah diulang. Kembali lagi besok.');return}
const w=due[Math.random()*due.length|0];el('p',box,due.length+' kartu perlu dipelajari. Ketuk kartu untuk membalik.').className='mute';
const f=el('div',box);f.className='flip';f.tabIndex=0;const in_=el('div',f),a=el('div',in_,w[0]),b=el('div',in_);a.className='face';b.className='face bk';el('b',b,w[1]);el('div',b,w[2]);f.onclick=()=>f.classList.toggle('on');f.onkeydown=e=>{if(e.key=='Enter')f.onclick()};
const row=el('div',box);row.className='row';el('button',row,'Dengarkan').onclick=()=>say(w[0]+'. '+w[2]);
const mark=ok=>{const n=ok?Math.min(5,((lv[w[0]]||[0])[0])+1):0;lv[w[0]]=[n,now+[0,1,2,4,7,14][n]*864e5];if(!ok)lv[w[0]][1]=now;store('vocab',lv);if(ok)add(3);M.Kosakata()};
el('button',row,'Belum hafal').onclick=()=>mark(false);const y=el('button',row,'Sudah hafal');y.className='pri';y.onclick=()=>mark(true)},
Grammar(){clr();const s=el('select',box);G.forEach((t,i)=>el('option',s,t[0]).value=i);const d=el('div',box),go=()=>{d.innerHTML='';el('p',d,G[s.value][1]);quiz(d,G[s.value][2])};s.onchange=go;go()},
Dengar(){clr();const[t,id]=S[Math.random()*S.length|0];el('p',box,'Dengarkan, lalu ketik kalimat yang kamu dengar.');const row=el('div',box);row.className='row';
const out=el('p',box);el('button',row,'Putar').onclick=()=>say(t)||(out.textContent='Suara tidak tersedia di perangkat ini.');el('button',row,'Putar lambat').onclick=()=>say(t,.6);
const inp=el('input',box);inp.id='dict';inp.style.width='100%';inp.autocomplete='off';const r2=el('div',box);r2.className='row';
const norm=x=>x.toLowerCase().replace(/[^a-z ]/g,'').split(/\s+/).filter(Boolean);let got=false;
el('button',r2,'Periksa').onclick=()=>{const a=norm(t),b=norm(inp.value),n=a.filter((w,i)=>b[i]==w).length,ok=n==a.length&&b.length==a.length;out.className=ok?'good':'bad';out.textContent=ok?'Tepat. Artinya: '+id:n+' dari '+a.length+' kata pas di posisinya.';if(ok&&!got){got=true;add(8)}};
el('button',r2,'Lihat jawaban').onclick=()=>{got=true;out.className='';out.textContent=t+' ('+id+')'};el('button',r2,'Kalimat lain').onclick=M.Dengar;box.appendChild(out)},
'Susun kalimat'(){clr();const[t,id]=S[Math.random()*S.length|0];el('p',box,'Susun dalam bahasa Inggris: '+id);const ans=el('p',box,'…'),row=el('div',box);row.className='row';const out=el('p',box);let pick=[];
const up=()=>ans.textContent=pick.map(b=>b.textContent).join(' ')||'…';
mix(t.split(' ')).forEach(w=>{const b=el('button',row,w);b.onclick=()=>{b.disabled=true;b.style.opacity=.3;pick.push(b);up();if(pick.length==row.children.length){const ok=ans.textContent==t;out.className=ok?'good':'bad';out.textContent=ok?'Benar.':'Belum tepat. Tekan Ulangi.';if(ok){add(8);say(t)}}}});
const r2=el('div',box);r2.className='row';el('button',r2,'Ulangi').onclick=()=>{pick=[];[...row.children].forEach(b=>{b.disabled=false;b.style.opacity=1});out.textContent='';up()};el('button',r2,'Kalimat lain').onclick=M['Susun kalimat']},
Membaca(){clr();const s=el('select',box);P.forEach((t,i)=>el('option',s,t[0]).value=i);const d=el('div',box),go=()=>{d.innerHTML='';const[,text,q]=P[s.value];el('p',d,text).lang='en';el('button',d,'Dengarkan bacaan').onclick=()=>say(text);quiz(d,q)};s.onchange=go;go()}};
Object.keys(M).forEach((n,i)=>{const b=el('button',$('etab'),n);if(!i)b.className='on';b.onclick=()=>{[...$('etab').children].forEach(c=>c.classList.toggle('on',c==b));M[n]()}});head();M.Kosakata();
})();
