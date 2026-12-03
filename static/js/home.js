(function () {
  const STORAGE_KEY = 'portfolio_open_played_v2';
  const root = document.documentElement;
  const overlay = document.getElementById('intro-overlay');
  const video = document.getElementById('intro-video');
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let completed = false;
  let stallTimer = null;
  let maxTimer = null;

  function markPlayed() {
    try {
      sessionStorage.setItem(STORAGE_KEY, '1');
    } catch (err) {
      // Ignore storage restrictions in private browsing
    }
  }

  function revealHomepageImmediately() {
    completed = true;
    markPlayed();
    root.classList.remove('intro-active', 'intro-transitioning');
    root.classList.add('intro-done', 'hero-ready');
  }

  function finishOpenAnimation() {
    if (completed) return;
    completed = true;

    clearTimeout(stallTimer);
    clearTimeout(maxTimer);
    markPlayed();

    if (video && !video.paused) {
      try {
        video.pause();
      } catch (err) {
        // Ignore pause errors
      }
    }

    // Smoothly settle from opening video into the stable static homepage
    root.classList.add('intro-transitioning', 'hero-ready');

    setTimeout(() => {
      root.classList.remove('intro-active', 'intro-transitioning');
      root.classList.add('intro-done');
    }, 900);
  }

  // ===== OPENING VIDEO FLOW =====
  if (root.classList.contains('intro-done') || !overlay || !video) {
    revealHomepageImmediately();
  } else {
    video.addEventListener('ended', finishOpenAnimation, { once: true });
    video.addEventListener('error', finishOpenAnimation, { once: true });

    video.addEventListener(
      'playing',
      () => {
        clearTimeout(stallTimer);
        const durationMs = Number.isFinite(video.duration) && video.duration > 0 ? video.duration * 1000 : 10500;
        clearTimeout(maxTimer);
        maxTimer = setTimeout(finishOpenAnimation, durationMs + 1500);
      },
      { once: true }
    );

    stallTimer = setTimeout(() => {
      if (video.paused || video.readyState < 2) {
        finishOpenAnimation();
      }
    }, 3000);

    maxTimer = setTimeout(finishOpenAnimation, 13000);

    video.muted = true;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        finishOpenAnimation();
      });
    }
  }

  // ===== MULTI-SECTION SMOOTH SCROLLING ON HOMEPAGE =====
  const sectionIds = ['home', 'about', 'skills', 'projects', 'certifications', 'experience', 'contact'];
  const sections = sectionIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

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

  // ===== CHAPTER TITLE CARDS, BRIDGES & BAND REVEALS (ANIMATE ONCE) =====
  const bridges = document.querySelectorAll('.section-bridge');
  const chapterCards = document.querySelectorAll('.chapter-card-stage');
  const scrollBands = document.querySelectorAll('.home-scroll-band');
  const chapterCurtain = document.getElementById('chapter-curtain');
  let curtainTimer = null;

  if (reducedMotion || !('IntersectionObserver' in window)) {
    bridges.forEach((b) => b.classList.add('bridge-visible'));
    chapterCards.forEach((c) => c.classList.add('chapter-entered'));
    scrollBands.forEach((band) => band.classList.add('band-visible'));
  } else {
    const revealOnceObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          if (entry.target.classList.contains('section-bridge')) {
            entry.target.classList.add('bridge-visible');
          } else if (entry.target.classList.contains('chapter-card-stage')) {
            entry.target.classList.add('chapter-entered');
          } else if (entry.target.classList.contains('home-scroll-band')) {
            entry.target.classList.add('band-visible');
          }
          revealOnceObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.04, rootMargin: '0px 0px -30px 0px' }
    );

    bridges.forEach((b) => revealOnceObserver.observe(b));
    chapterCards.forEach((c) => revealOnceObserver.observe(c));
    scrollBands.forEach((band) => revealOnceObserver.observe(band));
  }

  function showChapterCurtain(chapterEl, onReady) {
    if (!chapterCurtain || !chapterEl || reducedMotion) {
      onReady();
      return;
    }

    clearTimeout(curtainTimer);
    const num = chapterEl.getAttribute('data-chapter-num') || '';
    const title = chapterEl.getAttribute('data-chapter-title') || '';
    const sub = chapterEl.getAttribute('data-chapter-sub') || '';
    const icon = chapterEl.getAttribute('data-chapter-icon') || '⚡';

    document.getElementById('curtain-kicker').textContent = `SECTION ${num}`;
    document.getElementById('curtain-icon').textContent = icon;
    document.getElementById('curtain-title').textContent = title;
    document.getElementById('curtain-sub').textContent = sub;

    chapterCurtain.hidden = false;
    requestAnimationFrame(() => {
      chapterCurtain.classList.add('is-active');
    });

    setTimeout(() => {
      onReady();
    }, 240);

    curtainTimer = setTimeout(() => {
      chapterCurtain.classList.remove('is-active');
      setTimeout(() => {
        chapterCurtain.hidden = true;
      }, 280);
    }, 640);
  }

  function scrollToSection(sectionId) {
    const targetEl = document.getElementById(sectionId);
    if (!targetEl) return;
    if (!completed) finishOpenAnimation();

    const chapterEl = document.getElementById(`chapter-${sectionId}`);
    const parentBand = targetEl.closest('.home-scroll-band');
    if (parentBand) {
      parentBand.classList.add('band-visible');
    }

    if (sectionId === 'home') {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
      setActiveNav('home');
      return;
    }

    const scrollTarget = chapterEl || targetEl;
    const performScroll = () => {
      if (chapterEl) chapterEl.classList.add('chapter-entered');
      scrollTarget.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      setActiveNav(sectionId);
    };

    if (chapterEl) {
      showChapterCurtain(chapterEl, performScroll);
    } else {
      performScroll();
    }
  }

  // Intercept top nav links & hero CTA links on '/' to smoothly scroll through sections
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

    // If user scrolls manually while opening video is active, reveal sections cleanly
    if (scrollY > 40 && !completed) {
      finishOpenAnimation();
    }

    // Determine active section for top navbar golden underline using true viewport coordinates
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

  // Initial scroll state & optional hash jump
  updateOnScroll();
  if (window.location.hash) {
    const initialId = window.location.hash.replace('#', '');
    if (document.getElementById(initialId)) {
      setTimeout(() => scrollToSection(initialId), 100);
    }
  }
})();
