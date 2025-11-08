// app.js
// Lightweight interactions: header state, mobile menu, reveal on scroll,
// carousel with keyboard & swipe support, modal for project details, contact form validation + fake submit.

document.addEventListener('DOMContentLoaded', () => {
  // header shrink on scroll
  const header = document.getElementById('siteHeader');
  const hero = document.querySelector('.hero');
  const observerOptions = { root: null, rootMargin: '0px', threshold: 0.05 };

  const headerObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) header.setAttribute('data-state', 'scrolled');
      else header.setAttribute('data-state', 'top');
    });
  }, observerOptions);
  if (hero) headerObserver.observe(hero);

  // mobile nav toggle
  const toggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  toggle?.addEventListener('click', () => {
    const opened = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!opened));
    if (opened) { mobileMenu.hidden = true; } else { mobileMenu.hidden = false; mobileMenu.querySelector('a')?.focus(); }
  });

  // reveal on scroll simple
  const reveals = document.querySelectorAll('.reveal');
  const rObserver = new IntersectionObserver((ents) => {
    ents.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); rObserver.unobserve(e.target); }
    });
  }, {threshold: .12});
  reveals.forEach(r => rObserver.observe(r));

  // portfolio carousel basic
  function initCarousel(carousel) {
    const track = carousel.querySelector('.carousel-track');
    const slides = Array.from(track.children);
    const left = carousel.querySelector('[data-action="prev"]');
    const right = carousel.querySelector('[data-action="next"]');

    // autoplay
    let autoplay = carousel.dataset.autoplay === 'true';
    let interval = Number(carousel.dataset.interval) || 4000;
    let timer = null;

    function start() { if (autoplay) timer = setInterval(() => scrollNext(), interval); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }

    function scrollNext() {
      // scroll by width of one slide
      if (!track) return;
      const w = slides[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).gap || 18);
      track.scrollBy({left: w, behavior: 'smooth'});
    }
    function scrollPrev() {
      if (!track) return;
      const w = slides[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).gap || 18);
      track.scrollBy({left: -w, behavior: 'smooth'});
    }

    right?.addEventListener('click', () => { stop(); scrollNext(); start(); });
    left?.addEventListener('click', () => { stop(); scrollPrev(); start(); });

    // keyboard
    carousel.addEventListener('keydown', (ev) => {
      if (ev.key === 'ArrowRight') { ev.preventDefault(); scrollNext(); }
      if (ev.key === 'ArrowLeft') { ev.preventDefault(); scrollPrev(); }
    });

    // swipe support
    let startX = 0, isDown = false;
    track.addEventListener('pointerdown', (e) => { isDown = true; startX = e.clientX; track.style.scrollBehavior = 'auto'; stop(); });
    track.addEventListener('pointerup', (e) => { if (!isDown) return; isDown = false; track.style.scrollBehavior = ''; const dx = startX - e.clientX; if (dx > 40) scrollNext(); else if (dx < -40) scrollPrev(); start(); });
    track.addEventListener('pointercancel', () => { isDown = false; track.style.scrollBehavior = ''; start(); });

    // pause on hover/focus
    carousel.addEventListener('mouseenter', stop);
    carousel.addEventListener('mouseleave', start);
    carousel.addEventListener('focusin', stop);
    carousel.addEventListener('focusout', start);

    // click opens modal with details
    slides.forEach(slide => {
      slide.addEventListener('click', () => {
        const title = slide.dataset.title || slide.querySelector('h3')?.innerText || '';
        const desc = slide.dataset.desc || slide.querySelector('p')?.innerText || '';
        const img = slide.querySelector('img')?.src || '';
        openModal({title, desc, img});
      });
    });

    start();
  }

  const car = document.getElementById('portfolioCarousel');
  if (car) initCarousel(car);

  // modal handling
  const modal = document.getElementById('modal');
  const modalTitle = document.getElementById('modalTitle');
  const modalDesc = document.getElementById('modalDesc');
  const modalImg = document.getElementById('modalImg');
  const modalClose = document.getElementById('modalClose');

  function openModal({title, desc, img}) {
    modalTitle.textContent = title;
    modalDesc.textContent = desc;
    modalImg.src = img;
    modalImg.alt = title;
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    modalClose.focus();
  }
  function closeModal() {
    modal.setAttribute('aria-hidden', 'true');
    modalImg.src = '';
    document.body.style.overflow = '';
  }
  modalClose?.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal.getAttribute('aria-hidden') === 'false') closeModal(); });

  // contact form — client validation + fake submit (replace with real endpoint)
  const form = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');
  const sendBtn = document.getElementById('sendBtn');
  const scheduleBtn = document.getElementById('scheduleBtn');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      // simple validation
      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const message = form.message.value.trim();
      if (!name || !email || !message) {
        formStatus.textContent = 'Please complete required fields';
        return;
      }
      sendBtn.disabled = true;
      sendBtn.textContent = 'Sending…';
      formStatus.textContent = '';

      // Replace the URL with your serverless endpoint / API
      const endpoint = '/api/contact'; // TODO replace with real endpoint e.g. Netlify/Google Cloud Function/Azure
      const payload = {name, email, company: form.company.value.trim(), message};

      try {
        // Fake network for demo; swap to fetch(endpoint, {method:'POST', ...})
        await new Promise(r => setTimeout(r, 900)); // simulate
        // If you have a real endpoint, uncomment below:
        // const res = await fetch(endpoint, {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload)});
        // if (!res.ok) throw new Error('Network error');
        formStatus.textContent = 'Thanks — we received your message. We will reply within 2 business days.';
        form.reset();
      } catch (err) {
        formStatus.textContent = 'Sorry — something went wrong. Try again later.';
      } finally {
        sendBtn.disabled = false;
        sendBtn.textContent = 'Send message';
      }
    });
  }

  // schedule button
  scheduleBtn?.addEventListener('click', () => {
    // replace with your calendly / meeting link
    window.open('https://calendly.com/your-scheduling-link', '_blank', 'noopener');
  });

  // set year
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // accessibility improvement: focus trap on modal (minimal)
  // (For production, use a robust focus-trap library if needed)

});
