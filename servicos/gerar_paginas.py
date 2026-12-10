# Gera uma página por serviço (servicos/<slug>/index.html) a partir de servicos.json. Estrutura da landing SOUZA (Elias).
import json, os, html
from urllib.parse import quote
AQUI = os.path.dirname(os.path.abspath(__file__))
S = json.load(open(os.path.join(AQUI, 'servicos.json'), encoding='utf-8'))
URL = 'https://ricardinhomirandinha0505-droid.github.io/hm-servicos/'
e = html.escape
WA_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-wa"/></svg>'

def wa(txt): return 'https://wa.me/351926898369?text=' + quote(txt)
def btn(txt, msg, cta, cls='btn btn-wa'): return f'<a class="{cls}" href="{wa(msg)}" data-cta="{cta}" target="_blank" rel="noopener">{WA_SVG}{e(txt)}</a>'

def botoes_servicos(atual=None, pref='../'):
    out = []
    for s in S:
        cur = ' aria-current="page"' if s['slug'] == atual else ''
        out.append(f'<a class="sv-botao" href="{pref}{s["slug"]}/"{cur}><img src="{pref}../img/icones/{s["slug"]}.png" alt="" width="72" height="72" loading="lazy"><b>{e(s["curto"])}</b><span class="sv-seta" aria-hidden="true">→</span></a>')
    return '\n        '.join(out)

RODAPE_HTML = open(os.path.join(AQUI, '_rodape.html'), encoding='utf-8').read().replace('{R}', '../../').strip()

def pagina(s):
    sl = s['slug']
    inclui = '\n        '.join(f'<li><span class="n">{i+1:02d}</span><b>{e(t)}</b><p>{e(d)}</p></li>' for i, (t, d) in enumerate(s['inclui']))
    prova = '\n        '.join(f'<figure><img src="../../img/{f}-800.webp" alt="{e(c)}" loading="lazy"><figcaption>{e(c)}</figcaption></figure>' for f, c in s['prova'])
    faq = '\n        '.join(f'<details><summary>{e(q)}</summary><p>{e(a)}</p></details>' for q, a in s['faq'])
    oque = ''.join(f'<p>{e(p)}</p>' for p in s['oque'])
    gopro = ''
    if s.get('gopro'):
        gopro = f'''
  <section id="real" class="escuro grelha-fundo">
    <div class="cab"><div><p class="eti">Filmado pela equipa HM</p><h2>Um abate real, junto a uma casa.</h2></div>
    <p class="cab-sub">Pinheiro entre a casa, o muro e o anexo. O arborista sobe por cordas e a árvore desce por partes. Vídeo acelerado duas vezes.</p></div>
    <div class="real-video"><video src="../../media/abate-real.mp4" poster="../../media/abate-real-capa.webp" muted loop playsinline preload="none" data-auto></video></div>
    {btn('Pedir orçamento para a minha árvore', s['wa'], 'real')}
  </section>'''
    return f'''<!DOCTYPE html>
<html lang="pt-PT">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{e(s['nome'])} | HM Serviços, Alcoentre</title>
<meta name="description" content="{e(s['sub'])}">
<meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="#101010">
<meta property="og:type" content="website">
<meta property="og:url" content="{URL}servicos/{sl}/">
<meta property="og:title" content="{e(s['nome'])} | HM Serviços">
<meta property="og:description" content="{e(s['sub'])}">
<meta property="og:image" content="{URL}img/cartao-partilha.jpg">
<link rel="icon" href="../../img/logo-hm.svg" type="image/svg+xml">
<link rel="preload" href="../../fonts/BarlowCondensed-800.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="../../fonts/fonts.css">
<link rel="stylesheet" href="../../css/site.css?v=20">
<link rel="stylesheet" href="../servico.css?v=3">
</head>
<body class="pg-servico">
<a class="saltar" href="#conteudo">Saltar para o conteúdo</a>
<header id="topo" class="cheio">
  <div class="topo-in">
    <a href="../../" class="marca" aria-label="HM Serviços, início"><img src="../../img/logo-hm-branco.svg" alt="" width="40" height="40"><span>HM Serviços</span></a>
    <nav class="topo-links" aria-label="Menu principal"><a href="../../#servicos">Serviços</a><a href="../../#carrossel">Trabalho</a><a href="#como">Como funciona</a><a href="#perguntas">Perguntas</a></nav>
    <div class="topo-acoes"><a class="topo-tel" href="tel:+351926898369" data-cta="topo-ligar" aria-label="Ligar 926 898 369"><span class="tel-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg></span><span class="topo-tel-n">926 898 369</span></a>{btn('WhatsApp', s['wa'], 'topo-whatsapp', 'btn btn-wa pequeno')}</div>
  </div>
</header>

<main id="conteudo">
  <section class="sv-hero escuro">
    <div class="sv-hero-foto" style="--foco:{s.get('foco','50% 40%')}"><img src="../../img/{s['hero']}.webp" alt="" fetchpriority="high"></div>
    <div class="sv-hero-txt">
      <a class="voltar" href="../../#servicos">← Todos os serviços</a>
      <p class="eti"><img src="../../img/icones/{sl}.png" alt="" width="28" height="28">{e(s['nome'])}</p>
      <h1>{e(s['titulo'][0])}<br><span class="laranja">{e(s['titulo'][1])}</span></h1>
      <p class="hero-sub">{e(s['sub'])}</p>
      <div class="hero-ctas">{btn('Pedir orçamento grátis', s['wa'], 'hero')}<a class="btn btn-linha" href="#oque">O que é?</a></div>
      <p class="hero-nota">Mande fotografias e respondemos com o orçamento.</p>
    </div>
  </section>

  <section id="oque" class="claro sv-oque">
    <div class="sv-oque-txt">
      <p class="eti">O que é</p>
      <h2>O que é {e(' '.join(s['pergunta']).rstrip('?'))}?</h2>
      {oque}
      {btn('Pedir orçamento grátis', s['wa'], 'oque')}
    </div>
    <figure class="sv-reel"><video src="../../media/reel-{sl}.mp4" poster="../../media/reel-{sl}-capa.webp" muted loop playsinline preload="none" data-auto></video><figcaption>Explicado em 15 segundos</figcaption></figure>
  </section>

  <section id="inclui" class="escuro grelha-fundo">
    <p class="eti">O que inclui</p>
    <h2>O que fazemos neste serviço.</h2>
    <ol class="servicos sv-inclui">
        {inclui}
    </ol>
  </section>
{gopro}
  <section id="trabalho" class="claro">
    <div class="cab"><div><p class="eti">Trabalho real</p><h2>O trabalho fala antes de nós.</h2></div><p class="cab-sub">Fotografias de obras feitas pela equipa HM.</p></div>
    <div class="sv-prova">
        {prova}
    </div>
  </section>

  <section id="como" class="escuro grelha-fundo">
    <p class="eti">Como funciona</p>
    <h2>Três passos e está feito.</h2>
    <ol class="passos">
      <li><span class="n">01</span><b>Manda fotografias</b><p>Pelo WhatsApp: duas ou três fotografias e onde fica.</p></li>
      <li><span class="n">02</span><b>Recebe o orçamento</b><p>Gratuito e sem compromisso. Se for preciso, vamos ver ao local.</p></li>
      <li><span class="n">03</span><b>Nós tratamos de tudo</b><p>Fazemos o trabalho e levamos o que sobra.</p></li>
    </ol>
    {btn('Mandar fotografias no WhatsApp', s['wa'] + ' Vou mandar fotografias.', 'como')}
  </section>

  <section id="perguntas" class="claro faq">
    <div><p class="eti">Perguntas</p><h2>O que nos perguntam.</h2><p class="cab-sub">Outra dúvida? Pergunte diretamente.</p>{btn('Perguntar no WhatsApp', s['wa'], 'faq')}</div>
    <div class="faq-lista">
        {faq}
    </div>
  </section>

  <section id="outros" class="escuro">
    <p class="eti">Outros serviços</p>
    <h2>Uma só equipa para o terreno todo.</h2>
    <nav class="sv-botoes" aria-label="Serviços da HM">
        {botoes_servicos(sl)}
    </nav>
  </section>

  <section id="pedido" class="escuro final sv-final">
    <div class="final-txt">
      <p class="eti">Contacto</p>
      <h2>Diga-nos o que precisa, onde e quando.</h2>
      <p>Respondemos pelo WhatsApp, por telefone ou por email.</p>
      <div class="hero-ctas">{btn('Pedir orçamento grátis', s['wa'], 'final')}<a class="btn-ligar" href="tel:+351926898369" data-cta="final-ligar"><span class="tel-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg></span><span class="lig-t"><b>Ligar agora</b><small>926 898 369</small></span></a></div>
    </div>
    <dl class="contactos">
      <div><dt>Telefone</dt><dd><a href="tel:+351926898369" data-cta="final-ligar2">926 898 369</a></dd></div>
      <div><dt>Email</dt><dd><a href="mailto:hmdesmatacoes@hotmail.com" data-cta="final-email">hmdesmatacoes@hotmail.com</a></dd></div>
      <div><dt>Onde estamos</dt><dd>Casais das Boiças, Alcoentre</dd></div>
    </dl>
  </section>
</main>

{RODAPE_HTML}

<div id="fixo" class="fixo">{btn('Orçamento grátis', s['wa'], 'fixo-whatsapp')}<a class="fixo-tel" href="tel:+351926898369" aria-label="Ligar 926 898 369" data-cta="fixo-ligar"><svg viewBox="0 0 24 24"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg></a></div>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="i-wa" viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2s-1 .3-3.4-.7a12 12 0 0 1-4.7-4.1c-.4-.5-1-1.6-1-2.6s.6-1.6.8-1.8.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6a8 8 0 0 0 1.5 1.9 7 7 0 0 0 2.1 1.3c.3.1.4.1.6-.1l.8-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3a2.6 2.6 0 0 1-.1 1.5z"/></symbol></svg>
<script src="../servico.js?v=1" defer></script>
<script src="../../js/fundo.js?v=8" defer></script>
</body>
</html>
'''

for s in S:
    os.makedirs(os.path.join(AQUI, s['slug']), exist_ok=True)
    open(os.path.join(AQUI, s['slug'], 'index.html'), 'w', encoding='utf-8').write(pagina(s))
# bloco de botões para a página principal
open(os.path.join(AQUI, '_botoes-home.html'), 'w', encoding='utf-8').write(botoes_servicos(None, 'servicos/').replace('servicos/../img', 'img'))
print('ok', len(S), 'páginas')
