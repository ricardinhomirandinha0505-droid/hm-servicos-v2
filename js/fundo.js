(()=>{
'use strict';
// Fundo interativo da HM (9/12/2026): o mato no fundo das secções escuras abana ao vento; o rato/dedo corta-o
// (as aparas saltam) e volta a crescer. Nas secções com grelha, uma luz laranja segue o rato.
if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
const fino=matchMedia('(pointer:fine)').matches&&!/[?&]toque=1/.test(location.search);

/* ---------- luz laranja na grelha ---------- */
document.querySelectorAll('.grelha-fundo').forEach(s=>{
  const lz=document.createElement('div');lz.className='luz-grelha';lz.setAttribute('aria-hidden','true');s.prepend(lz);
  s.addEventListener('pointermove',e=>{const r=s.getBoundingClientRect();s.style.setProperty('--mx',(e.clientX-r.left)+'px');s.style.setProperty('--my',(e.clientY-r.top)+'px');s.classList.add('luz')},{passive:true});
  s.addEventListener('pointerleave',()=>{if(fino)s.classList.remove('luz')});
  if(!fino){let vis=false,t0=0;const anda=t=>{if(!vis)return;if(!t0)t0=t;const k=(t-t0)/1000,w=s.offsetWidth,h=s.offsetHeight;
      s.style.setProperty('--mx',(w*(.5+.38*Math.sin(k*.55)))+'px');s.style.setProperty('--my',(h*(.45+.3*Math.sin(k*.9+1)))+'px');requestAnimationFrame(anda)};
    new IntersectionObserver(es=>{vis=es[0].isIntersecting;s.classList.toggle('luz',vis);if(vis){t0=0;requestAnimationFrame(anda)}},{threshold:.2}).observe(s)}
});

/* ---------- mato vivo ---------- */
const DPR=Math.min(devicePixelRatio||1,1.5);
// o mato nasce no fundo de cada secção e tem a cor da secção seguinte: é a transição entre as duas
const COR={claro:['#f3f1ec','#ebe8e0','#f7f5f1','#e4e1d8'],escuro:['#101010','#151514','#0c0c0c','#1a1a19']};
const secs=[];[].filter(s=>{const n=s.nextElementSibling;return n&&n.tagName==='SECTION'&&(s.classList.contains('claro')!==n.classList.contains('claro'))});
const campos=[];
secs.forEach((sec,si)=>{
  const cv=document.createElement('canvas');cv.className='mato';cv.setAttribute('aria-hidden','true');sec.appendChild(cv);
  const prox=sec.nextElementSibling.classList.contains('claro')?'claro':'escuro';
  const c={sec,cv,cores:COR[prox],base:COR[prox][0],ctx:cv.getContext('2d'),w:0,h:0,folhas:[],aparas:[],vis:false,px:-999,py:-999,vx:0,ultimo:0,dica:si===0};
  campos.push(c);medir(c);
  new IntersectionObserver(es=>{c.vis=es[0].isIntersecting;if(c.vis)arranca()},{rootMargin:'100px'}).observe(cv);
  if(!fino)new IntersectionObserver(es=>{if(es[0].isIntersecting&&!c.passou){c.passou=true;c.roca=performance.now()}if(!es[0].isIntersecting)c.passou=false},{threshold:.9}).observe(cv);
  const mexe=(x,y)=>{const r=cv.getBoundingClientRect();const nx=x-r.left,ny=y-r.top;c.vx=nx-c.px;c.px=nx;c.py=ny;c.ultimo=performance.now()};
  sec.addEventListener('pointermove',e=>mexe(e.clientX,e.clientY),{passive:true});
  sec.addEventListener('touchmove',e=>{const t=e.touches[0];if(t)mexe(t.clientX,t.clientY)},{passive:true});
  sec.addEventListener('pointerleave',()=>{c.px=-999});
});
function medir(c){
  const r=c.cv.getBoundingClientRect();c.w=r.width;c.h=r.height;c.cv.width=Math.round(c.w*DPR);c.cv.height=Math.round(c.h*DPR);
  const n=Math.round(c.w/(fino?2.1:3));c.folhas=[];
  for(let i=0;i<n;i++){const r=Math.random();const max=c.h*(r<.5?.15+Math.random()*.3:r<.85?.35+Math.random()*.35:.65+Math.random()*.33);c.folhas.push({x:(i+Math.random())*c.w/n,max,h:max*(.7+Math.random()*.3),f:Math.random()*6.28,cor:c.cores[(Math.random()*c.cores.length)|0],l:2.2+Math.random()*3.2,dob:0,ponta:false})}
}
addEventListener('resize',()=>campos.forEach(medir));

let corre=false;
function arranca(){if(!corre){corre=true;requestAnimationFrame(passo)}}
function passo(t){
  let algum=false;
  for(const c of campos){if(!c.vis)continue;algum=true;desenha(c,t/1000)}
  if(algum)requestAnimationFrame(passo);else corre=false;
}
function desenha(c,t){
  const g=c.ctx;g.setTransform(DPR,0,0,DPR,0,0);g.clearRect(0,0,c.w,c.h);
  if(c.roca){const k=(performance.now()-c.roca)/2600;if(k>1)c.roca=0;else{const nx=-40+k*(c.w+80);c.vx=nx-c.px;c.px=nx;c.py=c.h*.62;c.ultimo=performance.now()}}
  const ativo=performance.now()-c.ultimo<120,rap=Math.min(Math.abs(c.vx),40);
  const vento=Math.sin(t*.7)*.5+Math.sin(t*1.9)*.25;
  g.lineCap='round';
  for(const f of c.folhas){
    const dx=f.x-c.px,perto=Math.abs(dx)<46&&c.py>c.h-f.h-30&&c.py<c.h+20;
    if(perto){f.dob+=(Math.sign(dx||1)*(1-Math.abs(dx)/46)*1.1-f.dob)*.3;
      if(ativo&&rap>3&&f.h>f.max*.25){const corte=f.h*.75;f.h-=corte;
        for(let k=0;k<2;k++)c.aparas.push({x:f.x,y:c.h-f.h,vx:(Math.random()-.5)*3+c.vx*.08,vy:-2-Math.random()*3.5,r:Math.random()*6.28,vr:(Math.random()-.5)*.4,l:3+Math.random()*5,cor:Math.random()<.25?'#FC7200':f.cor,v:1})}}
    else f.dob*=.92;
    if(f.h<f.max)f.h+=(f.max-f.h)*.0035;
    const cur=(Math.sin(t*1.6+f.f+f.x*.012)*.18+vento*.35)*(f.h/c.h)+f.dob;
    const bx=f.x,by=c.h,tx=bx+cur*f.h*.9,ty=by-f.h;
    g.fillStyle=f.cor;g.beginPath();g.moveTo(bx-f.l,by);g.quadraticCurveTo(bx+cur*f.h*.25-f.l*.5,by-f.h*.55,tx,ty);g.quadraticCurveTo(bx+cur*f.h*.25+f.l*.5,by-f.h*.55,bx+f.l,by);g.closePath();g.fill();
    if(f.ponta&&f.h>f.max*.7){g.fillStyle='rgba(252,114,0,.55)';g.beginPath();g.arc(tx,ty,1.6,0,6.28);g.fill()}
  }
  g.fillStyle=c.base;g.fillRect(0,c.h-10,c.w,10);
  for(let i=c.aparas.length-1;i>=0;i--){const a=c.aparas[i];a.vy+=.14;a.vx*=.985;a.x+=a.vx;a.y+=a.vy;a.r+=a.vr;a.v-=.012;
    if(a.v<=0||a.y>c.h+10){c.aparas.splice(i,1);continue}
    g.save();g.globalAlpha=a.v;g.translate(a.x,a.y);g.rotate(a.r);g.strokeStyle=a.cor;g.lineWidth=1.6;g.beginPath();g.moveTo(-a.l/2,0);g.lineTo(a.l/2,0);g.stroke();g.restore()}
  if(c.aparas.length>260)c.aparas.splice(0,c.aparas.length-260);
}
})();
/* topo em ilha: pílula laranja na secção atual + progresso da página (funciona com e sem movimento reduzido) */
(()=>{const links=[...document.querySelectorAll('.topo-links a')].filter(a=>{const id=(a.getAttribute('href')||'').split('#')[1];return id&&document.getElementById(id)&&!a.getAttribute('href').startsWith('../')});
const nav=document.querySelector('.topo-links'),topo=document.getElementById('topo');if(!nav||!topo)return;
const ind=document.createElement('span');ind.className='topo-ind';nav.prepend(ind);
const prog=document.createElement('span');prog.className='topo-prog';topo.querySelector('.topo-in').appendChild(prog);
const marca=a=>{links.forEach(l=>l.classList.toggle('atual',l===a));if(!a){ind.style.opacity=0;return}ind.style.left=a.offsetLeft+'px';ind.style.width=a.offsetWidth+'px';ind.style.opacity=1};
let pf=0;addEventListener('scroll',()=>{if(pf)return;pf=requestAnimationFrame(()=>{pf=0;const h=document.documentElement.scrollHeight-innerHeight;prog.style.transform=`scaleX(${h>0?scrollY/h:0})`;
  topo.classList.toggle('cheio',scrollY>40);let at=null;for(const a of links){const s=document.getElementById(a.getAttribute('href').split('#')[1]);const r=s.getBoundingClientRect();if(r.top<innerHeight*.45&&r.bottom>innerHeight*.45)at=a}marca(at)})},{passive:true});
addEventListener('resize',()=>marca(links.find(l=>l.classList.contains('atual'))));})();

// camião da HM carregado de troncos: passa em loop na linha de cada transição (9/12, teste)
(function(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const roda=(x)=>`<g class="cam-roda" style="transform-origin:${x}px 70px"><circle class="cam-pneu" cx="${x}" cy="70" r="12" fill="#151515"/><circle cx="${x}" cy="70" r="5.5" fill="#8a8a85"/><path d="M${x-9} 70h18M${x} 61v18" stroke="#555" stroke-width="2"/></g>`;
  const tronco=(x,y,w)=>`<rect x="${x}" y="${y}" width="${w}" height="11" rx="5.5" fill="#6e4a2a"/><rect x="${x+6}" y="${y+3}" width="${w-20}" height="1.6" fill="#5a3b20" opacity=".8"/><ellipse cx="${x+4}" cy="${y+5.5}" rx="4" ry="5.5" fill="#d9b07a"/><circle cx="${x+4}" cy="${y+5.5}" r="1.6" fill="#a87a48"/>`;
  const svg=`<svg viewBox="0 0 270 86" aria-hidden="true">
    <g class="cam-po"><circle cx="8" cy="76" r="6"/><circle cx="-6" cy="72" r="8"/><circle cx="-22" cy="75" r="6"/></g>
    <rect class="cam-ch" x="12" y="56" width="236" height="9" rx="2" fill="#1a1a1a"/>
    <path d="M12 26v30M168 26v30" stroke="#2a2a28" stroke-width="4"/>
    ${tronco(16,45,150)}${tronco(30,34,140)}${tronco(18,23,120)}${tronco(56,12,96)}
    <path d="M168 54 L174 24 L186 16 L190 54Z" fill="#232321"/><path d="M182 18 L150 6" stroke="#232321" stroke-width="5" stroke-linecap="round"/>
    <path d="M192 56V22q0-6 6-6h28q6 0 10 6l12 18v16Z" fill="#FC7200"/>
    <path d="M226 21h4q3 0 5 3l9 13h-18Z" fill="#1d2a33" opacity=".85"/>
    <rect x="198" y="38" width="44" height="3" fill="#101010" opacity=".35"/>
    <text x="203" y="33" font-family="Barlow Condensed,sans-serif" font-weight="800" font-size="11" fill="#101010">HM</text>
    <rect x="246" y="48" width="6" height="6" rx="1" fill="#ffd27a"/>
    ${roda(44)}${roda(72)}${roda(212)}
  </svg>`;
  const linhas=[];
  document.querySelectorAll('main>section.hero, main>section.sv-hero').forEach(s=>linhas.push([s,'fundo']));
  document.querySelectorAll('main>section').forEach(s=>{const p=s.previousElementSibling;if(p&&p.tagName==='SECTION'&&!p.matches('.hero,.sv-hero')&&p.classList.contains('claro')!==s.classList.contains('claro'))linhas.push([s,'topo'])});
  linhas.forEach(([s,onde],i)=>{
    const e=document.createElement('div');e.className='estrada '+onde+(s.classList.contains('claro')&&onde==='topo'||onde==='fundo'?' sobre-claro':' sobre-escuro');
    e.innerHTML='<div class="camiao" style="animation-delay:-'+(i*5.3)+'s">'+svg+'</div>';
    s.appendChild(e);
  });
})();
