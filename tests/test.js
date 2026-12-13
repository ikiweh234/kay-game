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
