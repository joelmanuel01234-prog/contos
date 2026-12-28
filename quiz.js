(function () {
  const C = window.CONTOS, id = x => document.getElementById(x), prog = id('prog'), fixo = id('fixo');
  let atual = 'q1', ocupado = false;

  // Pixel da Meta
  if (C.pixel) {
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', C.pixel); fbq('track', 'PageView');
  }
  const evento = (nome, dados, meu) => { if (window.fbq) fbq(meu ? 'trackCustom' : 'track', nome, dados || {}); };
  const produto = { content_name: 'Bíblia Infantil', content_type: 'product', content_ids: ['biblia-infantil'], value: C.preco, currency: C.moeda };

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

  // Tocar na resposta chega: marca-a por um instante e passa à frente.
  id('app').addEventListener('click', e => {
    const b = e.target.closest('[data-ir]'); if (!b || ocupado) return;
    if (b.dataset.f) id('frase').textContent = b.dataset.f;
    ocupado = true; b.classList.add('ok');
    setTimeout(() => { ocupado = false; mostrar(b.dataset.ir); }, 160);
  });

  // O botão de voltar do telemóvel anda uma pergunta para trás, em vez de sair do site.
  history.replaceState({ n: 'q1' }, '');
  addEventListener('popstate', e => mostrar(e.state && e.state.n || 'q1', true));

  // Leva para a Kuenha a origem do anúncio.
  const origem = new URLSearchParams(location.search);
  document.querySelectorAll('[data-pagar]').forEach(a => {
    const u = new URL(C.pagamento); origem.forEach((v, k) => { if (/^(utm_|fbclid|src$)/.test(k)) u.searchParams.set(k, v); });
    a.href = u; a.addEventListener('click', () => evento('InitiateCheckout', Object.assign({ botao: a.dataset.pagar }, produto)));
  });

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
