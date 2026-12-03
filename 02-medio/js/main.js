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


/* ===== Plano Médio: carrossel e parallax das gotas ===== */
(function () {
  'use strict';
  document.querySelectorAll('[data-slider]').forEach(function (wrap) {
    var s = wrap.querySelector('.slider');
    wrap.querySelectorAll('[data-dir]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var card = s.firstElementChild; var step = card ? card.getBoundingClientRect().width + 19 : 300;
        s.scrollBy({ left: step * Number(btn.dataset.dir), behavior: 'smooth' });
      });
    });
  });
  var hero = document.querySelector('.hero');
  var drops = document.querySelectorAll('.drop');
  if (hero && drops.length && matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) {
    hero.addEventListener('mousemove', function (e) {
      var r = hero.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      drops.forEach(function (d, i) {
        var k = (i + 1) * 14;
        d.style.translate = (x * k) + 'px ' + (y * k) + 'px';
      });
    });
  }
})();
