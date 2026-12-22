// Mosaico: inicio, niveles, mesa y premios. Los globales los comparte combinar.js.
const $=id=>document.getElementById(id)
const calmo=matchMedia('(prefers-reduced-motion: reduce)').matches
const icono=(n,c='')=>'<svg class="'+c+'"><use href="#i-'+n+'"/></svg>'
const leer=(k,d)=>{try{return JSON.parse(localStorage[k])??d}catch{return d}}

// ---------- obras y recuerdos ----------
const COMMONS='https://commons.wikimedia.org/wiki/File:'
const works=[
 ['La Gioconda','Leonardo da Vinci',.671,'Mona_Lisa,_by_Leonardo_da_Vinci,_from_C2RMF_retouched.jpg'],
 ['La noche estrellada','Vincent van Gogh',1.262,'Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg'],
 ['La gran ola de Kanagawa','Katsushika Hokusai',1.45,'The_Great_Wave_off_Kanagawa.jpg'],
 ['La joven de la perla','Johannes Vermeer',.854,'Meisje_met_de_parel.jpg'],
 ['Impresión, sol naciente','Claude Monet',1.285,'Claude_Monet,_Impression,_soleil_levant.jpg'],
 ['El beso','Gustav Klimt',.997,'The_Kiss_-_Gustav_Klimt_-_Google_Cultural_Institute.jpg'],
 ['Los girasoles','Vincent van Gogh',.792,'Vincent_Willem_van_Gogh_127.jpg'],
 ['Terraza de café por la noche','Vincent van Gogh',.762,'Van_Gogh_-_Terrasse_des_Caf%C3%A9s_an_der_Place_du_Forum_in_Arles_am_Abend1.jpeg'],
 ['Nenúfares','Claude Monet',1.041,'Claude_Monet_-_Water_Lilies_-_1906,_Ryerson.jpg'],
 ['Baile en el Moulin de la Galette','Pierre-Auguste Renoir',1.342,'Pierre-Auguste_Renoir,_Le_Moulin_de_la_Galette.jpg'],
 ['Tarde de domingo en la Grande Jatte','Georges Seurat',1.502,'A_Sunday_on_La_Grande_Jatte,_Georges_Seurat,_1884.jpg'],
 ['La lechera','Johannes Vermeer',.892,'Johannes_Vermeer_-_Het_melkmeisje_-_Google_Art_Project.jpg']
].map(([name,author,r,fuente],i)=>({id:'m'+i,name,author,r,fuente:COMMONS+fuente,url:'art'+i+'.jpg'}))
// Recorte vertical de las capturas de pantalla: la foto original se conserva entera.
const frames={1:[.24,.73],3:[.065,.74],5:[0,.75],6:[.19,.83],7:[.045,.9],8:[.14,.88],10:[.12,.87]}
const RATIOS=[.75,.92,.75,.668,.743,.75,1.172,.877,1.014,1.347,1]
navidad.pics.forEach((p,i)=>{
 p.r=RATIOS[i]||1
 if(frames[i])p.foco=100*frames[i][0]/(1-frames[i][1]+frames[i][0])
})
function frameImage(item,im,entera){
 const f=frames[navidad.pics.indexOf(item)]
 if(!f||entera)return im
 const c=document.createElement('canvas')
 c.width=im.width;c.height=Math.round(im.height*(f[1]-f[0]))
 c.getContext('2d').drawImage(im,0,-Math.round(im.height*f[0]))
 return c
}

// ---------- niveles ----------
const PISTAS={
 recuerdos:armar([navidad.pics.map((p,i)=>[p,p.size]),
  [48,42,48,40,48,48,42,42,36,48,36].map((n,i)=>[navidad.pics[i],n]),
  [63,72,63,70,63,63,72,72,72,63,72].map((n,i)=>[navidad.pics[i],n])],
  ['Abrir los regalos','Con más piezas','El gran desafío'],11),
 arte:armar([[[0,12],[6,20],[1,20],[3,20],[8,25],[2,24],[7,30],[11,30],[4,30],[9,35],[10,35],[5,36]],
  [[0,40],[6,42],[1,48],[3,42],[8,49],[2,54],[7,48],[11,56],[4,63],[9,63],[10,54],[5,64]],
  [[0,70],[6,80],[1,80],[3,80],[8,81],[2,88],[7,99],[11,90],[4,108],[9,108],[10,126],[5,144]]].map(c=>c.map(([i,n])=>[works[i],n])),
  ['La primera sala','La sala grande','La galería maestra'],12)
}
function armar(caps,nombres){
 return caps.flatMap((c,k)=>c.filter(([p])=>p).map(([item,n],j,a)=>({item,n,cap:k,nombre:nombres[k],j,de:a.length}))).map((l,i)=>({...l,i,key:l.item.id+'-'+l.n,
  tipo:l.j===l.de-1?'final':i>=5&&i%6===5?'giro':i%4===3?'oro':''}))
}
const TIPOS={giro:'piezas giradas',oro:'lluvia de oro',final:'gran final'}

// ---------- progreso y billetera (compartida con combinar.js) ----------
const medals=leer('prizes',{})
const save=Object.assign({level:1,stars:0,coins:300,tasks:0,streak:0,seen:{},boost:{},pre:{}},leer('combina',{}))
save.aid=Object.assign({pista:3,iman:2,fantasma:2},save.aid)
const store=()=>localStorage.combina=JSON.stringify(save)
if(!save.v){
 // 2.3.0 → 2.4.0: adornos y fotos iban intercalados en una sola lista de tareas
 const total=navidad.pics.length,vieja=[]
 for(let d=0,p=0;d<12||p<total;){if(d<12){vieja.push(1);d++}if(p<total&&(d%2===0||d>=12)){vieja.push(0);p++}}
 save.tasks=vieja.slice(0,save.tasks).filter(Boolean).length
 save.best={}
 const claves=Object.keys(medals).filter(k=>medals[k])
 for(const k of claves)save.best[k]=3
 save.stars+=3*claves.length
 // una obra ya armada con más piezas da por hecho el nivel menor de la misma imagen
 for(const l of [...PISTAS.recuerdos,...PISTAS.arte])
  if(!medals[l.key]&&claves.some(k=>k.slice(0,k.lastIndexOf('-'))===l.item.id&&+k.slice(k.lastIndexOf('-')+1)>=l.n)){medals[l.key]=true;save.best[l.key]=3}
 localStorage.prizes=JSON.stringify(medals)
 save.v=2;store()
}
const visto=item=>Object.keys(medals).some(k=>k.startsWith(item.id+'-'))
const actual=modo=>{const i=PISTAS[modo].findIndex(l=>!medals[l.key]);return i<0?PISTAS[modo].length-1:i}

// ---------- diálogos ----------
const box=$('box')
function modal(html,cerrar='Volver'){
 $('content').innerHTML=html;$('close').hidden=!cerrar;$('close').textContent=cerrar||''
 if(!box.open)box.showModal()
 box.scrollTop=0
}
$('close').onclick=()=>box.close()
box.addEventListener('close',()=>{if(!box.open)$('content').innerHTML=''})
let toastTimer
function toast(msg){const t=$('toast');t.textContent=msg;(box.open?box:document.body).append(t);t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.hidden=true,2800)}
let audio,beat=0,clock,nextBeat,musicOn=localStorage.music!=='off',fxOn=localStorage.effects!=='off'
function bell(ac,n,t,d,v){
 const hz=440*2**((n-69)/12)
 for(const [ratio,amp] of [[1,1],[2,.23],[3.01,.07]]){
  const osc=ac.createOscillator(),gain=ac.createGain()
  osc.frequency.value=hz*ratio
  gain.gain.setValueAtTime(0,t)
  gain.gain.linearRampToValueAtTime(v*amp,t+.018)
  gain.gain.exponentialRampToValueAtTime(.00001,t+d)
  osc.connect(gain).connect(ac.destination);osc.start(t);osc.stop(t+d+.01)
 }
}
// Cascabeles, arreglo instrumental de caja de música en sol mayor.
const melody=[
 [71,71,71,0],[71,71,71,0],[71,74,67,69],[71,0,0,0],
 [72,72,72,72],[72,71,71,71],[71,69,69,71],[69,0,74,0],
 [71,71,71,0],[71,71,71,0],[71,74,67,69],[71,0,0,0],
 [72,72,72,72],[72,71,71,71],[74,74,72,69],[67,0,0,0]
]
function barNote(ac,i,t){
 const bar=Math.floor(i/4)%16,pos=i%4,n=melody[bar][pos]
 const chord=[[55,59,62],[48,52,55],[50,54,57],[52,55,59]][[0,0,0,0,1,0,2,2,0,0,0,0,1,3,2,0][bar]]
 if(n)bell(ac,n,t,1.35,.052)
 bell(ac,chord[[0,2,1,2][pos]],t,1.6,.029)
 if(i%8===0)bell(ac,chord[0]-12,t,2.5,.023)
}
function cue(notes){
 if(audio&&fxOn)notes.forEach((n,i)=>bell(audio,n,audio.currentTime+i*.105,.66,.083))
}
function schedule(){
 if(!musicOn||document.hidden||audio.state!=='running')return
 if(nextBeat<audio.currentTime)nextBeat=audio.currentTime+.03
 while(nextBeat<audio.currentTime+.18){barNote(audio,beat++,nextBeat);nextBeat+=.39}
}
function unlock(){
 const AC=window.AudioContext||window.webkitAudioContext
 if(!AC||(!musicOn&&!fxOn))return
 if(!audio){audio=new AC();nextBeat=audio.currentTime;clock=setInterval(schedule,110)}
 if(audio.state!=='running')audio.resume().then(schedule).catch(()=>{})
}
document.addEventListener('pointerdown',unlock,true)
document.addEventListener('click',unlock,true)
document.addEventListener('visibilitychange',()=>{if(audio){if(document.hidden)audio.suspend();else unlock()}})
function soundMenu(){
 const casa=!$('home').hidden
 modal('<h2>Ajustes</h2><button id="music"></button><button id="effects"></button>'+(casa?'<button id="otros">Otros regalos</button><button id="creditos">Créditos</button>':''))
 const pintar=()=>{
  $('music').textContent='Música: '+(musicOn?'activada':'apagada')
  $('effects').textContent='Efectos: '+(fxOn?'activados':'apagados')
 }
 $('music').onclick=()=>{musicOn=!musicOn;localStorage.music=musicOn?'on':'off';pintar();unlock()}
 $('effects').onclick=()=>{fxOn=!fxOn;localStorage.effects=fxOn?'on':'off';pintar();unlock();cue([76,79])}
 if(casa){$('otros').onclick=giftMenu;$('creditos').onclick=creditos}
 pintar()
}
$('ajustes').onclick=$('audioMenu').onclick=soundMenu
function creditos(){
 modal('<h2>Créditos</h2><p>Reproducciones de dominio público de Wikimedia Commons.</p>'+works.map(w=>'<p><a target="_blank" rel="noopener" href="'+w.fuente+'">'+w.name+', '+w.author+'</a></p>').join('')+'<p>Letra Baloo 2, de Ek Type, con licencia SIL Open Font.</p>')
}
function glitter(parent,x,y,n){
 if(calmo)return
 for(let i=0;i<n;i++){
  const s=document.createElement('i'),a=i*2*Math.PI/n,r=(n>10?60:26)*(1+Math.random())
  s.className='spark';s.style.left=x+'px';s.style.top=y+'px';parent.append(s)
  s.animate([{transform:'scale(.2)',opacity:0},{opacity:1,offset:.25},{transform:'translate('+Math.cos(a)*r+'px,'+Math.sin(a)*r+'px) rotate(135deg) scale(1.3)',opacity:0}],{duration:n>10?1150:620}).onfinish=()=>s.remove()
 }
}
function confeti(){
 if(calmo)return
 for(let i=0;i<46;i++){
  const p=document.createElement('i');p.className='papel';p.style.left=Math.random()*100+'%';p.style.background=['#ffd27a','#c4202c','#2f8f5a','#fff','#2f64a8'][i%5];box.append(p)
  p.animate([{transform:'none'},{transform:'translate('+(Math.random()*120-60)+'px,'+(innerHeight+60)+'px) rotate('+(400+Math.random()*700)+'deg)'}],{duration:1700+Math.random()*1700,delay:Math.random()*500,easing:'cubic-bezier(.3,.2,.7,1)'}).onfinish=()=>p.remove()
 }
}

// ---------- inicio ----------
let modo=localStorage.modo==='arte'?'arte':'recuerdos',centro=0,abrir=null
const pared=$('pared')
function monedero(){$('nEstrellas').textContent=save.stars;$('nMonedas').textContent=save.coins}
function gallery(irA){
 const pista=PISTAS[modo],hoy=actual(modo)
 $('home').dataset.modo=modo;monedero()
 for(const [m,b] of [['recuerdos','modoRecuerdos'],['arte','modoArte']]){
  $(b).setAttribute('aria-selected',m===modo)
  $(b).querySelector('span').textContent=PISTAS[m].filter(l=>medals[l.key]).length+'/'+PISTAS[m].length
 }
 pared.replaceChildren(...pista.map((l,i)=>{
  const d=document.createElement('div'),hecho=medals[l.key],abierto=modo==='recuerdos'?visto(l.item):hecho||i<=hoy
  d.className='lugar'+(i===hoy&&!hecho?' actual':'')
  const est=save.best[l.key]||0,estrellas=[1,2,3].map(n=>icono('estrella',n<=est?'':'no')).join('')
  d.style.setProperty('--r',l.item.r)
  d.innerHTML='<button class="cuadro" style="--r:'+l.item.r+'" aria-label="Nivel '+(i+1)+'">'+
   (abierto?'<img alt="" draggable="false" style="object-position:50% '+(l.item.foco??50)+'%">':'')+
   (!abierto||abrir===l.key?(modo==='recuerdos'?'<span class="regalo">'+mono()+'</span>':'<span class="tela"></span>'):'')+
   (i>hoy&&!hecho?'<span class="regalo" style="background:none">'+icono('candado','candado')+'</span>':'')+
   '<span class="num">'+(i+1)+(hecho?estrellas:'')+'</span></button>'
  if(abrir===l.key){d.classList.add('abre');setTimeout(()=>d.querySelector('.regalo,.tela')?.remove(),calmo?0:1200)}
  d.firstChild.onclick=()=>i===centro?jugarCentro():centrar(i,true)
  return d
 }))
 abrir=null
 centrar(irA??hoy,false)
}
const mono=()=>'<svg viewBox="0 0 100 70" aria-hidden="true"><g fill="#f0bd55" stroke="#fff1c4" stroke-width="3"><path d="M50 34C22-14-8 14 12 34 24 46 42 40 50 34ZM50 34C78-14 108 14 88 34 76 46 58 40 50 34Z"/><path d="M46 36L26 68l14-4 8-24zM54 36l20 32-14-4-8-24z"/><circle cx="50" cy="34" r="10"/></g></svg>'
function centrar(i,suave){
 const d=pared.children[i];if(!d)return
 pared.scrollTo({left:d.offsetLeft+d.offsetWidth/2-pared.clientWidth/2,behavior:suave&&!calmo?'smooth':'instant'})
 if(!suave||calmo)enfocar(i)
}
function enfocar(i){
 centro=i
 const pista=PISTAS[modo],l=pista[i],hoy=actual(modo),hecho=medals[l.key]
 ;[...pared.children].forEach((d,k)=>{
  d.classList.toggle('centro',k===i)
  const im=d.querySelector('img'),x=pista[k].item
  if(im&&Math.abs(k-i)<4&&!im.src)im.src=x.url
 })
 $('capitulo').textContent=modo==='recuerdos'&&!visto(l.item)?l.nombre:l.item.name+(modo==='arte'?', '+l.item.author:' · '+l.nombre)
 const desde=i-l.j
 $('camino').replaceChildren(...pista.slice(desde,desde+l.de).map((x,k)=>{
  const b=document.createElement('button');b.className=(medals[x.key]?'hecho ':'')+(desde+k===i?'aqui':'')
  b.setAttribute('aria-label','Ir al nivel '+(desde+k+1))
  if((desde+k+1)%3===0||x.tipo==='final')b.innerHTML=icono('cofre')
  b.onclick=()=>centrar(desde+k,true);return b
 }))
 const b=$('jugar'),guardada=!hecho&&leer(l.key,null)
 b.disabled=i>hoy&&!hecho
 b.innerHTML=(hecho?'Volver a armar':b.disabled?'Nivel '+(i+1)+' cerrado':(guardada?'Seguir':'Jugar')+' nivel '+(i+1))+'<small>'+(b.disabled?'Primero, el nivel '+(hoy+1):l.n+' piezas'+(l.tipo?', '+TIPOS[l.tipo]:''))+'</small>'
}
let pendiente
pared.onscroll=()=>{
 if(pendiente)return
 pendiente=requestAnimationFrame(()=>{
  pendiente=0
  const medio=pared.scrollLeft+pared.clientWidth/2
  let mejor=0,dist=1e9
  ;[...pared.children].forEach((d,k)=>{const x=Math.abs(d.offsetLeft+d.offsetWidth/2-medio);if(x<dist){dist=x;mejor=k}})
  if(mejor!==centro)enfocar(mejor)
 })
}
pared.onkeydown=e=>{const s={ArrowRight:1,ArrowLeft:-1}[e.key];if(s){e.preventDefault();centrar(centro+s,true)}}
pared.onwheel=e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){pared.scrollBy({left:e.deltaY})}}
function jugarCentro(){const b=$('jugar');if(b.disabled)return toast('Primero completa el nivel '+(actual(modo)+1));start(PISTAS[modo][centro])}
$('jugar').onclick=jugarCentro
for(const [m,b] of [['recuerdos','modoRecuerdos'],['arte','modoArte']])$(b).onclick=()=>{modo=localStorage.modo=m;cue([67,72]);gallery()}
function home(){
 box.close();for(const s of ['game','room','match'])if($(s))$(s).hidden=true
 soltarMesa();$('home').hidden=false;const espera=abrir&&!calmo?2700:0;gallery();if(espera)setTimeout(()=>{if(!$('home').hidden)regaloDiario()},espera);else regaloDiario()
}
$('back').onclick=()=>{const i=current?.i;const m=current?.modo;home();if(m===modo&&i!==undefined)centrar(i,false)}
$('carta').onclick=()=>letter(navidad)
$('misFotos').onclick=misFotos
$('salon').onclick=$('irSalon').onclick=()=>Combinar.room()
$('pipoIr').onclick=()=>{Combinar.room();Combinar.preLevel()}

// ---------- premios ----------
const AYUDAS={pista:['pista','Pista',30],iman:['iman','Imán',90],fantasma:['fantasma','Calco',60]}
const premio=(ic,t)=>'<span>'+icono(ic)+t+'</span>'
function cofre(monedas,cuantas){
 const claves=Object.keys(AYUDAS);let html=premio('moneda','+'+monedas);save.coins+=monedas
 for(let i=0;i<cuantas;i++){const k=claves[Math.floor(Math.random()*3)];save.aid[k]++;html+=premio(AYUDAS[k][0],'+1 '+AYUDAS[k][1])}
 store();return '<div class="premios">'+html+'</div>'
}
function regaloDiario(){
 const dia=d=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(),hoy=dia(new Date())
 if(save.dia===hoy||!Object.keys(medals).length||box.open)return
 const ayer=new Date();ayer.setDate(ayer.getDate()-1)
 save.dias=save.dia===dia(ayer)?save.dias%7+1:1;save.dia=hoy
 const html=cofre(30+save.dias*15,save.dias===7?3:1)
 modal('<svg class="sello"><use href="#i-cofre"/></svg><h2>El regalo de hoy</h2><div class="dias">'+[1,2,3,4,5,6,7].map(n=>'<i class="'+(n<save.dias?'ya':n===save.dias?'hoy':'')+'">'+n+'</i>').join('')+'</div>'+html+'<p>'+(save.dias===7?'Semana completa. Mañana empieza otra.':'Vuelve mañana y el regalo crece.')+'</p>','¡Gracias!')
 monedero();cue([67,72,76,79])
}

// ---------- mesa ----------
// Unidades del tablero: cada pieza ocupa 10 000 u². a,b = desvío respecto de su lugar; g = grupo (-1 fija).
const canvas=$('table'),ctx=canvas.getContext('2d'),stage=$('stage')
let gift,photos=[],current,pic,cols,rows,W,H,tw,th,parts=[],order=[],tray=[],key,entera=false
let cam={x:0,y:0,z:1,base:1},vista,sprites=[],trazo,esc=1,margen=0
let drag=null,dedos=new Map(),pinza=null,rollo=0,inercia=0,soloBordes=false,marca=null,calcoHasta=0,vuelos=[],cuadroPend=0,brillo=0
let puntos=0,combo=0,comboFin=0,comboDura=0,oros=0,cerrada=true,pistasGratis=3
async function decode(src){const im=new Image();im.src=src;await im.decode();return im}
const cargar=k=>{const v=leer(k,null);return !v?null:Array.isArray(v)?{viejo:v,entera:true}:v.v===2?v:{viejo:v.positions||[]}}

async function start(l){
 const guardado=cargar(l.key)
 let im;try{im=await decode(l.item.url)}catch{return modal('<h2>No se pudo abrir la imagen</h2>')}
 box.close();current=l;l.modo=Object.keys(PISTAS).find(m=>PISTAS[m].includes(l));key=l.key;entera=!!guardado?.entera
 pic=frameImage(l.item,im,entera)
 const n=l.n,ratio=pic.width/pic.height
 cols=Array.from({length:n},(_,j)=>j+1).filter(j=>n%j===0).sort((a,b)=>Math.abs(Math.log(a*a/n/ratio))-Math.abs(Math.log(b*b/n/ratio)))[0]
 rows=n/cols;tw=100*Math.sqrt(ratio*rows/cols);th=10000/tw;W=tw*cols;H=th*rows;margen=Math.min(tw,th)*.25
 const tab=(i,k)=>Math.sin(i*381.3+k*57)>0?1:-1
 parts=Array.from({length:n},(_,id)=>{
  const x=id%cols,y=Math.floor(id/cols),edges=[y?-tab(id-cols,1):0,x<cols-1?tab(id,2):0,y<rows-1?tab(id,1):0,x?-tab(id-1,2):0]
  const path=new Path2D();path.moveTo(0,0)
  edges.forEach((v,k)=>{
   const pt=(a,b)=>[[a*tw,-b],[tw+b,a*th],[(1-a)*tw,th+b],[-b,(1-a)*th]][k],d=v*Math.min(tw,th)*.22
   if(v){
    path.lineTo(...pt(.4,0));path.bezierCurveTo(...pt(.51,0),...pt(.24,d),...pt(.5,d))
    path.bezierCurveTo(...pt(.76,d),...pt(.49,0),...pt(.6,0))
   }
   path.lineTo(...pt(1,0))
  });path.closePath()
  return {id,x:x*tw,y:y*th,path,g:id,a:0,b:0,rot:l.tipo==='giro'?Math.floor(Math.random()*4):0,tray:true,borde:edges.includes(0),oro:false,flash:0}
 })
 tray=parts.map(p=>p.id)
 for(let j=n-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[tray[k],tray[j]]=[tray[j],tray[k]]}
 const cuantos=l.tipo==='oro'?Math.round(n/4):Math.max(2,Math.round(n/14))
 tray.slice().sort(()=>Math.random()-.5).slice(0,cuantos).forEach(i=>parts[i].oro=true)
 puntos=combo=oros=rollo=inercia=0;pistasGratis=3;soloBordes=false;marca=null;drag=null;pinza=null;dedos.clear();vuelos=[];calcoHasta=brillo=0;$('fantasma').classList.remove('activo');cerrada=false
 if(guardado?.p?.length===n){
  guardado.p.forEach(([a,b,g,rot,t,o],i)=>Object.assign(parts[i],{a,b,g,rot,tray:!!t,oro:!!o}))
  tray=guardado.tray;puntos=guardado.puntos;oros=guardado.oros;pistasGratis=guardado.gratis
 }else if(guardado?.viejo?.length===n){
  guardado.viejo.forEach(([,,g],i)=>{if(g===-1)Object.assign(parts[i],{g:-1,tray:false,rot:0})})
  tray=tray.filter(i=>parts[i].tray);puntos=100*(n-tray.length)
 }
 order=parts.filter(p=>!p.tray).sort((p,q)=>(q.g===-1)-(p.g===-1))
 for(const s of ['home','room','match'])$(s).hidden=true
 $('game').hidden=false
 $('title').textContent=l.i===undefined?l.item.name:'Nivel '+(l.i+1)
 $('bordes').setAttribute('aria-pressed',false)
 medir();marcador();botones()
 guia(!save.seen.mesa?'Arrastra una pieza de la bandeja hasta su lugar':l.tipo==='giro'&&!save.seen.giro?'Toca una pieza para girarla':'')
}
function guia(t){$('guia').hidden=!t;$('guia').textContent=t||''}
function soltarMesa(){cerrada=true;sprites=[];trazo=null;drag=null;combo=0;cancelAnimationFrame(cuadroPend);cuadroPend=0}
function guardar(){
 if(!cerrada)localStorage[key]=JSON.stringify({v:2,entera,puntos,oros,gratis:pistasGratis,tray,p:parts.map(p=>[Math.round(p.a),Math.round(p.b),p.g,p.rot,+p.tray,+p.oro])})
}
function medir(){
 if($('game').hidden)return
 const w=stage.clientWidth,h=stage.clientHeight,d=Math.min(devicePixelRatio||1,2.5),lado=w>h*1.05
 const grosor=lado?Math.min(190,Math.max(96,w*.2)):Math.min(150,Math.max(92,h*.2))
 vista={w,h,d,lado,grosor,bw:lado?w-grosor:w,bh:lado?h:h-grosor}
 canvas.width=w*d;canvas.height=h*d
 stage.classList.toggle('lado',lado)
 $('bandeja').style.cssText=lado?'right:0;top:0;bottom:0;width:'+grosor+'px':'left:0;right:0;bottom:0;height:'+grosor+'px'
 $('guia').style.bottom=lado?'14px':grosor+14+'px'
 cam.base=Math.min((vista.bw-22)/W,(vista.bh-22)/H);centrarCam()
 const mayor=Math.max(tw,th),tam=Math.min((grosor-22)/1.4,Math.max(50,cam.base*mayor))
 vista.ts=tam/mayor;vista.paso=tam*1.42+4
 const s=Math.min(cam.base*d*1.6,Math.sqrt(11e6/(parts.length*33000)))
 if(Math.abs(s-esc)>.01||!sprites.length){esc=s;hornear()}
 pintar()
}
function centrarCam(){cam.z=cam.base;cam.x=(vista.bw-W*cam.z)/2;cam.y=(vista.bh-H*cam.z)/2;$('fit').hidden=true}
function hornear(){
 const cw=Math.ceil((tw+2*margen)*esc),ch=Math.ceil((th+2*margen)*esc)
 sprites=parts.map(p=>{
  const c=document.createElement('canvas');c.width=cw;c.height=ch
  const x=c.getContext('2d');x.scale(esc,esc);x.translate(margen,margen)
  x.save();x.clip(p.path);x.drawImage(pic,-p.x,-p.y,W,H)
  const f=Math.min(tw,th)*.022
  x.lineWidth=f*2;x.translate(f*.6,f*.6);x.strokeStyle='#ffffff52';x.stroke(p.path)
  x.translate(-f*1.2,-f*1.2);x.strokeStyle='#0000005c';x.stroke(p.path);x.restore()
  x.lineWidth=Math.max(.8,1/esc);x.strokeStyle='#1a080566';x.stroke(p.path)
  return c
 })
 trazo=document.createElement('canvas');trazo.width=Math.ceil(W*esc);trazo.height=Math.ceil(H*esc)
 const x=trazo.getContext('2d');x.scale(esc,esc);x.strokeStyle='#ffe0b04d';x.lineWidth=1.2/esc
 for(const p of parts){x.save();x.translate(p.x,p.y);x.stroke(p.path);x.restore()}
}
const bandeja=()=>soloBordes?tray.filter(i=>parts[i].borde):tray
const largo=()=>vista.lado?vista.h:vista.w
const topeRollo=()=>Math.max(0,bandeja().length*vista.paso+16-largo())
function lugar(k){
 const n=bandeja().length*vista.paso+16,extra=Math.max(0,(largo()-n)/2),m=8+extra+(k+.5)*vista.paso-rollo
 return vista.lado?[vista.w-vista.grosor/2,m]:[m,vista.h-vista.grosor/2]
}
const enBandeja=(x,y)=>vista.lado?x>vista.w-vista.grosor:y>vista.h-vista.grosor
const pintar=()=>{if(!cuadroPend&&!cerrada)cuadroPend=requestAnimationFrame(cuadro)}
// dibuja una pieza por su centro, en píxeles de pantalla
function poner(p,x,y,z,sombra){
 ctx.save();ctx.translate(x,y);if(p.rot)ctx.rotate(p.rot*Math.PI/2);ctx.scale(z,z)
 if(sombra){ctx.shadowColor='#2b0206b0';ctx.shadowBlur=sombra*vista.d;ctx.shadowOffsetY=sombra*.7*vista.d}
 ctx.drawImage(sprites[p.id],-tw/2-margen,-th/2-margen,tw+2*margen,th+2*margen);ctx.shadowColor='transparent'
 if(p.oro&&p.g!==-1){ctx.translate(-tw/2,-th/2);ctx.lineWidth=Math.min(tw,th)*.07;ctx.strokeStyle='#ffd44a';ctx.stroke(p.path);ctx.fillStyle='#ffcf3d33';ctx.fill(p.path)}
 ctx.restore()
}
const centroDe=p=>[cam.x+(p.x+p.a+tw/2)*cam.z,cam.y+(p.y+p.b+th/2)*cam.z]
function cuadro(t){
 cuadroPend=0;if(cerrada)return
 const {w,h,d,lado,grosor,bw,bh,ts}=vista;let sigue=false
 ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h)
 ctx.save();ctx.beginPath();ctx.rect(0,0,bw,bh);ctx.clip()
 const bx=cam.x,by=cam.y,bW=W*cam.z,bH=H*cam.z
 ctx.fillStyle='#d79a4e';ctx.fillRect(bx-5,by-5,bW+10,bH+10)
 // el hueco deja ver el mismo fieltro rojo, apenas hundido
 ctx.clearRect(bx-2,by-2,bW+4,bH+4);ctx.fillStyle='#7000121f';ctx.fillRect(bx-2,by-2,bW+4,bH+4)
 ctx.fillStyle='#5a000c40';ctx.fillRect(bx-2,by-2,bW+4,5);ctx.fillRect(bx-2,by+3,4,bH-1)
 if(calcoHasta>t){ctx.globalAlpha=.34*Math.min(1,(calcoHasta-t)/700);ctx.drawImage(pic,bx,by,bW,bH);ctx.globalAlpha=1;sigue=true}
 ctx.drawImage(trazo,bx,by,bW,bH)
 const lleva=drag?.tipo==='pieza'?drag.p.g:null
 for(const p of order){
  if(p.g===lleva&&lleva!==null||p.vuela)continue
  const [x,y]=centroDe(p);poner(p,x,y,cam.z,p.g===-1?0:4)
  if(p.flash){
   const k=(t-p.flash)/420
   if(k<1){ctx.save();ctx.translate(x,y);ctx.scale(cam.z,cam.z);ctx.translate(-tw/2,-th/2);ctx.globalAlpha=.75*(1-Math.max(0,k));ctx.fillStyle='#fff6d0';ctx.fill(p.path);ctx.restore();sigue=true}else p.flash=0
  }
 }
 if(marca){
  const k=.55+.45*Math.sin(t/190);ctx.save();ctx.translate(bx+marca.x*cam.z,by+marca.y*cam.z);ctx.scale(cam.z,cam.z)
  ctx.fillStyle='rgba(255,224,120,'+k*.45+')';ctx.fill(marca.path);ctx.strokeStyle='#fff0a8';ctx.lineWidth=3/cam.z;ctx.stroke(marca.path);ctx.restore();sigue=true
 }
 if(brillo){
  const k=(t-brillo)/900
  if(k<1){const x=bx-bW*.4+k*bW*1.8,g=ctx.createLinearGradient(x-bW*.25,0,x+bW*.25,bH*.2);g.addColorStop(0,'#fff0');g.addColorStop(.5,'#ffffffb8');g.addColorStop(1,'#fff0');ctx.fillStyle=g;ctx.fillRect(bx,by,bW,bH);sigue=true}
 }
 ctx.restore()
 // bandeja
 if(!drag&&Math.abs(inercia)>.2){rollo+=inercia;inercia*=.94;sigue=true}else if(!drag)inercia=0
 const tope=topeRollo();if(rollo<0||rollo>tope){rollo=Math.max(0,Math.min(tope,rollo));inercia=0}
 ctx.save();ctx.beginPath();ctx.rect(lado?w-grosor:0,lado?0:h-grosor,lado?grosor:w,lado?h:grosor);ctx.clip()
 bandeja().forEach((id,k)=>{
  const [x,y]=lugar(k);if((lado?y:x)<-vista.paso||(lado?y:x)>largo()+vista.paso)return
  const p=parts[id];if(p.vuela)return
  if(marca===p){ctx.fillStyle='rgba(255,224,120,'+(.4+.3*Math.sin(t/190))+')';ctx.beginPath();ctx.arc(x,y,vista.paso*.5,0,7);ctx.fill()}
  poner(p,x,y,ts,3)
 })
 ctx.restore()
 // vuelos de las ayudas y pieza en la mano
 vuelos=vuelos.filter(v=>{
  const k=Math.min(1,Math.max(0,(t-v.t)/v.d)),e=1-(1-k)**3,[x,y]=centroDe(v.p)
  if(k>=1){v.p.vuela=false;v.fin();sigue=true;return false}
  poner(v.p,v.x+(x-v.x)*e,v.y+(y-v.y)*e-Math.sin(k*Math.PI)*40,v.z+(cam.z-v.z)*e,10);sigue=true;return true
 })
 if(lleva!==null){
  const o=drag;o.sube+=(o.alto-o.sube)*.3;o.z+=(cam.z*1.05-o.z)*.3
  if(Math.abs(o.alto-o.sube)>.5||Math.abs(cam.z*1.05-o.z)>.01)sigue=true
  acomodar()
  const [cx,cy]=centroDe(o.p)
  for(const p of order)if(p.g===lleva)poner(p,cx+(p.x-o.p.x)*o.z,cy+(p.y-o.p.y)*o.z,o.z,11)
 }
 if(combo){
  const k=(comboFin-performance.now())/comboDura
  if(k<=0){combo--;comboFin=performance.now()+comboDura;verCombo()}
  else $('combo').lastChild.style.transform='scaleX('+k+')'
  if(combo)setTimeout(pintar,120)
 }
 if(sigue)pintar()
}
function acomodar(){
 const o=drag,x=(o.x+o.dx-cam.x)/cam.z,y=(o.y+o.dy-o.sube-cam.y)/cam.z,a=x-o.p.x-tw/2,b=y-o.p.y-th/2
 for(const p of order)if(p.g===o.p.g){p.a=a;p.b=b}
}
function marcador(){
 const fijas=parts.filter(p=>p.g===-1).length,prom=puntos/parts.length/100
 $('status').textContent=fijas+'/'+parts.length
 $('barra').style.width=Math.min(100,prom/3.6*100)+'%'
 const e=estrellas();document.querySelectorAll('.puntos svg').forEach((s,i)=>s.classList.toggle('on',i<e&&(i>0||fijas>0)))
}
const estrellas=()=>{const m=puntos/parts.length/100;return m>=3?3:m>=1.8?2:1}
function verCombo(){
 const c=$('combo');c.hidden=combo<2;c.firstChild.textContent='×'+combo
 c.classList.remove('pum');void c.offsetWidth;c.classList.add('pum')
}
function botones(){
 $('hint').querySelector('em').textContent=pistasGratis+save.aid.pista||'+'
 $('iman').querySelector('em').textContent=save.aid.iman||'+'
 $('fantasma').querySelector('em').textContent=save.aid.fantasma||'+'
}

// ---------- encajar ----------
const NOTAS=[67,69,71,74,76,79,81,83,86,88]
function fijar(grupo,suma=true){
 const t=performance.now()
 if(suma){combo=Math.min(5,combo+1);comboDura=(12+parts.length/5)*1000;comboFin=t+comboDura;verCombo()}
 const cuanto=suma?combo:1
 grupo.forEach((p,i)=>{
  Object.assign(p,{a:0,b:0,g:-1,rot:0,flash:t+i*40});puntos+=100*cuanto
  if(p.oro){oros++;save.coins+=5;store();toast('Pieza de oro: +5 monedas')}
 })
 const p=grupo[0],[x,y]=centroDe(p)
 glitter(stage,x,y,p.oro?16:8);navigator.vibrate?.(14)
 const k=parts.filter(q=>q.g===-1).length%NOTAS.length;cue(suma&&combo>2?[NOTAS[k],NOTAS[k]+7]:[NOTAS[k]])
 if(marca&&marca.g===-1)marca=null
 if(!save.seen.mesa){save.seen.mesa=1;store()}
 guia('')
 order.sort((p,q)=>(q.g===-1)-(p.g===-1));marcador()
 if(parts.every(q=>q.g===-1))return completar()
 guardar();pintar()
}
function soltar(p){
 const grupo=parts.filter(q=>q.g===p.g&&!q.tray),cerca=Math.min(Math.min(tw,th)*.6,Math.max(Math.min(tw,th)*.38,15/cam.z)),dist=Math.hypot(p.a,p.b)
 if(dist<cerca){
  if(!p.rot)return fijar(grupo)
  guia('Está en su lugar, pero girada: tócala')
 }
 const [x,y]=centroDe(p)
 if(grupo.length===1&&enBandeja(x,y))return alCajon(p,x,y)
 if(!p.rot)for(const q of parts){
  if(q.g===p.g||q.g===-1||q.tray||q.rot||Math.hypot(q.a-p.a,q.b-p.b)>cerca)continue
  if(grupo.some(r=>Math.abs(q.x-r.x)/tw+Math.abs(q.y-r.y)/th<1.01)){
   const {a,b,g}=q;for(const r of grupo)Object.assign(r,{a,b,g,flash:performance.now()})
   cue([74,78]);navigator.vibrate?.(8);break
  }
 }
 // que ninguna pieza quede fuera de la mesa
 const cx=Math.max(14,Math.min(vista.bw-14,x)),cy=Math.max(14,Math.min(vista.bh-14,y))
 for(const r of parts)if(r.g===p.g&&!r.tray){r.a+=(cx-x)/cam.z;r.b+=(cy-y)/cam.z}
 guardar();pintar()
}
function alCajon(p,x,y){
 const lista=bandeja(),m=vista.lado?y:x
 let k=lista.findIndex((_,i)=>lugar(i)[vista.lado?1:0]>m);if(k<0)k=lista.length
 const antes=lista[k],donde=antes===undefined?tray.length:tray.indexOf(antes)
 tray.splice(donde,0,p.id);Object.assign(p,{tray:true,a:0,b:0,g:p.id});order=order.filter(q=>q!==p)
 guardar();pintar()
}
function sacar(p){
 tray=tray.filter(i=>i!==p.id);p.tray=false;p.g=p.id;order.push(p)
}

// ---------- dedos ----------
const punto=e=>{const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
function tocada(x,y){
 let cerca=null,dist=26
 ctx.setTransform(1,0,0,1,0,0)
 for(const p of order.slice().reverse()){
  if(p.g===-1)continue
  const [cx,cy]=centroDe(p),r=-p.rot*Math.PI/2,dx=(x-cx)/cam.z,dy=(y-cy)/cam.z
  if(ctx.isPointInPath(p.path,dx*Math.cos(r)-dy*Math.sin(r)+tw/2,dx*Math.sin(r)+dy*Math.cos(r)+th/2))return p
  const q=Math.hypot(x-cx,y-cy);if(q<dist){dist=q;cerca=p}
 }
 return cerca
}
function levantar(p,x,y,tipo,z,cx,cy){
 const dedo=tipo!=='mouse',solo=parts.filter(q=>q.g===p.g&&!q.tray).length===1
 order=order.filter(q=>q.g!==p.g).concat(order.filter(q=>q.g===p.g))
 drag={tipo:'pieza',p,x,y,x0:x,y0:y,t:performance.now(),dx:solo&&dedo?0:cx-x,dy:solo&&dedo?0:cy-y,sube:solo&&dedo?y-cy:0,alto:dedo?(solo?Math.max(tw,th)*cam.z*.5+26:16):0,z,id:drag?.id,a0:p.a,b0:p.b,mesa:z===cam.z}
 cue([60]);pintar()
}
canvas.onpointerdown=e=>{
 if(cerrada||brillo)return
 const [x,y]=punto(e);dedos.set(e.pointerId,[x,y]);canvas.setPointerCapture(e.pointerId)
 if(dedos.size===2){
  // el segundo dedo suelta lo que hubiera y pasa a acercar
  if(drag?.tipo==='pieza'){const p=drag.p;drag=null;soltar(p)}
  drag=null;const [a,b]=[...dedos.values()];pinza={d:Math.hypot(a[0]-b[0],a[1]-b[1]),x:(a[0]+b[0])/2,y:(a[1]+b[1])/2};return
 }
 if(dedos.size>2||drag)return
 inercia=0
 if(enBandeja(x,y)){
  const k=bandeja().findIndex((_,i)=>{const [a,b]=lugar(i);return Math.abs((vista.lado?y-b:x-a))<=vista.paso/2})
  drag={tipo:'bandeja',p:k<0?null:parts[bandeja()[k]],k,x,y,x0:x,y0:y,t:performance.now(),id:e.pointerId};return
 }
 const p=tocada(x,y)
 drag={id:e.pointerId}
 if(p){const [cx,cy]=centroDe(p);levantar(p,x,y,e.pointerType,cam.z,cx,cy)}
 else drag={tipo:'mesa',x,y,id:e.pointerId}
}
canvas.onpointermove=e=>{
 if(!dedos.has(e.pointerId))return
 const [x,y]=punto(e);dedos.set(e.pointerId,[x,y])
 if(pinza&&dedos.size>=2){
  const [a,b]=[...dedos.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2
  cam.x+=mx-pinza.x;cam.y+=my-pinza.y;acercar(d/Math.max(1,pinza.d),mx,my);pinza={d,x:mx,y:my};return
 }
 if(drag?.id!==e.pointerId)return
 if(drag.tipo==='bandeja'){
  const fuera=vista.lado?drag.x0-x:drag.y0-y,largoG=vista.lado?Math.abs(y-drag.y0):Math.abs(x-drag.x0)
  if(drag.p&&!drag.rueda&&fuera>10&&(fuera>largoG*.8||!topeRollo())||drag.p&&!enBandeja(x,y)){
   const p=drag.p,[cx,cy]=lugar(bandeja().indexOf(p.id));sacar(p);levantar(p,x,y,e.pointerType,vista.ts,cx,cy);return
  }
  const paso=vista.lado?drag.y-y:drag.x-x
  if(largoG>8)drag.rueda=true
  if(drag.rueda){rollo+=paso;inercia=paso}
 }else if(drag.tipo==='mesa'){cam.x+=x-drag.x;cam.y+=y-drag.y;limitar()}
 drag.x=x;drag.y=y;pintar()
}
canvas.onpointerup=canvas.onpointercancel=e=>{
 dedos.delete(e.pointerId)
 if(pinza){if(dedos.size<2)pinza=null;return}
 if(drag?.id!==e.pointerId)return
 const o=drag,[x,y]=punto(e),toque=performance.now()-o.t<320&&Math.hypot(x-o.x0,y-o.y0)<9
 drag=null
 if(o.tipo==='bandeja'&&toque&&o.p){
  if(current.tipo==='giro')girar(o.p)
  else guia('Arrástrala hacia la mesa')
 }else if(o.tipo==='pieza'){
  const solo=parts.filter(q=>q.g===o.p.g&&!q.tray).length===1
  if(e.type==='pointercancel'&&solo&&enBandeja(o.x,o.y))return alCajon(o.p,o.x,o.y)
  if(toque&&o.mesa){
   // un toque no mueve la pieza: vuelve a donde estaba y, si toca, gira
   for(const q of parts)if(q.g===o.p.g&&!q.tray){q.a=o.a0;q.b=o.b0}
   if(current.tipo==='giro'&&solo)girar(o.p)
   else return pintar()
  }
  soltar(o.p)
 }
 pintar()
}
function girar(p){
 p.rot=(p.rot+1)%4;cue([72]);save.seen.giro=1;store()
 if($('guia').textContent)guia('')
 guardar();pintar()
}
function limitar(){
 const m=60;cam.x=Math.min(vista.bw-m,Math.max(m-W*cam.z,cam.x));cam.y=Math.min(vista.bh-m,Math.max(m-H*cam.z,cam.y))
 $('fit').hidden=Math.abs(cam.z/cam.base-1)<.02&&Math.abs(cam.x-(vista.bw-W*cam.z)/2)<8&&Math.abs(cam.y-(vista.bh-H*cam.z)/2)<8
}
function acercar(k,x,y){
 const z=Math.max(cam.base*.8,Math.min(cam.base*5,cam.z*k)),f=z/cam.z
 cam.x=x-(x-cam.x)*f;cam.y=y-(y-cam.y)*f;cam.z=z;limitar();pintar()
}
canvas.addEventListener('wheel',e=>{
 e.preventDefault();const [x,y]=punto(e)
 if(enBandeja(x,y)){rollo+=e.deltaY+e.deltaX;pintar()}else acercar(Math.exp(-e.deltaY*.0015),x,y)
},{passive:false})
$('fit').onclick=()=>{centrarCam();pintar()}
let giroPantalla
addEventListener('resize',()=>{clearTimeout(giroPantalla);giroPantalla=setTimeout(()=>{if(!$('game').hidden)medir();else if(!$('home').hidden)centrar(centro,false)},80)})

// ---------- ayudas ----------
function gastar(k){
 if(k==='pista'&&pistasGratis){pistasGratis--;return true}
 if(save.aid[k]){save.aid[k]--;store();return true}
 const [,nombre,precio]=AYUDAS[k]
 if(save.coins<precio){toast(nombre+' cuesta '+precio+' monedas y tienes '+save.coins);return false}
 save.coins-=precio;store();toast('−'+precio+' monedas');return true
}
const vecinas=p=>parts.filter(q=>q.g===-1&&Math.abs(q.x-p.x)/tw+Math.abs(q.y-p.y)/th<1.01).length
// la pieza más fácil de ubicar: junto a otras fijas o, si no hay, una del borde
function candidatas(){return parts.filter(p=>p.g!==-1&&!p.vuela).sort((p,q)=>(vecinas(q)*2+q.borde)-(vecinas(p)*2+p.borde))}
$('hint').onclick=()=>{
 if(cerrada||brillo||marca&&marca.g!==-1)return
 const p=candidatas()[0];if(!p||!gastar('pista'))return
 marca=p;if(p.rot){p.rot=0}
 if(p.tray){
  if(soloBordes&&!p.borde){soloBordes=false;$('bordes').setAttribute('aria-pressed',false)}
  rollo=Math.max(0,Math.min(topeRollo(),(bandeja().indexOf(p.id)+.5)*vista.paso+8-largo()/2))
 }
 centrarCam();guia('Lleva la pieza que brilla al hueco que brilla');cue([79,83]);botones();guardar();pintar()
}
$('iman').onclick=()=>{
 if(cerrada||brillo||vuelos.length||!gastar('iman'))return
 candidatas().filter(p=>p.tray||parts.filter(q=>q.g===p.g).length===1).slice(0,3).forEach((p,i)=>{
  let x,y,z=cam.z
  if(p.tray){const k=bandeja().indexOf(p.id);[x,y]=k<0?[vista.w/2,vista.h]:lugar(k);x=Math.max(-40,Math.min(vista.w+40,x));z=vista.ts;sacar(p)}
  else [x,y]=centroDe(p)
  Object.assign(p,{a:0,b:0,rot:0,vuela:true})
  vuelos.push({p,x,y,z,t:performance.now()+i*170,d:calmo?1:520,fin:()=>fijar([p],false)})
 })
 cue([60,67,74]);botones();pintar()
}
$('fantasma').onclick=()=>{
 if(cerrada||brillo||calcoHasta>performance.now()||!gastar('fantasma'))return
 calcoHasta=performance.now()+30000;cue([72,76]);botones();guardar();pintar()
 $('fantasma').classList.add('activo');setTimeout(()=>{if(calcoHasta<=performance.now())$('fantasma').classList.remove('activo')},30050)
}
$('bordes').onclick=()=>{
 soloBordes=!soloBordes;if(soloBordes&&!bandeja().length){soloBordes=false;toast('Ya sacaste todos los bordes')}
 $('bordes').setAttribute('aria-pressed',soloBordes);rollo=0;pintar()
}
$('view').onclick=()=>{
 modal('<h2>'+(visto(current.item)||works.includes(current.item)?current.item.name:'Tu guía')+'</h2>','Seguir armando')
 poncuadro($('content'))
}
function poncuadro(donde,clase=''){
 const m=document.createElement('div');m.className='ganado '+clase
 const c=document.createElement('canvas'),k=Math.min(1,900/Math.max(pic.width,pic.height));c.width=pic.width*k;c.height=pic.height*k
 c.getContext('2d').drawImage(pic,0,0,c.width,c.height);c.style.cssText='display:block;max-width:100%;max-height:42vh'
 m.append(c);donde.append(m)
}

// ---------- nivel completo ----------
function completar(){
 const l=current,e=estrellas(),antes=save.best[key]||0,primera=!medals[key],nueva=!visto(l.item)
 combo=0;$('combo').hidden=true;guia('')
 // se guarda antes de la fiesta para no perder el nivel si se cierra el juego
 localStorage.removeItem(key);medals[key]=true;localStorage.prizes=JSON.stringify(medals)
 save.best[key]=Math.max(antes,e);save.stars+=Math.max(0,e-antes)
 const monedas=Math.round((20+parts.length/2+e*10)*(primera?1:.35));save.coins+=monedas;store()
 brillo=performance.now();cue([67,71,74,79,83,86]);navigator.vibrate?.([20,60,40]);pintar()
 const premiado=primera&&l.i!==undefined&&(l.tipo==='final'||(l.i+1)%3===0)
 setTimeout(()=>{
  if($('game').hidden)return
  cerrada=true
  const pista=PISTAS[l.modo],sig=pista?.[l.i+1]
  modal('<div class="sellos">'+[1,2,3].map(n=>'<svg style="--i:'+n+'" class="'+(n<=e?'on':'')+'"><use href="#i-estrella"/></svg>').join('')+'</div><h2>'+(nueva&&l.modo==='recuerdos'?'¡Recuerdo abierto!':['¡Completo!','¡Qué lindo quedó!','¡Perfecto!'][e-1])+'</h2><div id="lienzo"></div>'+
   (nueva&&l.modo==='recuerdos'?'<p>Ya cuelga en el salón.</p>':l.modo==='arte'?'<p>'+l.item.name+', '+l.item.author+'</p>':'')+
   '<div class="premios">'+premio('moneda','+'+monedas)+(e>antes?premio('estrella','+'+(e-antes)):'')+(oros?premio('moneda','+'+oros*5+' de oro'):'')+'</div>'+
   (premiado?'<h2>'+icono('cofre','sello')+'<br>'+(l.tipo==='final'?'Cofre del gran final':'¡Cofre!')+'</h2>'+cofre(l.tipo==='final'?200:60,l.tipo==='final'?3:1):'')+
   (e<3?'<p>Encaja piezas seguidas para llegar a tres estrellas.</p>':'')+
   (sig?'<button class="primary" id="siguiente">Nivel '+(l.i+2)+'</button>':'')+'<button id="aPared">Ver la pared</button>',null)
  poncuadro($('lienzo'));confeti();glitter(box,box.clientWidth/2,60,20)
  const salir=()=>{if(primera&&(l.modo==='arte'||nueva))abrir=l.key}
  if(sig)$('siguiente').onclick=()=>start(sig)
  $('aPared').onclick=()=>{salir();const ir=l.i,m=l.modo;home();if(m===modo){if(primera)setTimeout(()=>centrar(Math.min(ir+1,actual(modo)),true),calmo?0:1500);centrar(ir,false)}}
 },calmo?100:1050)
}
box.addEventListener('cancel',e=>{if($('close').hidden){e.preventDefault();($('aPared')||$('begin'))?.click()}})

// ---------- mis fotos y otros regalos ----------
function choose(item){
 const tam=[12,24,48,70].map(n=>{const r=item.r||1,c=Math.max(2,Math.round(Math.sqrt(n*r)));return c*Math.max(2,Math.round(n/c))})
 modal('<h2></h2><p>¿Con cuántas piezas?</p><div id="sizes"></div>')
 $('content').querySelector('h2').textContent=item.name
 ;[...new Set([...(item.size?[item.size]:[]),...tam])].sort((a,b)=>a-b).forEach((n,i)=>{
  const b=document.createElement('button'),k=item.id+'-'+n;b.textContent=n+' piezas'+(medals[k]?' (completo)':leer(k,null)?' (a medias)':'')
  if(!i)b.className='primary';b.onclick=()=>start({item,n,key:k,tipo:''});$('sizes').append(b)
 })
}
function misFotos(){
 const extra=(gift?.pics||[]).filter(p=>!navidad.pics.some(n=>n.id===p.id)),lista=[...photos,...extra]
 modal('<h2>Mis fotos</h2><p>'+(lista.length?'Elige una para armarla.':'Convierte cualquier foto tuya en un rompecabezas. No sale del teléfono.')+'</p><div class="fotos"></div><button class="primary" id="photo">Agregar fotos</button>')
 $('content').querySelector('.fotos').append(...lista.map(p=>{const b=document.createElement('button'),im=new Image();im.src=p.url;im.alt=p.name;b.append(im);b.onclick=async()=>{if(!p.r)try{const d=await decode(p.url);p.r=d.width/d.height}catch{}choose(p)};return b}))
 $('photo').onclick=()=>select(false)
}
function database(){
 return new Promise((resolve,reject)=>{
  let r=indexedDB.open('mosaicoAlbum',1)
  r.onupgradeneeded=()=>r.result.createObjectStore('albums')
  r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)
 })
}
async function album(key,value){
 const db=await database()
 return new Promise((resolve,reject)=>{
  let tx=db.transaction('albums',value?'readwrite':'readonly'),s=tx.objectStore('albums')
  let r=value?s.put(value,key):s.get(key)
  tx.oncomplete=()=>{db.close();resolve(r.result)}
  tx.onabort=()=>reject(tx.error)
 })
}
function giftMenu(){
 modal('<h2>Tu caja de recuerdos</h2><p>Si recibiste un regalo, abre el archivo de Mosaico que te enviaron.</p>'+(gift?'<button class="primary" id="read">Leer mi dedicatoria</button>':'')+'<button id="import">Abrir regalo</button><button id="make">Preparar un regalo</button>')
 if(gift)$('read').onclick=()=>letter(gift)
 $('import').onclick=()=>$('load').click()
 $('make').onclick=()=>{
  modal('<h2>Para alguien especial</h2><textarea id="message" rows="5" maxlength="600" placeholder="Escribe tu dedicatoria"></textarea><p>Elige hasta 12 fotos. El archivo incluirá copias y tu mensaje. Compártelo solo con quien quieras que los vea.</p><button id="pick" class="primary">Elegir fotos</button>')
  $('message').value=localStorage.draft||'Feliz Navidad'
  $('pick').onclick=()=>select(true)
 }
}
function letter(card=gift){
 modal('<p id="letter"></p><button class="primary" id="begin">Descubrir mis recuerdos</button>',null)
 $('letter').textContent=card.message;$('begin').onclick=()=>card===navidad?home():misFotos()
}
let making=false
function select(flag){making=flag;$('images').click()}
$('images').onchange=async e=>{
 let files=Array.from(e.target.files);e.target.value=''
 if(!files.length)return
 if(files.length>12)return modal('<p>Elige hasta 12 fotos por vez.</p>')
 const message=$('message')?.value.trim()||'Feliz Navidad'
 modal('<p>Preparando tus fotos…</p>')
 let pics=[]
 try{
  for(let f of files){
   let src=URL.createObjectURL(f)
   try{
    let im=await decode(src),c=document.createElement('canvas'),k=Math.min(1,1280/Math.max(im.width,im.height))
    c.width=Math.max(1,im.width*k);c.height=Math.max(1,im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height)
    pics.push(c.toDataURL('image/jpeg',.84))
   }finally{URL.revokeObjectURL(src)}
  }
  if(making)exportGift({mosaico:2,message,pics})
  else{
   let list=photos.concat(pics.map((url,i)=>({url,id:'p'+Date.now()+'-'+i,name:'Foto '+(photos.length+i+1),author:'Mi álbum'})))
   await album('photos',list);photos=list;choose(list[list.length-pics.length])
  }
 }catch{modal('<p>No se pudieron guardar las fotos. Prueba con menos imágenes en formato JPG o PNG.</p>')}
}
function exportGift(data){
 let text=JSON.stringify(data)
 if(text.length>15000000)return modal('<p>El archivo es demasiado grande. Elige menos fotos.</p>')
 modal('<h2>Tu regalo está preparado</h2><p>'+data.pics.length+' fotos. Envía el archivo y el enlace del juego. Para abrirlo, entra en Ajustes, Otros regalos, Abrir regalo.</p><button id="save" class="primary">Guardar regalo</button>')
 $('save').onclick=()=>{
  if(window.webkit?.messageHandlers?.regalo)return window.webkit.messageHandlers.regalo.postMessage(text)
  if(window.Mosaico)return Mosaico.save(text)
  const f=new File([text],'Regalo-Mosaico.json',{type:'application/json'})
  const a=document.createElement('a');a.download=f.name;a.href=URL.createObjectURL(f);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
}
$('load').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return
 try{
  if(file.size>15100000)throw Error()
  let data=JSON.parse(await file.text())
  if(data.mosaico!==2||typeof data.message!=='string'||!Array.isArray(data.pics)||!data.pics.length||data.pics.length>12)throw Error()
  let list=[]
  for(let url of data.pics){
   if(typeof url!=='string'||!/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(url))throw Error()
   const image=await decode(url)
   let hash=0;for(let j=0;j<url.length;j++)hash=Math.imul(hash,31)+url.charCodeAt(j)|0
   list.push({url,id:'g'+hash,name:'Recuerdo '+(list.length+1),author:'Para ti',size:image.width/image.height<.5?20:[24,20,24,30,20,24,24,30,20,24,20][list.length]||24})
  }
  const next={message:data.message.slice(0,600),pics:list}
  if(gift&&!confirm('¿Reemplazar el regalo actual? Conserva el archivo anterior para volver a abrirlo.'))return
  await album('gift',next);gift=next;letter()
 }catch{modal('<p>No pude abrir el regalo. Elige un archivo de Mosaico válido y comprueba el espacio disponible.</p>')}
}
const draft=new URLSearchParams(location.hash.slice(1)).get('nota')
if(draft){localStorage.draft=draft.slice(0,600);history.replaceState(null,'',location.pathname)}
Promise.all([album('gift'),album('photos')]).then(([a,b])=>{gift=a;photos=b||[]}).catch(()=>toast('Almacenamiento local no disponible'))
addEventListener('DOMContentLoaded',()=>{
 gallery()
 document.fonts?.ready.then(()=>centrar(centro,false))
 if(draft){giftMenu();$('make').click()}
 else if(!localStorage.navidadAbierta){letter(navidad);box.addEventListener('close',()=>localStorage.navidadAbierta='1',{once:true})}
 else regaloDiario()
})
addEventListener('pagehide',()=>{if(!cerrada&&!brillo)guardar()})
if(location.protocol==='https:'&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
