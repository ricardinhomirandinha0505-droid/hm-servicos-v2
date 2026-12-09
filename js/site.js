(()=>{
'use strict';
// HM Serviços · v3 (9/12/2026): hero em vídeo (loop), carrossel com o reel, antes/depois e pedido em 3 passos → WhatsApp
const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const dl=window.dataLayer=window.dataLayer||[];
let origem='direto';
document.addEventListener('click',e=>{const a=e.target.closest('[data-cta]');if(!a)return;origem=a.dataset.cta;dl.push({event:'cta',cta:origem})});

/* ---------- hero: o terreno a limpar-se, em loop ---------- */
const hv=$('#hero-video'),tlm=matchMedia('(max-width:900px)').matches;
hv.poster=`media/hero-loop-${tlm?'tlm':'pc'}-capa.webp`;
if(!calmo){hv.src=`media/hero-loop-${tlm?'tlm':'pc'}.mp4`;hv.play().catch(()=>{})}

/* ---------- topo e barra fixa (uma medida por fotograma) ---------- */
const topo=$('#topo'),fixo=$('#fixo'),pedido=$('#pedido');let pf=0;
function noScroll(){if(pf)return;pf=requestAnimationFrame(()=>{pf=0;const y=scrollY,vh=innerHeight;
  topo.classList.toggle('cheio',y>40);
  const rp=pedido.getBoundingClientRect();fixo.classList.toggle('ve',y>vh*.8&&!(rp.top<vh&&rp.bottom>0))})}
addEventListener('scroll',noScroll,{passive:true});noScroll();

/* ---------- entradas suaves ---------- */
const alvos=$$('section h2, .cab-sub, .mosaico>*, .servicos li, .passos li, .faq details, .cartao-form');
alvos.forEach(el=>el.classList.add('sobe'));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('ve');io.unobserve(e.target)}}),{rootMargin:'0px 0px -12% 0px'});
alvos.forEach(el=>io.observe(el));
$$('.passos li').forEach((li,i)=>new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){setTimeout(()=>li.classList.add('ve'),i*250);o.disconnect()}},{threshold:.6}).observe(li));

/* ---------- antes e depois (só se existir) ---------- */
const comp=$('#comparar'),cr=$('#comparar-r');
if(comp){
cr.addEventListener('input',()=>comp.style.setProperty('--x',cr.value+'%'));
// anda sozinho como um GIF (vai e vem) enquanto está no ecrã; para de vez quando o cliente lhe toca
let adVis=false,adMao=false,adT0=0;
const adLoop=t=>{if(!adVis||adMao)return;if(!adT0)adT0=t;const k=((t-adT0)/4200)%1,f=k<.5?k*2:2-k*2,e=f*f*(3-2*f),v=8+e*84;cr.value=v;comp.style.setProperty('--x',v+'%');requestAnimationFrame(adLoop)};
['pointerdown','touchstart','keydown'].forEach(ev=>comp.addEventListener(ev,()=>{adMao=true;comp.classList.add('tocado')},{passive:true}));
if(!calmo)new IntersectionObserver(es=>{adVis=es[0].isIntersecting;if(adVis&&!adMao){adT0=0;requestAnimationFrame(adLoop)}},{threshold:.3}).observe(comp);

}

/* ---------- carrossel: o do meio em destaque, os outros em leque ---------- */
const car=$('#car'),cs=$$('.car-c',car),pontos=$('.car-pontos',car),N=cs.length;let at=0;
cs.forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('role','tab');b.setAttribute('aria-label',`Cartão ${i+1}`);b.addEventListener('click',()=>vai(i));pontos.appendChild(b)});
function vai(i){at=(i+N)%N;const w=cs[0].offsetWidth;
  cs.forEach((c,j)=>{let d=j-at;if(d>N/2)d-=N;if(d<-N/2)d+=N;const ad=Math.abs(d);
    c.style.transform=`translateX(${d*w*.78}px) scale(${ad?1-Math.min(ad,3)*.13:1})`;
    c.style.opacity=ad>2?0:ad?(ad>1?.35:.6):1;c.style.zIndex=10-ad;c.classList.toggle('ativo',!ad);
    const v=$('video',c);if(v){if(!ad){v.preload='auto';v.play().catch(()=>{})}else v.pause()}});
  $$('button',pontos).forEach((b,j)=>b.setAttribute('aria-selected',j===at));
  const n=$('#car-n');if(n){n.textContent=String(at+1).padStart(2,'0');$('#car-t').textContent=String(N).padStart(2,'0');$('#car-p').style.width=((at+1)/N*100)+'%'}}
cs.forEach((c,i)=>c.addEventListener('click',()=>{if(i!==at)vai(i)}));
$('.car-seta.ant').addEventListener('click',()=>vai(at-1));
$('.car-seta.seg').addEventListener('click',()=>vai(at+1));
let x0=null;car.addEventListener('pointerdown',e=>x0=e.clientX);
car.addEventListener('pointerup',e=>{if(x0===null)return;const dx=e.clientX-x0;x0=null;if(Math.abs(dx)>40)vai(at+(dx<0?1:-1))});
addEventListener('resize',()=>vai(at));
// o reel só toca quando o carrossel está no ecrã
new IntersectionObserver(es=>{const v=$('video',cs[at]);if(!v)return;es[0].isIntersecting?v.play().catch(()=>{}):v.pause()},{threshold:.3}).observe(car);
vai(0);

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
