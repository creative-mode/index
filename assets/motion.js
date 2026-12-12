/* Movimento da Creative Mode, com GSAP.
   Regra: o site está completo sem isto. Quem pede "reduzir movimento" não recebe nada daqui,
   e todo o conteúdo começa visível no CSS (só o título de abertura espera, no máximo 2,5 s).
   Cada animação conta o que fazemos: o título monta-se como um produto, os processos correm,
   os dados crescem e as formas da marca encaixam no lugar. */
(function () {
  var root = document.documentElement;
  if (!window.gsap || !window.ScrollTrigger || !window.SplitText) { root.classList.remove('gs'); return; }
  gsap.registerPlugin(ScrollTrigger, SplitText, window.ScrambleTextPlugin, window.DrawSVGPlugin);

  var mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', function () {
    root.classList.add('gs-on');
    var EASE = 'expo.out';
    var $ = function (s, c) { return (c || document).querySelector(s); };
    var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
    var done = [];

    /* 1. Abertura: o título sobe linha a linha, de dentro de uma máscara, e a palavra em destaque acende no fim */
    var opening = $('.shape-hero');
    var h1 = opening && $('h1', opening);
    if (h1) {
      var em = $('em', h1);
      SplitText.create(h1, {
        type: 'lines', mask: 'lines', autoSplit: true,
        onSplit: function (self) {
          gsap.set(h1, { visibility: 'visible' });
          var tl = gsap.timeline({ defaults: { ease: EASE } });
          tl.from(self.lines, { yPercent: 110, duration: 1.1, stagger: .12 });
          if (em) tl.fromTo(em, { color: '#FFFFFF' }, { color: getComputedStyle(em).color, duration: .8, ease: 'power2.out' }, '-=.45');
          return tl;
        }
      });
      var after = $$('.actions, .hero-copy > p, .crumbs', opening);
      if (after.length) gsap.from(after, { y: 24, autoAlpha: 0, duration: .9, ease: EASE, delay: .55, stagger: .08 });
      done = done.concat(after);

      /* a forma de abertura entra a rodar e depois respira devagar; ao descer, fica para trás */
      var blob = $('.blob-hero', opening);
      if (blob) {
        gsap.from(blob, { scale: .7, rotation: -18, autoAlpha: 0, duration: 1.6, ease: EASE, transformOrigin: '50% 50%' });
        gsap.to(blob, { y: 14, rotation: 3, duration: 5, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.6 });
        gsap.to(blob, { yPercent: 18, ease: 'none', scrollTrigger: { trigger: opening, start: 'top top', end: 'bottom top', scrub: true } });
      }
      var heroArt = $('.hero-cover', opening);
      if (heroArt) art(heroArt, 'flow', 0.35);
    }

    /* 2. Manifesto: as palavras acendem à medida que se lê */
    $$('.scrub').forEach(function (el) {
      SplitText.create(el, {
        type: 'words', autoSplit: true, aria: 'none',
        onSplit: function (self) {
          /* o cinzento de partida ainda tem contraste de 3:1, o mínimo para texto grande */
          return gsap.fromTo(self.words, { color: '#8A8A8A' }, { color: '#0A0A0A', ease: 'none', stagger: .1,
            scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 48%', scrub: .6 } });
        }
      });
    });

    /* 3. A palavra de fundo "serviços" desliza devagar, em sentido contrário ao scroll */
    $$('.backdrop').forEach(function (el) {
      gsap.fromTo(el, { xPercent: 6 }, { xPercent: -10, ease: 'none',
        scrollTrigger: { trigger: el.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    /* 4. Títulos de secção: a mesma máscara da abertura, mais curta */
    $$('main h2').forEach(function (el) {
      if (el.closest('.shape-hero') || el.closest('.faq-grid details')) return;
      SplitText.create(el, {
        type: 'lines', mask: 'lines', autoSplit: true,
        onSplit: function (self) {
          return gsap.from(self.lines, { yPercent: 105, duration: .9, ease: EASE, stagger: .08,
            scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
        }
      });
      done.push(el);
    });

    /* 5. Listas: serviços, clientes, etapas, etiquetas e perguntas entram em fila, como passos de um fluxo */
    [['.svc-rows > li', 0.07], ['.client-list > li', 0.08], ['.steps > li', 0.12], ['.tags > li', 0.05],
     ['.faq-grid details', 0.06], ['.summary-list > div, .summary-list > dt, .summary-list > dd', 0.05]].forEach(function (g) {
      var parents = [];
      $$(g[0]).forEach(function (el) { if (parents.indexOf(el.parentNode) < 0) parents.push(el.parentNode); });
      parents.forEach(function (par) {
        var items = $$(g[0], par).filter(function (el) { return el.parentNode === par; });
        gsap.from(items, { y: 28, autoAlpha: 0, duration: .8, ease: EASE, stagger: g[1],
          scrollTrigger: { trigger: par, start: 'top 85%', once: true } });
        done = done.concat(items);
      });
    });

    /* 6. Números das áreas: a pedra roda para o lugar */
    $$('.pebble-n').forEach(function (el) {
      gsap.from(el, { rotation: -90, scale: .4, autoAlpha: 0, duration: 1, ease: 'back.out(1.8)',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });

    /* 7. Capas dos serviços: cada desenho mostra o serviço a acontecer */
    $$('.cover').forEach(function (cover) {
      var area = cover.closest('.area');
      var kind = { software: 'build', bpm: 'flow', ia: 'grow', design: 'shape' }[area && area.id] || 'build';
      var a = $('.cover-art', cover);
      gsap.from(cover, { clipPath: 'inset(12% 8% 12% 8% round 28px)', duration: 1.2, ease: EASE,
        scrollTrigger: { trigger: cover, start: 'top 85%', once: true } });
      var t = $('.cover-t', cover);
      if (t) gsap.from(t, { y: 30, autoAlpha: 0, duration: 1, ease: EASE, delay: .2, scrollTrigger: { trigger: cover, start: 'top 85%', once: true } });
      if (a) art(a, kind, 0.25, cover);
      done.push(cover);
    });

    /* 8. Contacto: o e-mail decifra-se, como um sistema a responder; a seta da forma entra pela direita */
    $$('.cta-inner .mail').forEach(function (el) {
      if (!window.ScrambleTextPlugin) return;
      var txt = el.textContent;
      ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: function () {
        gsap.to(el, { duration: 1.2, scrambleText: { text: txt, chars: 'lowerCase', revealDelay: .25, speed: .6 } });
      } });
    });
    $$('.blob-cta').forEach(function (el) {
      gsap.fromTo(el, { xPercent: 22, rotation: 8 }, { xPercent: 0, rotation: 0, ease: 'none',
        scrollTrigger: { trigger: el.parentNode, start: 'top bottom', end: 'center center', scrub: true } });
    });

    /* 9. O resto do que estava marcado para aparecer sobe devagar, uma vez */
    $$('.reveal').forEach(function (el) {
      if (done.some(function (d) { return d === el || el.contains(d); })) return;
      gsap.from(el, { y: 32, autoAlpha: 0, duration: 1, ease: EASE, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });

    /* Desenhos SVG. build: as camadas empilham-se; flow: os nós ligam-se e o tracejado corre;
       grow: as barras crescem a partir da linha de base; shape: as formas da marca encaixam. */
    function art(svg, kind, delay, trigger) {
      var parts = $$(':scope > *', svg);
      var dotted = parts.filter(function (p) { return p.getAttribute('stroke-dasharray'); });
      var strokes = parts.filter(function (p) { return p.getAttribute('stroke') && !p.getAttribute('stroke-dasharray'); });
      var fills = parts.filter(function (p) { return !p.getAttribute('stroke'); });
      var st = trigger ? { trigger: trigger, start: 'top 80%', once: true } : null;
      var tl = gsap.timeline({ delay: delay || 0, scrollTrigger: st, defaults: { ease: EASE } });
      if (kind === 'build') {
        tl.from(fills, { y: 50, autoAlpha: 0, duration: .9, stagger: .09 });
        if (strokes.length && window.DrawSVGPlugin) tl.from(strokes, { drawSVG: 0, duration: .8, stagger: .1 }, '-=.4');
      } else if (kind === 'flow') {
        tl.from(fills, { scale: 0, transformOrigin: '50% 50%', duration: .7, ease: 'back.out(2)', stagger: .14 });
      } else if (kind === 'grow') {
        tl.from(fills, { scaleY: 0, transformOrigin: '50% 100%', duration: .8, ease: 'back.out(1.4)', stagger: .1 });
      } else {
        tl.from(fills, { scale: .3, rotation: function (i) { return i % 2 ? 40 : -40; }, autoAlpha: 0, transformOrigin: '50% 50%', duration: 1.2, ease: 'elastic.out(1,.6)', stagger: .1 });
      }
      if (dotted.length) {
        tl.from(dotted, { autoAlpha: 0, duration: .6 }, 0);
        /* o tracejado corre só enquanto o desenho está no ecrã */
        var run = gsap.to(dotted, { strokeDashoffset: -24, duration: .9, ease: 'none', repeat: -1, paused: true });
        ScrollTrigger.create({ trigger: svg, start: 'top bottom', end: 'bottom top',
          onToggle: function (s) { s.isActive ? run.play() : run.pause(); } });
      }
    }

    return function () { root.classList.remove('gs-on'); };
  });

  mm.add('(prefers-reduced-motion: reduce)', function () { root.classList.remove('gs'); });

  /* as alturas mudam quando as fontes chegam: recalcula as posições uma vez */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
})();
