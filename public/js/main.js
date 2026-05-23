/* =========================================================
   BLUE LAGOON POOLS — main.js
   Custom cursor · Nav · Scroll reveals · Counters
   Horizontal gallery drag · 3D tilt · Form · GSAP
   ========================================================= */
'use strict';

// ─── Helpers ────────────────────────────────────────────────
const qs  = (sel, ctx = document) => ctx.querySelector(sel);
const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

// ─── Year ───────────────────────────────────────────────────
const yearEl = qs('#year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ─── Reduced motion ─────────────────────────────────────────
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// =========================================================
// 1. CUSTOM CURSOR
// =========================================================
(function () {
  if (window.matchMedia('(pointer: coarse)').matches) return;
  const cursor = qs('#cursor');
  if (!cursor) return;

  let mx = -100, my = -100;

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cursor.style.left = mx + 'px';
    cursor.style.top  = my + 'px';
  });

  document.addEventListener('mouseover', e => {
    if (e.target.closest('.cta-hover, .btn, a, button')) {
      cursor.classList.add('on-cta');
    }
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest('.cta-hover, .btn, a, button')) {
      cursor.classList.remove('on-cta');
    }
  });

  document.addEventListener('mouseleave', () => cursor.style.opacity = '0');
  document.addEventListener('mouseenter', () => cursor.style.opacity = '1');
})();

// =========================================================
// 2. STICKY NAV
// =========================================================
(function () {
  const nav = qs('#nav');
  if (!nav) return;

  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 60);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

// =========================================================
// 3. HAMBURGER / MOBILE MENU
// =========================================================
(function () {
  const btn  = qs('#hamburger');
  const menu = qs('#mobileMenu');
  if (!btn || !menu) return;

  function close() {
    btn.classList.remove('is-open');
    menu.classList.remove('is-open');
    btn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  btn.addEventListener('click', () => {
    const open = btn.classList.toggle('is-open');
    menu.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  qsa('.mobile-menu__link, .mobile-menu__cta').forEach(l => l.addEventListener('click', close));
  document.addEventListener('keydown', e => e.key === 'Escape' && close());
})();

// =========================================================
// 4. SMOOTH ANCHOR SCROLL (with nav offset)
// =========================================================
(function () {
  const NAV_H = () => parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 80;

  qsa('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - NAV_H();
      window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  });
})();

// =========================================================
// 5. INTERSECTION OBSERVER REVEALS
// =========================================================
(function () {
  const items = qsa('.reveal');
  if (!items.length) return;

  if (prefersReducedMotion) {
    items.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  items.forEach(el => obs.observe(el));
})();

// =========================================================
// 6. STAT COUNTERS
// =========================================================
(function () {
  const stats = qsa('.stat__num');
  if (!stats.length) return;

  function countUp(el) {
    const target = parseFloat(el.dataset.target);
    const suffix = el.dataset.suffix || '';
    const dur    = 1800;
    const start  = performance.now();

    function step(now) {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / dur, 1);
      const eased    = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      const current  = eased * target;
      el.textContent = (Number.isInteger(target) ? Math.round(current) : current.toFixed(1)) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        countUp(entry.target);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  stats.forEach(el => obs.observe(el));
})();

// =========================================================
// 7. HORIZONTAL GALLERY DRAG
// =========================================================
(function () {
  const gallery = qs('#gallery');
  if (!gallery) return;

  let isDown = false, startX, scrollLeft, velX = 0, lastX, momentumId;

  function stopMomentum() {
    if (momentumId) cancelAnimationFrame(momentumId);
  }

  function applyMomentum() {
    velX *= 0.92;
    gallery.scrollLeft += velX;
    if (Math.abs(velX) > 0.5) {
      momentumId = requestAnimationFrame(applyMomentum);
    }
  }

  gallery.addEventListener('mousedown', e => {
    isDown     = true;
    startX     = e.pageX - gallery.offsetLeft;
    scrollLeft = gallery.scrollLeft;
    lastX      = e.pageX;
    velX       = 0;
    stopMomentum();
    gallery.style.cursor = 'grabbing';
  });

  window.addEventListener('mouseup', () => {
    if (!isDown) return;
    isDown = false;
    gallery.style.cursor = 'grab';
    applyMomentum();
  });

  window.addEventListener('mousemove', e => {
    if (!isDown) return;
    e.preventDefault();
    const x    = e.pageX - gallery.offsetLeft;
    const walk = (x - startX) * 1.4;
    velX       = e.pageX - lastX;
    lastX      = e.pageX;
    gallery.scrollLeft = scrollLeft - walk;
  });

  // Touch — native
  let touchStart = 0;
  gallery.addEventListener('touchstart', e => { touchStart = e.touches[0].clientX; }, { passive: true });
  gallery.addEventListener('touchend', e => {
    const diff = touchStart - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) gallery.scrollBy({ left: diff, behavior: 'smooth' });
  });
})();

// =========================================================
// 8. SERVICE CARD 3D TILT
// =========================================================
(function () {
  if (window.matchMedia('(pointer: coarse)').matches) return;

  qsa('.service-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect   = card.getBoundingClientRect();
      const cx     = rect.left + rect.width  / 2;
      const cy     = rect.top  + rect.height / 2;
      const maxTilt = 8;
      const rx     = ((e.clientY - cy) / (rect.height / 2)) * maxTilt;
      const ry     = ((e.clientX - cx) / (rect.width  / 2)) * maxTilt;
      card.style.transform = `perspective(800px) rotateX(${-rx}deg) rotateY(${ry}deg) translateY(-8px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.5s cubic-bezier(0.16,1,0.3,1)';
      setTimeout(() => { card.style.transition = ''; }, 500);
    });
  });
})();

// =========================================================
// 9. GSAP SCROLL ANIMATIONS (if GSAP loaded)
// =========================================================
(function () {
  if (!window.gsap || !window.ScrollTrigger || prefersReducedMotion) return;

  gsap.registerPlugin(ScrollTrigger);

  // Hero headline stagger
  const heroLines = qsa('.hero__line');
  if (heroLines.length) {
    gsap.from(heroLines, {
      y: 80, opacity: 0, duration: 1.1,
      ease: 'power4.out',
      stagger: 0.12,
      delay: 0.3,
    });
  }

  gsap.from('.hero__eyebrow, .hero__sub, .hero__ctas', {
    y: 30, opacity: 0, duration: 0.9,
    ease: 'power3.out',
    stagger: 0.1,
    delay: 0.7,
  });

  // Section titles
  qsa('.section-title, .cta-band__headline, .contact__form-title').forEach(el => {
    gsap.from(el, {
      y: 50, opacity: 0, duration: 1,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
      }
    });
  });

  // Gallery cards parallax
  qsa('.gallery__card').forEach((card, i) => {
    gsap.from(card, {
      y: 60 + i * 10,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
      scrollTrigger: { trigger: '.gallery', start: 'top 85%' },
      delay: i * 0.08,
    });
  });

  // Scroll progress bar (creates one if absent)
  let bar = qs('.scroll-progress');
  if (!bar) {
    bar = document.createElement('div');
    bar.style.cssText = 'position:fixed;top:0;left:0;height:2px;background:var(--orange);z-index:9999;width:0%;pointer-events:none';
    document.body.appendChild(bar);
  }
  ScrollTrigger.create({
    trigger: document.body,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: self => bar.style.width = (self.progress * 100) + '%',
  });

})();

// =========================================================
// 10. CONTACT FORM
// =========================================================
(function () {
  const form     = qs('#contactForm');
  const submitBtn = qs('#formSubmit');
  const resp     = qs('#formResponse');
  if (!form) return;

  form.addEventListener('submit', async e => {
    e.preventDefault();

    const name    = qs('#name',    form).value.trim();
    const email   = qs('#email',   form).value.trim();
    const phone   = qs('#phone',   form).value.trim();
    const message = qs('#message', form).value.trim();

    // Basic validation
    if (!name || !email || !message) {
      resp.className = 'form-response error';
      resp.textContent = 'Please fill in all required fields.';
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      resp.className = 'form-response error';
      resp.textContent = 'Please enter a valid email address.';
      return;
    }

    submitBtn.classList.add('is-loading');
    submitBtn.disabled = true;
    resp.className = 'form-response';
    resp.textContent = '';

    try {
      const res  = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, message }),
      });
      const json = await res.json();

      if (json.success) {
        resp.className = 'form-response success';
        resp.textContent = json.message;
        form.reset();
      } else {
        resp.className = 'form-response error';
        resp.textContent = json.error || 'Something went wrong. Please try again.';
      }
    } catch {
      resp.className = 'form-response error';
      resp.textContent = 'Network error. Please call us directly.';
    } finally {
      submitBtn.classList.remove('is-loading');
      submitBtn.disabled = false;
    }
  });

  // Live error clearing
  qsa('.form-input', form).forEach(input => {
    input.addEventListener('input', () => input.classList.remove('is-error'));
  });
})();
