// Jalankan: node tests/test.js
const fs=require('fs'),vm=require('vm'),assert=require('assert'),root=__dirname+'/../';
const read=f=>fs.readFileSync(root+f,'utf8');
const files=read('sw.js').match(/const FILES=\[(.*?)\]/)[1].match(/[\w-]+\.\w+/g);
files.forEach(f=>assert(fs.existsSync(root+f),'berkas hilang: '+f));
files.filter(f=>f.endsWith('.js')&&f!=='stockfish.js').forEach(f=>new vm.Script(read(f),{filename:f}));
const ctx={};vm.createContext(ctx);vm.runInContext(read('chess.js')+';this.Chess=Chess',ctx);
require(root+'puzzles.js').forEach(fen=>{const c=new ctx.Chess(fen);assert(c.moves().some(m=>m.includes('#')),'tidak ada skakmat: '+fen)});
const words=read('english.js').match(/const V=`([\s\S]*?)`/)[1].trim().split('\n').map(l=>l.split('|'));
words.forEach(w=>assert(w.length===3,'format kata salah: '+w));
assert(new Set(words.map(w=>w[0])).size===words.length,'ada kata ganda');
console.log('Semua tes lulus. Jumlah kata:',words.length);
const Q={Coding:[]};vm.runInNewContext(read('soal.js'),{Q});
Q.Coding.forEach(q=>assert(q.length===4&&q[2]<q[1].length,'soal salah format: '+q[0]));
/* petunjuk lanjutan tidak boleh menyarankan angka di luar kandidat */
const hint=vm.runInNewContext(read('extra3.js').split('/* pasangan kandidat')[1].replace(/^[^\n]*\n/,'')+';advancedHint');
const cand=[...Array(81)].map(()=>[]);cand[0]=[1,2];cand[1]=[1,2];cand[2]=[1,2,3];cand[9]=[3,4];
const h=hint(cand);assert(h&&h.i===2&&h.v===3,'pasangan kandidat gagal');
console.log('Soal tambahan dan petunjuk lanjutan lulus.');

/* generator sudoku: solusi tunggal, benih sama menghasilkan soal sama, tingkat sulit memang butuh teknik lanjutan */
{const src=read('app.js'),a=src.indexOf('let rnd = Math.random;'),b=src.indexOf('let S,');
 assert(a>0&&b>a,'blok sudoku tidak ditemukan di app.js');
 const sb={};vm.runInNewContext(src.slice(a,b)+';this.api={make,solve,singles,setRnd:f=>{rnd=f}}',sb);const {make,solve,singles,setRnd}=sb.api;
 const seeded=seed=>{let x=seed;return()=>{x=x+0x6D2B79F5|0;let t=Math.imul(x^x>>>15,1|x);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
 const unique=p=>solve(p.slice(),2)===1;
 const easy=make(40);assert(unique(easy.p)&&easy.p.filter(Boolean).length<=40+1,'sudoku mudah tidak valid');
 const hard=make(0);assert(unique(hard.p),'sudoku sulit tidak bersolusi tunggal');
 if(hard.hard)assert(!singles(hard.p),'sudoku sulit seharusnya butuh teknik lanjutan');
 setRnd(seeded(20261213));const d1=make(40);setRnd(seeded(20261213));const d2=make(40);setRnd(Math.random);
 assert.deepStrictEqual(d1.p,d2.p,'puzzle harian tidak deterministik');
 console.log('Tes generator sudoku lulus.');}

/* suara: teks kosong tidak boleh melempar error */
{const w={speechSynthesis:{speaking:false,pending:false,cancel(){},resume(){},speak(){},getVoices:()=>[],addEventListener(){}},SpeechSynthesisUtterance:function(){},localStorage:{getItem:()=>null,setItem(){}}};
 w.window=w;vm.runInNewContext(read('suara.js'),Object.assign(w,{document:{createElement:()=>({})}}));
 assert.doesNotThrow(()=>{w.BLSpeak.say('');w.BLSpeak.say(null);w.BLSpeak.words('');w.BLSpeak.spell('')});
 console.log('Tes suara (teks kosong) lulus.');}

/* palet: setiap warna aplikasi lengkap dan punya tema papan pasangan */
{const src=read('extra.js'),a=src.indexOf('const APP={'),b=src.indexOf('const board=k=>')+'const board=k=>PAIR[k]||k;'.length;
 const sb={};vm.runInNewContext(src.slice(a,b)+';this.o={APP,board}',sb);const {APP,board}=sb.o;
 const th=vm.runInNewContext(read('themes.js').replace(/\(\(\)=>\{/,'').split('const V=')[0].replace(/\/\*[\s\S]*?\*\//g,'')+';TH'.replace('TH','TH'),{});
 const ids=th.map(t=>t.id);assert.strictEqual(new Set(ids).size,ids.length,'id tema papan ganda');
 Object.entries(APP).forEach(([k,v])=>{if(k!=='asli')assert(v.length===10&&v.slice(1).every(c=>/^#[0-9a-f]{6}$/i.test(c)),'palet tidak lengkap: '+k);assert(ids.includes(board(k)),'tema papan pasangan hilang: '+k)});
 th.forEach(t=>['l','d','frame','pw','pb','paper','ink','usr','cline','thick','peer','same','selc','err','errbg','note'].forEach(f=>assert(/^#[0-9a-f]{6}$/i.test(t[f]),'warna tema papan salah: '+t.id+'.'+f)));
 console.log('Tes palet lulus:',Object.keys(APP).length,'warna aplikasi,',ids.length,'tema papan.');}
