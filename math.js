const mathGen=(()=>{
const r=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pk=a=>a[r(0,a.length-1)];
const C=(n,k)=>{let x=1;for(let i=1;i<=k;i++)x=x*(n-k+i)/i;return Math.round(x)};
const T=[
()=>{const x=r(3,19),y=r(3,19),a=r(2,7),b=r(2,7);let c=r(2,7),d=r(2,7);if(a*d==b*c)d++;return[`${a}x + ${b}y = ${a*x+b*y}\n${c}x + ${d}y = ${c*x+d*y}\nBerapa x × y?`,x*y,`x = ${x}, y = ${y}.`]},
()=>{const p=pk([-1,1])*r(2,12),q=r(13,19)*pk([-1,1]),s=p+q,m=p*q;return[`x² ${s>0?'−':'+'} ${Math.abs(s)}x ${m<0?'−':'+'} ${Math.abs(m)} = 0\nBerapa jumlah kuadrat akar-akarnya?`,p*p+q*q,`Jumlah akar ${s}, hasil kali ${m}. Jumlah kuadrat = ${s}² − 2×(${m}).`]},
()=>{const a=pk([2,3,7,8]),n=r(23,99),cyc={2:[2,4,8,6],3:[3,9,7,1],7:[7,9,3,1],8:[8,4,2,6]}[a];return[`Berapa angka satuan dari ${a}^${n}?`,cyc[(n-1)%4],`Angka satuannya berulang: ${cyc.join(', ')}. Pakai sisa ${n} dibagi 4.`]},
()=>{const[a,b,t]=pk([[12,24,8],[10,15,6],[20,30,12],[15,30,10],[18,36,12],[21,28,12],[24,40,15]]);return[`A menyelesaikan pekerjaan dalam ${a} hari, B dalam ${b} hari.\nBerapa hari jika dikerjakan bersama?`,t,`Laju digabung: 1/${a} + 1/${b} = 1/${t}.`]},
()=>{const base=r(2,9)*1000,p=pk([10,20,30,40,50]),q=pk([10,20,30,40]),v=base*(100+p)*(100-q)/10000;return[`Harga Rp${base} naik ${p}%, lalu turun ${q}%.\nBerapa harga akhirnya (angka saja)?`,v,`${base} × ${(100+p)/100} × ${(100-q)/100}.`]},
()=>{const m=r(4,7),w=r(3,6),k=r(3,4);return[`Dari ${m} pria dan ${w} wanita dipilih ${k} orang.\nBerapa cara jika minimal ada 1 wanita?`,C(m+w,k)-C(m,k),`Semua cara C(${m+w},${k}) dikurangi cara tanpa wanita C(${m},${k}).`]},
()=>{const[a,b]=pk([[3,5],[4,7],[5,7],[6,11],[7,9]]),n=r(200,900),f=d=>Math.floor(n/d);return[`Dari 1 sampai ${n}, berapa bilangan yang habis dibagi ${a} atau ${b}, tetapi tidak keduanya?`,f(a)+f(b)-2*f(a*b),`${f(a)} + ${f(b)} − 2 × ${f(a*b)}.`]},
()=>{const[u,v,h]=pk([[30,60,40],[40,60,48],[20,30,24],[60,90,72],[45,90,60],[36,45,40]]);return[`Pergi ${u} km/jam, pulang lewat jalan yang sama ${v} km/jam.\nBerapa kecepatan rata-rata pulang-pergi?`,h,`Bukan (${u}+${v})/2. Rumusnya 2uv/(u+v).`]},
()=>{const s=r(6,15);let n=0;for(let a=1;a<7;a++)for(let b=1;b<7;b++){const c=s-a-b;if(c>0&&c<7)n++}return[`Tiga dadu dilempar. Ada berapa hasil (urutan diperhitungkan) yang jumlahnya ${s}?`,n,`Untuk tiap dadu pertama, hitung pasangan dua dadu lain yang jumlahnya ${s} − a.`]},
()=>{const n=r(10,104),a=n%3,b=n%5,c=n%7;return[`Bilangan positif terkecil yang bersisa ${a} jika dibagi 3, bersisa ${b} jika dibagi 5, dan bersisa ${c} jika dibagi 7?`,n,`Coba bilangan bersisa ${c} dari 7, lalu cek syarat 5 dan 3.`]},
()=>{const c=r(4,14),k=r(3,5);return[`Umur ayah sekarang ${k} kali umur anaknya, selisihnya ${(k-1)*c} tahun.\nBerapa tahun lagi umur ayah menjadi 2 kali umur anak?`,(k-2)*c,`Anak sekarang ${c}. Saat ayah 2 kali anak, umur anak sama dengan selisih umur.`]}];
let bag=[];
return()=>{if(!bag.length)bag=T.map((f,i)=>i).sort(()=>Math.random()-.5);return T[bag.pop()]()};
})();
