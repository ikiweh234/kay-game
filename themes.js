/* Tema papan: satu pilihan dipakai catur 2D/3D, gambit, dan sudoku. Warna disimpan sebagai variabel CSS. */
(()=>{
const TH=[
{id:'klasik',name:'Klasik hijau',l:'#ece4cc',d:'#4d8277',frame:'#5a3a22',pw:'#f3e9d2',pb:'#2a2535',paper:'#f1ead6',ink:'#10302f',usr:'#12806d',cline:'#cfc7a8',thick:'#1d4a47',peer:'#e6dfc3',same:'#c8e3d2',selc:'#f6d58e',err:'#b3261e',errbg:'#f8cfc8',note:'#4c5f56'},
{id:'walnut',name:'Kayu walnut',l:'#ecd2a6',d:'#9a6334',frame:'#3b2314',pw:'#f6ecd6',pb:'#2a1c14',paper:'#f2e2c4',ink:'#33200f',usr:'#a04a1c',cline:'#d6bf95',thick:'#5a3a22',peer:'#e8d2a8',same:'#cfdcb0',selc:'#f2c86a',err:'#b3261e',errbg:'#f6c9bb',note:'#6b5438'},
{id:'marmer',name:'Marmer',l:'#eef0f0',d:'#7e8b96',frame:'#2d353c',pw:'#fbfbf8',pb:'#1f2429',paper:'#eceff0',ink:'#1c2329',usr:'#2c6cc0',cline:'#c4ccd1',thick:'#3b4650',peer:'#dde3e6',same:'#cfe0f3',selc:'#ffe08a',err:'#c0281f',errbg:'#f7d0cc',note:'#5a6670'},
{id:'malam',name:'Biru malam',l:'#cdd7f0',d:'#4a63a0',frame:'#1a2547',pw:'#eef2ff',pb:'#161b33',paper:'#e2e8f7',ink:'#16203f',usr:'#2f55c9',cline:'#b7c3e3',thick:'#2b3a6e',peer:'#d2dbf1',same:'#c1e0d4',selc:'#ffd978',err:'#c0281f',errbg:'#f6cfd1',note:'#4d5b86'},
{id:'senja',name:'Senja',l:'#f4dcc6',d:'#b96a4d',frame:'#4a2418',pw:'#fff1e0',pb:'#3a1c18',paper:'#f6e3d1',ink:'#3b1f16',usr:'#1f7a8c',cline:'#dcbfa6',thick:'#6b3a2a',peer:'#ecd3bc',same:'#d4e3c8',selc:'#f7c873',err:'#b3261e',errbg:'#f6c4bb',note:'#7a5442'},
{id:'obsidian',name:'Obsidian',l:'#a9a595',d:'#4a4b52',frame:'#101114',pw:'#efe9d8',pb:'#0e0f12',paper:'#26282d',ink:'#ece6d6',usr:'#e5ac45',cline:'#3c3f46',thick:'#8e8b83',peer:'#30333a',same:'#3a4a44',selc:'#6b5a2a',err:'#ff7b72',errbg:'#5a2328',note:'#9aa0a8'}];
const V={l:'--l',d:'--d',frame:'--frame',paper:'--paper',ink:'--paper-ink',usr:'--usr',cline:'--cline',thick:'--thick',peer:'--peer',same:'--same',selc:'--selc',err:'--err',errbg:'--errbg',note:'--note'};
function apply(t){const s=document.documentElement.style;for(const k in V)s.setProperty(V[k],t[k]);BL_theme.cur=t;if(window.theme3d)theme3d(t);dispatchEvent(new Event('bl-theme'))}
let saved=null;try{saved=JSON.parse(localStorage.getItem('bl_theme'))}catch(e){}
window.BL_theme={list:TH,cur:TH.find(t=>t.id==saved)||TH[0],set(id){const t=TH.find(x=>x.id==id);if(!t)return;try{localStorage.setItem('bl_theme',JSON.stringify(id))}catch(e){}apply(t)}};
apply(BL_theme.cur);
})();
