(function () {
  const C = window.CONTOS, id = x => document.getElementById(x), prog = id('prog'), fixo = id('fixo'), corpo = document.body;
  const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches, espera = ms => new Promise(f => setTimeout(f, ms));
  let atual = 'q1', ocupado = false;

  // Telemóveis mais fracos: o vidro fica sem desfoque e o céu parado, para nada prender.
  if (navigator.deviceMemory && navigator.deviceMemory < 3) corpo.classList.add('leve');
  else { let n = 0, t0; const mede = t => { t0 = t0 || t; if (++n < 50) return requestAnimationFrame(mede); if ((t - t0) / 49 > 30) corpo.classList.add('leve'); }; setTimeout(() => requestAnimationFrame(mede), 1800); }

  // Pixel da Meta
  if (C.pixel) {
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq('set', 'autoConfig', false, C.pixel); // sem recolha automática: só vão os eventos escritos aqui
    fbq('init', C.pixel); fbq('track', 'PageView');
  }
  const evento = (nome, dados, meu) => { if (window.fbq) fbq(meu ? 'trackCustom' : 'track', nome, dados || {}); };
  const produto = { content_name: 'Bíblia Infantil', content_type: 'product', content_ids: ['biblia-infantil'], value: C.preco, currency: C.moeda };
  const kz = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' Kz';

  // O que a pessoa respondeu fica guardado no telemóvel dela durante C.minutos.
  // Se sair e voltar dentro desse tempo, continua onde ficou. Depois disso apaga-se e a contagem recomeça.
  const duracao = C.minutos * 60000, agora = () => Date.now();
  let guardado = { inicio: agora() };
  try {
    const g = JSON.parse(localStorage.getItem('contos') || 'null');
    if (g && agora() - g.inicio < duracao && g.inicio <= agora()) guardado = g;
    localStorage.removeItem('promocao');
  } catch (e) { /* sem memória no navegador: vale só esta visita */ }
  const guardar = o => { Object.assign(guardado, o); try { localStorage.setItem('contos', JSON.stringify(guardado)); } catch (e) { /* idem */ } };

  // As imagens só se descarregam quando estão quase a aparecer.
  const pronta = im => im.complete && im.naturalWidth ? im.classList.add('ok') : im.addEventListener('load', () => im.classList.add('ok'), { once: true });
  const carregar = p => p && p.querySelectorAll('img[data-src]').forEach(im => { im.src = im.dataset.src; im.removeAttribute('data-src'); pronta(im); });
  const seguintes = p => [...p.querySelectorAll('[data-ir]')].forEach(b => carregar(id(b.dataset.ir)));

  // O título entra palavra a palavra.
  function palavras(h) {
    if (!h || quieto) return;
    const t = h.textContent.split(/\s+/).filter(Boolean); h.textContent = '';
    t.forEach((w, i) => { const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', i); s.textContent = w; h.append(s, i < t.length - 1 ? ' ' : ''); });
  }

  let vez = 0;
  async function mostrar(n, deVolta) {
    const p = id(n), antes = id(atual), minha = ++vez; if (!p) return;
    corpo.classList.toggle('tras', !!deVolta);
    if (antes !== p && !quieto) { antes.classList.add('sai'); await espera(190); if (minha !== vez) return antes.classList.remove('sai'); }
    document.querySelectorAll('.p.on').forEach(x => x.classList.remove('on', 'sai'));
    atual = n; p.querySelectorAll('.r .ok').forEach(b => b.classList.remove('ok'));
    palavras(p.querySelector('h1')); p.classList.add('on');
    carregar(p); seguintes(p);
    prog.style.width = p.dataset.v + '%';
    window.scrollTo(0, 0);
    const folhas = p.querySelector('.folhas'); if (folhas) roda(folhas);
    if (n === 'oferta') { if (!deVolta) evento('ViewContent', produto); vigia(); paginas(true); } else { fixo.classList.remove('on'); paginas(false); }
    guardar({ n });
    if (!deVolta) { history.pushState({ n }, ''); evento('Quiz', { passo: n }, true); }
  }

  // Antes da oferta: a roda enche com as imagens do livro a chegar. Não espera mais de 6 segundos.
  async function abrirLivro() {
    const a = id('anel'), imgs = [...id('oferta').querySelectorAll('img')];
    carregar(id('oferta'));
    id('anelT').textContent = nome ? nome + ', estamos a abrir a Bíblia Infantil' : 'A abrir a Bíblia Infantil';
    a.className = 'anel on'; const t0 = agora(), minimo = quieto ? 0 : 1500;
    for (;;) {
      const t = agora() - t0, k = Math.min(imgs.filter(i => i.complete).length / imgs.length, minimo ? t / minimo : 1);
      a.style.setProperty('--k', k); id('anelN').textContent = Math.round(k * 100) + '%';
      if (k >= 1 || t > 6000) break; await espera(40);
    }
    await espera(quieto ? 0 : 260); a.classList.add('fim'); setTimeout(() => { a.className = 'anel'; }, 340);
  }

  // O nome fica só no telemóvel da pessoa. Não vai para o pixel nem para a Kuenha.
  let nome = '';
  document.querySelectorAll('h1').forEach(h => { h.dataset.sem = h.textContent; });
  const comNome = t => t.replace('{nome}', nome);
  function usarNome(n) {
    nome = n; document.querySelectorAll('h1[data-t]').forEach(h => { h.textContent = nome ? comNome(h.dataset.t) : h.dataset.sem; });
  }
  id('nome').addEventListener('submit', e => {
    e.preventDefault();
    const n = (id('campo').value.trim().match(/^[\p{L}'’-]{2,}/u) || [''])[0].slice(0, 18);
    id('erro').hidden = !!n;
    if (!n) return id('campo').focus();
    id('campo').blur(); usarNome(n[0].toUpperCase() + n.slice(1)); guardar({ nome }); mostrar('q2');
  });
  id('campo').addEventListener('input', () => { id('erro').hidden = true; });

  // Tocar na resposta chega: marca-a por um instante e passa à frente.
  document.querySelectorAll('[data-ir]').forEach(b => b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 20 20" aria-hidden="true"><path pathLength="1" d="M4 10.5l4 4 8-9"/></svg>'));
  id('app').addEventListener('click', async e => {
    const b = e.target.closest('[data-ir]'); if (!b || ocupado) return;
    if (b.dataset.f) { id('frase').textContent = b.dataset.f; guardar({ f: b.dataset.f }); }
    const h = id(b.dataset.ir).querySelector('h1[data-t]');
    if (h && nome) h.textContent = comNome(b.dataset.titulo || h.dataset.t);
    ocupado = true; b.classList.add('ok'); id('volta').hidden = true;
    await espera(quieto ? 120 : 300);
    if (b.dataset.ir === 'oferta') { id(atual).classList.add('sai'); await espera(150); await abrirLivro(); }
    ocupado = false; mostrar(b.dataset.ir);
  });

  // O botão de voltar do telemóvel anda uma pergunta para trás, em vez de sair do site.
  history.replaceState({ n: 'q1' }, '');
  addEventListener('popstate', e => { if (!ocupado) mostrar(e.state && e.state.n || 'q1', true); });

  // Leva para a Kuenha a origem do anúncio.
  const origem = new URLSearchParams(location.search), botoes = [...document.querySelectorAll('[data-pagar]')];
  const u = new URL(C.pagamento); origem.forEach((v, k) => { if (/^(utm_|fbclid|src$)/.test(k)) u.searchParams.set(k, v); });
  botoes.forEach(a => { a.href = u; a.addEventListener('click', () => evento('InitiateCheckout', Object.assign({ botao: a.dataset.pagar }, produto))); });

  // Contagem: quando chega ao fim, recomeça.
  const relogios = [id('relogio1'), id('relogio2')];
  relogios.forEach(r => { r.innerHTML = [...'45:00'].map(c => '<span>' + c + '</span>').join(''); });
  function tic() {
    if (agora() - guardado.inicio >= duracao) guardar({ inicio: agora() });
    const s = Math.ceil((guardado.inicio + duracao - agora()) / 1000), t = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    relogios.forEach(r => [...r.children].forEach((x, i) => { if (x.textContent === t[i]) return; x.textContent = t[i]; x.classList.remove('muda'); void x.offsetWidth; x.classList.add('muda'); }));
  }
  const frase = '<span>Bíblia Infantil em promoção</span><span><s>' + kz(C.precoNormal) + '</s> por ' + kz(C.preco) + '</span><span>Um só pagamento</span><span>40 histórias para ler no telemóvel</span><span>As suas respostas ficam guardadas</span>';
  id('corre').innerHTML = frase + frase; id('preco').textContent = kz(C.preco); id('antes').textContent = kz(C.precoNormal);
  setInterval(tic, 1000); tic();

  // Páginas do livro: a do meio fica de frente, as outras viram-se um pouco.
  function roda(f) {
    if (f.dataset.anda || quieto) return; f.dataset.anda = 1; let pedido = 0;
    const mexe = () => { pedido = 0; const m = f.getBoundingClientRect().left + f.clientWidth / 2; [...f.children].forEach(s => { const w = s.offsetWidth, x = Math.max(-1.2, Math.min(1.2, (s.offsetLeft - f.scrollLeft + f.getBoundingClientRect().left - f.offsetLeft + w / 2 - m) / w)); s.style.setProperty('--x', x.toFixed(3)); s.style.setProperty('--a', Math.abs(x).toFixed(3)); }); };
    const quer = () => { pedido = pedido || requestAnimationFrame(mexe); };
    f.addEventListener('scroll', quer, { passive: true }); addEventListener('resize', quer); mexe();
    setTimeout(() => { if (f.scrollLeft < 5) f.scrollTo({ left: f.children[1].offsetLeft - f.children[0].offsetLeft, behavior: 'smooth' }); }, 1300);
  }

  // O telemóvel da oferta folheia o livro sozinho.
  let vira, pagina = 0;
  function paginas(liga) {
    clearInterval(vira); if (!liga || quieto) return;
    const l = [...id('ecra').children];
    vira = setInterval(() => {
      const antes = l[pagina]; pagina = (pagina + 1) % l.length; const nova = l[pagina];
      if (!nova.complete || !nova.naturalWidth) { pagina = l.indexOf(antes); return; }
      l.forEach(x => { if (x !== antes) { x.style.transition = 'none'; x.classList.remove('foi', 'on'); } }); void nova.offsetWidth; l.forEach(x => { x.style.transition = ''; });
      antes.classList.replace('on', 'foi'); nova.classList.add('on');
    }, 2600);
  }

  // Na oferta, o botão acompanha o ecrã sempre que os outros não se veem, e cada parte aparece quando se chega a ela.
  let vendo;
  function vigia() {
    if (vendo) return; const v = new Set();
    vendo = new IntersectionObserver(l => { l.forEach(x => v[x.isIntersecting ? 'add' : 'delete'](x.target)); fixo.classList.toggle('on', atual === 'oferta' && !v.size); });
    document.querySelectorAll('main [data-pagar]').forEach(a => vendo.observe(a));
    if (quieto) return;
    id('oferta').classList.add('mexe');
    const chega = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { x.target.classList.add('ver'); chega.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' });
    id('oferta').querySelectorAll('section').forEach(s => chega.observe(s));
  }

  // Abertura: a linha enche com o que o site precisa mesmo (letras e fundo). Nunca passa de 4 segundos.
  async function abrir() {
    const a = id('abre'), t0 = agora(), minimo = quieto ? 0 : 1100; let feito = 0;
    const ceu = new Image(); ceu.src = 'assets/ceu.webp';
    const tarefas = [document.fonts ? document.fonts.load('700 20px LF') : 0, document.fonts ? document.fonts.load('400 20px LF') : 0, ceu.decode ? ceu.decode() : 0].map(x => Promise.resolve(x).catch(() => 0).then(() => { feito++; }));
    while ((feito < tarefas.length || agora() - t0 < minimo) && agora() - t0 < 4000) { a.style.setProperty('--k', Math.min((feito + .4) / tarefas.length, .15 + (agora() - t0) / (minimo || 1))); await espera(60); }
    a.style.setProperty('--k', 1); await espera(quieto ? 0 : 280);
    const continua = guardado.n && guardado.n !== 'q1' && id(guardado.n);
    if (guardado.nome) usarNome(guardado.nome);
    if (guardado.f) id('frase').textContent = guardado.f;
    const q1 = id('q1'); q1.classList.remove('on'); void q1.offsetWidth;
    if (continua) { mostrar(guardado.n); id('volta').hidden = false; }
    else { palavras(q1.querySelector('h1')); q1.classList.add('on'); prog.style.width = q1.dataset.v + '%'; }
    a.classList.add('fim'); seguintes(q1);
  }
  id('recomeca').addEventListener('click', () => { id('volta').hidden = true; usarNome(''); id('campo').value = ''; guardado = { inicio: agora() }; mostrar('q1'); });
  abrir();
})();
