/* Fluye · Año Nuevo 2027 (landing). Saludo pequeño en el flujo de la página (no tapa nada) y una ráfaga breve
   de confeti monocromo + fuegos sutiles al abrir, una vez por sesión. No recibe toques (pointer-events:none),
   respeta «reducir movimiento» y se apaga solo a partir del 7 de enero de 2027 (hora local). */
(function () {
  var END = new Date(2027, 0, 7, 0, 0, 0).getTime();
  if (Date.now() >= END) return;
  var d = document, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var en = (d.documentElement.lang || '').slice(0, 2) === 'en';
  function ready(f) { if (d.readyState !== 'loading') f(); else d.addEventListener('DOMContentLoaded', f); }
  ready(function () {
    if (d.getElementById('ny2027')) return;
    var bar = d.createElement('div');
    bar.id = 'ny2027'; bar.className = 'ny2027'; bar.setAttribute('role', 'status');
    bar.innerHTML = '<span class="ny2027-in"><span class="ny2027-star" aria-hidden="true">✦</span><span></span><span class="ny2027-star" aria-hidden="true">✦</span></span>';
    bar.querySelector('.ny2027-in span:nth-child(2)').textContent = en ? 'Happy New Year 2027' : 'Feliz Año Nuevo 2027';
    var header = d.querySelector('header.top');
    if (header && header.parentNode) header.parentNode.insertBefore(bar, header.nextSibling); else d.body.insertBefore(bar, d.body.firstChild);
    var seen = false;
    try { seen = sessionStorage.getItem('fl_ny2027') === '1'; sessionStorage.setItem('fl_ny2027', '1'); } catch (e) {}
    if (reduce || seen) return;
    var tries = 0;
    (function wait() { if (d.querySelector('.wl-ov') && tries++ < 600) return setTimeout(wait, 250); burst(); })();
  });
  function burst() {
    var c = d.createElement('canvas');
    c.className = 'ny2027-cv'; c.setAttribute('aria-hidden', 'true');
    var g = c.getContext && c.getContext('2d'); if (!g) return;
    var W = innerWidth, H = innerHeight, r = Math.min(devicePixelRatio || 1, 2);
    c.width = W * r; c.height = H * r; g.setTransform(r, 0, 0, r, 0, 0);
    d.body.appendChild(c);
    var dark = d.documentElement.dataset.theme ? d.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    var cols = dark ? ['#ffffff', '#d9d9d9', '#a3a3a3', '#e8dcc0'] : ['#111111', '#4a4a4a', '#8c8c8c', '#b9a67a'];
    var mobile = W < 700, N = mobile ? 42 : 70, P = [], S = [], i;
    for (i = 0; i < N; i++) {
      var left = i % 2 === 0;
      P.push({ x: left ? -6 : W + 6, y: H * (0.18 + Math.random() * 0.22), vx: (left ? 1 : -1) * (3 + Math.random() * (mobile ? 5 : 8)), vy: -(5 + Math.random() * 6),
        w: 4 + Math.random() * 4, h: 6 + Math.random() * 5, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.3, col: cols[i % cols.length], round: i % 5 === 0 });
    }
    var bursts = mobile ? 2 : 3, t0 = performance.now(), DUR = 3200, fired = 0;
    function fire(cx, cy) {
      var n = mobile ? 26 : 36, col = cols[fired % 3];
      for (var k = 0; k < n; k++) { var a = (k / n) * 6.2832, sp = 1.6 + Math.random() * 1.8; S.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, col: col }); }
    }
    var spots = [[0.22, 0.2], [0.78, 0.16], [0.5, 0.28]];
    function frame(now) {
      var t = now - t0;
      g.clearRect(0, 0, W, H);
      while (fired < bursts && t > 150 + fired * 520) { fire(W * spots[fired][0], H * spots[fired][1]); fired++; }
      var fade = t > DUR - 700 ? Math.max(0, (DUR - t) / 700) : 1;
      for (i = 0; i < P.length; i++) {
        var p = P[i]; p.vy += 0.16; p.vx *= 0.985; p.vy *= 0.99; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        if (p.y > H + 20) continue;
        g.save(); g.globalAlpha = 0.85 * fade; g.translate(p.x, p.y); g.rotate(p.rot); g.fillStyle = p.col;
        if (p.round) { g.beginPath(); g.arc(0, 0, p.w / 2, 0, 6.2832); g.fill(); } else g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.rot * 1.3)) + 1);
        g.restore();
      }
      g.lineWidth = 1.4;
      for (i = 0; i < S.length; i++) {
        var s = S[i]; if (s.life <= 0) continue;
        s.vy += 0.025; s.vx *= 0.975; s.vy *= 0.975; s.x += s.vx; s.y += s.vy; s.life -= 0.014;
        g.globalAlpha = Math.max(0, s.life) * 0.7 * fade; g.strokeStyle = s.col;
        g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - s.vx * 2.2, s.y - s.vy * 2.2); g.stroke();
      }
      if (t < DUR) requestAnimationFrame(frame); else c.remove();
    }
    requestAnimationFrame(frame);
  }
})();
