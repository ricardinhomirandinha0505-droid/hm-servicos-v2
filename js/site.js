(()=>{
'use strict';
const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
const body=document.body;
const toque=matchMedia('(hover:none)').matches;
let calmo=localStorage.getItem('hm-calmo')==='1';
const dl=window.dataLayer=window.dataLayer||[];
let origem='direto';

/* ---------- reduzir movimento (interruptor do rodapé) ---------- */
const btnCalmo=$('#reduzir');
function aplicaCalmo(){body.classList.toggle('calmo',calmo);btnCalmo.setAttribute('aria-pressed',calmo);btnCalmo.textContent=calmo?'Ligar movimento':'Reduzir movimento'}
btnCalmo.addEventListener('click',()=>{calmo=!calmo;localStorage.setItem('hm-calmo',calmo?'1':'0');aplicaCalmo();location.reload()});
aplicaCalmo();

/* ---------- CTA: origem e evento ---------- */
document.addEventListener('click',e=>{const a=e.target.closest('[data-cta]');if(!a)return;origem=a.dataset.cta;dl.push({event:'cta',cta:origem})});

/* ---------- logótipo ---------- */
let logoTxt='';
const logoPronto=fetch('img/logo-hm.svg').then(r=>r.text()).then(t=>{logoTxt=t.replace(/#1E1E1E/g,'#ffffff')});
function fazLogo(el){el.innerHTML=logoTxt;return el.querySelector('svg')}

/* ---------- hero: o terreno limpa-se com o scroll (o scroll comanda o vídeo, para a frente e para trás) ---------- */
const NF=1000,heroEl=$('#inicio'),hT=$('#hero-tela'),capa=$('.hero-capa');
const vTipo=matchMedia('(max-aspect-ratio:1/1)').matches?'tlm':'pc';
let fQuer=0,tAtual=0,fLigado=false;
if(calmo){capa.src=`media/limpeza/${vTipo}-fim.webp`;const s=capa.parentElement.querySelector('source');if(s)s.srcset='media/limpeza/tlm-fim.webp'}
function desenhaF(){}
function anda(){
  // aproxima-se do ponto pedido pelo scroll com suavidade (sem saltos quando o scroll é brusco)
  const d=hT.duration;
  if(d&&hT.readyState>=2){const alvo=fQuer/(NF-1)*(d-.05);tAtual+=(alvo-tAtual)*.18;
    if(Math.abs(hT.currentTime-tAtual)>.012&&!hT.seeking)hT.currentTime=tAtual}
  requestAnimationFrame(anda);
}
function ligaVideo(){
  if(fLigado||calmo)return;fLigado=true;
  hT.src=`media/limpeza-${vTipo}.mp4`;hT.preload='auto';hT.load();
  hT.play().then(()=>hT.pause()).catch(()=>{}); // o Safari do iPhone só deixa procurar no vídeo depois de um play
  hT.addEventListener('loadeddata',()=>{hT.pause();hT.classList.add('pronta');requestAnimationFrame(anda)},{once:true});
}

/* ---------- abertura: o logótipo forma-se e voa para o topo ---------- */
let aberto=false;
async function abrir(rapido){
  if(aberto)return;aberto=true;
  await logoPronto;
  const palco=$('#logo-palco'),lugar=$('#marca-lugar');
  const svg=fazLogo(palco);
  const ps=$$('path',svg);
  if(calmo){fazLogo(lugar);palco.innerHTML='';body.classList.add('aberto');body.classList.remove('a-abrir');ligaVideo();return}
  if(rapido){ps.forEach(p=>p.animate([{opacity:0},{opacity:1}],{duration:450,fill:'forwards'}));ligaVideo();await new Promise(r=>setTimeout(r,650))}
  else ps.forEach((p,i)=>{const L=p.getTotalLength();const cor=p.getAttribute('fill');p.style.cssText=`fill:${cor};fill-opacity:0;stroke:${cor};stroke-width:3;stroke-dasharray:${L};stroke-dashoffset:${L}`;
    p.animate([{strokeDashoffset:L},{strokeDashoffset:0}],{duration:1100,delay:i*180,easing:'cubic-bezier(.6,0,.2,1)',fill:'forwards'});
    p.animate([{fillOpacity:0},{fillOpacity:1}],{duration:500,delay:900+i*180,fill:'forwards'})});
  if(!rapido){ligaVideo();await new Promise(r=>setTimeout(r,1650))}
  // voo para o lugar no topo (FLIP)
  const a=palco.getBoundingClientRect(),b=lugar.getBoundingClientRect();
  const dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height/2-(a.top+a.height/2),s=b.width/a.width;
  const voo=palco.animate([{transform:'translate(-50%,-50%)'},{transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(${s})`}],{duration:900,easing:'cubic-bezier(.7,0,.2,1)',fill:'forwards'});
  setTimeout(()=>{body.classList.add('aberto');noScroll()},350);
  await voo.finished;
  fazLogo(lugar);palco.innerHTML='';palco.getAnimations().forEach(x=>x.cancel());
  body.classList.remove('a-abrir');
}

/* ---------- o mato: o logótipo corta-se sozinho e as faixas limpam o ecrã ---------- */
const mato=$('#mato'),tela=$('#mato-tela'),ctx=tela.getContext('2d');
let fim=false;
function carrega(src){return new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src})}
function cobre(c,img,W,H){const s=Math.max(W/img.width,H/img.height),w=img.width*s,h=img.height*s;c.drawImage(img,(W-w)/2,(H-h)/2,w,h)}
function acaba(){
  if(fim)return;fim=true;
  mato.classList.add('sai');
  setTimeout(()=>mato.classList.add('fora'),1000);
  abrir(true);
}
async function iniciaMato(){
  if(calmo){mato.classList.add('fora');abrir(false);return}
  $('#mato-saltar').addEventListener('click',acaba);
  const vert=innerHeight>innerWidth;
  const [alto,curto]=await Promise.all([carrega(`img/mato-alto-${vert?'tlm':'pc'}.webp`),carrega(`img/mato-cortado-${vert?'tlm':'pc'}.webp`),logoPronto]);
  if(!alto||!curto||fim){acaba();return}
  const dpr=Math.min(devicePixelRatio||1,2),W=innerWidth,H=innerHeight;
  tela.width=W*dpr;tela.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingQuality='high';
  const mk=()=>{const c=document.createElement('canvas');c.width=W*dpr;c.height=H*dpr;const x=c.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.imageSmoothingQuality='high';return [c,x]};
  const [cA,xA]=mk(),[cM,xM]=mk(),[cC,xC]=mk();
  cobre(xC,curto,W,H);
  // logótipo: mesmo sítio e tamanho do palco do hero, para a passagem ser contínua
  const svgDoc=new DOMParser().parseFromString(logoTxt,'image/svg+xml').documentElement;
  const vb=svgDoc.getAttribute('viewBox').split(/\s+/).map(Number);
  const paths=[...svgDoc.querySelectorAll('path')].map(p=>new Path2D(p.getAttribute('d')));
  const pr=$('#logo-palco').getBoundingClientRect();
  const esc=pr.width/vb[2],ox=pr.left-vb[0]*esc,oy=pr.top-vb[1]*esc;
  const parts=[];
  const faixas=vert?4:5,dirH=!vert;
  const T0=performance.now();
  const tLogo=[200,1150],tFaixas=[1350,2650];
  function frame(){
    if(fim)return;
    const t=performance.now()-T0;
    // máscara do corte
    xM.clearRect(0,0,W,H);
    // 1) o logótipo, cortado ao longo do contorno
    const kl=Math.max(0,Math.min(1,(t-tLogo[0])/(tLogo[1]-tLogo[0])));
    xM.save();xM.setTransform(dpr*esc,0,0,dpr*esc,ox*dpr,oy*dpr);
    paths.forEach((p,i)=>{xM.save();xM.clip(p);xM.lineWidth=60;xM.lineCap='round';xM.setLineDash([kl*6000,6000]);xM.stroke(p);xM.restore();
      if(kl>=1)xM.fill(p)});
    xM.restore();
    // 2) as faixas da máquina, alternadas
    const kf=(t-tFaixas[0])/(tFaixas[1]-tFaixas[0]);
    for(let i=0;i<faixas;i++){
      const ki=Math.max(0,Math.min(1,kf*faixas*.62-i*.62*.62));
      if(ki<=0)continue;
      const e=1-Math.pow(1-ki,2);
      xM.beginPath();
      if(dirH){const h=H/faixas,y=i*h,w=W*1.1*e,x=i%2?W-w:0;xM.roundRect(x-20,y-2,w+40,h+4,h/2)}
      else{const w=W/faixas,x=i*w,h=H*1.1*e,y=i%2?H-h:0;xM.roundRect(x-2,y-20,w+4,h+40,w/2)}
      xM.fill();
      if(ki<1){const fx=dirH?(i%2?W-W*1.1*e:W*1.1*e):i*(W/faixas)+W/faixas/2,fy=dirH?(i+.5)*H/faixas:(i%2?H-H*1.1*e:H*1.1*e);
        for(let n=0;n<4;n++)parts.push({x:fx+(Math.random()-.5)*(dirH?10:W/faixas),y:fy+(Math.random()-.5)*(dirH?H/faixas:10),vx:(Math.random()-.5)*8+(dirH?(i%2?-6:6):0),vy:-Math.random()*7-(dirH?0:(i%2?-4:4)),r:Math.random()*6,l:6+Math.random()*10,a:1,c:Math.random()<.5?'#cdb36a':'#6f8a32'})}
    }
    // mato alto com buracos, e a sombra do mato a cair dentro do corte
    xA.globalCompositeOperation='source-over';xA.clearRect(0,0,W,H);cobre(xA,alto,W,H);
    xA.globalCompositeOperation='destination-out';xA.drawImage(cM,0,0,W,H);
    ctx.clearRect(0,0,W,H);ctx.drawImage(cC,0,0,W,H);
    // faixas de relvado: claro e escuro, como depois de uma máquina
    for(let i=0;i<faixas;i++){if(i%2){ctx.fillStyle='rgba(0,0,0,.07)';dirH?ctx.fillRect(0,i*H/faixas,W,H/faixas):ctx.fillRect(i*W/faixas,0,W/faixas,H)}}
    // o logótipo cortado rente, até à terra: mais escuro que o resto do corte
    if(kl>0){ctx.save();ctx.setTransform(dpr*esc,0,0,dpr*esc,ox*dpr,oy*dpr);ctx.globalAlpha=Math.min(1,kl*1.6)*.55;ctx.fillStyle='#3a2a12';paths.forEach(p=>ctx.fill(p));ctx.restore();ctx.setTransform(dpr,0,0,dpr,0,0)}
    ctx.save();ctx.shadowColor='rgba(18,14,0,.75)';ctx.shadowBlur=18;ctx.shadowOffsetX=4;ctx.shadowOffsetY=9;ctx.drawImage(cA,0,0,W,H);ctx.restore();
    // lascas
    for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.vy+=.5;p.x+=p.vx;p.y+=p.vy;p.r+=.25;p.a-=.03;if(p.a<=0){parts.splice(i,1);continue}
      ctx.save();ctx.globalAlpha=p.a;ctx.translate(p.x,p.y);ctx.rotate(p.r);ctx.strokeStyle=p.c;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-p.l/2,0);ctx.lineTo(p.l/2,0);ctx.stroke();ctx.restore()}
    if(t>tFaixas[1]+250){acaba();return}
    requestAnimationFrame(frame);
  }
  frame();
}
iniciaMato();

/* ---------- topo e menu ---------- */
const menu=$('#menu'),mb=$('#menu-abrir');
mb.addEventListener('click',()=>{const ab=mb.getAttribute('aria-expanded')==='true';
  if(ab){menu.classList.remove('aberto');mb.setAttribute('aria-expanded','false');mb.textContent='Menu';setTimeout(()=>menu.hidden=true,700)}
  else{menu.hidden=false;requestAnimationFrame(()=>menu.classList.add('aberto'));mb.setAttribute('aria-expanded','true');mb.textContent='Fechar'}});
$$('#menu nav a').forEach(a=>a.addEventListener('click',()=>mb.click()));

/* ---------- scroll: hero, subida, altura, fixo ---------- */
const moldura=$('.hero-moldura'),sub=$('.subida'),subFoto=$('.subida-foto'),subPalco=$('.subida-palco'),subPassos=$$('.subida-passos li');
const altImg=$('.altura-foto img'),altura=$('.altura'),fixo=$('#fixo'),pedido=$('#pedido');
function noScroll(){
  const y=scrollY,vh=innerHeight;
  if(!calmo){
    const rh=heroEl.getBoundingClientRect(),kh=Math.max(0,Math.min(1,-rh.top/(rh.height-vh)));
    const kv=Math.max(0,Math.min(1,(kh-.04)/.76));fQuer=Math.round((kv<.5?2*kv*kv:1-Math.pow(-2*kv+2,2)/2)*(NF-1));desenhaF();
    $('.f1').classList.toggle('ve',aberto&&kh<.26);$('.f2').classList.toggle('ve',kh>.34&&kh<.7);
    heroEl.classList.toggle('fim',kh>.78);heroEl.classList.toggle('andou',kh>.02);
    $('.hero-barra').style.setProperty('--k',kh.toFixed(3));
    const k=Math.max(0,Math.min(1,-rh.bottom/vh+1));moldura.style.transform=`scale(${1-k*.12})`;moldura.style.clipPath=`inset(${k*4}% ${k*4}% ${k*4}% ${k*4}% round ${k*14}px)`}
  // subida: do chão ao arborista lá em cima
  const r=sub.getBoundingClientRect(),k=Math.max(0,Math.min(1,-r.top/(r.height-vh)));
  const fh=subFoto.offsetHeight,fw=subFoto.offsetWidth;
  const e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
  const y0=-(fh-vh),y1=Math.min(0,-(0.5*fh-0.42*vh)),yy=y0+(y1-y0)*e;
  subFoto.style.setProperty('--y',yy.toFixed(1)+'px');
  // a corda sobe do chão até ao arborista (no tronco, a 46% da largura e a metade da altura da fotografia)
  const cy=0.5*fh+yy;
  subPalco.style.setProperty('--cx',(innerWidth/2-fw*0.035)+'px');
  subPalco.style.setProperty('--ch',Math.max(0,(vh-cy)*Math.min(1,k*1.25)).toFixed(0)+'px');
  const ip=Math.min(subPassos.length-1,Math.floor(k*subPassos.length*1.02));
  subPassos.forEach((li,i)=>li.classList.toggle('ve',i===ip&&k>0.02));
  const ra=altura.getBoundingClientRect();if(ra.top<vh&&ra.bottom>0&&!calmo)altImg.style.transform=`translateY(${(ra.top/vh)*-8}%) scale(1.08)`;
  const fimHero=heroEl.offsetHeight-vh;
  $('#topo').classList.toggle('cheio',y>fimHero+vh*.6);
  const rp=pedido.getBoundingClientRect();fixo.classList.toggle('ve',aberto&&y>fimHero+vh*.3&&!(rp.top<vh*.7&&rp.bottom>0));
}
addEventListener('scroll',noScroll,{passive:true});addEventListener('resize',noScroll);subFoto.addEventListener('load',noScroll);noScroll();

/* ---------- verbos ---------- */
const lis=$$('.lista-verbos li'),vf=$('#verbo-foto'),vfi=$('img',vf);
if(!toque&&innerWidth>820){
  let mx=0,my=0,cx=0,cy=0;
  lis.forEach(li=>{li.addEventListener('mouseenter',()=>{lis.forEach(o=>o.classList.remove('ativo'));li.classList.add('ativo');vfi.src=li.dataset.foto;vf.classList.add('ve')});
    li.addEventListener('mouseleave',()=>{li.classList.remove('ativo');vf.classList.remove('ve')})});
  addEventListener('mousemove',e=>{mx=e.clientX+170;my=e.clientY});
  (function seg(){cx+=(mx-cx)*.14;cy+=(my-cy)*.14;vf.style.left=cx+'px';vf.style.top=cy+'px';requestAnimationFrame(seg)})();
}else{
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){lis.forEach(o=>o.classList.remove('ativo'));e.target.classList.add('ativo')}}),{rootMargin:'-45% 0px -45% 0px'});
  lis.forEach(l=>io.observe(l));
}

/* ---------- antes e depois ---------- */
const comp=$('#comparar'),cr=$('#comparar-r');
cr.addEventListener('input',()=>comp.style.setProperty('--x',cr.value+'%'));
// mostra que se arrasta: a linha passeia uma vez quando entra no ecrã
new IntersectionObserver((es,o)=>{if(es[0].isIntersecting&&!calmo){o.disconnect();const t0=performance.now();const f=()=>{const k=(performance.now()-t0)/1600;if(k>1)return;const v=50+Math.sin(k*Math.PI*2)*22;cr.value=v;comp.style.setProperty('--x',v+'%');requestAnimationFrame(f)};f()}},{threshold:.6}).observe(comp);

/* ---------- obras: monte de fotografias que se atiram para trás ---------- */
const monte=$('#monte'),cartas=$$('.carta',monte),conta=$('#conta');let ordem=cartas.map((_,i)=>i),vista=1;
function arruma(){ordem.forEach((ci,pos)=>{const c=cartas[ci];c.style.zIndex=cartas.length-pos;const rot=pos===0?0:((ci*37)%9-4)*1.6;c.style.transform=`translate(${pos*6}px,${pos*6}px) rotate(${rot}deg) scale(${1-pos*.025})`;c.style.opacity=pos>4?0:1})}
function atira(dir=1){const ci=ordem.shift();const c=cartas[ci];c.style.transform=`translate(${dir*120}%,-6%) rotate(${dir*24}deg)`;c.style.zIndex=99;
  setTimeout(()=>{ordem.push(ci);arruma()},380);vista=vista%cartas.length+1;conta.textContent=vista}
arruma();
$('#proxima').addEventListener('click',()=>atira(1));
let ag=null;
monte.addEventListener('pointerdown',e=>{const c=cartas[ordem[0]];if(!c.contains(e.target))return;ag={x:e.clientX,y:e.clientY,c,id:e.pointerId};c.classList.add('arrasta');c.setPointerCapture(e.pointerId)});
monte.addEventListener('pointermove',e=>{if(!ag)return;const dx=e.clientX-ag.x;ag.dx=dx;ag.c.style.transform=`translate(${dx}px,${(e.clientY-ag.y)*.3}px) rotate(${dx/14}deg)`});
const solta=()=>{if(!ag)return;ag.c.classList.remove('arrasta');if(Math.abs(ag.dx||0)>90)atira(Math.sign(ag.dx));else arruma();ag=null};
monte.addEventListener('pointerup',solta);monte.addEventListener('pointercancel',solta);

/* ---------- menu: a fotografia muda com um corte ---------- */
const mfotos=$$('.menu-fotos img'),mlinks=$$('.menu-lista a');let mAtual=0;
function mostraFoto(i){if(i===mAtual)return;mfotos[mAtual].classList.remove('on');mfotos[mAtual].classList.add('sai');const ant=mAtual;setTimeout(()=>mfotos[ant].classList.remove('sai'),720);mfotos[i].classList.add('on');mAtual=i;mlinks.forEach((a,j)=>a.classList.toggle('ativo',j===i))}
mlinks.forEach((a,i)=>{a.addEventListener('mouseenter',()=>mostraFoto(i));a.addEventListener('focus',()=>mostraFoto(i))});
mlinks[0].classList.add('ativo');

/* ---------- formulário por passos → WhatsApp ---------- */
const form=$('#form'),etapas=$$('.etapa'),seg=$('#seguinte'),vol=$('#voltar'),erro=$('.form-erro');let e=0;
function mostra(i){etapas.forEach((x,j)=>x.classList.toggle('ativa',j===i));vol.hidden=i===0;seg.textContent=i===etapas.length-1?'Enviar pelo WhatsApp':'Seguinte';erro.textContent=''}
function valida(i){const et=etapas[i];for(const inp of $$('input[required]',et)){if(inp.type==='radio'){if(!$(`input[name="${inp.name}"]:checked`,et))return'Escolha uma opção.'}else if(!inp.value.trim()){inp.focus();return'Preencha este campo.'}}return''}
$$('.opcoes input').forEach(i=>i.addEventListener('change',()=>{setTimeout(()=>{if(e===0){e=1;mostra(1);dl.push({event:'form_passo',passo:2,cta:origem})}},260)}));
vol.addEventListener('click',()=>{e=Math.max(0,e-1);mostra(e)});
form.addEventListener('submit',ev=>{ev.preventDefault();const m=valida(e);if(m){erro.textContent=m;return}
  if(e<etapas.length-1){e++;mostra(e);dl.push({event:'form_passo',passo:e+1,cta:origem});return}
  const d=new FormData(form);
  const txt=`Olá HM, sou ${d.get('nome')}. Queria um orçamento gratuito.\nServiço: ${d.get('servico')}\nLocal: ${d.get('local')}\nTamanho: ${d.get('tamanho')}\nVou mandar fotografias do terreno.`;
  dl.push({event:'lead',cta:origem,servico:d.get('servico')});
  location.href='https://wa.me/351926898369?text='+encodeURIComponent(txt);
});
})();
