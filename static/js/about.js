(function () {
  // Generate binary rain watermark
  const rain = document.getElementById('binary-rain');
  if (rain) {
    const chars = '01';
    let html = '';
    for (let i = 0; i < 30; i++) {
      let col = '';
      for (let j = 0; j < 40; j++) {
        col += chars[Math.floor(Math.random() * 2)];
        if (j % 5 === 4) col += '<br/>';
      }
      html += `<div class="rain-col" style="animation-delay:${Math.random() * 5}s;left:${i * 3.5}%">${col}</div>`;
    }
    rain.innerHTML = html;
  }

  // Language gauge animation
  const grids = document.querySelectorAll('.languages-grid');
  if (grids.length > 0) {
    const langCircumference = 2 * Math.PI * 48; // r=48
    const langObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.querySelectorAll('.lang-fill').forEach((circle) => {
            const pct = parseInt(circle.dataset.pct, 10);
            const offset = langCircumference - (pct / 100) * langCircumference;
            circle.style.strokeDasharray = langCircumference;
            circle.style.strokeDashoffset = offset;
          });
          langObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.25 }
    );

    grids.forEach((el) => langObserver.observe(el));
  }
})();
