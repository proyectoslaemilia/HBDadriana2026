/* Para Adriana ♥ — sin librerías. */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Fotos de fondo (editar la lista para cambiar/añadir fotos) ── */
  var BG = ['img/bg-1.webp', 'img/bg-2.webp', 'img/bg-3.webp', 'img/bg-4.webp',
            'img/bg-5.webp', 'img/bg-6.webp', 'img/bg-7.webp', 'img/bg-8.webp'];
  var bg = $('#bg'), slides = [], cur = -1, timer = null;

  function addSlide(i) {
    var d = document.createElement('div');
    d.className = 'slide';
    d.style.backgroundImage = 'url(' + BG[i] + ')';
    bg.appendChild(d);
    slides[i] = d;
  }
  function show(i) {
    if (!slides[i]) addSlide(i);
    var prev = slides[cur];
    var next = slides[i];
    // forzar reinicio de la animación Ken Burns
    next.classList.remove('on'); void next.offsetWidth; next.classList.add('on');
    if (prev && prev !== next) setTimeout(function () { prev.classList.remove('on'); }, 50);
    cur = i;
    var ahead = (i + 1) % BG.length;           // precarga la siguiente
    var im = new Image(); im.src = BG[ahead];
  }
  function startSlideshow() {
    show(0);
    if (reduce) return;
    timer = setInterval(function () { show((cur + 1) % BG.length); }, 7000);
  }
  // el primer fondo ya se va cargando mientras ella ve el sobre
  var pre = new Image(); pre.src = BG[0];

  /* ── Corazones cayendo (ligeros) ── */
  function startHearts() {
    if (reduce) return;
    var box = $('#hearts'), n = window.innerWidth < 600 ? 12 : 20;
    for (var i = 0; i < n; i++) {
      var h = document.createElement('i');
      h.textContent = '♥';
      h.style.left = (Math.random() * 100) + 'vw';
      h.style.fontSize = (12 + Math.random() * 20) + 'px';
      h.style.animationDuration = (11 + Math.random() * 10) + 's';
      h.style.animationDelay = (-Math.random() * 20) + 's';
      h.style.setProperty('--dx', (Math.random() * 60 - 30) + 'px');
      h.style.setProperty('--rot', (Math.random() * 120 - 60) + 'deg');
      h.style.setProperty('--o', (0.25 + Math.random() * 0.35).toFixed(2));
      h.style.color = Math.random() < .35 ? '#f6a6b2' : '#c8102e';
      box.appendChild(h);
    }
  }

  /* ── Sobre y carta ── */
  var intro = $('#intro'), env = $('#envelope'), letter = $('#letter');
  var opened = false;
  document.querySelectorAll('.letter-paper p').forEach(function (p, i) { p.style.setProperty('--i', i); });

  function openEnvelope() {
    if (opened) return; opened = true;
    env.classList.add('open');
    $('#env-scene').classList.add('opening');
    setTimeout(function () {
      intro.classList.add('reading');
      letter.setAttribute('aria-hidden', 'false');
    }, 1900);
  }
  env.addEventListener('click', openEnvelope);
  env.addEventListener('click', function () { startBgMusic(); });   // música de fondo: arranca con el toque al sobre (gesto del usuario, necesario en iPhone)
  $('.letter-paper').addEventListener('click', function () { intro.classList.add('skip'); });

  $('#letter-next').addEventListener('click', function () {
    document.body.classList.add('started');
    document.body.classList.remove('intro-lock');
    intro.classList.add('gone');
    $('#page').setAttribute('aria-hidden', 'false');
    window.scrollTo(0, 0);
    startSlideshow();
    startHearts();
    revealWatcher();
    tick(); setInterval(tick, 1000);
  });

  /* ── Aparecer al hacer scroll ── */
  function revealWatcher() {
    var els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ── Contador "Juntos desde el 5 de enero de 2025" (hora de Monterrey, UTC-6) ── */
  var START = Date.UTC(2025, 0, 5, 0, 0, 0);           // 5-ene-2025 00:00 en el "reloj" de Monterrey
  var el = {}; ['y', 'm', 'd', 'h', 'mi', 's'].forEach(function (k) { el[k] = $('#c-' + k); });
  function tick() {
    var now = new Date(Date.now() - 6 * 3600 * 1000);  // reloj de Monterrey leído como UTC
    var a = new Date(START);
    var y = now.getUTCFullYear() - a.getUTCFullYear();
    var m = now.getUTCMonth() - a.getUTCMonth();
    var d = now.getUTCDate() - a.getUTCDate();
    var h = now.getUTCHours(), mi = now.getUTCMinutes(), s = now.getUTCSeconds();
    if (d < 0) { m--; d += new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 0)).getUTCDate(); }
    if (m < 0) { y--; m += 12; }
    if (y < 0) { y = m = d = h = mi = s = 0; }
    el.y.textContent = y; el.m.textContent = m; el.d.textContent = d;
    el.h.textContent = h; el.mi.textContent = mi; el.s.textContent = s;
  }

  /* ── Video ── */
  var v = $('#player'), wrap = $('#video-wrap'), big = $('#big-play'), lite = $('#lite-btn');
  var HD = 'video/para-adriana.mp4', LITE = 'video/para-adriana-ligero.mp4', isLite = false;
  function play() { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  big.addEventListener('click', play);
  v.addEventListener('play', function () { wrap.classList.add('playing'); document.body.classList.add('playing'); });
  v.addEventListener('playing', function () {   // el video suena: la música de fondo se va con fundido
    mVideoSonando = true;
    if (mStarted && !bgm.paused) mFadeTo(0, 900, function () { if (mVideoSonando) bgm.pause(); });
  });
  v.addEventListener('pause', function () { document.body.classList.remove('playing'); });
  v.addEventListener('pause', function () {
    if (mSwitching) return;
    mVideoSonando = false; mTarget = VOL_TRAS_VIDEO; mResume(1500);
  });
  v.addEventListener('playing', function () { mSwitching = false; });
  v.addEventListener('ended', function () { wrap.classList.remove('playing'); document.body.classList.remove('playing'); });
  v.addEventListener('ended', function () {
    mVideoSonando = false; mTarget = VOL_TRAS_VIDEO; mResume(1500);
  });
  lite.addEventListener('click', function () {
    var t = v.currentTime || 0, was = !v.paused;
    if (was) mSwitching = true;   // el cambio de calidad pausa y reanuda el video: no debe regresar la música
    isLite = !isLite;
    v.src = isLite ? LITE : HD;
    v.load();
    v.addEventListener('loadedmetadata', function once() {
      v.removeEventListener('loadedmetadata', once);
      try { v.currentTime = t; } catch (e) {}
      if (was) play();
    });
    lite.textContent = isLite ? 'Ver en calidad HD' : '¿Con datos móviles? Ver versión ligera';
  });

  /* ── Música de fondo (instrumental del final del video, en loop) ──
     · Arranca al tocar el sobre, con fundido de ~2 s hasta volumen 0.35.
     · Se pausa (con fundido) cuando el video empieza; vuelve bajita (0.25) al pausar o terminar el video.
     · Botón flotante para silenciar; la preferencia se guarda en sessionStorage. */
  var bgm = $('#bg-music'), mtog = $('#music-toggle');
  var M_KEY = 'adriana-musica-silenciada';
  var VOL_INICIO = 0.35, VOL_TRAS_VIDEO = 0.25;
  var mSwitching = false, mStarted = false, mMuted = false, mTarget = VOL_INICIO, mFade = null, mVideoSonando = false;
  var actx = null, mGain = null, mLevel = 0;
  function mGet() { return mGain ? mGain.gain.value : bgm.volume; }
  function mSet(x) {
    x = Math.max(0, Math.min(1, x)); mLevel = x;
    if (mGain) { try { mGain.gain.setValueAtTime(x, actx.currentTime); } catch (e) { mGain.gain.value = x; } }
    else { try { bgm.volume = x; } catch (e) {} }
  }
  function mSetupGain() {   // se llama dentro del toque al sobre
    if (actx || !bgm) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      actx = new AC();
      var src = actx.createMediaElementSource(bgm);
      mGain = actx.createGain();
      mGain.gain.value = mLevel;
      src.connect(mGain); mGain.connect(actx.destination);
      bgm.volume = 1;   // el volumen real lo controla mGain
    } catch (e) { actx = null; mGain = null; }
  }
  function mUnlockCtx() {
    if (actx && actx.state !== 'running') { try { var r = actx.resume(); if (r && r.catch) r.catch(function () {}); } catch (e) {} }
  }
  try { mMuted = sessionStorage.getItem(M_KEY) === '1'; } catch (e) {}

  function mFadeTo(to, ms, done) {
    if (mFade) { cancelAnimationFrame(mFade); mFade = null; }
    var from = mGet(), t0 = performance.now();
    function step(now) {
      var k = ms > 0 ? Math.min(1, (now - t0) / ms) : 1;
      var e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;   // ease-in-out
      mSet(from + (to - from) * e);
      if (k < 1) mFade = requestAnimationFrame(step);
      else { mFade = null; if (done) done(); }
    }
    mFade = requestAnimationFrame(step);
  }
  function mPlay() {
    try { var p = bgm.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
  }
  function mResume(ms) {
    if (!mStarted || mMuted || mVideoSonando) return;
    mPlay();
    mFadeTo(mTarget, ms);
  }
  function startBgMusic() {
    if (mStarted || !bgm) return;
    mStarted = true;
    mSetupGain(); mUnlockCtx();
    mSet(0);
    mTarget = VOL_INICIO;
    if (!mMuted) { mPlay(); mFadeTo(VOL_INICIO, 2000); }   // dentro del gesto del usuario
    mtog.hidden = false;
    mtog.classList.toggle('muted', mMuted);
    mtog.setAttribute('aria-pressed', mMuted ? 'true' : 'false');
    mtog.setAttribute('aria-label', mMuted ? 'Activar música de fondo' : 'Silenciar música de fondo');
    requestAnimationFrame(function () { requestAnimationFrame(function () { mtog.classList.add('show'); }); });
  }
  if (mtog) mtog.addEventListener('click', function () {
    mUnlockCtx();
    mMuted = !mMuted;
    try { sessionStorage.setItem(M_KEY, mMuted ? '1' : '0'); } catch (e) {}
    mtog.classList.toggle('muted', mMuted);
    mtog.setAttribute('aria-pressed', mMuted ? 'true' : 'false');
    mtog.setAttribute('aria-label', mMuted ? 'Activar música de fondo' : 'Silenciar música de fondo');
    if (mMuted) mFadeTo(0, 400, function () { if (mMuted) bgm.pause(); });
    else mResume(800);
  });
})();
