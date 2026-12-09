(()=>{
'use strict';
// Fundo interativo da HM (9/12/2026): o mato no fundo das secções escuras abana ao vento; o rato/dedo corta-o
// (as aparas saltam) e volta a crescer. Nas secções com grelha, uma luz laranja segue o rato.
if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
const fino=matchMedia('(pointer:fine)').matches;

/* ---------- luz laranja na grelha ---------- */
document.querySelectorAll('.grelha-fundo').forEach(s=>{
  s.addEventListener('pointermove',e=>{const r=s.getBoundingClientRect();s.style.setProperty('--mx',(e.clientX-r.left)+'px');s.style.setProperty('--my',(e.clientY-r.top)+'px');s.classList.add('luz')},{passive:true});
  s.addEventListener('pointerleave',()=>s.classList.remove('luz'));
});

/* ---------- mato vivo ---------- */
const DPR=Math.min(devicePixelRatio||1,1.5);
const VERDES=['#2f3b1d','#3a4824','#46552b','#556634','#62743b'];
const secs=[...document.querySelectorAll('main>section.escuro:not(.hero):not(.sv-hero), .rodape')];
const campos=[];
secs.forEach((sec,si)=>{
  const cv=document.createElement('canvas');cv.className='mato';cv.setAttribute('aria-hidden','true');sec.appendChild(cv);
  const c={sec,cv,ctx:cv.getContext('2d'),w:0,h:0,folhas:[],aparas:[],vis:false,px:-999,py:-999,vx:0,ultimo:0,dica:si===0};
  campos.push(c);medir(c);
  new IntersectionObserver(es=>{c.vis=es[0].isIntersecting;if(c.vis)arranca()},{rootMargin:'100px'}).observe(cv);
  const mexe=(x,y)=>{const r=cv.getBoundingClientRect();const nx=x-r.left,ny=y-r.top;c.vx=nx-c.px;c.px=nx;c.py=ny;c.ultimo=performance.now()};
  sec.addEventListener('pointermove',e=>mexe(e.clientX,e.clientY),{passive:true});
  sec.addEventListener('touchmove',e=>{const t=e.touches[0];if(t)mexe(t.clientX,t.clientY)},{passive:true});
  sec.addEventListener('pointerleave',()=>{c.px=-999});
});
function medir(c){
  const r=c.cv.getBoundingClientRect();c.w=r.width;c.h=r.height;c.cv.width=Math.round(c.w*DPR);c.cv.height=Math.round(c.h*DPR);
  const n=Math.round(c.w/(fino?3.2:4.5));c.folhas=[];
  for(let i=0;i<n;i++){const max=c.h*(.35+Math.random()*.6);c.folhas.push({x:(i+Math.random())*c.w/n,max,h:max*(.6+Math.random()*.4),f:Math.random()*6.28,cor:VERDES[(Math.random()*VERDES.length)|0],l:1+Math.random()*1.6,dob:0,ponta:Math.random()<.07})}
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
  const ativo=performance.now()-c.ultimo<120,rap=Math.min(Math.abs(c.vx),40);
  const vento=Math.sin(t*.7)*.5+Math.sin(t*1.9)*.25;
  g.lineCap='round';
  for(const f of c.folhas){
    const dx=f.x-c.px,perto=Math.abs(dx)<46&&c.py>c.h-f.h-30&&c.py<c.h+20;
    if(perto){f.dob+=(Math.sign(dx||1)*(1-Math.abs(dx)/46)*1.1-f.dob)*.3;
      if(ativo&&rap>3&&f.h>f.max*.25){const corte=f.h*.75;f.h-=corte;
        for(let k=0;k<2;k++)c.aparas.push({x:f.x,y:c.h-f.h,vx:(Math.random()-.5)*3+c.vx*.08,vy:-2-Math.random()*3.5,r:Math.random()*6.28,vr:(Math.random()-.5)*.4,l:3+Math.random()*5,cor:Math.random()<.18?'#FC7200':f.cor,v:1})}}
    else f.dob*=.92;
    if(f.h<f.max)f.h+=(f.max-f.h)*.0035;
    const cur=(Math.sin(t*1.6+f.f+f.x*.012)*.18+vento*.35)*(f.h/c.h)+f.dob;
    const bx=f.x,by=c.h,tx=bx+cur*f.h*.9,ty=by-f.h;
    g.strokeStyle=f.cor;g.lineWidth=f.l;g.beginPath();g.moveTo(bx,by);g.quadraticCurveTo(bx+cur*f.h*.25,by-f.h*.55,tx,ty);g.stroke();
    if(f.ponta&&f.h>f.max*.7){g.fillStyle='rgba(252,114,0,.55)';g.beginPath();g.arc(tx,ty,1.6,0,6.28);g.fill()}
  }
  for(let i=c.aparas.length-1;i>=0;i--){const a=c.aparas[i];a.vy+=.14;a.vx*=.985;a.x+=a.vx;a.y+=a.vy;a.r+=a.vr;a.v-=.012;
    if(a.v<=0||a.y>c.h+10){c.aparas.splice(i,1);continue}
    g.save();g.globalAlpha=a.v;g.translate(a.x,a.y);g.rotate(a.r);g.strokeStyle=a.cor;g.lineWidth=1.6;g.beginPath();g.moveTo(-a.l/2,0);g.lineTo(a.l/2,0);g.stroke();g.restore()}
  if(c.aparas.length>260)c.aparas.splice(0,c.aparas.length-260);
}
})();
