// Ossucci Coneglian · site (v2): movimentos elegantes e suaves.
// Tudo respeita "reduzir movimento" do aparelho.
(function () {
  var doc = document.documentElement;
  doc.classList.add('js');
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // ---------- Texto dividido em palavras (títulos) ----------
  function dividir(el, classe, envolver) {
    var i = 0;
    (function andar(no) {
      Array.prototype.slice.call(no.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            var s = document.createElement('span');
            s.className = classe; s.style.setProperty('--i', i++);
            if (envolver) { var dentro = document.createElement('span'); dentro.textContent = p; s.appendChild(dentro); }
            else s.textContent = p;
            frag.appendChild(s);
          });
          no.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') andar(n);
      });
    })(el);
  }
  if (!calmo) {
    $$('h1, h2').forEach(function (h) {
      h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
      dividir(h, 'pal', true);
      h.classList.remove('surge'); h.classList.add('dividir', 'revela');
    });
  }
  var frase = $('.faixa blockquote');
  if (frase && !calmo) { frase.setAttribute('aria-label', frase.textContent.trim()); dividir(frase, 'pal-luz', false); frase.classList.remove('surge'); }

  // ---------- Ícones: preparar o desenho do traço ----------
  $$('.icone path, .icone rect').forEach(function (p) {
    try { p.style.setProperty('--len', Math.ceil(p.getTotalLength() + 2)); } catch (e) {}
  });
  $$('.cartao, .passo').forEach(function (el) { el.classList.add('desenhar'); });

  // ---------- Cortina de entrada ----------
  var cortina = $('#cortina');
  function abrirCortina() {
    if (!cortina) return;
    cortina.classList.add('abre');
    setTimeout(function () { cortina.classList.add('fim'); }, 1400);
    setTimeout(iniciarObservador, 350);
  }
  var jaViu = false;
  try { jaViu = !!sessionStorage.getItem('oc-viu'); sessionStorage.setItem('oc-viu', '1'); } catch (e) {}
  if (calmo || jaViu) { if (cortina) cortina.classList.add('fim'); }

  // ---------- Entrada das seções ----------
  var itens = $$('.surge, .revela, .desenhar, .lista li, .portal');
  var observador;
  function iniciarObservador() {
    if (observador) return;
    if (calmo || !('IntersectionObserver' in window)) { itens.forEach(function (el) { el.classList.add('visto'); }); return; }
    observador = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visto'); observador.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    itens.forEach(function (el) { observador.observe(el); });
  }
  function aoCarregar() {
    if (cortina && !cortina.classList.contains('fim')) setTimeout(abrirCortina, 900);
    else iniciarObservador();
  }
  if (document.readyState === 'complete') aoCarregar(); else window.addEventListener('load', aoCarregar);
  setTimeout(function () { if (cortina && !cortina.classList.contains('abre')) abrirCortina(); iniciarObservador(); }, 3500); // segurança

  // ---------- Topo, progresso, botão flutuante ----------
  var topo = $('#topo'), flutua = $('#flutua'), progresso = $('#progresso');
  var ultimoY = 0;
  function estadoTopo(y) {
    topo.classList.toggle('rolado', y > 30);
    if (!document.body.classList.contains('menu-aberto')) topo.classList.toggle('escondido', y > 600 && y > ultimoY + 2);
    if (y < ultimoY - 2) topo.classList.remove('escondido');
    if (flutua) flutua.classList.toggle('visivel', y > window.innerHeight * 0.7);
    var total = doc.scrollHeight - window.innerHeight;
    progresso.style.transform = 'scaleX(' + (total > 0 ? y / total : 0) + ')';
    ultimoY = y;
  }

  // ---------- Menu do celular ----------
  var botao = $('#menu-botao'), menu = $('#menu');
  function fecharMenu() {
    document.body.classList.remove('menu-aberto');
    botao.setAttribute('aria-expanded', 'false'); botao.setAttribute('aria-label', 'Abrir menu');
  }
  botao.addEventListener('click', function () {
    var aberto = document.body.classList.toggle('menu-aberto');
    botao.setAttribute('aria-expanded', String(aberto)); botao.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
    topo.classList.remove('escondido');
  });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', fecharMenu); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fecharMenu(); });

  // ---------- Menu marca a seção atual ----------
  var links = {};
  $$('a[href^="#"]', menu).forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    var obsSecao = new IntersectionObserver(function (es) {
      es.forEach(function (e) { var a = links[e.target.id]; if (a) a.classList.toggle('ativo', e.isIntersecting); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(links).forEach(function (id) { var s = document.getElementById(id); if (s) obsSecao.observe(s); });
  }

  // ---------- Tudo que depende da rolagem, num só quadro ----------
  var fotos = $$('[data-paralaxe], [data-paralaxe-fundo]');
  var palavrasLuz = $$('.faixa .pal-luz');
  var faixa = $('.faixa');
  var passos = $('#passos'), passosLuz = $('#passos-luz');
  var trilho = $('#correr');
  var posCorrer = 0, velCorrer = 0, yAnterior = window.scrollY;

  function rolagem() {
    var y = window.scrollY, h = window.innerHeight;
    estadoTopo(y);
    if (calmo) return;

    fotos.forEach(function (el) {
      var r = el.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > h) return;
      var p = (r.top + r.height / 2 - h / 2) / h;
      var forca = el.hasAttribute('data-paralaxe-fundo') ? 70 : 40;
      el.style.transform = 'translate3d(0,' + (p * -forca).toFixed(1) + 'px,0)';
    });

    if (faixa && palavrasLuz.length) {
      var rf = faixa.getBoundingClientRect();
      var t = (h * 0.85 - rf.top) / (rf.height * 0.75);            // 0 → 1 enquanto a faixa passa
      var acesas = Math.round(Math.max(0, Math.min(1, t)) * palavrasLuz.length);
      palavrasLuz.forEach(function (w, i) { w.classList.toggle('acesa', i < acesas); });
    }

    if (passos && passosLuz) {
      var rp = passos.getBoundingClientRect();
      var tp = (h * 0.6 - rp.top) / rp.height;
      passosLuz.style.transform = 'scaleY(' + Math.max(0, Math.min(1, tp)).toFixed(3) + ')';
    }
  }
  var pedido = false;
  window.addEventListener('scroll', function () {
    velCorrer += Math.min(40, Math.abs(window.scrollY - yAnterior)) * 0.06;
    yAnterior = window.scrollY;
    if (!pedido) { pedido = true; requestAnimationFrame(function () { pedido = false; rolagem(); }); }
  }, { passive: true });
  window.addEventListener('resize', rolagem);
  rolagem();

  // ---------- Faixa que corre (acelera um pouco quando a pessoa rola) ----------
  if (trilho && !calmo) {
    var meia = 0;
    var medir = function () { meia = trilho.firstElementChild.getBoundingClientRect().width; };
    medir(); window.addEventListener('resize', medir);
    (function correr() {
      velCorrer *= 0.92;
      posCorrer -= 0.45 + velCorrer;
      if (meia && -posCorrer >= meia) posCorrer += meia;
      trilho.style.transform = 'translate3d(' + posCorrer.toFixed(2) + 'px,0,0)';
      requestAnimationFrame(correr);
    })();
  }

  if (calmo || !mouse) return;

  // ---------- Cursor: ponto e anel que segue com atraso ----------
  doc.classList.add('tem-cursor');
  var cursor = $('#cursor'), ponto = $('.cursor-ponto'), anel = $('.cursor-anel');
  var mx = -100, my = -100, ax = -100, ay = -100;
  window.addEventListener('mousemove', function (e) {
    mx = e.clientX; my = e.clientY;
    ponto.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
    cursor.classList.remove('sumiu');
  });
  document.addEventListener('mouseleave', function () { cursor.classList.add('sumiu'); });
  (function seguir() {
    ax += (mx - ax) * 0.16; ay += (my - ay) * 0.16;
    anel.style.transform = 'translate3d(' + ax.toFixed(1) + 'px,' + ay.toFixed(1) + 'px,0)';
    requestAnimationFrame(seguir);
  })();
  $$('a, button, .cartao, .quem-areas li').forEach(function (el) {
    el.addEventListener('mouseenter', function () { cursor.classList.add('sobre'); });
    el.addEventListener('mouseleave', function () { cursor.classList.remove('sobre'); });
  });

  // ---------- Botões com efeito ímã ----------
  $$('.botao').forEach(function (b) {
    b.classList.add('ima');
    b.addEventListener('mousemove', function (e) {
      var r = b.getBoundingClientRect();
      var dx = (e.clientX - r.left - r.width / 2) * 0.22, dy = (e.clientY - r.top - r.height / 2) * 0.32;
      b.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
    });
    b.addEventListener('mouseleave', function () { b.style.transform = ''; });
  });

  // ---------- Cartões: luz que segue o mouse e leve inclinação ----------
  $$('.cartao').forEach(function (c) {
    var luz = document.createElement('span'); luz.className = 'luz'; c.insertBefore(luz, c.firstChild);
    c.addEventListener('mouseenter', function () { if (c.classList.contains('visto')) c.classList.add('pronto'); });
    c.addEventListener('mousemove', function (e) {
      var r = c.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); c.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      c.style.transform = 'perspective(900px) translateY(-8px) rotateX(' + ((0.5 - y) * 5).toFixed(2) + 'deg) rotateY(' + ((x - 0.5) * 6).toFixed(2) + 'deg)';
    });
    c.addEventListener('mouseleave', function () { c.style.transform = ''; });
  });

  // ---------- Foto da abertura acompanha o mouse de leve ----------
  var abertura = $('.abertura-foto');
  if (abertura) {
    window.addEventListener('mousemove', function (e) {
      var x = e.clientX / window.innerWidth - 0.5, y = e.clientY / window.innerHeight - 0.5;
      abertura.style.translate = (x * -14).toFixed(1) + 'px ' + (y * -10).toFixed(1) + 'px';
    });
  }
})();
