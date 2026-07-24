/* ==========================================================================
   LOVE CHRONICLES — SCRIPT
   Sections:
   1. Utilities & reduced-motion check
   2. Chapter navigation
   3. Background canvases (stars, floating hearts, cursor glow)
   4. Loading + welcome screens
   5. Envelope + typewriter letter
   6. Photo gallery + lightbox
   7. Relationship timer
   8. Reasons flip cards
   9. Music player
   10. Final surprise (fireworks/confetti) + ending constellation
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduce-motion: reduce), (prefers-reduced-motion: reduce)').matches;
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));
  const announce = (msg) => { const el = $('#a11yAnnouncer'); if (el) el.textContent = msg; };

  /* ------------------------------------------------------------------ */
  /* 2. CHAPTER NAVIGATION                                              */
  /* ------------------------------------------------------------------ */
  const chapterOrder = [
    'loadingScreen', 'welcomeScreen', 'envelopeScreen', 'letterScreen',
    'galleryScreen', 'timerScreen', 'reasonsScreen', 'surpriseScreen', 'endingScreen'
  ];

  function goToChapter(id) {
    chapterOrder.forEach((cid) => {
      const el = document.getElementById(cid);
      if (!el) return;
      if (cid === id) {
        el.classList.remove('hidden');
        // force reflow so the transition plays
        void el.offsetWidth;
        el.classList.add('active');
        el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
      } else {
        el.classList.remove('active');
      }
    });
    announce(`Now viewing ${id.replace('Screen', '')}`);
  }

  /* ------------------------------------------------------------------ */
  /* 3. BACKGROUND CANVASES                                             */
  /* ------------------------------------------------------------------ */
  function setupStars() {
    const canvas = $('#starsCanvas');
    const ctx = canvas.getContext('2d');
    let stars = [];

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = document.documentElement.scrollHeight;
      const count = Math.floor((canvas.width * canvas.height) / 9000);
      stars = Array.from({ length: Math.min(count, 220) }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.4 + 0.3,
        speed: Math.random() * 0.015 + 0.005,
        phase: Math.random() * Math.PI * 2
      }));
    }

    let t = 0;
    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      t += 0.02;
      stars.forEach((s) => {
        const twinkle = 0.5 + 0.5 * Math.sin(t + s.phase);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(247, 236, 221, ${0.25 + twinkle * 0.6})`;
        ctx.fill();
      });
      if (!prefersReducedMotion) requestAnimationFrame(draw);
    }

    window.addEventListener('resize', resize);
    resize();
    draw();
  }

  function setupFloatingHearts() {
    const layer = $('.floating-hearts-layer');
    if (!layer || prefersReducedMotion) return;
    const count = 16;
    for (let i = 0; i < count; i++) {
      const h = document.createElement('i');
      h.className = 'fa-solid fa-heart float-heart';
      const size = 10 + Math.random() * 22;
      h.style.left = `${Math.random() * 100}%`;
      h.style.fontSize = `${size}px`;
      h.style.setProperty('--drift', `${(Math.random() - 0.5) * 120}px`);
      h.style.animationDuration = `${8 + Math.random() * 10}s`;
      h.style.animationDelay = `${Math.random() * 10}s`;
      layer.appendChild(h);
    }
  }

  function setupCursorGlow() {
    const glow = $('#cursorGlow');
    if (!glow || window.matchMedia('(hover: none)').matches) return;
    window.addEventListener('mousemove', (e) => {
      glow.style.left = `${e.clientX}px`;
      glow.style.top = `${e.clientY}px`;
    });
  }

  /* ------------------------------------------------------------------ */
  /* 4. LOADING + WELCOME                                               */
  /* ------------------------------------------------------------------ */
  function runLoadingSequence() {
    const fill = $('#loadingFill');
    requestAnimationFrame(() => { fill.style.width = '100%'; });
    setTimeout(() => {
      $('#loadingScreen').classList.add('fade-out');
      setTimeout(() => {
        $('#loadingScreen').classList.add('hidden');
        goToChapter('welcomeScreen');
      }, 800);
    }, 2600);
  }

  /* ------------------------------------------------------------------ */
  /* 5. ENVELOPE + TYPEWRITER LETTER                                    */
  /* ------------------------------------------------------------------ */
  function setupEnvelope() {
    const btn = $('#envelopeBtn');
    btn.addEventListener('click', () => {
      if (btn.classList.contains('opened')) return;
      btn.classList.add('opened');
      setTimeout(() => {
        goToChapter('letterScreen');
        startLetterTypewriter();
      }, 1100);
    });
  }

  let letterTimers = [];
  function startLetterTypewriter() {
    const lines = $$('.letter-line, .letter-signature');
    let delay = 200;

    function typeLine(el) {
      return new Promise((resolve) => {
        const text = el.dataset.text || '';
        el.classList.add('typing');
        let i = 0;
        const speed = 26;
        const id = setInterval(() => {
          el.textContent = text.slice(0, i + 1);
          i++;
          if (i >= text.length) {
            clearInterval(id);
            el.classList.remove('typing');
            resolve();
          }
        }, speed);
        letterTimers.push(id);
      });
    }

    async function playAll() {
      for (const el of lines) {
        await typeLine(el);
        await new Promise((r) => setTimeout(r, 180));
      }
      $('#afterLetterBtn').classList.remove('hidden');
    }
    playAll();

    $('#skipLetterBtn').onclick = () => {
      letterTimers.forEach(clearInterval);
      lines.forEach((el) => { el.textContent = el.dataset.text; el.classList.remove('typing'); });
      $('#afterLetterBtn').classList.remove('hidden');
    };
  }

  /* ------------------------------------------------------------------ */
  /* 6. PHOTO GALLERY + LIGHTBOX                                        */
  /* ------------------------------------------------------------------ */
  const photos = Array.from({ length: 10 }, (_, i) => ({
    src: `images/${i + 1}.jpg`,
    caption: `Memory ${i + 1}`
  }));
  let lightboxIndex = 0;

  function buildGallery() {
    const grid = $('#galleryGrid');
    grid.innerHTML = '';
    photos.forEach((p, idx) => {
      const card = document.createElement('button');
      card.className = 'gallery-card';
      card.setAttribute('aria-label', `Open ${p.caption}`);
      card.innerHTML = `
        <img src="${p.src}" alt="${p.caption}" loading="lazy"
             onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22400%22><rect width=%22400%22 height=%22400%22 fill=%22%232a1030%22/><text x=%2250%25%22 y=%2250%25%22 fill=%22%23f0d9a0%22 font-size=%2222%22 text-anchor=%22middle%22 dominant-baseline=%22middle%22 font-family=%22serif%22>Photo ${idx + 1}</text></svg>'">
        <span class="gallery-caption">${p.caption}</span>`;
      card.addEventListener('click', () => openLightbox(idx));
      grid.appendChild(card);
    });
  }

  function openLightbox(idx) {
    lightboxIndex = idx;
    updateLightbox();
    $('#lightbox').classList.remove('hidden');
    $('#lightboxClose').focus();
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    $('#lightbox').classList.add('hidden');
    document.body.style.overflow = '';
  }
  function updateLightbox() {
    const p = photos[lightboxIndex];
    $('#lightboxImg').src = p.src;
    $('#lightboxImg').alt = p.caption;
    $('#lightboxCaption').textContent = p.caption;
  }
  function setupLightbox() {
    $('#lightboxClose').addEventListener('click', closeLightbox);
    $('#lightboxPrev').addEventListener('click', () => { lightboxIndex = (lightboxIndex - 1 + photos.length) % photos.length; updateLightbox(); });
    $('#lightboxNext').addEventListener('click', () => { lightboxIndex = (lightboxIndex + 1) % photos.length; updateLightbox(); });
    $('#lightbox').addEventListener('click', (e) => { if (e.target.id === 'lightbox') closeLightbox(); });
    document.addEventListener('keydown', (e) => {
      if ($('#lightbox').classList.contains('hidden')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') $('#lightboxPrev').click();
      if (e.key === 'ArrowRight') $('#lightboxNext').click();
    });
    // swipe support
    let touchStartX = 0;
    const fig = $('.lightbox-figure');
    fig.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0].screenX; });
    fig.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].screenX - touchStartX;
      if (dx > 50) $('#lightboxPrev').click();
      if (dx < -50) $('#lightboxNext').click();
    });
  }

  /* ------------------------------------------------------------------ */
  /* 7. RELATIONSHIP TIMER                                              */
  /* ------------------------------------------------------------------ */
  const RELATIONSHIP_START = new Date(2025, 6, 24, 0, 0, 0); // July 24, 2025

  function updateTimer() {
    const now = new Date();
    let years = now.getFullYear() - RELATIONSHIP_START.getFullYear();
    let months = now.getMonth() - RELATIONSHIP_START.getMonth();
    let days = now.getDate() - RELATIONSHIP_START.getDate();
    let hours = now.getHours() - RELATIONSHIP_START.getHours();
    let minutes = now.getMinutes() - RELATIONSHIP_START.getMinutes();
    let seconds = now.getSeconds() - RELATIONSHIP_START.getSeconds();

    if (seconds < 0) { seconds += 60; minutes--; }
    if (minutes < 0) { minutes += 60; hours--; }
    if (hours < 0) { hours += 24; days--; }
    if (days < 0) {
      const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
      days += prevMonth.getDate();
      months--;
    }
    if (months < 0) { months += 12; years--; }

    const pad = (n) => String(Math.max(n, 0)).padStart(2, '0');
    $('#tYears').textContent = pad(years);
    $('#tMonths').textContent = pad(months);
    $('#tDays').textContent = pad(days);
    $('#tHours').textContent = pad(hours);
    $('#tMinutes').textContent = pad(minutes);
    $('#tSeconds').textContent = pad(seconds);
  }

  /* ------------------------------------------------------------------ */
  /* 8. REASONS FLIP CARDS                                              */
  /* ------------------------------------------------------------------ */
  const reasons = [
    ['Your Smile', 'It lights up every room and every one of my days.'],
    ['Your Kindness', 'You make everyone around you feel seen and cared for.'],
    ['Your Laugh', 'It is my favorite sound in the whole world.'],
    ['Your Hugs', 'They feel like home, no matter where we are.'],
    ['Your Patience', 'You handle my flaws with so much grace.'],
    ['Your Heart', 'Endlessly beautiful, endlessly generous.'],
    ['Your Loyalty', 'You have stood by me through everything.'],
    ['Your Support', 'You believe in me even when I doubt myself.'],
    ['Your Voice', 'Calming, warm, unmistakably yours.'],
    ['Your Eyes', 'I could look into them forever.'],
    ['Your Dreams', 'I love watching you chase them.'],
    ['Your Strength', 'Quiet, steady, and inspiring.'],
    ['Your Humor', 'You make ordinary days feel like an adventure.'],
    ['Your Honesty', 'I always know where I stand with you.'],
    ['Your Touch', 'Grounding, gentle, familiar.'],
    ['Your Mind', 'Sharp, curious, endlessly interesting.'],
    ['Your Care', 'You notice the little things that matter.'],
    ['Your Passion', 'The way you love the things you love.'],
    ['Your Presence', 'Everything feels calmer when you are near.'],
    ['Everything About You', 'Simply put — all of you, always.']
  ];

  function buildReasons() {
    const grid = $('#reasonsGrid');
    grid.innerHTML = '';
    reasons.forEach(([title, back]) => {
      const card = document.createElement('div');
      card.className = 'flip-card';
      card.innerHTML = `
        <div class="flip-card-inner">
          <button class="flip-face flip-front" aria-label="Flip card: ${title}">${title}</button>
          <div class="flip-face flip-back">${back}</div>
        </div>`;
      card.querySelector('.flip-front').addEventListener('click', () => card.classList.toggle('flipped'));
      grid.appendChild(card);
    });
  }

  /* ------------------------------------------------------------------ */
  /* 9. MUSIC PLAYER                                                    */
  /* ------------------------------------------------------------------ */
  function setupMusicPlayer() {
    const audio = $('#audioEl');
    const playBtn = $('#musicPlayBtn');
    const seek = $('#musicSeek');
    const volume = $('#musicVolume');
    const current = $('#musicCurrent');
    const duration = $('#musicDuration');
    const player = $('#musicPlayer');

    const fmt = (s) => {
      if (!isFinite(s)) return '0:00';
      const m = Math.floor(s / 60);
      const sec = Math.floor(s % 60).toString().padStart(2, '0');
      return `${m}:${sec}`;
    };

    audio.volume = 0.6;

    playBtn.addEventListener('click', () => {
      if (audio.paused) {
        audio.play().catch(() => announce('Add music/song.mp3 to enable playback.'));
      } else {
        audio.pause();
      }
    });
    audio.addEventListener('play', () => { player.classList.add('playing'); playBtn.innerHTML = '<i class="fa-solid fa-pause"></i>'; });
    audio.addEventListener('pause', () => { player.classList.remove('playing'); playBtn.innerHTML = '<i class="fa-solid fa-play"></i>'; });
    audio.addEventListener('loadedmetadata', () => { duration.textContent = fmt(audio.duration); });
    audio.addEventListener('timeupdate', () => {
      current.textContent = fmt(audio.currentTime);
      if (audio.duration) seek.value = (audio.currentTime / audio.duration) * 100;
    });
    seek.addEventListener('input', () => {
      if (audio.duration) audio.currentTime = (seek.value / 100) * audio.duration;
    });
    volume.addEventListener('input', () => { audio.volume = volume.value / 100; });

    return { fadeOut: (ms = 1500) => {
      const startVol = audio.volume;
      const steps = 20;
      let i = 0;
      const id = setInterval(() => {
        i++;
        audio.volume = Math.max(0, startVol * (1 - i / steps));
        if (i >= steps) clearInterval(id);
      }, ms / steps);
    }};
  }

  /* ------------------------------------------------------------------ */
  /* 10. FINAL SURPRISE — fireworks/confetti + ending constellation     */
  /* ------------------------------------------------------------------ */
  function launchFireworks(musicControls) {
    const finale = $('#finaleOverlay');
    const canvas = $('#fireworksCanvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    document.body.style.overflow = 'hidden';
    finale.classList.remove('hidden');
    if (musicControls) musicControls.fadeOut(2000);

    let particles = [];
    const colors = ['#ff6f9c', '#d4af37', '#f0d9a0', '#c23a68', '#fbeeda'];

    function spawnBurst(x, y) {
      const count = prefersReducedMotion ? 18 : 46;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count;
        const speed = 2 + Math.random() * 3.5;
        particles.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          color: colors[Math.floor(Math.random() * colors.length)],
          heart: Math.random() < 0.3
        });
      }
    }

    let running = true;
    function tick() {
      if (!running) return;
      ctx.fillStyle = 'rgba(10,6,17,0.18)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx; p.y += p.vy; p.vy += 0.035; p.life -= 0.012;
        ctx.globalAlpha = Math.max(p.life, 0);
        ctx.fillStyle = p.color;
        if (p.heart) {
          drawHeart(ctx, p.x, p.y, 5);
        } else {
          ctx.beginPath(); ctx.arc(p.x, p.y, 2.4, 0, Math.PI * 2); ctx.fill();
        }
      });
      particles = particles.filter((p) => p.life > 0);
      ctx.globalAlpha = 1;
      requestAnimationFrame(tick);
    }
    tick();

    const burstInterval = setInterval(() => {
      spawnBurst(Math.random() * canvas.width, canvas.height * (0.2 + Math.random() * 0.4));
    }, 550);

    setTimeout(() => {
      clearInterval(burstInterval);
      setTimeout(() => {
        running = false;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }, 2500);
    }, 5500);

    // reveal finale lines sequentially
    $$('.finale-line, .finale-heart').forEach((el, i) => {
      el.style.animationDelay = `${0.3 + i * 0.6}s`;
    });

    setTimeout(() => {
      finale.classList.add('hidden');
      document.body.style.overflow = '';
      running = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      goToChapter('endingScreen');
      drawConstellation();
    }, 8500);
  }

  function drawHeart(ctx, x, y, size) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x - size, y - size, x - size * 2, y + size * 0.4, x, y + size * 2);
    ctx.bezierCurveTo(x + size * 2, y + size * 0.4, x + size, y - size, x, y);
    ctx.fill();
  }

  function drawConstellation() {
    const canvas = $('#constellationCanvas');
    const section = $('#endingScreen');
    const ctx = canvas.getContext('2d');
    canvas.width = section.clientWidth;
    canvas.height = section.clientHeight;

    // heart-shaped point set
    const points = [];
    const n = 22;
    for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      points.push({
        x: canvas.width / 2 + hx * (canvas.width / 44),
        y: canvas.height / 2 + hy * (canvas.width / 44)
      });
    }

    let progress = 0;
    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = 'rgba(255,111,156,0.6)';
      ctx.fillStyle = '#f7ecdd';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      const visible = Math.floor(points.length * progress);
      for (let i = 0; i <= visible && i < points.length; i++) {
        const p = points[i];
        if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
        ctx.shadowColor = '#ff6f9c';
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.restore();
      }
      ctx.stroke();
      if (progress < 1) {
        progress += 0.02;
        requestAnimationFrame(draw);
      }
    }
    draw();
  }

  /* ------------------------------------------------------------------ */
  /* RIPPLE EFFECT FOR BUTTONS                                          */
  /* ------------------------------------------------------------------ */
  function setupRipples() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.btn');
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      const ripple = document.createElement('span');
      const size = Math.max(rect.width, rect.height);
      ripple.className = 'ripple';
      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
      btn.appendChild(ripple);
      setTimeout(() => ripple.remove(), 650);
    });
  }

  /* ------------------------------------------------------------------ */
  /* INIT                                                                */
  /* ------------------------------------------------------------------ */
  function init() {
    setupStars();
    setupFloatingHearts();
    setupCursorGlow();
    setupRipples();
    setupEnvelope();
    buildGallery();
    setupLightbox();
    buildReasons();
    const musicControls = setupMusicPlayer();

    updateTimer();
    setInterval(updateTimer, 1000);

    $('#beginJourneyBtn').addEventListener('click', () => goToChapter('envelopeScreen'));
    $('#afterLetterBtn').addEventListener('click', () => goToChapter('galleryScreen'));
    $('#afterGalleryBtn').addEventListener('click', () => goToChapter('timerScreen'));
    $('#afterTimerBtn').addEventListener('click', () => goToChapter('reasonsScreen'));
    $('#afterReasonsBtn').addEventListener('click', () => goToChapter('surpriseScreen'));
    $('#surpriseBtn').addEventListener('click', () => launchFireworks(musicControls));
    $('#replayBtn').addEventListener('click', () => {
      document.getElementById('envelopeBtn').classList.remove('opened');
      $$('.letter-line, .letter-signature').forEach((el) => { el.textContent = ''; });
      $('#afterLetterBtn').classList.add('hidden');
      $$('.flip-card').forEach((c) => c.classList.remove('flipped'));
      goToChapter('welcomeScreen');
    });

    runLoadingSequence();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
