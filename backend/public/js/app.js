// AfroWallet — client-side JS

// ── OTP digit auto-advance ────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const digits = document.querySelectorAll('.otp-digit');
  digits.forEach((inp, i) => {
    inp.addEventListener('input', e => {
      e.target.value = e.target.value.replace(/\D/g, '').slice(0, 1);
      if (e.target.value && i < digits.length - 1) digits[i + 1].focus();
    });
    inp.addEventListener('keydown', e => {
      if (e.key === 'Backspace' && !e.target.value && i > 0) digits[i - 1].focus();
      if (e.key === 'ArrowLeft'  && i > 0) digits[i - 1].focus();
      if (e.key === 'ArrowRight' && i < digits.length - 1) digits[i + 1].focus();
    });
    inp.addEventListener('paste', e => {
      e.preventDefault();
      const pasted = (e.clipboardData || window.clipboardData).getData('text').replace(/\D/g, '');
      pasted.split('').forEach((ch, j) => {
        if (digits[i + j]) digits[i + j].value = ch;
      });
      const nextEmpty = [...digits].findIndex((d, idx) => idx >= i && !d.value);
      if (nextEmpty !== -1) digits[nextEmpty].focus();
      else digits[digits.length - 1].focus();
    });
  });

  // ── Navbar active link highlight ───────────────────────────────────────────
  const links = document.querySelectorAll('.nav-link');
  links.forEach(link => {
    if (link.href === window.location.href ||
        window.location.pathname.startsWith(new URL(link.href).pathname) &&
        new URL(link.href).pathname !== '/') {
      link.classList.add('active');
    }
  });

  // ── Auto-dismiss alerts after 6s ──────────────────────────────────────────
  document.querySelectorAll('.alert').forEach(el => {
    setTimeout(() => {
      el.style.transition = 'opacity .5s';
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 500);
    }, 6000);
  });

  // ── Format number inputs with commas (display only) ───────────────────────
  document.querySelectorAll('input[data-format="currency"]').forEach(inp => {
    inp.addEventListener('input', () => {
      const raw = inp.value.replace(/\D/g, '');
      inp.value = raw;
    });
  });

  // ── Confirm dangerous actions ─────────────────────────────────────────────
  document.querySelectorAll('[data-confirm]').forEach(btn => {
    btn.addEventListener('click', e => {
      if (!confirm(btn.dataset.confirm)) e.preventDefault();
    });
  });

  // ── Mobile nav toggle ─────────────────────────────────────────────────────
  const navToggle = document.getElementById('navToggle');
  const navMenu   = document.getElementById('navMenu');
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      navMenu.classList.toggle('open');
    });
  }
});
