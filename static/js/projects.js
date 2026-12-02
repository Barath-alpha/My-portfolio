(function () {
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ===== 1. ANIMATED PROJECT COUNTERS =====
  const counterEls = document.querySelectorAll('.proj-stat-num[data-count-target]');
  if (counterEls.length > 0) {
    const runCounter = (el) => {
      if (el.dataset.counted === '1') return;
      el.dataset.counted = '1';

      const target = parseInt(el.getAttribute('data-count-target'), 10) || 0;
      const suffix = el.getAttribute('data-count-suffix') || '';

      if (prefersReducedMotion || target <= 0) {
        el.textContent = `${target}${suffix}`;
        return;
      }

      const duration = 900;
      const start = performance.now();

      function tick(now) {
        const elapsed = now - start;
        const progress = Math.min(1, elapsed / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(eased * target);
        el.textContent = `${current}${progress >= 1 ? suffix : ''}`;
        if (progress < 1) {
          requestAnimationFrame(tick);
        }
      }

      requestAnimationFrame(tick);
    };

    if ('IntersectionObserver' in window) {
      const counterObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              runCounter(entry.target);
              counterObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.25 }
      );
      counterEls.forEach((el) => counterObserver.observe(el));
    } else {
      counterEls.forEach(runCounter);
    }
  }

  // ===== 2. COMBINED CATEGORY FILTER + LIVE SEARCH =====
  const grid = document.getElementById('projects-showcase-grid');
  const cards = grid ? Array.from(grid.querySelectorAll('.project-showcase-card')) : [];
  const filterButtons = Array.from(document.querySelectorAll('.project-filter-bar .filter-btn'));
  const searchInput = document.getElementById('project-search-input');
  const visibleCountEl = document.getElementById('projects-visible-count');
  const emptyStateEl = document.getElementById('projects-empty-state');
  const resetFiltersBtn = document.getElementById('reset-project-filters-btn');

  let activeFilter = 'all';
  let searchQuery = '';

  function applyFilters() {
    if (cards.length === 0) return;
    let visibleCount = 0;

    cards.forEach((card) => {
      const categories = (card.getAttribute('data-category') || '').split(/\s+/);
      const searchBlob = card.getAttribute('data-search') || '';
      const matchesCat = activeFilter === 'all' || categories.includes(activeFilter);
      const matchesSearch = !searchQuery || searchBlob.includes(searchQuery);
      const visible = matchesCat && matchesSearch;

      card.classList.toggle('is-filtered-out', !visible);
      if (visible) {
        visibleCount += 1;
        card.classList.add('visible');
      }
    });

    if (visibleCountEl) {
      visibleCountEl.textContent = String(visibleCount);
    }
    if (emptyStateEl) {
      emptyStateEl.hidden = visibleCount > 0;
    }
    if (grid) {
      grid.classList.toggle('is-empty', visibleCount === 0);
    }
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.getAttribute('data-filter') || 'all';
      filterButtons.forEach((b) => {
        const isCurrent = b === btn;
        b.classList.toggle('active', isCurrent);
        b.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
      });
      applyFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      searchQuery = searchInput.value.trim().toLowerCase();
      applyFilters();
    });
  }

  if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener('click', () => {
      activeFilter = 'all';
      searchQuery = '';
      if (searchInput) searchInput.value = '';
      filterButtons.forEach((b) => {
        const isAll = b.getAttribute('data-filter') === 'all';
        b.classList.toggle('active', isAll);
        b.setAttribute('aria-pressed', isAll ? 'true' : 'false');
      });
      applyFilters();
    });
  }

  // ===== 3. ACCESSIBLE PROJECT DETAILS MODAL =====
  const catalogScript = document.getElementById('projects-catalog-json');
  const modalBackdrop = document.getElementById('project-detail-modal');
  const modalDialog = modalBackdrop ? modalBackdrop.querySelector('.project-modal-dialog') : null;
  const closeBtn = document.getElementById('modal-close-btn');

  let projectsBySlug = {};
  if (catalogScript) {
    try {
      const list = JSON.parse(catalogScript.textContent || '[]');
      list.forEach((item) => {
        projectsBySlug[item.slug] = item;
      });
    } catch (err) {
      // Ignore JSON parse errors
    }
  }

  let lastTriggerBtn = null;

  function setActionLink(el, url) {
    if (!el) return;
    if (url && typeof url === 'string' && url.trim().length > 0) {
      el.href = url;
      el.hidden = false;
    } else {
      el.removeAttribute('href');
      el.hidden = true;
    }
  }

  function openProjectModal(slug, triggerEl) {
    const proj = projectsBySlug[slug];
    if (!proj || !modalBackdrop) return;

    lastTriggerBtn = triggerEl || document.activeElement;

    document.getElementById('modal-project-num').textContent = `PROJECT ${proj.number}`;
    document.getElementById('modal-project-icon').textContent = proj.icon || '⚡';
    document.getElementById('modal-project-cats').textContent = proj.category_label || '';
    document.getElementById('modal-project-title').textContent = proj.title || '';
    document.getElementById('modal-project-full-desc').textContent = proj.full_description || proj.short_description || '';
    document.getElementById('modal-problem-statement').textContent = proj.problem_statement || '';
    document.getElementById('modal-proposed-solution').textContent = proj.proposed_solution || '';
    document.getElementById('modal-project-objective').textContent = proj.objective || '';

    const featuresList = document.getElementById('modal-features-list');
    featuresList.innerHTML = '';
    (proj.highlights || []).forEach((feat) => {
      const li = document.createElement('li');
      li.textContent = feat;
      featuresList.appendChild(li);
    });

    const techWrap = document.getElementById('modal-tech-tags');
    techWrap.innerHTML = '';
    (proj.tech_stack || []).forEach((tech) => {
      const span = document.createElement('span');
      span.textContent = tech;
      techWrap.appendChild(span);
    });

    const noteBox = document.getElementById('modal-note-box');
    const noteText = document.getElementById('modal-note-text');
    if (proj.note) {
      noteText.textContent = proj.note;
      noteBox.hidden = false;
    } else {
      noteText.textContent = '';
      noteBox.hidden = true;
    }

    const ghLink = document.getElementById('modal-github-link');
    const liveLink = document.getElementById('modal-live-link');
    setActionLink(ghLink, proj.github_url);
    setActionLink(liveLink, proj.live_url);

    const actionsRow = document.getElementById('modal-actions-row');
    if (actionsRow) {
      actionsRow.hidden = Boolean(ghLink.hidden && liveLink.hidden);
    }

    modalBackdrop.hidden = false;
    document.documentElement.classList.add('modal-open');
    document.body.style.overflow = 'hidden';

    // Trigger transition on next frame
    requestAnimationFrame(() => {
      modalBackdrop.classList.add('is-open');
      if (closeBtn) closeBtn.focus();
    });
  }

  function closeProjectModal() {
    if (!modalBackdrop || modalBackdrop.hidden) return;
    modalBackdrop.classList.remove('is-open');
    document.documentElement.classList.remove('modal-open');
    document.body.style.overflow = '';

    const finishClose = () => {
      modalBackdrop.hidden = true;
      if (lastTriggerBtn && typeof lastTriggerBtn.focus === 'function') {
        lastTriggerBtn.focus();
      }
      lastTriggerBtn = null;
    };

    if (prefersReducedMotion) {
      finishClose();
    } else {
      setTimeout(finishClose, 260);
    }
  }

  document.querySelectorAll('[data-open-project]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openProjectModal(btn.getAttribute('data-open-project'), btn);
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', closeProjectModal);
  }

  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) {
        closeProjectModal();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!modalBackdrop || modalBackdrop.hidden) return;

    if (e.key === 'Escape') {
      closeProjectModal();
      return;
    }

    if (e.key === 'Tab' && modalDialog) {
      const focusable = Array.from(
        modalDialog.querySelectorAll('a[href]:not([hidden]), button:not([disabled]):not([hidden]), [tabindex]:not([tabindex="-1"])')
      ).filter((el) => el.offsetParent !== null);
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
})();
