/* ============================================================
   ZERO-ASSIST — js/main.js
   All interactions · no jQuery · no libraries
   ============================================================ */

(function () {
  'use strict';

  /* ── 1. SCROLL PROGRESS BAR ──────────────────────────────── */
  const progressBar = document.createElement('div');
  progressBar.id = 'scroll-progress';
  Object.assign(progressBar.style, {
    position:      'fixed',
    top:           '0',
    left:          '0',
    width:         '0%',
    height:        '2px',
    background:    'linear-gradient(to right, #7B6FD4, #A78BFA, #6366F1)',
    zIndex:        '10001',
    pointerEvents: 'none',
    transition:    'width 0.08s linear',
  });
  document.body.appendChild(progressBar);

  function updateProgress() {
    const total    = document.documentElement.scrollHeight - window.innerHeight;
    const progress = total > 0 ? (window.scrollY / total) * 100 : 0;
    progressBar.style.width = progress + '%';
  }
  window.addEventListener('scroll', updateProgress, { passive: true });


  /* ── 2. NAV: scroll blur + hamburger ─────────────────────── */
  const nav          = document.getElementById('nav');
  const hamburger    = document.getElementById('nav-hamburger');
  const mobileDrawer = document.getElementById('nav-mobile');
  const mobileLinks  = document.querySelectorAll('.nav-mobile-link');

  function handleNavScroll() {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 80);
  }
  window.addEventListener('scroll', handleNavScroll, { passive: true });
  handleNavScroll();

  function toggleMobileMenu(open) {
    if (!hamburger || !mobileDrawer) return;
    hamburger.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
    mobileDrawer.classList.toggle('open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (hamburger) {
    hamburger.addEventListener('click', () => {
      toggleMobileMenu(!hamburger.classList.contains('open'));
    });
  }
  mobileLinks.forEach(l => l.addEventListener('click', () => toggleMobileMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') toggleMobileMenu(false); });


  /* ── 3. SMOOTH SCROLL for all anchor links ────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      toggleMobileMenu(false);
      window.scrollTo({
        top: target.getBoundingClientRect().top + window.scrollY - 68,
        behavior: 'smooth'
      });
    });
  });


  /* ── 4. SCROLL-TRIGGERED FADE-IN ─────────────────────────── */
  const fadeObs = new IntersectionObserver(
    entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); fadeObs.unobserve(e.target); }
    }),
    { threshold: 0.08, rootMargin: '0px 0px -48px 0px' }
  );
  document.querySelectorAll('.fade-in').forEach(el => fadeObs.observe(el));


  /* ── 5. NAV: highlight active section on scroll ───────────── */
  const sections   = document.querySelectorAll('section[id]');
  const navLinkEls = document.querySelectorAll('.nav-links a');

  function updateActiveNav() {
    let current = '';
    sections.forEach(s => {
      if (window.scrollY >= s.offsetTop - 120) current = s.getAttribute('id');
    });
    navLinkEls.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + current);
    });
  }
  window.addEventListener('scroll', updateActiveNav, { passive: true });


  /* ── 6. FAQ ACCORDION ─────────────────────────────────────── */
  document.querySelectorAll('.faq-item').forEach(item => {
    const btn = item.querySelector('.faq-question');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(i => {
        i.classList.remove('open');
        const q = i.querySelector('.faq-question');
        if (q) q.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });


  /* ── 7. MARQUEE: pause on hover ──────────────────────────── */
  document.querySelectorAll('.marquee-track').forEach(track => {
    track.addEventListener('mouseenter', () =>
      track.querySelectorAll('.marquee-inner').forEach(i => i.style.animationPlayState = 'paused'));
    track.addEventListener('mouseleave', () =>
      track.querySelectorAll('.marquee-inner').forEach(i => i.style.animationPlayState = 'running'));
  });


  /* ── 8. EXPERIMENTAL: animate progress bars on scroll ─────── */
  const progressObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const w  = el.style.width;
        el.style.width = '0';
        requestAnimationFrame(() => requestAnimationFrame(() => { el.style.width = w; }));
        progressObs.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('.exp-progress-fill').forEach(el => progressObs.observe(el));


  /* ── 9. CURSOR GLOW (desktop only) ───────────────────────── */
  if (window.matchMedia('(pointer: fine)').matches) {
    const glow = document.createElement('div');
    Object.assign(glow.style, {
      position:      'fixed',
      width:         '400px',
      height:        '400px',
      borderRadius:  '50%',
      background:    'radial-gradient(circle, rgba(123,111,212,0.06) 0%, transparent 65%)',
      pointerEvents: 'none',
      zIndex:        '9999',
      transform:     'translate(-50%, -50%)',
      top:           '-200px',
      left:          '-200px',
      transition:    'top 0.18s ease, left 0.18s ease',
      willChange:    'top, left',
    });
    document.body.appendChild(glow);
    document.addEventListener('mousemove', e => {
      glow.style.left = e.clientX + 'px';
      glow.style.top  = e.clientY + 'px';
    }, { passive: true });
  }


  /* ── 10. CLICK-TO-PLAY VIDEO ─────────────────────────────── */
  const videoWrapper = document.querySelector('.video-wrapper');
  if (videoWrapper) {
    const poster = videoWrapper.querySelector('.video-poster');
    const video  = videoWrapper.querySelector('video');
    if (poster && video) {
      poster.addEventListener('click', () => {
        poster.style.opacity    = '0';
        poster.style.transition = 'opacity 0.3s ease';
        setTimeout(() => { poster.style.display = 'none'; }, 300);
        video.setAttribute('controls', 'true');
        video.play().catch(() => {
          poster.style.display = 'flex';
          poster.style.opacity = '1';
          video.removeAttribute('controls');
        });
      });
    }
  }


  /* ── 11. HERO STAT COUNTER ────────────────────────────────── */
  function animateCounter(el, targetStr, duration) {
    const num    = parseInt(targetStr.replace(/[^0-9]/g, ''), 10);
    const suffix = targetStr.replace(/[0-9]/g, '');
    if (isNaN(num)) return;
    const start = performance.now();
    (function step(now) {
      const p = Math.min((now - start) / duration, 1);
      el.textContent = Math.round((1 - Math.pow(1 - p, 3)) * num) + suffix;
      if (p < 1) requestAnimationFrame(step);
    })(performance.now());
  }

  const heroStatsEl = document.querySelector('.hero-stats');
  if (heroStatsEl) {
    const statEls   = heroStatsEl.querySelectorAll('.hero-stat-number');
    const originals = Array.from(statEls).map(el => el.textContent.trim());
    let animated    = false;
    new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && !animated) {
        animated = true;
        statEls.forEach((el, i) => animateCounter(el, originals[i], 1400));
      }
    }, { threshold: 0.7 }).observe(heroStatsEl);
  }


  /* ── 12. PHONE FRAME: 3D tilt on mouse ───────────────────── */
  const phoneFrame = document.querySelector('.phone-frame');
  const heroVisual = document.querySelector('.hero-visual');
  if (phoneFrame && heroVisual && window.matchMedia('(pointer: fine)').matches) {
    heroVisual.addEventListener('mousemove', e => {
      const r  = heroVisual.getBoundingClientRect();
      const dx = (e.clientX - r.left - r.width  / 2) / (r.width  / 2);
      const dy = (e.clientY - r.top  - r.height / 2) / (r.height / 2);
      phoneFrame.style.transform =
        `perspective(900px) rotateX(${(-dy * 5).toFixed(2)}deg) rotateY(${(dx * 5).toFixed(2)}deg)`;
    });
    heroVisual.addEventListener('mouseleave', () => {
      phoneFrame.style.transition = 'transform 0.6s ease';
      phoneFrame.style.transform  = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
      setTimeout(() => { phoneFrame.style.transition = ''; }, 600);
    });
  }


  /* ── 13. AGENT CARD: per-card glow ───────────────────────── */
  document.querySelectorAll('.agent-card').forEach(card => {
    const color = getComputedStyle(card).getPropertyValue('--agent-color').trim() || '#7B6FD4';
    card.addEventListener('mouseenter', () => {
      card.style.boxShadow = `0 12px 40px ${color}22, 0 0 0 1px ${color}44`;
    });
    card.addEventListener('mouseleave', () => { card.style.boxShadow = ''; });
  });


  /* ── 14. AGENT TERMINAL ANIMATION ────────────────────────── */
  const atSteps  = document.querySelectorAll('.at-step, .at-done');
  const atDelays = [0, 700, 1350, 2100, 2900]; // ms — realistic pauses

  function runTerminalAnimation() {
    atSteps.forEach(el => el.classList.remove('at-visible'));
    atSteps.forEach((el, i) => {
      setTimeout(() => el.classList.add('at-visible'), atDelays[i] ?? i * 600);
    });
  }

  const terminal = document.querySelector('.agent-terminal');
  if (terminal && atSteps.length > 0) {
    let started = false;
    new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && !started) {
        started = true;
        setTimeout(() => {
          runTerminalAnimation();
          setInterval(runTerminalAnimation, 12000); // loop every 12s
        }, 500);
      }
    }, { threshold: 0.4 }).observe(terminal);
  }

})();
