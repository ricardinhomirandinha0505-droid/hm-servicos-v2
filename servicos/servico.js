(()=>{
'use strict';
// Páginas de serviço da HM: barra fixa, entradas suaves, vídeos só a tocar quando estão no ecrã, eventos de CTA
const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const dl=window.dataLayer=window.dataLayer||[];
document.addEventListener('click',e=>{const a=e.target.closest('[data-cta]');if(a)dl.push({event:'cta',cta:a.dataset.cta,servico:location.pathname.split('/').filter(Boolean).pop()})});
const fixo=$('#fixo'),pedido=$('#pedido');let pf=0;
addEventListener('scroll',()=>{if(pf)return;pf=requestAnimationFrame(()=>{pf=0;const vh=innerHeight,r=pedido.getBoundingClientRect();fixo.classList.toggle('ve',scrollY>vh*.6&&!(r.top<vh&&r.bottom>0))})},{passive:true});
const alvos=$$('section h2, .cab-sub, .sv-oque-txt p, .sv-reel, .servicos li, .sv-prova figure, .passos li, .faq details, .sv-botao');
alvos.forEach(el=>el.classList.add('sobe'));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('ve');io.unobserve(e.target)}}),{rootMargin:'0px 0px -10% 0px'});
alvos.forEach(el=>io.observe(el));
$$('.passos li').forEach((li,i)=>new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){setTimeout(()=>li.classList.add('ve'),i*250);o.disconnect()}},{threshold:.6}).observe(li));
if(!calmo)$$('video[data-auto]').forEach(v=>new IntersectionObserver(es=>{if(es[0].isIntersecting){v.preload='auto';v.play().catch(()=>{})}else v.pause()},{threshold:.35}).observe(v));
})();
