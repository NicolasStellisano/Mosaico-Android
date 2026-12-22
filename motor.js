// Reglas del modo Combinar. Sin DOM: la misma lógica la usan la pantalla y las pruebas.
(function(root){
'use strict'
const COLORS=['adorno','estrella','pino','copo','campana']
const MASKS={
 lleno:['11111111','11111111','11111111','11111111','11111111','11111111','11111111','11111111','11111111'],
 esquinas:['01111110','11111111','11111111','11111111','11111111','11111111','11111111','11111111','01111110'],
 arbol:['00111100','00111100','01111110','01111110','11111111','11111111','11111111','11111111','11111111'],
 cintura:['11111111','11111111','11111111','01111110','01111110','01111110','11111111','11111111','11111111'],
 ventana:['11111111','11111111','11111111','11100111','11100111','11111111','11111111','11111111','11111111']
}
function rng(seed){
 let a=seed>>>0
 return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
}

// ---------- Niveles ----------
// Jugadas calibradas con pruebas/calibrar.js
const MOVES=[19,18,18,18,18,21,21,24,17,22,28,20,25,18,22,25,24,18,20,17,22,22,22,18,30,21,24,25,22,24,36,28,30,18,25,30,38,26,17,40,24,32,26,25,30,30,25,29,21,28,30,28,26,30,21,28,21,22,17,24]
const HARD=n=>n>=9&&n%5===4
const SUPER=n=>n>=19&&n%10===9
function levelSpec(n){
 const r=rng(9173+n*7919)
 const pick=a=>a[Math.floor(r()*a.length)]
 const colors=n<=5?4:5
 const shape=n<=7?'lleno':pick(['lleno','esquinas','arbol','cintura','ventana'])
 const L={n,colors,shape,hard:HARD(n),superHard:SUPER(n),ice:[],box:[],chain:[],cookies:0,goals:[]}
 const W=8,H=9,mask=MASKS[shape]
 const ok=(x,y)=>mask[y]&&mask[y][x]==='1'
 const put=(list,cells,layers)=>cells.forEach(([x,y])=>{if(ok(x,y)&&!list.some(c=>c[0]===y*W+x))list.push([y*W+x,layers])})
 const mirror=(cells)=>cells.concat(cells.map(([x,y])=>[W-1-x,y]))
 const rows=(from,to,x0=0,x1=7)=>{const a=[];for(let y=from;y<=to;y++)for(let x=x0;x<=x1;x++)a.push([x,y]);return a}
 const layout=kind=>pick({
  ice:[rows(6,8),rows(3,6,2,5),mirror(rows(5,8,0,1)),rows(8,8).concat(rows(4,5,1,6))],
  box:[rows(7,8),mirror(rows(6,8,0,1)),rows(8,8),mirror([[1,4],[2,5],[3,6],[1,7],[0,5]])],
  chain:[rows(4,4,1,6),mirror([[1,2],[2,3],[1,4],[2,5],[1,6]]),rows(6,6)]
 }[kind])
 let features=[]
 if(n>=6&&n<11)features=['ice']
 else if(n>=11&&n<16)features=[n===11||r()<.6?'box':'ice']
 else if(n>=16&&n<21)features=[n===16||r()<.55?'chain':pick(['ice','box'])]
 else if(n>=21){
  features=[n===21?'cookie':pick(['ice','box','chain','cookie'])]
  if(n>25&&r()<.55){const second=pick(['ice','box','chain']);if(!features.includes(second))features.push(second)}
 }
 const deep=n>18&&r()<.45?2:1
 for(const f of features){
  if(f==='ice')put(L.ice,layout('ice'),deep)
  if(f==='box')put(L.box,layout('box'),deep)
  if(f==='chain')put(L.chain,layout('chain'),1)
  if(f==='cookie')L.cookies=n<35?2:3
 }
 // una celda no puede tener caja y cadena a la vez
 L.chain=L.chain.filter(c=>!L.box.some(b=>b[0]===c[0]))
 if(L.ice.length)L.goals.push({type:'ice',n:L.ice.reduce((s,c)=>s+c[1],0)})
 if(L.box.length)L.goals.push({type:'box',n:L.box.reduce((s,c)=>s+c[1],0)})
 if(L.chain.length)L.goals.push({type:'chain',n:L.chain.length})
 if(L.cookies)L.goals.push({type:'cookie',n:L.cookies})
 if(L.goals.length<2){
  const order=[0,1,2,3,4].slice(0,colors).sort(()=>r()-.5)
  const many=L.goals.length?1:(n<3?1:2)
  for(let i=0;i<many;i++)L.goals.push({type:'color',c:order[i],n:Math.min(48,(n<6?30:22)+Math.floor(n*.5)+(i?0:4))})
 }
 L.moves=MOVES[n-1]||24
 return L
}

// ---------- Partida ----------
class Game{
 constructor(spec,seed){
  this.spec=spec;this.W=8;this.H=9
  this.rand=rng(seed===undefined?Math.random()*2**32:seed)
  const mask=MASKS[spec.shape].join('')
  const N=this.W*this.H
  this.hole=Array.from({length:N},(_,i)=>mask[i]!=='1')
  this.ice=Array(N).fill(0);this.box=Array(N).fill(0);this.chain=Array(N).fill(0)
  spec.ice.forEach(([i,l])=>this.ice[i]=l)
  spec.box.forEach(([i,l])=>this.box[i]=l)
  spec.chain.forEach(([i,l])=>this.chain[i]=l)
  this.cells=Array(N).fill(null)
  this.nextId=1;this.moves=spec.moves;this.used=0;this.score=0;this.cascade=0
  this.goals=spec.goals.map(g=>({...g,left:g.n}))
  this.cookiesToDrop=spec.cookies
  this.events=[]
  for(let i=0;i<N;i++){
   if(this.hole[i]||this.box[i])continue
   let c,tries=0
   do{c=Math.floor(this.rand()*spec.colors)}while(tries++<30&&this.makesMatch(i,c))
   this.cells[i]=this.piece(c)
  }
  this.dropCookie()
  if(!this.findMoves().length)this.shuffle()
  this.events=[]
 }
 piece(c,s){return{id:this.nextId++,c,s:s||null}}
 x(i){return i%this.W}
 y(i){return i/this.W|0}
 at(x,y){return x<0||y<0||x>=this.W||y>=this.H?-1:y*this.W+x}
 colorAt(i){const p=i<0?null:this.cells[i];return p&&!p.s&&!p.cookie?p.c:-1}
 makesMatch(i,c){
  const x=this.x(i),y=this.y(i),is=(dx,dy)=>this.colorAt(this.at(x+dx,y+dy))===c
  return(is(-1,0)&&is(-2,0))||(is(0,-1)&&is(0,-2))||(is(-1,0)&&is(0,-1)&&is(-1,-1))
 }
 done(){return this.goals.every(g=>g.left<=0)}
 count(type,c,n=1){
  for(const g of this.goals)if(g.type===type&&(type!=='color'||g.c===c))g.left=Math.max(0,g.left-n)
 }
 dropCookie(){
  if(this.cookiesToDrop<=0)return
  const onBoard=this.cells.filter(p=>p&&p.cookie).length
  if(onBoard>=1&&this.used%5)return
  const tops=[]
  for(let x=0;x<this.W;x++){
   for(let y=0;y<this.H;y++){
    const i=this.at(x,y)
    if(this.hole[i])continue
    // solo en columnas sin cajas, para que la galleta pueda llegar abajo
    let clear=true
    for(let k=y;k<this.H;k++)if(this.box[this.at(x,k)])clear=false
    if(clear&&this.cells[i]&&!this.cells[i].s&&!this.cells[i].cookie&&!this.chain[i])tops.push(i)
    break
   }
  }
  if(!tops.length)return
  const i=tops[Math.floor(this.rand()*tops.length)]
  this.cells[i]={id:this.nextId++,c:-1,s:null,cookie:true}
  this.cookiesToDrop--
 }

 // ---- búsqueda de combinaciones ----
 findGroups(){
  const sets=[]
  const scan=(dx,dy,dir)=>{
   for(let y=0;y<this.H;y++)for(let x=0;x<this.W;x++){
    const c=this.colorAt(this.at(x,y))
    if(c<0||this.colorAt(this.at(x-dx,y-dy))===c)continue
    const cells=[this.at(x,y)]
    let k=1
    while(this.colorAt(this.at(x+dx*k,y+dy*k))===c){cells.push(this.at(x+dx*k,y+dy*k));k++}
    if(cells.length>=3)sets.push({c,cells,dir,len:cells.length})
   }
  }
  scan(1,0,'h');scan(0,1,'v')
  for(let y=0;y<this.H-1;y++)for(let x=0;x<this.W-1;x++){
   const q=[this.at(x,y),this.at(x+1,y),this.at(x,y+1),this.at(x+1,y+1)]
   const c=this.colorAt(q[0])
   if(c>=0&&q.every(i=>this.colorAt(i)===c))sets.push({c,cells:q,dir:'q',len:4})
  }
  const groups=[]
  for(const s of sets){
   const touching=groups.filter(g=>g.c===s.c&&s.cells.some(i=>g.cells.has(i)))
   const g={c:s.c,cells:new Set(s.cells),sets:[s]}
   for(const t of touching){t.cells.forEach(i=>g.cells.add(i));g.sets.push(...t.sets);groups.splice(groups.indexOf(t),1)}
   groups.push(g)
  }
  return groups
 }
 specialFor(g){
  const has=d=>g.sets.filter(s=>s.dir===d)
  if(g.sets.some(s=>s.dir!=='q'&&s.len>=5))return'ball'
  if(has('h').length&&has('v').length)return'bomb'
  const four=g.sets.find(s=>s.dir!=='q'&&s.len===4)
  if(four)return four.dir==='h'?'v':'h'
  if(has('q').length)return'prop'
  return null
 }

 // ---- daño ----
 hit(i,ctx){
  if(i<0||this.hole[i]||ctx.hit.has(i))return
  ctx.hit.add(i)
  if(this.box[i]){this.box[i]--;this.count('box');this.events.push({t:'box',i});return}
  const p=this.cells[i]
  if(this.ice[i]&&!(p&&p.cookie)){this.ice[i]--;this.count('ice');this.events.push({t:'ice',i})}
  if(!p||p.cookie)return
  if(this.chain[i]){this.chain[i]=0;this.count('chain');this.events.push({t:'chain',i});return}
  if(p.s){ctx.queue.push({i,s:p.s});this.cells[i]=null;this.events.push({t:'pop',i,p});return}
  this.cells[i]=null;this.count('color',p.c);this.score+=10*this.cascade
  this.events.push({t:'pop',i,p})
 }
 area(i,r,ctx){
  const x=this.x(i),y=this.y(i)
  for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)this.hit(this.at(x+dx,y+dy),ctx)
 }
 line(i,dir,ctx){
  if(i<0)return
  this.events.push({t:'line',i,dir})
  const n=dir==='h'?this.W:this.H
  for(let k=0;k<n;k++)this.hit(dir==='h'?this.at(k,this.y(i)):this.at(this.x(i),k),ctx)
 }
 bestColor(){
  const n=Array(this.spec.colors).fill(0)
  this.cells.forEach((p,i)=>{if(p&&!p.s&&!p.cookie&&!this.chain[i])n[p.c]++})
  const goal=this.goals.find(g=>g.type==='color'&&g.left>0&&n[g.c]>2)
  return goal?goal.c:n.indexOf(Math.max(...n))
 }
 target(ctx){
  const wants=type=>this.goals.some(g=>g.type===type&&g.left>0)
  const score=i=>{
   if(this.hole[i]||ctx.hit.has(i))return 0
   const p=this.cells[i]
   if(this.box[i])return 9
   if(this.chain[i])return 8
   if(this.ice[i])return 7
   if(wants('cookie')&&p&&!p.cookie&&this.cells[i-this.W]&&this.cells[i-this.W].cookie)return 9
   if(p&&!p.s&&!p.cookie&&this.goals.some(g=>g.type==='color'&&g.left>0&&g.c===p.c))return 6
   return p&&!p.cookie?1:0
  }
  let best=0,list=[]
  for(let i=0;i<this.cells.length;i++){const s=score(i);if(s>best){best=s;list=[i]}else if(s&&s===best)list.push(i)}
  return list.length?list[Math.floor(this.rand()*list.length)]:-1
 }
 fire(job,ctx){
  const{i,s}=job
  if(s==='h'||s==='v')this.line(i,s,ctx)
  else if(s==='bomb'){this.events.push({t:'boom',i,r:job.r||2});this.area(i,job.r||2,ctx)}
  else if(s==='ball'){
   const c=job.color===undefined?this.bestColor():job.color
   const list=[]
   this.cells.forEach((p,k)=>{if(p&&!p.s&&!p.cookie&&p.c===c)list.push(k)})
   this.events.push({t:'beam',i,list});list.forEach(k=>this.hit(k,ctx))
  }else if(s==='prop'){
   const x=this.x(i),y=this.y(i)
   ;[[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>this.hit(this.at(x+dx,y+dy),ctx))
   const to=this.target(ctx)
   if(to<0)return
   this.events.push({t:'fly',i,to,carry:job.carry||null})
   if(job.carry==='bomb')this.area(to,2,ctx)
   else if(job.carry==='h'||job.carry==='v')this.line(to,job.carry,ctx)
   else this.hit(to,ctx)
  }
 }
 ctx(){return{hit:new Set(),queue:[]}}
 drain(ctx){while(ctx.queue.length)this.fire(ctx.queue.shift(),ctx)}

 // ---- gravedad ----
 movable(i){const p=this.cells[i];return!!p&&!this.chain[i]}
 above(i){let k=i-this.W;while(k>=0&&this.hole[k])k-=this.W;return k}
 fall(){
  let changed=true
  const drop=Array(this.W).fill(0)
  while(changed){
   changed=false
   for(let i=this.cells.length-1;i>=0;i--){
    if(this.hole[i]||this.box[i]||this.cells[i])continue
    const up=this.above(i)
    if(up<0){
     const p=this.piece(Math.floor(this.rand()*this.spec.colors))
     this.cells[i]=p;this.events.push({t:'new',id:p.id,col:this.x(i),order:drop[this.x(i)]++});changed=true
    }else if(this.movable(up)){this.cells[i]=this.cells[up];this.cells[up]=null;changed=true}
   }
   if(changed)continue
   // huecos tapados por cajas o cadenas: las piezas resbalan en diagonal
   for(let i=this.cells.length-1;i>=0&&!changed;i--){
    if(this.hole[i]||this.box[i]||this.cells[i])continue
    const up=this.above(i)
    if(up>=0&&(this.box[up]||this.chain[up]||!this.cells[up])){
     for(const dx of[-1,1]){
      const d=this.at(this.x(i)+dx,this.y(i)-1)
      if(d>=0&&!this.hole[d]&&this.movable(d)){this.cells[i]=this.cells[d];this.cells[d]=null;changed=true;break}
     }
    }
   }
  }
 }
 collectCookies(){
  let got=false
  for(let x=0;x<this.W;x++){
   for(let y=this.H-1;y>=0;y--){
    const i=this.at(x,y)
    if(this.hole[i])continue
    const p=this.cells[i]
    if(p&&p.cookie){this.cells[i]=null;this.count('cookie');this.events.push({t:'cookie',i,p});got=true}
    break
   }
  }
  return got
 }
 flush(){const e=this.events;this.events=[];return e}

 // Resuelve explosiones, caídas y cascadas. Entrega un paso por cada tanda para animarlo.
 *settle(swapped){
  for(let guard=0;guard<80;guard++){
   const groups=this.findGroups()
   if(groups.length){
    this.cascade++
    const ctx=this.ctx(),born=[]
    const near=new Set()
    for(const g of groups){
     const s=this.specialFor(g)
     const spot=s?((swapped||[]).find(i=>g.cells.has(i)&&!this.chain[i])??[...g.cells].find(i=>!this.chain[i])):undefined
     g.cells.forEach(i=>{
      const x=this.x(i),y=this.y(i)
      ;[[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{const k=this.at(x+dx,y+dy);if(k>=0&&this.box[k])near.add(k)})
      this.hit(i,ctx)
     })
     if(s&&spot!==undefined)born.push([spot,s])
    }
    near.forEach(i=>this.hit(i,ctx))
    this.drain(ctx)
    for(const[i,s]of born)if(!this.cells[i]){this.cells[i]=this.piece(-1,s);this.events.push({t:'born',i,s})}
    swapped=null
    yield{events:this.flush(),cascade:this.cascade}
   }
   this.fall()
   const events=this.flush()
   yield{events,fall:true,cascade:this.cascade}
   if(this.collectCookies()){yield{events:this.flush(),cascade:this.cascade};continue}
   if(!this.findGroups().length)break
  }
 }

 swappable(i){return i>=0&&!this.hole[i]&&!this.box[i]&&!this.chain[i]&&!!this.cells[i]}
 adjacent(a,b){return Math.abs(this.x(a)-this.x(b))+Math.abs(this.y(a)-this.y(b))===1}
 swapRaw(a,b){const t=this.cells[a];this.cells[a]=this.cells[b];this.cells[b]=t}
 isValid(a,b){
  if(!this.swappable(a)||!this.swappable(b)||!this.adjacent(a,b))return false
  if(this.cells[a].s||this.cells[b].s)return true
  this.swapRaw(a,b);const ok=this.findGroups().length>0;this.swapRaw(a,b)
  return ok
 }
 findMoves(){
  const out=[]
  for(let i=0;i<this.cells.length;i++){
   if(!this.swappable(i))continue
   if(this.cells[i].s)out.push([i,i])
   if(this.x(i)<this.W-1&&this.isValid(i,i+1))out.push([i,i+1])
   if(this.y(i)<this.H-1&&this.isValid(i,i+this.W))out.push([i,i+this.W])
  }
  return out
 }
 shuffle(){
  const spots=this.cells.map((p,i)=>p&&!p.s&&!p.cookie&&!this.chain[i]?i:-1).filter(i=>i>=0)
  for(let t=0;t<60;t++){
   for(let j=spots.length-1;j>0;j--){const k=Math.floor(this.rand()*(j+1));this.swapRaw(spots[j],spots[k])}
   if(!this.findGroups().length&&this.findMoves().length)return true
  }
  // sin salida posible: se regala un cohete
  if(spots.length)this.cells[spots[0]]=this.piece(-1,'h')
  return false
 }
 *endTurn(){
  this.used++
  this.dropCookie()
  if(!this.done()&&!this.findMoves().length){this.shuffle();yield{events:[{t:'shuffle'}],fall:true}}
 }

 // Jugada: a===b activa una pieza especial con un toque.
 *move(a,b){
  this.cascade=0
  const tap=a===b
  if(tap){if(!this.swappable(a)||!this.cells[a].s)return false}
  else if(!this.isValid(a,b))return false
  this.moves--
  const ctx=this.ctx()
  if(tap){
   const p=this.cells[a];this.cells[a]=null;this.events.push({t:'pop',i:a,p});ctx.hit.add(a);this.cascade=1
   this.fire({i:a,s:p.s},ctx)
  }else{
   this.swapRaw(a,b)
   yield{events:[],swap:true}
   const pa=this.cells[a],pb=this.cells[b]
   if(pa.s||pb.s){
    this.cascade=1
    this.combo(b,a,pb,pa,ctx)
   }
  }
  this.drain(ctx)
  if(this.events.length)yield{events:this.flush(),cascade:this.cascade}
  yield*this.settle(tap?null:[b,a])
  yield*this.endTurn()
  return true
 }
 // p está en i (la que se arrastró); q en j.
 combo(i,j,p,q,ctx){
  const take=k=>{const x=this.cells[k];this.cells[k]=null;ctx.hit.add(k);this.events.push({t:'pop',i:k,p:x})}
  const rocket=s=>s==='h'||s==='v'
  if(!p.s||!q.s){
   const si=p.s?i:j,sp=p.s?p:q,other=p.s?q:p
   take(si)
   this.fire({i:si,s:sp.s,color:sp.s==='ball'&&!other.cookie?other.c:undefined},ctx)
   return
  }
  take(i);take(j)
  const kinds=[p.s,q.s]
  if(kinds.every(s=>s==='ball')){
   this.events.push({t:'boom',i,r:9})
   for(let k=0;k<this.cells.length;k++)this.hit(k,ctx)
  }else if(kinds.includes('ball')){
   const s=kinds.find(k=>k!=='ball'),c=this.bestColor(),made=[]
   this.cells.forEach((x,k)=>{if(x&&!x.s&&!x.cookie&&!this.chain[k]&&x.c===c)made.push(k)})
   this.events.push({t:'beam',i,list:made})
   for(const k of made){
    this.count('color',c)
    const kind=rocket(s)?(this.rand()<.5?'h':'v'):s
    this.events.push({t:'pop',i:k,p:this.cells[k]});this.cells[k]=null
    if(this.ice[k]){this.ice[k]--;this.count('ice')}
    ctx.hit.add(k);ctx.queue.push({i:k,s:kind})
   }
  }else if(kinds.includes('prop')){
   const other=p.s==='prop'?q.s:p.s
   if(other==='prop')for(let n=0;n<3;n++)ctx.queue.push({i,s:'prop'})
   else ctx.queue.push({i,s:'prop',carry:other})
  }else if(kinds.every(rocket)){
   ctx.hit.delete(i)
   this.line(i,'h',ctx);ctx.hit.delete(i);this.line(i,'v',ctx)
  }else if(kinds.every(s=>s==='bomb')){
   this.events.push({t:'boom',i,r:4});this.area(i,4,ctx)
  }else{
   for(let d=-1;d<=1;d++){
    if(this.y(i)+d>=0&&this.y(i)+d<this.H)this.line(i+d*this.W,'h',ctx)
    if(this.x(i)+d>=0&&this.x(i)+d<this.W)this.line(i+d,'v',ctx)
   }
  }
 }
 // Ayudas: no gastan jugadas.
 canBoost(kind,i){return kind==='shuffle'||(i>=0&&!this.hole[i])}
 *boost(kind,i){
  this.cascade=1
  if(kind==='shuffle'){this.shuffle();yield{events:[{t:'shuffle'}],fall:true}}
  else{
   const ctx=this.ctx()
   if(kind==='hammer'){this.events.push({t:'boom',i,r:0});this.hit(i,ctx)}
   else this.line(i,kind==='arrow'?'h':'v',ctx)
   this.drain(ctx)
   yield{events:this.flush(),cascade:1}
   yield*this.settle()
  }
  if(!this.done()&&!this.findMoves().length){this.shuffle();yield{events:[{t:'shuffle'}],fall:true}}
 }
 // Coloca una pieza especial al azar (regalo de racha o bonus final).
 gift(s){
  const spots=this.cells.map((p,i)=>p&&!p.s&&!p.cookie&&!this.chain[i]?i:-1).filter(i=>i>=0)
  if(!spots.length)return-1
  const i=spots[Math.floor(this.rand()*spots.length)]
  this.cells[i]=this.piece(-1,s)
  return i
 }
 // Fiesta final: las jugadas sobrantes se vuelven cohetes.
 *party(){
  const n=Math.min(this.moves,8)
  for(let k=0;k<n;k++){
   const i=this.gift(this.rand()<.5?'h':'v')
   if(i>=0)yield{events:[{t:'born',i,s:this.cells[i].s}],party:true}
  }
  this.moves=0
  for(let round=0;round<12;round++){
   const ctx=this.ctx()
   this.cascade=1
   this.cells.forEach((p,i)=>{if(p&&p.s&&!this.chain[i]){this.cells[i]=null;this.events.push({t:'pop',i,p});ctx.hit.add(i);ctx.queue.push({i,s:p.s})}})
   if(!ctx.queue.length)break
   this.drain(ctx)
   yield{events:this.flush(),cascade:1}
   yield*this.settle()
  }
 }
}
const api={Game,levelSpec,COLORS,MOVES,MASKS,rng}
if(typeof module!=='undefined'&&module.exports)module.exports=api
else root.Motor=api
})(this)
