(function () {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    const status = document.getElementById('form-status');
    const btn = this.querySelector('.submit-btn');
    const btnLabel = btn ? btn.querySelector('span') : null;

    if (btn) btn.disabled = true;
    if (btnLabel) btnLabel.textContent = 'Sending...';
    if (status) {
      status.className = 'form-status';
      status.textContent = '';
    }

    const data = {
      name: document.getElementById('name').value,
      email: document.getElementById('email').value,
      message: document.getElementById('message').value,
    };

    try {
      const res = await fetch('/send-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      await res.json();
      if (status) {
        status.className = 'form-status success';
        status.textContent = "✓ Message sent successfully! I'll get back to you soon.";
      }
      this.reset();
    } catch (err) {
      if (status) {
        status.className = 'form-status error';
        status.textContent = '✗ Something went wrong. Please try emailing directly.';
      }
    }

    if (btn) btn.disabled = false;
    if (btnLabel) btnLabel.textContent = 'Send Message';
  });
})();
