(function () {
  const C = window.CONTOS, id = x => document.getElementById(x), prog = id('prog'), fixo = id('fixo');
  let atual = 'q1', ocupado = false;

  // Pixel da Meta
  if (C.pixel) {
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq('set', 'autoConfig', false, C.pixel); // sem recolha automática: só vão os eventos escritos aqui
    fbq('init', C.pixel); fbq('track', 'PageView');
  }
  const evento = (nome, dados, meu) => { if (window.fbq) fbq(meu ? 'trackCustom' : 'track', nome, dados || {}); };
  const produto = { content_name: 'Bíblia Infantil', content_type: 'product', content_ids: ['biblia-infantil'], value: C.preco, currency: C.moeda };
  const kz = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' Kz';

  // As imagens só se descarregam quando estão quase a aparecer.
  const carregar = p => p && p.querySelectorAll('img[data-src]').forEach(im => { im.src = im.dataset.src; im.removeAttribute('data-src'); });
  const seguintes = p => [...p.querySelectorAll('[data-ir]')].forEach(b => carregar(id(b.dataset.ir)));

  function mostrar(n, deVolta) {
    const p = id(n); if (!p) return;
    id(atual).classList.remove('on'); p.classList.add('on'); atual = n;
    p.querySelectorAll('.ok').forEach(b => b.classList.remove('ok'));
    carregar(p); seguintes(p);
    prog.style.width = p.dataset.v + '%';
    window.scrollTo(0, 0);
    if (n === 'oferta') { if (!deVolta) evento('ViewContent', produto); vigia(); } else fixo.classList.remove('on');
    if (!deVolta) { history.pushState({ n }, ''); evento('Quiz', { passo: n }, true); }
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
    id('campo').blur(); usarNome(n[0].toUpperCase() + n.slice(1)); mostrar('q2');
  });
  id('campo').addEventListener('input', () => { id('erro').hidden = true; });

  // Tocar na resposta chega: marca-a por um instante e passa à frente.
  id('app').addEventListener('click', e => {
    const b = e.target.closest('[data-ir]'); if (!b || ocupado) return;
    if (b.dataset.f) id('frase').textContent = b.dataset.f;
    const h = id(b.dataset.ir).querySelector('h1[data-t]');
    if (h && nome) h.textContent = comNome(b.dataset.titulo || h.dataset.t);
    ocupado = true; b.classList.add('ok');
    setTimeout(() => { ocupado = false; mostrar(b.dataset.ir); }, 160);
  });

  // O botão de voltar do telemóvel anda uma pergunta para trás, em vez de sair do site.
  history.replaceState({ n: 'q1' }, '');
  addEventListener('popstate', e => mostrar(e.state && e.state.n || 'q1', true));

  // Leva para a Kuenha a origem do anúncio.
  const origem = new URLSearchParams(location.search), botoes = [...document.querySelectorAll('[data-pagar]')];
  function destino(endereco) {
    const u = new URL(endereco); origem.forEach((v, k) => { if (/^(utm_|fbclid|src$)/.test(k)) u.searchParams.set(k, v); });
    botoes.forEach(a => { a.href = u; });
  }
  botoes.forEach(a => a.addEventListener('click', () => evento('InitiateCheckout', Object.assign({ botao: a.dataset.pagar }, produto))));

  // Promoção com hora de acabar. O começo fica guardado no telemóvel: atualizar a página não dá mais tempo.
  const agora = () => Date.now();
  let inicio = agora();
  try { inicio = Number(localStorage.getItem('promocao')) || inicio; localStorage.setItem('promocao', inicio); } catch (e) { /* sem memória no navegador: conta desde agora */ }
  const fim = inicio + C.minutos * 60000;
  function acabou() {
    clearInterval(relogio); document.body.classList.add('acabou');
    id('faixa').innerHTML = '<div style="flex:1;text-align:center">A promoção acabou · Bíblia Infantil ' + kz(C.precoNormal) + '</div>';
    id('preco').textContent = kz(C.precoNormal); produto.value = C.precoNormal;
    botoes.forEach(a => { a.textContent = 'Receber a Bíblia Infantil'; });
    destino(C.pagamentoNormal || C.pagamento);
  }
  function tic() {
    const s = Math.ceil((fim - agora()) / 1000);
    if (s <= 0) return acabou();
    const t = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    id('relogio1').textContent = t; id('relogio2').textContent = t;
  }
  const frase = '<span>Bíblia Infantil em promoção</span><span><s>' + kz(C.precoNormal) + '</s> por ' + kz(C.preco) + '</span><span>O preço volta a subir quando o tempo acabar</span>';
  id('corre').innerHTML = frase + frase;
  id('preco').textContent = kz(C.preco); document.querySelector('.livro s').textContent = kz(C.precoNormal);
  destino(C.pagamento);
  const relogio = setInterval(tic, 1000); tic();

  // Na oferta, o botão acompanha o ecrã sempre que os outros não se veem.
  let vendo;
  function vigia() {
    if (vendo) return; const v = new Set();
    vendo = new IntersectionObserver(l => { l.forEach(x => v[x.isIntersecting ? 'add' : 'delete'](x.target)); fixo.classList.toggle('on', atual === 'oferta' && !v.size); });
    document.querySelectorAll('main [data-pagar]').forEach(a => vendo.observe(a));
  }
  prog.style.width = id('q1').dataset.v + '%';
  addEventListener('load', () => seguintes(id('q1')));
})();
