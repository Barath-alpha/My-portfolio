// ===== REDUCED MOTION CHECK =====
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ===== NEURAL NETWORK BACKGROUND =====
const canvas = document.getElementById('neural-canvas');
const ctx = canvas ? canvas.getContext('2d') : null;

let nodes = [];
let animFrame;
let lastScrollY = window.scrollY || 0;
let scrollVelocity = 0;

window.addEventListener(
  'scroll',
  () => {
    const currentY = window.scrollY || 0;
    scrollVelocity += (currentY - lastScrollY) * 0.16;
    scrollVelocity = Math.max(-18, Math.min(18, scrollVelocity));
    lastScrollY = currentY;
  },
  { passive: true }
);

function resizeCanvas() {
  if (!canvas) return;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function createNodes() {
  if (!canvas) return;
  nodes = [];
  const count = Math.min(55, Math.floor((canvas.width * canvas.height) / 24000));
  for (let i = 0; i < count; i++) {
    nodes.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      radius: Math.random() * 1.8 + 0.9,
      pulse: Math.random() * Math.PI * 2,
    });
  }
}

function drawNeuralFrame() {
  if (!ctx || !canvas) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!prefersReducedMotion) {
    scrollVelocity *= 0.92;
  }

  const maxDist = 150;
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    if (!prefersReducedMotion) {
      node.x += node.vx;
      node.y += node.vy - scrollVelocity * 0.25;
      node.pulse += 0.018 + Math.min(0.03, Math.abs(scrollVelocity) * 0.002);

      if (node.x < 0 || node.x > canvas.width) node.vx *= -1;
      if (node.y < 0) node.y = canvas.height;
      if (node.y > canvas.height) node.y = 0;
    }

    const pulseRadius = node.radius + Math.sin(node.pulse) * 0.6;
    ctx.beginPath();
    ctx.arc(node.x, node.y, pulseRadius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(245, 184, 29, ${0.32 + Math.sin(node.pulse) * 0.16})`;
    ctx.fill();

    for (let j = i + 1; j < nodes.length; j++) {
      const other = nodes[j];
      const dx = node.x - other.x;
      const dy = node.y - other.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < maxDist) {
        const alpha = (1 - dist / maxDist) * 0.18;
        ctx.beginPath();
        ctx.moveTo(node.x, node.y);
        ctx.lineTo(other.x, other.y);
        ctx.strokeStyle = `rgba(245, 184, 29, ${alpha})`;
        ctx.lineWidth = 0.7;
        ctx.stroke();
      }
    }
  }
}

function drawNeural() {
  drawNeuralFrame();
  if (!prefersReducedMotion) {
    animFrame = requestAnimationFrame(drawNeural);
  }
}

if (canvas && ctx) {
  window.addEventListener('resize', () => {
    resizeCanvas();
    createNodes();
    if (prefersReducedMotion) drawNeuralFrame();
  });

  resizeCanvas();
  createNodes();
  drawNeural();
}

// ===== FLOATING PARTICLES =====
function createParticles() {
  if (prefersReducedMotion) return;
  const container = document.body;
  const count = 18;

  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 3 + 1.2;
    const left = Math.random() * 100;
    const duration = Math.random() * 15 + 11;
    const delay = Math.random() * 10;
    const gold = Math.random() > 0.35;

    p.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${left}%;
      bottom: -10px;
      background: ${gold ? 'rgba(245,184,29,0.65)' : 'rgba(255,224,102,0.55)'};
      box-shadow: 0 0 ${size * 3}px ${gold ? 'rgba(245,184,29,0.85)' : 'rgba(255,224,102,0.75)'};
      animation-duration: ${duration}s;
      animation-delay: ${delay}s;
    `;
    container.appendChild(p);
  }
}

createParticles();

// ===== NAVBAR SCROLL EFFECT =====
const navbar = document.querySelector('.navbar');
if (navbar) {
  const onScroll = () => {
    if (window.scrollY > 36) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

// ===== HAMBURGER MENU =====
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('nav-links');

function closeMobileMenu() {
  if (!hamburger || !navLinks) return;
  navLinks.classList.remove('open');
  hamburger.classList.remove('open');
  hamburger.setAttribute('aria-expanded', 'false');
}

if (hamburger && navLinks) {
  hamburger.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = navLinks.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMobileMenu);
  });

  document.addEventListener('click', (e) => {
    if (navLinks.classList.contains('open') && !navLinks.contains(e.target) && !hamburger.contains(e.target)) {
      closeMobileMenu();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      closeMobileMenu();
      hamburger.focus();
    }
  });
}

// ===== ACTIVE NAV LINK & SMOOTH SCROLL =====
const currentPath = window.location.pathname.replace(/\/+$/, '') || '/';
document.querySelectorAll('.nav-links a[data-nav], .nav-connect-btn').forEach((link) => {
  const target = (link.getAttribute('data-nav') || link.getAttribute('href') || '').replace(/\/+$/, '') || '/';
  if (target === currentPath) {
    link.classList.add('active');
    link.setAttribute('aria-current', 'page');
  }

  // Smooth scroll when clicking HOME while already on '/'
  if (target === '/' && currentPath === '/') {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }
});

// ===== GLOBAL SCROLL PROGRESS BAR =====
let mainScrollTicking = false;
function syncScrollProgress() {
  mainScrollTicking = false;
  const scrollY = window.scrollY || window.pageYOffset || 0;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const progress = Math.min(1, Math.max(0, scrollY / maxScroll));
  document.documentElement.style.setProperty('--scroll-progress', progress.toFixed(4));
}

window.addEventListener(
  'scroll',
  () => {
    if (!mainScrollTicking) {
      mainScrollTicking = true;
      requestAnimationFrame(syncScrollProgress);
    }
  },
  { passive: true }
);
syncScrollProgress();

// ===== SECTION HEADER SWEEP & STAGGERED FADE-IN ON SCROLL =====
const sectionHeaders = document.querySelectorAll('.section-header');
if (sectionHeaders.length > 0) {
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    sectionHeaders.forEach((h) => h.classList.add('header-visible'));
  } else {
    const headerObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('header-visible');
            headerObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    sectionHeaders.forEach((h) => {
      h.classList.add('scroll-header');
      headerObserver.observe(h);
    });
  }
}

// Auto-stagger sibling .fade-in items inside grids
document.querySelectorAll('.talents-grid, .skills-grid, .certs-grid, .projects-showcase-grid, .projects-stats-bar, .contact-info').forEach((container) => {
  const children = container.querySelectorAll(':scope > .fade-in');
  children.forEach((child, idx) => {
    if (!child.style.getPropertyValue('--delay')) {
      child.style.setProperty('--delay', `${(idx % 6) * 0.07}s`);
    }
  });
});

const fadeEls = document.querySelectorAll('.fade-in');
if (fadeEls.length > 0) {
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    fadeEls.forEach((el) => el.classList.add('visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = entry.target.style.getPropertyValue('--delay');
            if (delay) {
              entry.target.style.transitionDelay = delay;
            }
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -30px 0px' }
    );
    fadeEls.forEach((el) => observer.observe(el));
  }
}

// ===== GOLDEN CURSOR SPOTLIGHT ON GLASS CARDS =====
if (!prefersReducedMotion) {
  document.addEventListener(
    'mousemove',
    (e) => {
      const card = e.target.closest ? e.target.closest('.glass-card') : null;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    },
    { passive: true }
  );
}
