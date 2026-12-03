(function () {
  const STORAGE_KEY = 'portfolio_hero_animated_v3';
  const root = document.documentElement;
  const fxCanvas = document.getElementById('hero-fx-canvas');
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function markSettled() {
    try {
      sessionStorage.setItem(STORAGE_KEY, '1');
    } catch (err) {
      // Ignore storage restrictions
    }
    root.classList.remove('hero-animating');
    root.classList.add('hero-settled');
  }

  // After the opening 2.8s choreography finishes, persist settled state for the session
  const isAnimating = root.classList.contains('hero-animating') && !reducedMotion;
  if (isAnimating) {
    setTimeout(markSettled, 2950);
  } else {
    markSettled();
  }

  // ===== HIGH-DPI 4K-CRISP GOLDEN ENERGY WAVE & SPARKLE CANVAS =====
  if (fxCanvas && !reducedMotion) {
    const ctx = fxCanvas.getContext('2d');
    let cw = 0;
    let ch = 0;
    let dpr = 1;
    const startTime = performance.now();
    const sparks = [];

    function resizeHeroFx() {
      const rect = fxCanvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 3);
      cw = Math.max(1, rect.width);
      ch = Math.max(1, rect.height);
      fxCanvas.width = Math.round(cw * dpr);
      fxCanvas.height = Math.round(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    for (let i = 0; i < 42; i++) {
      sparks.push({
        x: Math.random(),
        y: Math.random(),
        r: Math.random() * 1.9 + 0.7,
        vx: (Math.random() - 0.5) * 0.00022,
        vy: -(Math.random() * 0.00028 + 0.00008),
        phase: Math.random() * Math.PI * 2,
      });
    }

    function renderHeroFx(now) {
      const elapsed = (now - startTime) / 1000;
      ctx.clearRect(0, 0, cw, ch);

      // Opening golden ribbon waves (sweep in cleanly over first 2.4s, then fade into ambient glow)
      if (isAnimating && elapsed < 3.0) {
        const ribbonAlpha = elapsed < 0.4 ? elapsed / 0.4 : Math.max(0, 1 - (elapsed - 1.3) / 1.5);
        if (ribbonAlpha > 0.01) {
          for (let w = 0; w < 2; w++) {
            ctx.beginPath();
            const baseY = ch * (0.56 + w * 0.06);
            const amp = ch * (0.09 - w * 0.02);
            const sweepMaxX = cw * Math.min(1, elapsed / 1.15);

            for (let x = 0; x <= sweepMaxX; x += 12) {
              const t = x / cw;
              const y =
                baseY +
                Math.sin(t * Math.PI * 2.4 - elapsed * 2.4 + w * 1.2) * amp * Math.sin(t * Math.PI);
              if (x === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }

            const grad = ctx.createLinearGradient(0, baseY - amp, cw, baseY + amp);
            grad.addColorStop(0, `rgba(245, 184, 29, ${0.08 * ribbonAlpha})`);
            grad.addColorStop(0.5, `rgba(255, 224, 102, ${0.65 * ribbonAlpha})`);
            grad.addColorStop(1, `rgba(245, 184, 29, ${0.15 * ribbonAlpha})`);

            ctx.strokeStyle = grad;
            ctx.lineWidth = w === 0 ? 2.4 : 1.4;
            ctx.shadowColor = 'rgba(245, 184, 29, 0.75)';
            ctx.shadowBlur = 16;
            ctx.stroke();
            ctx.shadowBlur = 0;
          }
        }
      }

      // Crisp ambient golden particles (zero watermark, ultra-clean)
      for (let i = 0; i < sparks.length; i++) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.phase += 0.025;
        if (s.x < 0) s.x = 1;
        if (s.x > 1) s.x = 0;
        if (s.y < 0) s.y = 1;

        const px = s.x * cw;
        const py = s.y * ch;
        const alpha = 0.25 + (Math.sin(s.phase) * 0.5 + 0.5) * 0.48;

        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 224, 102, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      requestAnimationFrame(renderHeroFx);
    }

    window.addEventListener('resize', resizeHeroFx, { passive: true });
    resizeHeroFx();
    requestAnimationFrame(renderHeroFx);
  }

  // ===== MULTI-SECTION SMOOTH SCROLLING ON HOMEPAGE =====
  const sectionIds = ['home', 'about', 'skills', 'projects', 'certifications', 'experience', 'contact'];
  const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);

  function setActiveNav(sectionId) {
    document.querySelectorAll('.nav-links a[data-section], .nav-connect-btn[data-section]').forEach((link) => {
      const target = link.getAttribute('data-section');
      const isMatch = target === sectionId;
      link.classList.toggle('active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function scrollToSection(sectionId) {
    const targetEl = document.getElementById(sectionId);
    if (!targetEl) return;

    if (sectionId === 'home') {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    } else {
      targetEl.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
    setActiveNav(sectionId);
  }

  document.querySelectorAll('a[data-section]').forEach((link) => {
    const sectionId = link.getAttribute('data-section');
    if (!sectionId || !document.getElementById(sectionId)) return;

    link.addEventListener('click', (e) => {
      e.preventDefault();
      scrollToSection(sectionId);
    });
  });

  // ===== SCROLLSPY + SCROLL-DRIVEN BACKGROUND ANIMATION =====
  let scrollTicking = false;

  function updateOnScroll() {
    scrollTicking = false;
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, scrollY / maxScroll));

    root.style.setProperty('--scroll-progress', progress.toFixed(4));
    root.style.setProperty('--scroll-y', `${scrollY}px`);

    const probeY = scrollY + 160;
    let activeId = 'home';
    for (let i = 0; i < sections.length; i++) {
      const sec = sections[i];
      const secTop = sec.getBoundingClientRect().top + scrollY;
      if (secTop <= probeY) {
        activeId = sec.id;
      }
    }
    setActiveNav(activeId);
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(updateOnScroll);
      }
    },
    { passive: true }
  );

  updateOnScroll();
  if (window.location.hash) {
    const initialId = window.location.hash.replace('#', '');
    if (document.getElementById(initialId)) {
      setTimeout(() => scrollToSection(initialId), 100);
    }
  }
})();
