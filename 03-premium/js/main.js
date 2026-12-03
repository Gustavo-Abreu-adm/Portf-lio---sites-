/* Atelier Lumen — interações comuns aos três planos */
(function () {
  'use strict';
  var d = document, b = d.body;

  var header = d.querySelector('.header');
  function stick() { if (header) header.classList.toggle('is-stuck', window.scrollY > 30); }
  stick(); window.addEventListener('scroll', stick, { passive: true });

  var burger = d.querySelector('.burger');
  if (burger) {
    burger.addEventListener('click', function () {
      var open = b.classList.toggle('menu-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    d.querySelectorAll('.nav a').forEach(function (a) {
      a.addEventListener('click', function () { b.classList.remove('menu-open'); burger.setAttribute('aria-expanded', 'false'); });
    });
  }

  var rv = d.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: .14, rootMargin: '0px 0px -40px' });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add('is-in'); }); }

  d.querySelectorAll('.acc__btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var it = btn.closest('.acc__item'), body = it.querySelector('.acc__body');
      var on = it.classList.toggle('is-on');
      body.style.maxHeight = on ? body.scrollHeight + 'px' : null;
      btn.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
  });

  /* Formulário: envio pelo Web3Forms (gratuito). Troque SUA-ACCESS-KEY-AQUI pela chave criada em web3forms.com */
  d.querySelectorAll('form[data-form]').forEach(function (f) {
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var ok = f.querySelector('.form__ok'), err = f.querySelector('.form__err'), btn = f.querySelector('[type=submit]');
      var label = btn ? btn.textContent : '';
      if (err) err.classList.remove('is-on');
      var key = f.querySelector('[name=access_key]');
      if (key && key.value.indexOf('SUA-') === 0) {
        if (ok) { ok.textContent = 'Campos conferidos! Este formulário ainda não envia: falta ligar a chave gratuita do Web3Forms (veja o LEIA-ME).'; ok.classList.add('is-on'); }
        return;
      }
      if (btn) { btn.disabled = true; btn.textContent = 'Enviando...'; }
      fetch('https://api.web3forms.com/submit', { method: 'POST', body: new FormData(f) })
        .then(function (r) { return r.json(); })
        .then(function (data) {
          if (data && data.success) { f.reset(); if (ok) ok.classList.add('is-on'); }
          else if (err) err.classList.add('is-on');
        })
        .catch(function () { if (err) err.classList.add('is-on'); })
        .finally(function () { if (btn) { btn.disabled = false; btn.textContent = label; } });
    });
  });

  d.querySelectorAll('[data-ano]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();


/* ===== Plano Premium: entrada do hero, manifesto, sérum na rolagem, prévias, antes/depois ===== */
(function () {
  'use strict';
  var d = document, w = window;
  var reduce = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = w.matchMedia('(hover: hover) and (pointer: fine)').matches;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function seg(p, a, b) { return clamp((p - a) / (b - a), 0, 1); }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  /* Entrada do hero quando as fontes carregarem */
  function ready() { d.body.classList.add('ready'); }
  if (d.fonts && d.fonts.ready) { d.fonts.ready.then(function () { setTimeout(ready, 80); }); setTimeout(ready, 1600); } else { ready(); }

  /* Brilho dourado que segue o cursor */
  var glow = d.querySelector('.glow');
  if (glow && fine && !reduce) {
    var gx = 0, gy = 0, tx = 0, ty = 0;
    w.addEventListener('mousemove', function (e) { tx = e.clientX; ty = e.clientY; glow.classList.add('is-on'); }, { passive: true });
    (function loop() { gx += (tx - gx) * .08; gy += (ty - gy) * .08; glow.style.transform = 'translate(' + gx + 'px,' + gy + 'px)'; requestAnimationFrame(loop); })();
  }

  /* Botões magnéticos */
  if (fine && !reduce) {
    d.querySelectorAll('.magnetic').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .25) + 'px,' + ((e.clientY - r.top - r.height / 2) * .35) + 'px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
  }

  /* Prévia de foto que segue o cursor na lista de tratamentos */
  var prev = d.querySelector('.preview');
  if (prev && fine) {
    var px = 0, py = 0, qx = 0, qy = 0, ptag = prev.querySelector('.photo');
    d.querySelectorAll('.trow').forEach(function (row) {
      row.addEventListener('mouseenter', function () { prev.classList.add('is-on'); if (ptag) ptag.setAttribute('data-foto', row.dataset.foto || ''); });
      row.addEventListener('mouseleave', function () { prev.classList.remove('is-on'); });
    });
    w.addEventListener('mousemove', function (e) { qx = e.clientX + 150; qy = e.clientY; }, { passive: true });
    (function loop() { px += (qx - px) * .14; py += (qy - py) * .14; prev.style.left = px + 'px'; prev.style.top = py + 'px'; requestAnimationFrame(loop); })();
  }

  /* Comparador antes/depois */
  d.querySelectorAll('.ba input').forEach(function (inp) {
    var box = inp.closest('.ba');
    function set() { box.style.setProperty('--pos', inp.value + '%'); }
    inp.addEventListener('input', set); set();
  });

  /* Carrossel */
  d.querySelectorAll('[data-slider]').forEach(function (wrap) {
    var s = wrap.querySelector('.slider');
    wrap.querySelectorAll('[data-dir]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var c = s.firstElementChild, step = c ? c.getBoundingClientRect().width + 19 : 300;
        s.scrollBy({ left: step * Number(btn.dataset.dir), behavior: 'smooth' });
      });
    });
  });

  /* Manifesto: as palavras acendem conforme a rolagem */
  var man = d.querySelector('.manifest');
  var words = man ? man.querySelectorAll('.mw') : [];

  /* Sérum: cada etapa da animação é ligada à posição da rolagem */
  var serum = d.querySelector('.serum');
  var S = {};
  if (serum) {
    ['b-body', 'b-front', 'b-dropper', 'b-drop', 'b-liquid', 'b-meniscus', 'b-glow', 'b-pipliq'].forEach(function (c) { S[c] = serum.querySelector('.' + c); });
    S.r = serum.querySelectorAll('.b-ripple');
    S.steps = serum.querySelectorAll('.sstep');
    S.num = serum.querySelector('.serum__count b');
    S.bars = serum.querySelectorAll('.serum__bar i');
  }
  var lastStep = -1;

  function drawSerum(p) {
    var tilt = -12 * (1 - ease(seg(p, 0, .14)));
    var body = 'rotate(' + tilt.toFixed(2) + ' 150 360)';
    S['b-body'].setAttribute('transform', body);
    S['b-front'].setAttribute('transform', body);

    var lift = ease(seg(p, .17, .33)), side = ease(seg(p, .33, .45)), back = ease(seg(p, .84, .97));
    var dx = 170 * side * (1 - back), dy = -215 * lift * (1 - back);
    var rot = 6 * side * (1 - back) * (1 - seg(p, .45, .5));
    S['b-dropper'].setAttribute('transform', 'translate(' + dx.toFixed(1) + ' ' + dy.toFixed(1) + ') rotate(' + (tilt * (1 - lift) + rot).toFixed(2) + ' 150 360)');

    var lvl = 288 + 52 * ease(seg(p, .18, .7));
    S['b-liquid'].setAttribute('y', lvl.toFixed(1));
    S['b-meniscus'].setAttribute('cy', lvl.toFixed(1));
    S['b-pipliq'].setAttribute('height', (80 * (1 - seg(p, .5, .56)) + 80 * back).toFixed(1));

    var grow = seg(p, .47, .55), fall = seg(p, .55, .68);
    var y = 177 + 371 * fall * fall, sc = grow * (1 - seg(p, .675, .69));
    S['b-drop'].setAttribute('transform', 'translate(320 ' + y.toFixed(1) + ') scale(' + sc.toFixed(3) + ' ' + (sc * (1 + fall * .35)).toFixed(3) + ')');

    var rip = seg(p, .67, .84);
    S.r.forEach(function (el, i) {
      var t = clamp(rip * 1.25 - i * .25, 0, 1);
      el.setAttribute('rx', (8 + 92 * t).toFixed(1)); el.setAttribute('ry', (1.6 + 15 * t).toFixed(1));
      el.setAttribute('opacity', (t > 0 ? (1 - t) : 0).toFixed(2));
    });

    S['b-glow'].setAttribute('opacity', (.35 + .65 * seg(p, .78, .98)).toFixed(2));

    var step = p < .25 ? 0 : p < .5 ? 1 : p < .78 ? 2 : 3;
    if (step !== lastStep) {
      S.steps.forEach(function (el, i) { el.classList.toggle('is-on', i === step); });
      if (S.num) S.num.textContent = '0' + (step + 1);
      lastStep = step;
    }
    var bounds = [[0, .25], [.25, .5], [.5, .78], [.78, 1]];
    S.bars.forEach(function (b, i) { b.style.setProperty('--f', seg(p, bounds[i][0], bounds[i][1]).toFixed(3)); });
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var vh = w.innerHeight;
      if (serum) {
        var r = serum.getBoundingClientRect();
        drawSerum(clamp(-r.top / (r.height - vh), 0, 1));
      }
      if (words.length) {
        var m = man.getBoundingClientRect();
        var q = clamp((vh * .85 - m.top) / (m.height + vh * .25), 0, 1);
        var lit = Math.floor(q * words.length * 1.05);
        words.forEach(function (el, i) { el.classList.toggle('on', i < lit); });
      }
    });
  }
  w.addEventListener('scroll', onScroll, { passive: true });
  w.addEventListener('resize', onScroll);
  onScroll();
})();
