(function () {
  const C = window.CONTOS, ps = [...document.querySelectorAll('.p')], prog = document.getElementById('prog'), fixo = document.getElementById('fixo');
  let i = 0, respostas = {};

  // Pixel da Meta
  if (C.pixel) {
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', C.pixel); fbq('track', 'PageView');
  }
  const evento = (nome, dados, meu) => { if (window.fbq) fbq(meu ? 'trackCustom' : 'track', nome, dados || {}); };
  const produto = { content_name: 'Bíblia Infantil', content_type: 'product', content_ids: ['biblia-infantil'], value: C.preco, currency: C.moeda };

  // As imagens só se descarregam quando estão quase a aparecer: poupa dados a quem entra.
  const carregar = p => p && p.querySelectorAll('img[data-src]').forEach(im => { im.src = im.dataset.src; im.removeAttribute('data-src'); });

  function mostrar(n, deVolta) {
    if (n < 0 || n >= ps.length) return;
    ps[i].classList.remove('on'); i = n; ps[i].classList.add('on');
    carregar(ps[i]); carregar(ps[i + 1]);
    prog.style.width = Math.round((i + 1) / ps.length * 100) + '%';
    prog.parentNode.parentNode.style.display = i === ps.length - 1 ? 'none' : '';
    window.scrollTo(0, 0);
    if (!deVolta) { history.pushState({ n }, ''); evento('Quiz', { passo: ps[i].dataset.n }, true); }
    if (ps[i].dataset.n === 'oferta') { if (!deVolta) evento('ViewContent', produto); vigia(); } else fixo.classList.remove('on');
  }

  document.getElementById('app').addEventListener('click', e => {
    const b = e.target.closest('.op'); if (!b) return;
    const nome = ps[i].dataset.n;
    if (b.dataset.r) respostas[nome] = b.dataset.r;
    if (nome === 'pergunta_2') document.getElementById('frase').textContent = 'Menos tempo em ' + b.dataset.t + ', mais tempo com Jesus.';
    if (nome === 'compromisso') document.getElementById('quando').textContent = 'Comece ' + b.dataset.t + ', com a história da Criação.';
    mostrar(i + 1);
  });

  // O botão de voltar do telemóvel anda uma pergunta para trás, em vez de sair do site.
  history.replaceState({ n: 0 }, '');
  window.addEventListener('popstate', e => mostrar(e.state && e.state.n || 0, true));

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
    vendo = new IntersectionObserver(l => { l.forEach(x => v[x.isIntersecting ? 'add' : 'delete'](x.target)); fixo.classList.toggle('on', ps[i].dataset.n === 'oferta' && !v.size); });
    document.querySelectorAll('main [data-pagar]').forEach(a => vendo.observe(a));
  }
  prog.style.width = Math.round(100 / ps.length) + '%';
  addEventListener('load', () => carregar(ps[1]));
})();
