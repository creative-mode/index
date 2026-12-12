/* Clientes: globo de marcas e comparador antes e depois.
   O globo desenha os pontos de terra (assets/globo-pontos.js) e põe cada cliente no sítio onde está.
   Carregar a marca no globo, ou na lista, roda o globo até ela e abre o cartão com o trabalho feito. */
(function () {
  var EN = document.documentElement.lang === 'en';
  var script = document.currentScript;
  var BASE = (script && script.getAttribute('data-base')) || '';
  function t(o) { return typeof o === 'string' ? o : (EN ? (o.en || o.pt) : o.pt); }

  var CLIENTS = [
    {
      id: 'alexandre-buzi',
      name: 'Alexandre Buzi',
      lat: -5.55, lon: 12.19,
      logo: 'assets/clientes/alexandre-buzi/simbolo-principal.svg',
      sector: { pt: 'Logística', en: 'Logistics' },
      place: { pt: 'Cabinda, Angola', en: 'Cabinda, Angola' },
      services: [
        { pt: 'Branding e Design', en: 'Branding and Design', href: 'servicos.html#design' },
        { pt: 'Software', en: 'Software', href: 'servicos.html#software' }
      ],
      summary: {
        pt: 'Nova identidade visual, manual da marca e um site institucional que recebe pedidos de cotação.',
        en: 'A new visual identity, a brand manual and a company website that takes quote requests.'
      },
      href: 'clientes-alexandre-buzi.html'
    }
  ];
  window.CM_CLIENTS = CLIENTS;
  // Logótipos sempre monocromáticos no roxo da creative mode: o ficheiro da marca serve de máscara.
  function mark(c) { return '<span class="mark" style="--logo:url(' + new URL(BASE + c.logo, document.baseURI).href + ')" aria-hidden="true"></span>'; }

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var RAD = Math.PI / 180;

  function Globe(host) {
    var canvas = document.createElement('canvas');
    canvas.className = 'globe-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    host.insertBefore(canvas, host.firstChild);
    var ctx = canvas.getContext('2d');
    var dark = host.getAttribute('data-theme') === 'dark';
    var data = (window.CM_GLOBE && window.CM_GLOBE.d) || [];
    var nAo = (window.CM_GLOBE && window.CM_GLOBE.ao) || 0;
    var n = data.length / 2;
    var pts = new Float32Array(n * 3);
    for (var i = 0; i < n; i++) {
      var la = data[2 * i] / 10 * RAD, lo = data[2 * i + 1] / 10 * RAD;
      pts[3 * i] = Math.cos(la) * Math.sin(lo);
      pts[3 * i + 1] = Math.sin(la);
      pts[3 * i + 2] = Math.cos(la) * Math.cos(lo);
    }
    var rotLon = -14, rotLat = 8, target = null, dragging = false, lastX = 0, lastY = 0, idleUntil = 0, size = 0, dpr = 1;
    var markers = [], card = host.querySelector('.globe-card'), active = null, hover = false;

    CLIENTS.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'globe-pin';
      b.setAttribute('aria-label', c.name + ', ' + t(c.place));
      b.innerHTML = '<span class="globe-pin-dot">' + mark(c) + '</span><span class="globe-pin-name">' + c.name + '</span>';
      b.addEventListener('click', function () { select(c.id, true); });
      // o globo pára enquanto o rato está sobre a marca, para ser fácil de carregar
      b.addEventListener('pointerenter', function () { hover = true; });
      b.addEventListener('pointerleave', function () { hover = false; idleUntil = performance.now() + 800; });
      host.appendChild(b);
      markers.push({ c: c, el: b });
    });

    function resize() {
      var r = host.getBoundingClientRect();
      size = r.width;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(size * dpr); canvas.height = Math.round(size * dpr);
      canvas.style.width = size + 'px'; canvas.style.height = size + 'px';
      draw();
    }

    function project(x, y, z) {
      var lo = rotLon * RAD, la = rotLat * RAD;
      var x1 = x * Math.cos(lo) + z * Math.sin(lo);
      var z1 = -x * Math.sin(lo) + z * Math.cos(lo);
      var y2 = y * Math.cos(la) - z1 * Math.sin(la);
      var z2 = y * Math.sin(la) + z1 * Math.cos(la);
      return [x1, y2, z2];
    }

    function draw() {
      if (!size) return;
      var R = size / 2 * 0.92, cx = size / 2, cy = size / 2;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);
      var g = ctx.createRadialGradient(cx - R * .3, cy - R * .35, R * .1, cx, cy, R);
      g.addColorStop(0, dark ? 'rgba(255,255,255,.07)' : 'rgba(149,37,169,.06)');
      g.addColorStop(1, dark ? 'rgba(255,255,255,.015)' : 'rgba(149,37,169,.015)');
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
      ctx.lineWidth = 1; ctx.strokeStyle = dark ? 'rgba(255,255,255,.14)' : 'rgba(10,10,10,.08)'; ctx.stroke();
      var base = Math.max(1, size / 420);
      var front = dark ? 'rgba(255,255,255,.7)' : 'rgba(10,10,10,.34)';
      var back = dark ? 'rgba(255,255,255,.08)' : 'rgba(10,10,10,.05)';
      for (var i = 0; i < n; i++) {
        var p = project(pts[3 * i], pts[3 * i + 1], pts[3 * i + 2]);
        var ao = i >= n - nAo;
        var vis = p[2] > 0;
        if (!vis && ao) continue;
        var r = vis ? base * (0.75 + 0.5 * p[2]) : base * 0.7;
        if (ao && vis) r *= 1.6;
        ctx.fillStyle = ao ? '#DF7BEF' : (vis ? front : back);
        ctx.fillRect(cx + p[0] * R - r / 2, cy - p[1] * R - r / 2, r, r);
      }
      markers.forEach(function (m) {
        var la = m.c.lat * RAD, lo = m.c.lon * RAD;
        var p = project(Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo));
        var on = p[2] > 0.08;
        m.el.style.transform = 'translate(' + (cx + p[0] * R) + 'px,' + (cy - p[1] * R) + 'px)';
        m.el.classList.toggle('is-hidden', !on);
        m.el.tabIndex = on ? 0 : -1;
      });
    }

    function tick() {
      var now = performance.now();
      if (target) {
        var dl = ((target[0] - rotLon + 540) % 360) - 180, dt = target[1] - rotLat;
        rotLon += dl * 0.08; rotLat += dt * 0.08;
        if (Math.abs(dl) < 0.05 && Math.abs(dt) < 0.05) { rotLon = target[0]; rotLat = target[1]; target = null; }
        draw();
      } else if (!dragging && !hover && !reduce && now > idleUntil && !active) {
        rotLon -= 0.06; draw();
      }
      requestAnimationFrame(tick);
    }

    function select(id, focusCard) {
      var c = CLIENTS.filter(function (x) { return x.id === id; })[0];
      if (!c) return;
      active = c;
      target = [-c.lon - 32, -18];
      if (reduce) { rotLon = target[0]; rotLat = target[1]; target = null; draw(); }
      markers.forEach(function (m) { m.el.classList.toggle('is-active', m.c === c); m.el.setAttribute('aria-expanded', String(m.c === c)); });
      if (card) {
        card.innerHTML =
          '<div class="globe-card-head"><span class="globe-card-logo">' + mark(c) + '</span><div><p class="globe-card-name">' + c.name + '</p><p class="globe-card-meta">' + t(c.sector) + ' · ' + t(c.place) + '</p></div>' +
          '<button type="button" class="globe-card-x" aria-label="' + (EN ? 'Close' : 'Fechar') + '"></button></div>' +
          '<p class="globe-card-sum">' + t(c.summary) + '</p>' +
          '<ul class="chips">' + c.services.map(function (s) { return '<li><a href="' + s.href + '">' + t(s) + '</a></li>'; }).join('') + '</ul>' +
          '<a class="globe-card-go" href="' + c.href + '">' + (EN ? 'See the work' : 'Ver o trabalho') + '</a>';
        card.hidden = false;
        card.querySelector('.globe-card-x').addEventListener('click', close);
        if (focusCard) card.querySelector('.globe-card-go').focus({ preventScroll: true });
      }
      document.querySelectorAll('[data-client]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-client') === id)); });
    }
    function close() {
      active = null; if (card) card.hidden = true;
      markers.forEach(function (m) { m.el.classList.remove('is-active'); m.el.setAttribute('aria-expanded', 'false'); });
      document.querySelectorAll('[data-client]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
      idleUntil = performance.now() + 1500;
    }
    host.addEventListener('keydown', function (e) { if (e.key === 'Escape' && active) close(); });

    canvas.addEventListener('pointerdown', function (e) { dragging = true; target = null; lastX = e.clientX; lastY = e.clientY; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var k = 180 / size;
      rotLon += (e.clientX - lastX) * k; rotLat = Math.max(-60, Math.min(60, rotLat + (e.clientY - lastY) * k));
      lastX = e.clientX; lastY = e.clientY; draw();
    });
    function up() { dragging = false; idleUntil = performance.now() + 2500; }
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);

    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(host); else window.addEventListener('resize', resize);
    resize();
    requestAnimationFrame(tick);
    return { select: select };
  }

  var globes = [];
  document.querySelectorAll('.globe').forEach(function (h) { globes.push(Globe(h)); });
  document.querySelectorAll('[data-client]').forEach(function (b) {
    b.addEventListener('click', function () { globes.forEach(function (g) { g.select(b.getAttribute('data-client'), false); }); });
  });
  var open = document.querySelector('.globe[data-open]');
  if (open) globes.forEach(function (g) { g.select(open.getAttribute('data-open'), false); });

  /* antes e depois: o separador mostra mais de uma imagem ou da outra */
  document.querySelectorAll('.ba').forEach(function (ba) {
    var input = ba.querySelector('input[type=range]');
    function set() { ba.style.setProperty('--ba', input.value + '%'); }
    input.addEventListener('input', set); set();
  });
})();
