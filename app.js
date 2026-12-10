/* =========================================================
   NIVAAN INDUSTRIES — App JS
   ========================================================= */

(function () {
  'use strict';

  /* ---- NAV ---- */
  const nav = document.getElementById('site-nav');
  const hamburger = document.getElementById('nav-hamburger');
  const mobileMenu = document.getElementById('mobile-menu');

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      const open = hamburger.classList.toggle('open');
      mobileMenu.classList.toggle('open', open);
    });
    // Close on mobile link click
    mobileMenu.querySelectorAll('.mobile-link, .mobile-cta').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
      });
    });
  }

  /* ---- SMOOTH SCROLL FOR ANCHOR LINKS ---- */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = 80;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  /* ---- SCROLL REVEAL (Intersection Observer) ---- */
  const revealEls = document.querySelectorAll(
    '.reveal-up, .reveal-left, .reveal-right, .reveal-scale'
  );
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  revealEls.forEach(el => revealObserver.observe(el));

  /* ---- LAYERS ANIMATION ---- */
  const boardLayers = document.querySelectorAll('.board-layer');
  const layerObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        boardLayers.forEach(l => l.classList.add('visible'));
        layerObserver.disconnect();
      }
    });
  }, { threshold: 0.2 });
  const boardEl = document.getElementById('exploded-board');
  if (boardEl) layerObserver.observe(boardEl);

  /* ---- ANIMATED COUNTERS ---- */
  function animateCounter(el) {
    const target = parseFloat(el.dataset.target);
    const suffix = el.dataset.suffix || '';
    const decimal = parseInt(el.dataset.decimal || '0', 10);
    const duration = 1800;
    const start = performance.now();

    function step(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      const value = target * ease;
      el.textContent = value.toFixed(decimal) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  const counterEls = document.querySelectorAll('[data-target]');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  counterEls.forEach(el => counterObserver.observe(el));

  /* ---- BOX BUILDER ---- */
  const specL = document.getElementById('spec-l');
  const specW = document.getElementById('spec-w');
  const specH = document.getElementById('spec-h');
  const specVol = document.getElementById('spec-vol');
  const specLoad = document.getElementById('spec-load');
  const boardRadios = document.querySelectorAll('input[name="board-type"]');
  const previewPhoto = document.getElementById('preview-photo');
  const previewPlyBadge = document.getElementById('preview-ply-badge');
  const previewDimsBadge = document.getElementById('preview-dims-badge');
  const previewBoardLabel = document.getElementById('preview-board-label');
  const previewVolLabel = document.getElementById('preview-vol-label');

  // Board type stacking-load multipliers and preview assets
  const boardData = {
    '3ply': {
      name: '3-Ply Single Wall',
      badge: '3-Ply · B-Flute',
      img: 'images/3ply-standard.jpg',
      loadFactor: 1.0
    },
    '5ply': {
      name: '5-Ply Double Wall',
      badge: '5-Ply · BC-Flute',
      img: 'images/5ply-heavy.jpg',
      loadFactor: 1.8
    },
    '7ply': {
      name: '7-Ply Triple Wall',
      badge: '7-Ply · Triple Wall',
      img: 'images/pallet-boxes.jpg',
      loadFactor: 2.8
    },
    '9ply': {
      name: '9-Ply Quad Wall',
      badge: '9-Ply · Quad Wall',
      img: 'images/pallet-boxes.jpg',
      loadFactor: 4.0
    },
  };
  const BASE_LOAD = 200; // kg per m² of base area at 5-ply

  function getSelectedBoard() {
    for (const r of boardRadios) {
      if (r.checked) return r.value;
    }
    return '5ply';
  }

  function updateSpec() {
    const L = parseFloat(specL?.value) || 400;
    const W = parseFloat(specW?.value) || 300;
    const H = parseFloat(specH?.value) || 250;
    const board = getSelectedBoard();
    const bd = boardData[board];

    const volLitres = (L * W * H) / 1e6;
    const baseAreaM2 = (L / 1000) * (W / 1000);
    const loadKg = Math.round(BASE_LOAD * baseAreaM2 * bd.loadFactor);

    if (specVol)  specVol.textContent  = volLitres.toFixed(1) + ' L';
    if (specLoad) specLoad.textContent = loadKg + ' kg';
    if (previewBoardLabel) previewBoardLabel.textContent = bd.name;
    if (previewVolLabel)   previewVolLabel.textContent   = volLitres.toFixed(1) + ' L';
    if (previewPlyBadge)   previewPlyBadge.textContent   = bd.badge;
    if (previewDimsBadge)  previewDimsBadge.textContent  = `${L} × ${W} × ${H} mm`;
    if (previewPhoto) {
      previewPhoto.src = bd.img;
      previewPhoto.alt = `${bd.name} corrugated box preview`;
    }

    // Update board option visual
    document.querySelectorAll('.board-option').forEach(opt => {
      opt.classList.remove('board-option-checked');
    });
    const checkedOpt = document.querySelector(`input[name="board-type"]:checked`);
    if (checkedOpt) {
      checkedOpt.closest('.board-option').classList.add('board-option-checked');
    }
  }

  [specL, specW, specH].forEach(inp => {
    if (inp) inp.addEventListener('input', updateSpec);
  });
  boardRadios.forEach(r => r.addEventListener('change', updateSpec));

  // Pass spec to quote form
  const specToQuote = document.getElementById('spec-to-quote');
  if (specToQuote) {
    specToQuote.addEventListener('click', () => {
      const L = specL?.value || '400';
      const W = specW?.value || '300';
      const H = specH?.value || '250';
      const board = getSelectedBoard();
      const bd = boardData[board];
      const detailsField = document.getElementById('f-details');
      if (detailsField) {
        detailsField.value = `Custom spec from builder:\nDimensions: ${L} × ${W} × ${H} mm\nBoard Type: ${bd.name}`;
      }
    });
  }

  // Initial render
  updateSpec();

  /* ---- QUOTE FORM ---- */
  const quoteForm = document.getElementById('quote-form');
  const WHATSAPP_NUMBER = '919632410505';
  const SALES_EMAIL = 'sales@nivaanindustries.com';

  if (quoteForm) {
    quoteForm.addEventListener('submit', (e) => {
      e.preventDefault();

      if (!quoteForm.checkValidity()) {
        quoteForm.reportValidity();
        return;
      }

      const company = quoteForm.querySelector('[name="company"]').value.trim();
      const email = quoteForm.querySelector('[name="email"]').value.trim();
      const volume = quoteForm.querySelector('[name="volume"]');
      const useCase = quoteForm.querySelector('[name="use_case"]');
      const details = quoteForm.querySelector('[name="details"]').value.trim();
      const message = [
        'Hello Nivaan Industries, I would like to request a B2B packaging quote.',
        `Company: ${company}`,
        `Work email: ${email}`,
        `Monthly volume: ${volume.selectedOptions[0]?.text || ''}`,
        `Primary use case: ${useCase.selectedOptions[0]?.text || ''}`,
        details ? `Additional details: ${details}` : ''
      ].filter(Boolean).join('\n');

      const subject = `B2B Packaging Quote Request - ${company}`;
      const channel = e.submitter?.dataset.channel || 'whatsapp';

      if (channel === 'email') {
        window.location.href = `mailto:${SALES_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
        return;
      }

      const encodedMessage = encodeURIComponent(message);
      const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
      const whatsappUrl = isMobile
        ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`
        : `https://web.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${encodedMessage}`;
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    });
  }

  /* ---- PLY CARD INTERACTION ---- */
  document.querySelectorAll('.ply-card').forEach(card => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.ply-card').forEach(c => c.classList.remove('ply-card-active'));
      card.classList.add('ply-card-active');
    });
  });

  /* ---- INDUSTRY CARDS colour inheritance fix ---- */
  document.querySelectorAll('.industry-card').forEach(card => {
    const color = card.style.getPropertyValue('--ind-color') || '#A86428';
    const iconWrap = card.querySelector('.industry-icon-wrap');
    if (iconWrap) {
      iconWrap.style.background = color + '18';
    }
  });

  /* ---- PRODUCT CARD HOVER & QUOTE PREFILL ---- */
  document.querySelectorAll('.product-card').forEach(card => {
    const color = card.dataset.color || '#A86428';
    card.addEventListener('mouseenter', () => {
      card.style.borderColor = color + '60';
    });
    card.addEventListener('mouseleave', () => {
      card.style.borderColor = '';
    });
    card.addEventListener('click', (e) => {
      const name = card.querySelector('.product-name')?.textContent.trim();
      const spec = card.querySelector('.product-spec')?.textContent.trim();
      const detailsField = document.getElementById('f-details');
      if (detailsField && name) {
        detailsField.value = `Product inquiry: ${name}${spec ? ` (${spec})` : ''}`;
      }
      if (!e.target.closest('a')) {
        const quoteSection = document.getElementById('quote');
        if (quoteSection) {
          const top = quoteSection.getBoundingClientRect().top + window.scrollY - 80;
          window.scrollTo({ top, behavior: 'smooth' });
        }
      }
    });
  });

  /* ---- INITIAL CALL on DOM ready ---- */
  function revealAboveFold() {
    revealEls.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight) {
        el.classList.add('revealed');
      }
    });
  }
  document.addEventListener('DOMContentLoaded', revealAboveFold);
  window.addEventListener('load', revealAboveFold);

})();
