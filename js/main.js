/**
 * CropConnect - Main Application Entry
 * Handles sticky navbar state, mobile drawer, smooth scrolling,
 * section scroll spy, crop category filtering, scroll reveals,
 * and static lot preview modal.
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('site-header');
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  /* ------------------------------------------------------------------------
     1. Sticky Header Scroll State
     ------------------------------------------------------------------------ */
  const handleHeaderScroll = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };

  handleHeaderScroll();
  window.addEventListener('scroll', handleHeaderScroll, { passive: true });

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const setNavMenuState = (open) => {
    if (!navMenu || !navToggle) return;
    navMenu.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Toggle navigation menu');
  };

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const willOpen = !navMenu.classList.contains('is-open');
      setNavMenuState(willOpen);
    });

    navMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setNavMenuState(false));
    });

    document.addEventListener('click', (event) => {
      if (!navMenu.classList.contains('is-open')) return;
      if (!navMenu.contains(event.target) && !navToggle.contains(event.target)) {
        setNavMenuState(false);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navMenu.classList.contains('is-open')) {
        setNavMenuState(false);
        navToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 900 && navMenu.classList.contains('is-open')) {
        setNavMenuState(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Smooth Scrolling for In-Page Anchor Links
     ------------------------------------------------------------------------ */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      event.preventDefault();
      const headerHeight = header ? header.offsetHeight : 0;
      const targetTop = targetEl.getBoundingClientRect().top + window.scrollY - headerHeight - 12;

      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });

      if (anchor.classList.contains('nav-link')) {
        navLinks.forEach((link) => link.classList.remove('is-active'));
        anchor.classList.add('is-active');
      }
    });
  });

  /* ------------------------------------------------------------------------
     4. Active Nav Link Highlight on Scroll
     ------------------------------------------------------------------------ */
  const sections = document.querySelectorAll('section[id]');

  if (sections.length > 0 && 'IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            const matches = link.getAttribute('href') === `#${id}`;
            link.classList.toggle('is-active', matches);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );

    sections.forEach((section) => navObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     5. Subtle Scroll Reveal Animations
     ------------------------------------------------------------------------ */
  const revealElements = document.querySelectorAll('.reveal');

  if (revealElements.length > 0 && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12 }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     6. Featured Crops Category Filter
     ------------------------------------------------------------------------ */
  const filterButtons = document.querySelectorAll('.filter-pill');
  const cropCards = document.querySelectorAll('.crop-card');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      filterButtons.forEach((item) => item.classList.remove('is-active'));
      btn.classList.add('is-active');

      cropCards.forEach((card) => {
        const category = card.dataset.category;
        const visible = filter === 'all' || category === filter;
        card.classList.toggle('is-hidden', !visible);
      });
    });
  });

  /* ------------------------------------------------------------------------
     7. Static Lot Preview Modal (No Backend / Demo Only)
     ------------------------------------------------------------------------ */
  const modalBackdrop = document.getElementById('crop-modal');
  const modalCloseBtn = document.getElementById('modal-close');
  const modalTitle = document.getElementById('modal-crop-title');
  const modalPrice = document.getElementById('modal-crop-price');
  const modalQuantity = document.getElementById('modal-crop-quantity');
  const modalLocation = document.getElementById('modal-crop-location');
  const modalFarmer = document.getElementById('modal-crop-farmer');
  const modalDesc = document.getElementById('modal-crop-desc');
  let lastFocusedTrigger = null;

  const closeModal = () => {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (lastFocusedTrigger) {
      lastFocusedTrigger.focus();
      lastFocusedTrigger = null;
    }
  };

  document.querySelectorAll('.js-view-crop').forEach((button) => {
    button.addEventListener('click', () => {
      if (!modalBackdrop) return;
      lastFocusedTrigger = button;
      if (modalTitle) modalTitle.textContent = button.dataset.name || 'Produce Lot';
      if (modalPrice) modalPrice.textContent = button.dataset.price || '-';
      if (modalQuantity) modalQuantity.textContent = button.dataset.quantity || '-';
      if (modalLocation) modalLocation.textContent = button.dataset.location || '-';
      if (modalFarmer) modalFarmer.textContent = button.dataset.farmer || 'Verified Farm';
      if (modalDesc) modalDesc.textContent = button.dataset.desc || '';

      modalBackdrop.classList.add('is-open');
      modalBackdrop.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
      if (modalCloseBtn) {
        modalCloseBtn.focus();
      }
    });
  });

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeModal);
  }

  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (event) => {
      if (event.target === modalBackdrop) {
        closeModal();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (!modalBackdrop.classList.contains('is-open')) return;

      if (event.key === 'Escape') {
        closeModal();
        return;
      }

      if (event.key === 'Tab') {
        const focusable = modalBackdrop.querySelectorAll(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;

        const firstEl = focusable[0];
        const lastEl = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === firstEl) {
          event.preventDefault();
          lastEl.focus();
        } else if (!event.shiftKey && document.activeElement === lastEl) {
          event.preventDefault();
          firstEl.focus();
        }
      }
    });
  }
});
