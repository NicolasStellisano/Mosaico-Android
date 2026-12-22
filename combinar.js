// Pantalla del modo Combinar: salón navideño, niveles, tablero animado y premios.
// Usa de index.html: $, cue, toast, choose, navidad, fxOn.
;(function(){
'use strict'
const {Game,levelSpec}=Motor
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches

// ---------- progreso ----------
const fresh={level:1,stars:0,coins:300,tasks:0,streak:0,daily:'',seen:{},boost:{hammer:2,arrow:2,cannon:2,shuffle:2},pre:{v:1,bomb:1,ball:1}}
let save
try{save=Object.assign({},fresh,JSON.parse(localStorage.combina||'{}'))}catch{save={...fresh}}
save.boost=Object.assign({},fresh.boost,save.boost);save.pre=Object.assign({},fresh.pre,save.pre)
const store=()=>localStorage.combina=JSON.stringify(save)
const spec=n=>{const s=levelSpec(n<=60?n:21+(n-21)%40);s.n=n;return s}

// ---------- tareas del salón: 12 adornos y los recuerdos ----------
const DECOR=[['chimenea','Construir la chimenea'],['fuego','Encender el fuego'],['arbol','Traer el árbol'],['ventana','Abrir la ventana a la nieve'],['alfombra','Poner la alfombra'],['guirnalda','Colgar la guirnalda'],['adornos','Vestir el árbol'],['medias','Colgar las medias'],['luces','Enredar las luces'],['regalos','Dejar los regalos'],['gato','Invitar al gato'],['cima','Poner la estrella en la punta']]
const TASKS=[]
;(function(){
 const photos=navidad.pics.length
 let d=0,p=0
 while(d<DECOR.length||p<photos){
  if(d<DECOR.length){TASKS.push({id:DECOR[d][0],name:DECOR[d][1],cost:2});d++}
  if(p<photos&&(d%2===0||d>=DECOR.length)){TASKS.push({photo:p,name:'Colgar el recuerdo '+(p+1),cost:3});p++}
 }
})()

// ---------- dibujo de piezas ----------
const PAL=[['#ff7a6b','#d92b2b','#7d0f16'],['#fff09a','#ffc21f','#a96a00'],['#9df07c','#2fae3a','#0f5f22'],['#a8ecff','#2b9be8','#0e4a91'],['#e6adff','#a648d8','#541a7d']]
function canvas(size){const c=document.createElement('canvas');c.width=c.height=size;return c}
function paint(c,draw){const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.save();x.scale(c.width/100,c.height/100);x.lineJoin=x.lineCap='round';draw(x);x.restore();return c}
function fillShape(x,pal,path){
 const g=x.createRadialGradient(36,32,4,50,52,56);g.addColorStop(0,pal[0]);g.addColorStop(.55,pal[1]);g.addColorStop(1,pal[2])
 x.beginPath();path(x);x.fillStyle=g;x.shadowColor='#0007';x.shadowBlur=6;x.shadowOffsetY=4;x.fill();x.shadowColor='transparent'
 x.lineWidth=4;x.strokeStyle=pal[2];x.stroke()
}
function shine(x,cx=36,cy=34,r=9){x.fillStyle='#ffffffb0';x.beginPath();x.ellipse(cx,cy,r,r*.6,-.7,0,7);x.fill()}
function star(x,cx,cy,R,r,n=5){for(let i=0;i<n*2;i++){const a=-Math.PI/2+i*Math.PI/n,q=i%2?r:R;x[i?'lineTo':'moveTo'](cx+Math.cos(a)*q,cy+Math.sin(a)*q)}x.closePath()}
const SHAPES=[
 // bola roja
 x=>{x.fillStyle='#e8c56a';x.fillRect(41,9,18,16);fillShape(x,PAL[0],p=>p.arc(50,56,35,0,7));x.strokeStyle='#ffe7a8';x.lineWidth=5;x.beginPath();x.moveTo(20,55);x.quadraticCurveTo(50,70,80,55);x.stroke();shine(x)},
 // estrella
 x=>{fillShape(x,PAL[1],p=>star(p,50,54,45,23));shine(x,40,40,7)},
 // pino
 x=>{fillShape(x,PAL[2],p=>{p.moveTo(50,6);p.lineTo(72,36);p.lineTo(62,36);p.lineTo(83,62);p.lineTo(70,62);p.lineTo(90,86);p.lineTo(10,86);p.lineTo(30,62);p.lineTo(17,62);p.lineTo(38,36);p.lineTo(28,36);p.closePath()});x.fillStyle='#8a5a2b';x.fillRect(43,86,14,10);shine(x,40,45,6)},
 // copo sobre cristal
 x=>{fillShape(x,PAL[3],p=>{for(let i=0;i<6;i++){const a=i*Math.PI/3;p[i?'lineTo':'moveTo'](50+Math.cos(a)*43,50+Math.sin(a)*43)}p.closePath()});x.strokeStyle='#fff';x.lineWidth=5;for(let i=0;i<6;i++){const a=i*Math.PI/3,c=Math.cos(a),s=Math.sin(a);x.beginPath();x.moveTo(50,50);x.lineTo(50+c*29,50+s*29);x.moveTo(50+c*18+s*8,50+s*18-c*8);x.lineTo(50+c*24,50+s*24);x.lineTo(50+c*18-s*8,50+s*18+c*8);x.stroke()}},
 // campana
 x=>{fillShape(x,PAL[4],p=>{p.moveTo(50,10);p.bezierCurveTo(78,12,74,46,80,62);p.bezierCurveTo(83,70,92,72,92,79);p.lineTo(8,79);p.bezierCurveTo(8,72,17,70,20,62);p.bezierCurveTo(26,46,22,12,50,10);p.closePath()});x.fillStyle='#ffd65c';x.beginPath();x.arc(50,87,9,0,7);x.fill();shine(x,37,32,8)}
]
function rocket(x){
 fillShape(x,['#fff6e0','#ff5347','#8d1620'],p=>{p.moveTo(50,4);p.quadraticCurveTo(76,28,68,72);p.lineTo(32,72);p.quadraticCurveTo(24,28,50,4)})
 x.fillStyle='#ffd65c';x.beginPath();x.moveTo(32,56);x.lineTo(12,86);x.lineTo(34,74);x.moveTo(68,56);x.lineTo(88,86);x.lineTo(66,74);x.fill()
 x.beginPath();x.moveTo(40,74);x.lineTo(50,98);x.lineTo(60,74);x.fillStyle='#ff9e2c';x.fill()
 x.fillStyle='#bfe9ff';x.beginPath();x.arc(50,36,10,0,7);x.fill();x.strokeStyle='#8d1620';x.lineWidth=3;x.stroke()
}
const SPECIALS={
 v:rocket,
 h:x=>{x.translate(50,50);x.rotate(Math.PI/2);x.translate(-50,-50);rocket(x)},
 bomb:x=>{fillShape(x,['#ff9d8f','#cf2e2e','#6d0d12'],p=>p.rect(14,36,72,54));fillShape(x,['#ffb4a8','#e23b36','#6d0d12'],p=>p.rect(9,27,82,18));x.fillStyle='#ffd65c';x.fillRect(42,27,16,63);x.strokeStyle='#ffd65c';x.lineWidth=8;x.beginPath();x.moveTo(50,27);x.bezierCurveTo(10,0,16,34,50,27);x.bezierCurveTo(90,0,84,34,50,27);x.stroke()},
 prop:x=>{x.translate(50,50);for(let i=0;i<4;i++){x.rotate(Math.PI/2);x.beginPath();x.moveTo(0,0);x.bezierCurveTo(6,-44,42,-36,34,-8);x.quadraticCurveTo(18,-2,0,0);x.fillStyle=i%2?'#fff':'#e8332f';x.fill();x.strokeStyle='#7d1215';x.lineWidth=3;x.stroke()}x.beginPath();x.arc(0,0,10,0,7);x.fillStyle='#ffd65c';x.fill();x.stroke()},
 ball:x=>{const cols=['#ff4d4d','#ffb52e','#ffe93d','#4fd45a','#36b6ff','#b35cf0'];cols.forEach((c,i)=>{x.beginPath();x.moveTo(50,50);x.arc(50,50,43,i*Math.PI/3,(i+1)*Math.PI/3+.02);x.fillStyle=c;x.fill()});const g=x.createRadialGradient(36,32,3,50,50,46);g.addColorStop(0,'#ffffffdd');g.addColorStop(.4,'#ffffff22');g.addColorStop(1,'#00000066');x.beginPath();x.arc(50,50,43,0,7);x.fillStyle=g;x.fill();x.strokeStyle='#fff6c8';x.lineWidth=5;x.stroke();x.beginPath();star(x,50,50,22,8,4);x.fillStyle='#fff';x.fill()},
 cookie:x=>{const g=['#f6c17a','#c9813a','#7c4515'];fillShape(x,g,p=>p.arc(50,28,20,0,7));fillShape(x,g,p=>{p.moveTo(34,42);p.lineTo(8,52);p.lineTo(14,66);p.lineTo(35,60);p.lineTo(22,88);p.lineTo(40,95);p.lineTo(50,75);p.lineTo(60,95);p.lineTo(78,88);p.lineTo(65,60);p.lineTo(86,66);p.lineTo(92,52);p.lineTo(66,42);p.closePath()});x.fillStyle='#3d2008';[[43,25],[57,25],[50,55],[50,67]].forEach(([a,b])=>{x.beginPath();x.arc(a,b,3.5,0,7);x.fill()});x.strokeStyle='#fff';x.lineWidth=3.5;x.beginPath();x.arc(50,31,9,.4,2.7);x.stroke()}
}
const OTHER={
 box:x=>{fillShape(x,['#f0b56a','#b9732f','#6a3c12'],p=>p.rect(6,6,88,88));x.strokeStyle='#6a3c12';x.lineWidth=4;x.beginPath();x.moveTo(6,35);x.lineTo(94,35);x.moveTo(6,65);x.lineTo(94,65);x.stroke();x.fillStyle='#d62f35';x.fillRect(42,6,16,88);x.fillStyle='#ffd65c';x.beginPath();star(x,50,50,17,8);x.fill()},
 ice:x=>{x.fillStyle='#bfeaff';x.fillRect(2,2,96,96);x.strokeStyle='#fff';x.lineWidth=4;x.strokeRect(4,4,92,92);x.beginPath();x.moveTo(8,30);x.lineTo(30,8);x.moveTo(12,58);x.lineTo(58,12);x.moveTo(60,92);x.lineTo(92,60);x.stroke()},
 chain:x=>{x.lineWidth=9;x.strokeStyle='#4a4f5c';x.beginPath();x.moveTo(8,8);x.lineTo(92,92);x.moveTo(92,8);x.lineTo(8,92);x.stroke();x.lineWidth=4;x.strokeStyle='#d8dde8';x.setLineDash([11,9]);x.stroke();x.setLineDash([]);x.fillStyle='#ffd65c';x.fillRect(38,44,24,20);x.strokeStyle='#8a6410';x.lineWidth=4;x.strokeRect(38,44,24,20);x.beginPath();x.arc(50,44,8,Math.PI,0);x.stroke()},
 hammer:x=>{x.translate(50,50);x.rotate(-.7);x.translate(-50,-50);x.fillStyle='#b9732f';x.fillRect(44,40,12,56);fillShape(x,['#fff','#aab6c8','#4b566b'],p=>p.rect(18,12,64,32))},
 arrow:x=>{x.fillStyle='#ffd65c';x.strokeStyle='#7a4d00';x.lineWidth=5;x.beginPath();[[4,50],[28,26],[28,40],[72,40],[72,26],[96,50],[72,74],[72,60],[28,60],[28,74]].forEach((p,i)=>x[i?'lineTo':'moveTo'](...p));x.closePath();x.fill();x.stroke()},
 cannon:x=>{x.translate(50,50);x.rotate(Math.PI/2);x.translate(-50,-50);OTHER.arrow(x)},
 shuffle:x=>{fillShape(x,['#ff9d8f','#cf2e2e','#6d0d12'],p=>{p.moveTo(14,72);p.quadraticCurveTo(30,8,62,22);p.quadraticCurveTo(92,34,88,62);p.lineTo(70,50);p.lineTo(78,72);p.closePath()});x.fillStyle='#fff';x.fillRect(8,68,76,18);x.beginPath();x.arc(88,64,11,0,7);x.fill()}
}
const draws={}
;SHAPES.forEach((d,i)=>draws['c'+i]=d);Object.assign(draws,SPECIALS,OTHER)
const icon=(name,size=96)=>paint(canvas(size),draws[name])
const goalIcon=g=>g.type==='color'?'c'+g.c:g.type

// ---------- Pipo, el pingüino mayordomo ----------
function pipo(mood){
 const mouth=mood==='sad'?'<path d="M39 58q11-7 22 0" />':''
 const eye=cx=>mood==='happy'?'<path d="M'+(cx-5)+' 42q5-7 10 0" fill="none" stroke="#16202c" stroke-width="3" stroke-linecap="round"/>':'<circle cx="'+cx+'" cy="41" r="4.5" fill="#16202c"/>'
 return '<svg viewBox="0 0 100 114" aria-hidden="true"><ellipse cx="50" cy="66" rx="36" ry="42" fill="#1d2b3c"/><ellipse cx="50" cy="74" rx="25" ry="31" fill="#fbf7ee"/><ellipse cx="50" cy="44" rx="27" ry="22" fill="#fbf7ee"/>'+eye(39)+eye(61)+'<path d="M41 49q9-6 18 0q-9 12-18 0z" fill="#f2a22c"/><g fill="none" stroke="#1d2b3c" stroke-width="2.5">'+mouth+'</g><path d="M50 70l-15-8v16zM50 70l15-8v16z" fill="#c8342f"/><circle cx="50" cy="70" r="4" fill="#8d1620"/><path d="M22 30Q34-6 66 8q14 8 18 24l-14-10z" fill="#d7332f"/><rect x="20" y="22" width="60" height="11" rx="5.5" fill="#fff"/><circle cx="85" cy="33" r="7" fill="#fff"/><ellipse cx="36" cy="108" rx="13" ry="6" fill="#f2a22c"/><ellipse cx="64" cy="108" rx="13" ry="6" fill="#f2a22c"/></svg>'
}

// ---------- construcción de pantallas ----------
const hero=document.createElement('button')
hero.className='hero-play';hero.id='playHero'
$('gift').after(hero)
document.body.insertAdjacentHTML('beforeend',
 '<section id="room" class="screen" hidden><div class="bar"><button class="round" id="roomBack" aria-label="Volver">‹</button><span class="pill"><i>★</i><span id="rStars"></span></span><span class="pill"><i>●</i><span id="rCoins"></span></span><span class="pill" title="Racha de victorias"><i>♥</i><span id="rStreak"></span></span><button class="round" id="rSound" aria-label="Sonido">♫</button></div><div class="track"><i id="rTrack"></i></div><div id="scene"></div><div id="task"></div><div id="playbar"><button class="big" id="playLevel"></button></div></section>'+
 '<section id="match" class="screen" hidden><div class="bar"><button class="round" id="quit" aria-label="Salir">‹</button><span class="pill" id="lvl"></span><span class="pill"><i>✦</i><span id="score"></span></span><button class="round" id="mSound" aria-label="Sonido">♫</button></div><div id="hud"><div class="panel" id="movesBox"><small>JUGADAS</small><div id="movesLeft"></div></div><div class="panel" id="goals"></div><div id="pipo"></div></div><div id="arena"><canvas id="board"></canvas><div id="banner"></div></div><div id="boosts"></div></section>'+
 '<div id="over" hidden><div id="card" role="dialog" aria-modal="true"></div></div>')

const over=$('over'),card=$('card')
function dialog(html,actions){
 card.innerHTML=html;over.hidden=false
 for(const[id,fn]of Object.entries(actions||{}))$(id).onclick=fn
}
const closeDialog=()=>over.hidden=true
function chips(list){
 const wrap=document.createElement('div');wrap.className='chips'
 for(const[name,text]of list){const d=document.createElement('div');d.className='chip';d.append(icon(name,80),document.createTextNode(text));wrap.append(d)}
 return wrap
}

// ---------- salón ----------
function sceneSvg(){
 const balls=[[200,262],[172,300],[232,306],[152,350],[204,346],[252,356],[180,390],[236,398]]
 const bulbs=[[186,268],[214,282],[160,324],[190,336],[220,330],[246,334],[140,380],[166,396],[200,386],[228,372],[262,384]]
 let s='<svg viewBox="0 0 400 560" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Salón navideño">'
 s+='<rect width="400" height="560" fill="#4a2b3a"/><path d="M0 0h400v430H0z" fill="url(#wall)"/><defs><pattern id="wall" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#7a2f3b"/><path d="M20 0v40" stroke="#8b3b46" stroke-width="12"/></pattern></defs><path d="M0 430h400v130H0z" fill="#7c4f30"/><path d="M0 465h400M0 505h400M0 545h400M90 430v35M250 465v40M140 505v40" stroke="#5f3a22" stroke-width="3" fill="none"/><rect y="422" width="400" height="12" fill="#e9d9b8"/>'
 s+='<g data-d="ventana"><rect x="262" y="178" width="112" height="132" rx="8" fill="#e9d9b8"/><rect x="270" y="186" width="96" height="116" fill="#16335c"/><circle cx="342" cy="210" r="13" fill="#fdf3c4"/><path d="M270 302v-30q28-22 52 0t44-6v36z" fill="#eef6ff"/><clipPath id="win"><rect x="270" y="186" width="96" height="116"/></clipPath><g clip-path="url(#win)"><g class="snow" fill="#fff">'+Array.from({length:26},(_,i)=>'<circle cx="'+(274+(i*37)%90)+'" cy="'+(150+(i*53)%180)+'" r="'+(1.5+i%3*.7)+'"/>').join('')+'</g></g><path d="M318 186v116M270 244h96" stroke="#e9d9b8" stroke-width="6"/><path d="M258 172q30 40 6 140h-12V172zM378 172q-30 40-6 140h12V172z" fill="#2f6a4f"/></g>'
 s+='<g data-d="alfombra"><ellipse cx="200" cy="492" rx="172" ry="44" fill="#2f6a4f"/><ellipse cx="200" cy="492" rx="140" ry="33" fill="none" stroke="#f0ce91" stroke-width="5" stroke-dasharray="14 9"/></g>'
 s+='<g data-d="chimenea"><rect x="14" y="282" width="128" height="150" fill="#b5654a"/><path d="M14 312h128M14 342h128M14 372h128M14 402h128M46 282v30M96 312v30M36 342v30M112 372v30" stroke="#8a4632" stroke-width="3"/><path d="M42 432v-62q36-44 72 0v62z" fill="#2a1712"/><rect x="4" y="266" width="148" height="20" rx="4" fill="#e9d9b8"/></g>'
 s+='<g data-d="fuego"><ellipse class="glow" cx="78" cy="412" rx="50" ry="30" fill="#ff9e2c" opacity=".35"/><path class="flame" d="M52 426q-4-30 14-44q0 18 8 20q-2-28 14-40q-2 22 12 34q10 14 2 30z" fill="#ff7a1f"/><path class="flame" d="M64 426q-2-18 10-28q2 14 8 14q6-10 8-14q14 16 4 28z" fill="#ffd24a"/><path d="M48 428h60" stroke="#6a3c12" stroke-width="10" stroke-linecap="round"/></g>'
 s+='<g data-d="guirnalda"><path d="M6 270q36 40 72 0q36 40 72 0" fill="none" stroke="#2f7d3f" stroke-width="13" stroke-linecap="round"/><g fill="#e0353a"><circle cx="24" cy="286" r="5"/><circle cx="60" cy="286" r="5"/><circle cx="96" cy="286" r="5"/><circle cx="132" cy="286" r="5"/></g></g>'
 s+='<g data-d="medias" stroke="#fff" stroke-width="2">'+[[34,'#d7332f'],[78,'#2f8f5a'],[122,'#d7332f']].map(([x,c])=>'<path d="M'+(x-8)+' 290h17v26q0 6-6 10l-8 7q-9 4-11-5q0-5 8-9z" fill="'+c+'"/><rect x="'+(x-10)+'" y="286" width="21" height="8" fill="#fff"/>').join('')+'</g>'
 s+='<g data-d="arbol"><rect x="190" y="425" width="24" height="34" fill="#6a3c12"/><path d="M202 232l40 62h-18l44 60h-22l48 78H110l48-78h-22l44-60h-18z" fill="#2c7a41" stroke="#19542c" stroke-width="4" stroke-linejoin="round"/><path d="M172 452h60l-8 26h-44z" fill="#a43b2e"/></g>'
 s+='<g data-d="adornos">'+balls.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="9" fill="'+PAL[[0,3,4,1][i%4]][1]+'" stroke="#fff8" stroke-width="2"/>').join('')+'</g>'
 s+='<g data-d="luces"><path d="M178 262q30 26 48 24M150 322q50 26 108 8M128 388q70 24 148-10" fill="none" stroke="#174222" stroke-width="2"/>'+bulbs.map(([x,y],i)=>'<circle class="glow" style="animation-delay:'+(i%4)*.3+'s" cx="'+x+'" cy="'+y+'" r="5" fill="'+['#ffe93d','#ff6b6b','#6bd8ff','#9dff7a'][i%4]+'"/>').join('')+'</g>'
 s+='<g data-d="cima"><circle class="glow" cx="202" cy="226" r="28" fill="#ffe27a" opacity=".4"/><path d="M202 202l7 16 17 2-13 12 4 17-15-9-15 9 4-17-13-12 17-2z" fill="#ffd13d" stroke="#a96a00" stroke-width="2"/></g>'
 s+='<g data-d="regalos">'+[[96,458,50,40,'#d7332f'],[150,472,38,32,'#3b7db4'],[232,462,46,42,'#a648d8'],[282,478,36,28,'#e8a92e']].map(([x,y,w,h,c])=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="3" fill="'+c+'"/><path d="M'+(x+w/2)+' '+y+'v'+h+'M'+x+' '+(y+h/2)+'h'+w+'" stroke="#ffe7a8" stroke-width="6"/><path d="M'+(x+w/2)+' '+y+'q-18-18-4-18q6 2 4 18q0-20 12-18q10 4-12 18" fill="#ffe7a8"/>').join('')+'</g>'
 s+='<g data-d="gato"><ellipse cx="346" cy="470" rx="34" ry="22" fill="#e79a48"/><circle cx="322" cy="452" r="19" fill="#e79a48"/><path d="M306 444l-2-22 16 11zM338 444l2-22-16 11z" fill="#e79a48"/><path d="M313 450q4-4 8 0M326 450q4-4 8 0M320 458q3 3 6 0" stroke="#4a2708" stroke-width="2" fill="none"/><path d="M376 470q22-6 10-30" fill="none" stroke="#e79a48" stroke-width="10" stroke-linecap="round"/></g>'
 // portarretratos de los recuerdos
 navidad.pics.forEach((p,i)=>{
  const x=20+(i%6)*62+(i>5?31:0),y=i>5?102:22
  s+='<g data-d="p'+i+'" class="frame" data-photo="'+i+'"><rect x="'+x+'" y="'+y+'" width="50" height="68" rx="4" fill="#e3b85c"/><rect x="'+(x+4)+'" y="'+(y+4)+'" width="42" height="60" fill="#fff"/><image href="'+p.url+'" x="'+(x+5)+'" y="'+(y+5)+'" width="40" height="58" preserveAspectRatio="xMidYMid slice"/></g>'
 })
 return s+'</svg>'
}
function refreshScene(newest){
 const have=new Set(TASKS.slice(0,save.tasks).map(t=>t.id||'p'+t.photo))
 $('scene').querySelectorAll('[data-d]').forEach(g=>{
  g.classList.toggle('on',have.has(g.dataset.d))
  g.classList.toggle('new',newest===g.dataset.d)
  const t=TASKS[save.tasks]
  g.classList.toggle('next',!!t&&g.dataset.d===(t.id||'p'+t.photo))
 })
}
function refreshHero(){
 hero.innerHTML=pipo('happy')+'<div><small>NUEVO</small><h2>Combinar</h2><span>Nivel '+save.level+' · decora nuestra Navidad</span></div><span class="go">Jugar</span>'
}
function room(newest){
 ;['home','game','match'].forEach(id=>$(id).hidden=true);$('room').hidden=false;closeDialog()
 if(!$('scene').firstChild){
  $('scene').innerHTML=sceneSvg()
  $('scene').querySelectorAll('[data-photo]').forEach(g=>g.addEventListener('click',()=>showPhoto(+g.dataset.photo)))
 }
 refreshScene(newest)
 $('rStars').textContent=save.stars;$('rCoins').textContent=save.coins;$('rStreak').textContent=save.streak
 $('rTrack').style.width=100*save.tasks/TASKS.length+'%'
 const t=TASKS[save.tasks]
 $('task').innerHTML=t?'<div><b></b>'+(save.stars>=t.cost?'Ya tienes las estrellas':'Gana niveles para juntar estrellas')+'</div><button class="big alt" id="doTask">★ '+t.cost+'</button>':'<div><b>El salón está completo</b>Sigue jugando: los niveles no terminan.</div>'
 if(t){
  $('task').querySelector('b').textContent=t.name
  $('doTask').onclick=()=>{
   if(save.stars<t.cost)return toast('Te faltan '+(t.cost-save.stars)+' estrellas. ¡A jugar!')
   save.stars-=t.cost;save.tasks++;store();cue([72,76,79,84])
   room(t.id||'p'+t.photo)
   if(t.photo!==undefined)setTimeout(()=>showPhoto(t.photo,true),900)
   else if(save.tasks%5===0)setTimeout(()=>chest('¡Cofre del salón!'),900)
  }
 }
 const s=spec(save.level),b=$('playLevel')
 b.className='big'+(s.superHard?' super':s.hard?' hard':'')
 b.textContent='Nivel '+save.level+(s.superHard?' · Súper difícil':s.hard?' · Difícil':'')
 const today=new Date().toDateString()
 if(save.daily!==today&&save.level>1){save.daily=today;store();chest('El regalo de hoy')}
}
function showPhoto(i,isNew){
 const item=navidad.pics[i]
 dialog('<small>'+(isNew?'¡NUEVO RECUERDO!':'NUESTRO RECUERDO')+'</small><h2></h2><img id="memo" alt=""><button class="big" id="ok">Seguir</button><button class="link" id="jig">Armarlo como rompecabezas</button>',{
  ok:closeDialog,
  jig:()=>{closeDialog();$('room').hidden=true;$('home').hidden=false;choose(item)}
 })
 card.querySelector('h2').textContent=item.name;$('memo').src=item.url
}
function chest(title){
 const kinds=['hammer','arrow','cannon','shuffle'],pres=['v','bomb','ball']
 const k=kinds[Math.floor(Math.random()*4)],p=pres[Math.floor(Math.random()*3)],coins=50+10*Math.floor(Math.random()*8)
 save.boost[k]++;save.pre[p]++;save.coins+=coins;store();cue([67,72,76,79])
 dialog('<small>PREMIO</small><h2>'+title+'</h2><div id="loot"></div><button class="big" id="ok">¡Gracias!</button>',{ok:()=>{closeDialog();room()}})
 const loot=chips([['c1',coins+' monedas'],[k,'+1'],[p,'+1']]);$('loot').append(loot)
}

// ---------- tablero ----------
const board=$('board'),g2=board.getContext('2d')
let game=null,busy=false,cell=40,ox=0,oy=0,dpr=1,sprites=new Map(),parts=[],fx=[],sel=-1,press=null,hint=null,idle=0,boostKind=null,cache={},running=false,shake=0,token=0,extraBuys=0
const cx=i=>ox+(i%8+.5)*cell,cy=i=>oy+((i/8|0)+.5)*cell
function resize(){
 if($('match').hidden)return
 const w=board.clientWidth,h=board.clientHeight
 dpr=Math.min(devicePixelRatio||1,2.5);board.width=w*dpr;board.height=h*dpr
 cell=Math.floor(Math.min((w-10)/8,(h-10)/9));ox=(w-cell*8)/2;oy=(h-cell*9)/2
 cache={}
 for(const name in draws)cache[name]=icon(name,Math.max(8,Math.round(cell*dpr)))
 sprites.forEach(s=>s.snap=true)
}
addEventListener('resize',resize)
const nameOf=p=>p.cookie?'cookie':p.s?p.s:'c'+p.c
function sync(){
 game.cells.forEach((p,i)=>{
  if(!p)return
  let s=sprites.get(p.id)
  if(!s){s={x:i%8,y:(i/8|0),v:0,born:performance.now(),p};sprites.set(p.id,s)}
  s.tx=i%8;s.ty=i/8|0;s.p=p
 })
 const alive=new Set(game.cells.filter(Boolean).map(p=>p.id))
 for(const id of sprites.keys())if(!alive.has(id))sprites.delete(id)
}
function burst(x,y,color,n=9){
 if(reduced)return
 for(let k=0;k<n&&parts.length<320;k++){
  const a=Math.random()*7,v=(1+Math.random()*3.4)*cell/22
  parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1.5,life:1,color,r:cell*(.05+Math.random()*.08)})
 }
}
function note(n){if(fxOn)cue([n])}
function show(events,cascade){
 const now=performance.now()
 let popped=0,special=false
 for(const e of events){
  if(e.t==='pop'){
   popped++
   const color=e.p.s?'#fff3b0':e.p.cookie?'#c9813a':PAL[e.p.c][1]
   burst(cx(e.i),cy(e.i),color,popped>24?3:8)
   fx.push({t:'ghost',x:cx(e.i),y:cy(e.i),img:nameOf(e.p),at:now,d:200})
  }else if(e.t==='box'){burst(cx(e.i),cy(e.i),'#d08a45',12);special=true}
  else if(e.t==='ice'){burst(cx(e.i),cy(e.i),'#d9f5ff',10)}
  else if(e.t==='chain'){burst(cx(e.i),cy(e.i),'#d8dde8',10);special=true}
  else if(e.t==='line'){fx.push({t:'line',i:e.i,dir:e.dir,at:now,d:340});special=true;note(86)}
  else if(e.t==='boom'){fx.push({t:'boom',x:cx(e.i),y:cy(e.i),r:(e.r+.7)*cell,at:now,d:380});if(e.r){shake=Math.min(14,4+e.r*2.5);navigator.vibrate?.(35);note(52)}special=true}
  else if(e.t==='beam'){fx.push({t:'beam',i:e.i,list:e.list,at:now,d:420});note(91);special=true}
  else if(e.t==='fly'){fx.push({t:'fly',i:e.i,to:e.to,carry:e.carry,at:now,d:430});note(84)}
  else if(e.t==='born'){burst(cx(e.i),cy(e.i),'#fff7c0',14);note(88)}
  else if(e.t==='cookie'){burst(cx(e.i),cy(e.i),'#ffd65c',22);note(83)}
  else if(e.t==='shuffle'){banner('¡A mezclar!')}
 }
 if(popped){note(67+[0,2,4,5,7,9,11,12,14,16][Math.min(9,Math.max(0,cascade-1))]);navigator.vibrate?.(8)}
 return special
}
function banner(text){const b=$('banner');b.textContent=text;b.classList.remove('show');void b.offsetWidth;b.classList.add('show')}
const wait=ms=>new Promise(r=>setTimeout(r,reduced?Math.min(ms,90):ms))
const moving=()=>{for(const s of sprites.values())if(Math.abs(s.x-s.tx)+Math.abs(s.y-s.ty)>.04)return true;return false}
async function play(it){
 const my=token
 let step=it.next(),praised=0
 if(step.done)return false
 busy=true;hint=null;sel=-1
 while(!step.done){
  const{events,fall,swap,cascade}=step.value
  if(fall)for(const e of events)if(e.t==='new'){
   const col=game.cells.findIndex(p=>p&&p.id===e.id)
   if(col>=0)sprites.set(e.id,{x:col%8,y:-1-e.order,v:0,p:game.cells[col]})
  }
  const special=show(events,cascade)
  sync();hud()
  if(swap)await wait(150)
  else if(fall){await wait(90);for(let k=0;k<40&&moving();k++)await wait(25)}
  else await wait(special?330:170)
  if(my!==token)return false
  if(cascade>=3&&cascade>praised){banner(['¡Qué lindo!','¡Genial!','¡Increíble!','¡Imparable!'][Math.min(3,cascade-3)]);praised=cascade}
  step=it.next()
 }
 busy=false;idle=performance.now();sync();hud()
 return true
}
function hud(){
 if(!game)return
 $('movesLeft').textContent=game.moves;$('movesLeft').classList.toggle('low',game.moves<=5&&game.moves>0&&!game.done())
 $('score').textContent=game.score
 game.goals.forEach((g,i)=>{const el=$('goal'+i);el.classList.toggle('ok',g.left<=0);el.querySelector('span').textContent=g.left||'✔'})
}
async function turn(a,b){
 const bad=a!==b&&!game.isValid(a,b)
 if(bad){
  const p=game.cells[a],q=game.cells[b]
  if(p&&q&&game.swappable(a)&&game.swappable(b)){
   const s=sprites.get(p.id),t=sprites.get(q.id)
   busy=true;s.tx=b%8;s.ty=b/8|0;t.tx=a%8;t.ty=a/8|0;note(48);await wait(150);sync();await wait(150);busy=false
  }
  return
 }
 if(await play(game.move(a,b)))check()
}
async function check(){
 if(game.done())return win()
 if(game.moves<=0)return outOfMoves()
}

// ---------- entrada ----------
function cellAt(e){
 const r=board.getBoundingClientRect(),x=Math.floor((e.clientX-r.left-ox)/cell),y=Math.floor((e.clientY-r.top-oy)/cell)
 return x<0||y<0||x>7||y>8?-1:y*8+x
}
board.onpointerdown=e=>{
 if(busy||!game||!over.hidden)return
 const i=cellAt(e);idle=performance.now();hint=null
 if(i<0)return
 if(boostKind)return useBoost(boostKind,i)
 board.setPointerCapture(e.pointerId)
 press={i,x:e.clientX,y:e.clientY,id:e.pointerId}
}
board.onpointermove=e=>{
 if(!press||press.id!==e.pointerId||busy)return
 const dx=e.clientX-press.x,dy=e.clientY-press.y
 if(Math.hypot(dx,dy)<cell*.34)return
 const i=press.i,h=Math.abs(dx)>Math.abs(dy),x=i%8+(h?Math.sign(dx):0),y=(i/8|0)+(h?0:Math.sign(dy))
 press=null;sel=-1
 if(x>=0&&y>=0&&x<8&&y<9)turn(i,y*8+x)
}
board.onpointerup=e=>{
 if(!press||press.id!==e.pointerId)return
 const i=press.i;press=null
 if(busy)return
 if(sel>=0&&sel!==i&&game.adjacent(sel,i)){const a=sel;sel=-1;return turn(a,i)}
 if(game.swappable(i)&&game.cells[i].s){sel=-1;return turn(i,i)}
 sel=sel===i||!game.swappable(i)?-1:i
}
board.onpointercancel=()=>press=null

// ---------- ayudas ----------
const BOOSTS=[['hammer',5,'Martillo: toca una casilla'],['arrow',8,'Flecha: toca una fila'],['cannon',10,'Cañón: toca una columna'],['shuffle',12,'Gorro: mezcla el tablero']]
function boostBar(){
 $('boosts').replaceChildren(...BOOSTS.map(([k,from,tip])=>{
  const b=document.createElement('button'),n=save.boost[k],locked=save.level<from
  b.className='boost'+(boostKind===k?' sel':'');b.disabled=locked;b.title=tip;b.setAttribute('aria-label',tip)
  b.append(icon(k,80));const i=document.createElement('i');i.textContent=locked?'N'+from:n||'+';b.append(i)
  b.onclick=()=>{
   if(busy)return
   if(!save.boost[k]){
    if(save.coins<120)return toast('Necesitas 120 monedas')
    save.coins-=120;save.boost[k]++;store();toast('Comprado por 120 monedas');return boostBar()
   }
   if(k==='shuffle')return useBoost(k,-1)
   boostKind=boostKind===k?null:k;if(boostKind)toast(tip);boostBar()
  }
  return b
 }))
}
async function useBoost(k,i){
 if(!game.canBoost(k,i))return
 boostKind=null;save.boost[k]--;store();boostBar()
 if(await play(game.boost(k,i)))check()
}

// ---------- dibujo ----------
function frame(now){
 if($('match').hidden||!game){running=false;return}
 const dt=Math.min(2.4,(now-(frame.t||now))/16.7);frame.t=now
 g2.setTransform(dpr,0,0,dpr,0,0);g2.clearRect(0,0,board.width,board.height)
 if(shake>.4){g2.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);shake*=.86}
 // fondo del tablero
 for(let i=0;i<72;i++){
  if(game.hole[i])continue
  const x=ox+(i%8)*cell,y=oy+(i/8|0)*cell
  g2.fillStyle='#071a33';g2.fillRect(x-3,y-3,cell+6,cell+6)
 }
 for(let i=0;i<72;i++){
  if(game.hole[i])continue
  const x=ox+(i%8)*cell,y=oy+(i/8|0)*cell
  g2.fillStyle=((i%8)+(i/8|0))%2?'#1a3d68':'#214b7c';g2.fillRect(x,y,cell,cell)
  if(game.ice[i]){g2.globalAlpha=game.ice[i]>1?.95:.62;g2.drawImage(cache.ice,x,y,cell,cell);g2.globalAlpha=1}
 }
 g2.save();g2.beginPath();g2.rect(ox-4,oy-4,cell*8+8,cell*9+8);g2.clip()
 const hinted=hint&&new Set(hint)
 for(const s of sprites.values()){
  if(s.snap){s.x=s.tx;s.y=s.ty;s.v=0;s.snap=false}
  const dy=s.ty-s.y
  if(dy>0){s.v=Math.min(.55,s.v+.035*dt);s.y=Math.min(s.ty,s.y+s.v*dt);if(s.y===s.ty){s.v=0;s.land=now}}
  else s.y+=dy*Math.min(1,.35*dt)
  s.x+=(s.tx-s.x)*Math.min(1,.35*dt)
  if(Math.abs(s.x-s.tx)<.01)s.x=s.tx
  if(Math.abs(s.y-s.ty)<.01){s.y=s.ty}
  const i=s.ty*8+s.tx
  let w=cell*.94,h=w,px=ox+(s.x+.5)*cell,py=oy+(s.y+.5)*cell
  if(s.land&&now-s.land<170){const k=Math.sin((now-s.land)/170*Math.PI)*.13;w*=1+k;h*=1-k;py+=cell*k/2}
  if(s.born&&s.p.s&&now-s.born<260){const k=1+Math.sin((now-s.born)/260*Math.PI)*.35;w*=k;h*=k}
  if(s.p.s){const k=1+Math.sin(now/230+s.p.id)*.045;w*=k;h*=k}
  if(sel===i){w*=1.13;h*=1.13}
  if(hinted&&hinted.has(i)){const k=1+Math.abs(Math.sin(now/170))*.16;w*=k;h*=k}
  if(s.p.s==='ball'){g2.save();g2.translate(px,py);g2.rotate(now/900);g2.drawImage(cache.ball,-w/2,-h/2,w,h);g2.restore()}
  else g2.drawImage(cache[nameOf(s.p)],px-w/2,py-h/2,w,h)
  if(game.chain[i])g2.drawImage(cache.chain,px-cell/2,py-cell/2,cell,cell)
 }
 for(let i=0;i<72;i++)if(game.box[i]){
  const x=ox+(i%8)*cell,y=oy+(i/8|0)*cell
  g2.drawImage(cache.box,x+1,y+1,cell-2,cell-2)
  if(game.box[i]>1){g2.strokeStyle='#d8dde8';g2.lineWidth=cell*.09;g2.strokeRect(x+cell*.1,y+cell*.1,cell*.8,cell*.8)}
 }
 g2.restore()
 if(sel>=0){g2.strokeStyle='#ffe66b';g2.lineWidth=3;g2.strokeRect(ox+(sel%8)*cell+2,oy+(sel/8|0)*cell+2,cell-4,cell-4)}
 // efectos
 fx=fx.filter(f=>now-f.at<f.d)
 for(const f of fx){
  const k=Math.max(0,(now-f.at)/f.d)
  g2.globalAlpha=1-k
  if(f.t==='ghost'){const s=cell*(1+k*.55);g2.drawImage(cache[f.img],f.x-s/2,f.y-s/2,s,s)}
  else if(f.t==='line'){
   const h=f.dir==='h',w=cell*(.8-k*.6),reach=k*cell*11
   g2.fillStyle='#fff6b8'
   if(h)g2.fillRect(cx(f.i)-reach,cy(f.i)-w/2,reach*2,w);else g2.fillRect(cx(f.i)-w/2,cy(f.i)-reach,w,reach*2)
   g2.globalAlpha=1
   for(const d of[-1,1]){const x=cx(f.i)+(h?d*reach:0),y=cy(f.i)+(h?0:d*reach);g2.save();g2.translate(x,y);g2.rotate(h?d*Math.PI/2:d>0?Math.PI:0);g2.drawImage(cache.v,-cell/2,-cell/2,cell,cell);g2.restore()}
  }else if(f.t==='boom'){g2.lineWidth=cell*.5*(1-k)+2;g2.strokeStyle='#fff3a6';g2.beginPath();g2.arc(f.x,f.y,f.r*(.2+k),0,7);g2.stroke();g2.fillStyle='#ffb13b';g2.globalAlpha=(1-k)*.45;g2.fill()}
  else if(f.t==='beam'){g2.strokeStyle='#fff';g2.lineWidth=3;for(const t of f.list){g2.beginPath();g2.moveTo(cx(f.i),cy(f.i));g2.quadraticCurveTo((cx(f.i)+cx(t))/2,(cy(f.i)+cy(t))/2-cell,cx(t),cy(t));g2.stroke();g2.beginPath();g2.arc(cx(t),cy(t),cell*.3*k,0,7);g2.fillStyle='#fff';g2.fill()}}
  else if(f.t==='fly'){
   g2.globalAlpha=1
   const x=cx(f.i)+(cx(f.to)-cx(f.i))*k,y=cy(f.i)+(cy(f.to)-cy(f.i))*k-Math.sin(k*Math.PI)*cell*2.2
   g2.save();g2.translate(x,y);g2.rotate(k*22);g2.drawImage(cache.prop,-cell*.6,-cell*.6,cell*1.2,cell*1.2);g2.restore()
   if(f.carry)g2.drawImage(cache[f.carry],x-cell*.35,y-cell*.35,cell*.7,cell*.7)
  }
  g2.globalAlpha=1
 }
 parts=parts.filter(p=>p.life>0)
 for(const p of parts){
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=.22*dt;p.life-=.028*dt
  g2.globalAlpha=Math.max(0,p.life);g2.fillStyle=p.color;g2.beginPath();star(g2,p.x,p.y,p.r*1.7,p.r*.7,4);g2.fill()
 }
 g2.globalAlpha=1
 // pista tras unos segundos quietos
 if(!busy&&!hint&&over.hidden&&now-idle>(save.level<4?2500:5500)){
  const moves=game.findMoves()
  if(moves.length){const best=moves.find(([a,b])=>game.cells[a].s||game.cells[b].s)||moves[moves.length-1];hint=best}
 }
 requestAnimationFrame(frame)
}

// ---------- flujo de nivel ----------
const LESSONS={1:['c0','Desliza una pieza para juntar tres iguales. Cumple el objetivo antes de quedarte sin jugadas.'],2:['v','Cuatro en línea crean un cohete: barre una fila o columna entera.'],3:['bomb','En forma de L o de T aparece un regalo explosivo.'],4:['ball','Cinco en línea dan la bola mágica: junta todas las de un color. ¡Y combina dos especiales!'],5:['prop','Cuatro en cuadrado sueltan un molinete que vuela hacia lo que más falta.'],6:['ice','Escarcha: combina encima para derretirla.'],11:['box','Cajas: combina justo al lado para romperlas.'],16:['chain','Cadenas: la pieza no se mueve hasta que la combines.'],21:['cookie','Baja al hombre de jengibre hasta el fondo del tablero.']}
function goalsRow(s){return chips(s.goals.map(g=>[goalIcon(g),'×'+g.n]))}
function preLevel(){
 const s=spec(save.level),use={v:false,bomb:false,ball:false},gifts=Math.min(3,save.streak)
 dialog(pipo('happy')+'<small>'+(s.superHard?'SÚPER DIFÍCIL':s.hard?'DIFÍCIL':'OBJETIVO')+'</small><h2>Nivel '+s.n+'</h2><div id="preGoals"></div><p>'+s.moves+' jugadas</p><div class="chips" id="pre"></div>'+(gifts?'<p><b style="font-size:17px">Racha ×'+save.streak+'</b><br>Pipo te deja '+gifts+(gifts>1?' regalos':' regalo')+' en el tablero.</p>':'<p>Gana seguido y Pipo te deja regalos.</p>')+'<button class="big" id="go">Jugar</button><button class="link" id="no">Volver al salón</button>',{
  go:()=>startLevel(s,Object.keys(use).filter(k=>use[k]),gifts),no:closeDialog
 })
 $('preGoals').append(goalsRow(s))
 if(s.n>=4)for(const k of['v','bomb','ball']){
  const b=document.createElement('button'),n=save.pre[k];b.className='chip';b.append(icon(k,80),document.createTextNode(n?'×'+n:'90 ●'))
  b.onclick=()=>{
   if(!save.pre[k]){if(save.coins<90)return toast('Necesitas 90 monedas');save.coins-=90;save.pre[k]++;store();$('rCoins').textContent=save.coins;b.lastChild.textContent='×'+save.pre[k]}
   use[k]=!use[k];b.classList.toggle('sel',use[k])
  }
  $('pre').append(b)
 }
}
function startLevel(s,pre,gifts){
 token++;closeDialog();$('room').hidden=true;$('match').hidden=false
 game=new Game(s);sprites=new Map();parts=[];fx=[];sel=-1;hint=null;busy=false;boostKind=null;extraBuys=0
 for(const k of pre){save.pre[k]--;game.gift(k==='v'&&Math.random()<.5?'h':k)}
 ;['prop','bomb','ball'].slice(0,gifts).forEach(k=>game.gift(k))
 store()
 $('lvl').textContent='Nivel '+s.n;$('pipo').innerHTML=pipo()
 $('goals').replaceChildren(...game.goals.map((g,i)=>{const d=document.createElement('div');d.className='goal';d.id='goal'+i;d.append(icon(goalIcon(g),80),document.createElement('span'));return d}))
 boostBar();resize();sync()
 let row=0;sprites.forEach(sp=>{sp.y=sp.ty-9-(row++%8)*.12})
 hud();idle=performance.now()
 if(!running){running=true;frame.t=0;requestAnimationFrame(frame)}
 const lesson=LESSONS[s.n]
 if(lesson&&!save.seen[s.n]){
  save.seen[s.n]=1;store()
  dialog(pipo()+'<div id="les"></div><p></p><button class="big" id="ok">Entendido</button>',{ok:()=>{closeDialog();idle=performance.now()}})
  card.querySelector('p').textContent=lesson[1];$('les').append(chips([[lesson[0],'']]))
 }
}
async function win(){
 const my=token,left=game.moves,first=game.used
 busy=true;banner('¡Nivel superado!');$('pipo').innerHTML=pipo('happy');cue([67,71,74,79,83])
 // se guarda antes de la fiesta final para no perder la victoria si se cierra la app
 const coins=20+left*4+(game.spec.superHard?80:game.spec.hard?40:0)
 save.level++;save.stars++;save.streak++;save.coins+=coins;store()
 await wait(900);if(my!==token)return
 if(left>0){await play(game.party());if(my!==token)return;busy=true}
 await wait(500);if(my!==token)return
 const done=save.level-1,t=TASKS[save.tasks]
 dialog(pipo('happy')+'<div class="starwin">★</div><h2>¡Lo lograste!</h2><p>+1 estrella · +'+coins+' monedas'+(first<=game.spec.moves/2?'<br>Con media tanda de sobra. Impecable.':'')+'</p><button class="big" id="next">'+(t&&save.stars>=t.cost?'Decorar el salón':'Nivel '+save.level)+'</button><button class="link" id="home2">Ir al salón</button>',{
  next:()=>{const go=!(t&&save.stars>=t.cost);leave();if(done%5===0)return chest('¡Cofre del nivel '+done+'!');if(go)preLevel()},
  home2:()=>{leave();if(done%5===0)chest('¡Cofre del nivel '+done+'!')}
 })
}
function outOfMoves(){
 const cost=100*(extraBuys+1),left=game.goals.filter(g=>g.left>0)
 dialog(pipo('sad')+'<small>SIN JUGADAS</small><h2>¡Por tan poco!</h2><p>Te faltó:</p><div id="miss"></div><button class="big alt" id="more5">+5 jugadas · '+cost+' ●</button><p>Tienes '+save.coins+' monedas</p><button class="link" id="give">Dejarlo (se corta la racha)</button>',{
  more5:()=>{
   if(save.coins<cost)return toast('No te alcanzan las monedas')
   save.coins-=cost;extraBuys++;game.moves+=5;store();closeDialog();busy=false;$('pipo').innerHTML=pipo();hud();idle=performance.now()
  },
  give:lose
 })
 $('miss').append(chips(left.map(g=>[goalIcon(g),'×'+g.left])))
}
function lose(){
 save.streak=0;store()
 dialog(pipo('sad')+'<h2>Otra vez será</h2><p>Sin vidas ni esperas: puedes reintentar ahora mismo.</p><button class="big" id="again">Reintentar</button><button class="link" id="home2">Ir al salón</button>',{again:()=>{leave();preLevel()},home2:leave})
}
function leave(){token++;busy=false;game=null;$('match').hidden=true;room()}
$('quit').onclick=()=>{
 if(!game)return leave()
 if(game.moves<=0||game.done()){if(!busy&&over.hidden)leave();return}
 if(!game.used)return leave()
 dialog(pipo('sad')+'<h2>¿Salir del nivel?</h2><p>Perderás la racha de '+save.streak+'.</p><button class="big" id="stay">Seguir jugando</button><button class="link" id="out">Salir</button>',{stay:closeDialog,out:()=>{save.streak=0;store();leave()}})
}
$('playLevel').onclick=preLevel
$('roomBack').onclick=()=>{$('room').hidden=true;closeDialog();refreshHero();home()}
$('rSound').onclick=$('mSound').onclick=()=>$('sound').click()
hero.onclick=()=>room()
refreshHero()
// para las pruebas automáticas
window.Combinar={get game(){return game},get busy(){return busy},get save(){return save},turn,room,preLevel,tasks:TASKS,cellCenter:i=>{const r=board.getBoundingClientRect();return[r.left+cx(i),r.top+cy(i)]}}
})()
