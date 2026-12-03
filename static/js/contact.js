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

    const formData = new FormData(this);
    const subjectVal = (formData.get('subject') || '').toString().trim();
    if (!subjectVal) {
      formData.set('subject', 'New Contact Message from Portfolio');
    }

    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
        },
        body: formData,
      });

      const result = await res.json();
      if (res.ok && result.success) {
        if (status) {
          status.className = 'form-status success';
          status.textContent = "✓ Message sent successfully! I'll get back to you soon.";
        }
        this.reset();
      } else {
        throw new Error(result.message || 'Submission failed');
      }
    } catch (err) {
      if (status) {
        status.className = 'form-status error';
        status.textContent = '✗ Could not send message right now. Please try emailing directly.';
      }
    } finally {
      if (btn) btn.disabled = false;
      if (btnLabel) btnLabel.textContent = 'Send Message';
    }
  });
})();
