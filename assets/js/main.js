/**
 * BL_ADAM_07 Portfolio — Client Interactions
 * Handles header state, mobile navigation, scroll reveal, scroll-spy,
 * hero spotlight, image lightbox, video modal playback, and category filtering.
 */
(() => {
  'use strict';

  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** Keep copyright year current. */
  function initFooterYear() {
    const yearEl = $('#year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  /** Sync sticky header elevation and top scroll progress indicator. */
  function initScrollChrome() {
    const topbar = $('#topbar');
    const progress = $('#progress');
    let ticking = false;

    const update = () => {
      const scrollY = window.scrollY || window.pageYOffset;
      if (topbar) {
        topbar.classList.toggle('scrolled', scrollY > 12);
      }
      if (progress) {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const pct = scrollable > 0 ? Math.min(100, (scrollY / scrollable) * 100) : 0;
        progress.style.width = `${pct}%`;
      }
      ticking = false;
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          window.requestAnimationFrame(update);
          ticking = true;
        }
      },
      { passive: true }
    );
    update();
  }

  /** Toggle and auto-close the mobile navigation drawer. */
  function initMobileMenu() {
    const menuBtn = $('#menuBtn');
    const mobileMenu = $('#mobileMenu');
    if (!menuBtn || !mobileMenu) return () => {};

    const setMenuOpen = (isOpen) => {
      mobileMenu.classList.toggle('open', isOpen);
      menuBtn.classList.toggle('open', isOpen);
      menuBtn.setAttribute('aria-expanded', String(isOpen));
    };

    menuBtn.addEventListener('click', () => {
      setMenuOpen(!mobileMenu.classList.contains('open'));
    });

    $$('a', mobileMenu).forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 780) setMenuOpen(false);
    });

    return () => setMenuOpen(false);
  }

  /** Reveal sections and cards smoothly as they enter the viewport. */
  function initScrollReveal() {
    const targets = $$('[data-reveal]');
    if (!targets.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('in'));
      return;
    }

    targets.forEach((el) => el.classList.add('reveal'));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    targets.forEach((el) => observer.observe(el));
  }

  /** Highlight the active navigation link based on visible page section. */
  function initNavScrollSpy() {
    const links = $$('.navlinks a');
    if (!('IntersectionObserver' in window) || !links.length) return;

    const sectionToLink = new Map();
    links.forEach((link) => {
      const id = link.getAttribute('href')?.slice(1);
      const section = id ? document.getElementById(id) : null;
      if (section) sectionToLink.set(section, link);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((l) => l.classList.remove('active'));
          const activeLink = sectionToLink.get(entry.target);
          if (activeLink) activeLink.classList.add('active');
        });
      },
      { rootMargin: '-42% 0px -52% 0px' }
    );

    sectionToLink.forEach((_, section) => observer.observe(section));
  }

  /** Track pointer coordinates for the subtle radial spotlight in the hero. */
  function initHeroSpotlight() {
    const hero = $('.hero');
    if (!hero || prefersReducedMotion || !window.matchMedia('(hover: hover)').matches) return;

    hero.addEventListener('pointermove', (event) => {
      const rect = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      hero.style.setProperty('--my', `${event.clientY - rect.top}px`);
    });
  }

  /** Initialize grouped 3D gallery lightbox with keyboard & focus support. */
  function initLightbox() {
    const lightbox = $('#lightbox');
    const lbImage = $('#lbImage');
    const lbCaption = $('#lbCaption');
    const lbCount = $('#lbCount');
    const lbClose = $('#lbClose');
    const lbPrev = $('#lbPrev');
    const lbNext = $('#lbNext');
    if (!lightbox || !lbImage || !lbCaption || !lbCount) return null;

    const groups = new Map();
    const itemIndex = new WeakMap();

    $$('[data-full]').forEach((trigger) => {
      const group = trigger.dataset.group || 'default';
      if (!groups.has(group)) groups.set(group, []);
      const list = groups.get(group);
      const thumb = trigger.querySelector('img');
      list.push({
        src: trigger.dataset.full,
        caption: trigger.dataset.caption || '',
        alt: thumb?.alt || trigger.dataset.caption || '',
      });
      itemIndex.set(trigger, list.length - 1);
    });

    let activeGroup = [];
    let activeIndex = 0;
    let opener = null;

    const render = () => {
      const item = activeGroup[activeIndex];
      if (!item) return;
      lbImage.src = item.src;
      lbImage.alt = item.alt;
      lbCaption.textContent = item.caption;
      const current = String(activeIndex + 1).padStart(2, '0');
      const total = String(activeGroup.length).padStart(2, '0');
      lbCount.textContent = `${current} / ${total}`;
    };

    const open = (group, index, trigger) => {
      activeGroup = groups.get(group) || [];
      if (!activeGroup.length) return;
      opener = trigger || document.activeElement;
      activeIndex = Math.max(0, Math.min(index, activeGroup.length - 1));
      render();
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.classList.add('locked');
      lbClose?.focus();
    };

    const close = () => {
      lightbox.classList.remove('open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('locked');
      opener?.focus?.();
      opener = null;
    };

    const step = (delta) => {
      if (!activeGroup.length) return;
      activeIndex = (activeIndex + delta + activeGroup.length) % activeGroup.length;
      render();
    };

    $$('[data-full]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        open(trigger.dataset.group || 'default', itemIndex.get(trigger) ?? 0, trigger);
      });
    });

    lbClose?.addEventListener('click', close);
    lbPrev?.addEventListener('click', () => step(-1));
    lbNext?.addEventListener('click', () => step(1));
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) close();
    });

    return {
      isOpen: () => lightbox.classList.contains('open'),
      close,
      step,
    };
  }

  /** Initialize modal HTML5 video player with clean media teardown. */
  function initVideoModal() {
    const vmodal = $('#vmodal');
    const vplayer = $('#vplayer');
    const vmTitle = $('#vmTitle');
    const vmCat = $('#vmCat');
    const vmClose = $('#vmClose');
    const vmError = $('#vmError');
    if (!vmodal || !vplayer || !vmTitle || !vmCat) return null;

    let opener = null;

    const open = (card) => {
      opener = card || document.activeElement;
      vmTitle.textContent = card.dataset.title || 'Video';
      vmCat.textContent = card.dataset.sub || card.dataset.cat || '';
      if (vmError) vmError.hidden = true;
      vplayer.setAttribute('poster', card.dataset.poster || '');
      vplayer.src = card.dataset.video || '';
      vmodal.classList.add('open');
      vmodal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('locked');
      vmClose?.focus();

      const attempt = vplayer.play();
      if (attempt && typeof attempt.catch === 'function') {
        attempt.catch(() => {
          /* Autoplay may be blocked by browser policy; native controls remain active. */
        });
      }
    };

    const close = () => {
      vplayer.pause();
      vplayer.removeAttribute('src');
      vplayer.removeAttribute('poster');
      vplayer.load();
      if (vmError) vmError.hidden = true;
      vmodal.classList.remove('open');
      vmodal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('locked');
      opener?.focus?.();
      opener = null;
    };

    vplayer.addEventListener('error', () => {
      if (vmodal.classList.contains('open') && vmError) {
        vmError.hidden = false;
      }
    });

    $$('.video-card').forEach((card) => {
      card.addEventListener('click', () => open(card));
    });

    vmClose?.addEventListener('click', close);
    vmodal.addEventListener('click', (event) => {
      if (event.target === vmodal) close();
    });

    return {
      isOpen: () => vmodal.classList.contains('open'),
      close,
    };
  }

  /** Bind category filter buttons and keep displayed counts synchronized. */
  function initVideoFilters() {
    const filters = $$('.filter');
    const videoCards = $$('.video-card');
    const videoCountEl = $('#videoCount');

    if (videoCountEl) {
      videoCountEl.textContent = String(videoCards.length).padStart(2, '0');
    }

    filters.forEach((btn) => {
      const category = btn.dataset.filter || 'all';
      const count =
        category === 'all'
          ? videoCards.length
          : videoCards.filter((card) => card.dataset.cat === category).length;

      const badge = btn.querySelector('b');
      if (badge) badge.textContent = String(count).padStart(2, '0');

      btn.addEventListener('click', () => {
        filters.forEach((other) => {
          const isActive = other === btn;
          other.classList.toggle('active', isActive);
          other.setAttribute('aria-pressed', String(isActive));
        });

        videoCards.forEach((card) => {
          const hide = category !== 'all' && card.dataset.cat !== category;
          card.classList.toggle('is-hidden', hide);
        });
      });
    });
  }

  /* Bootstrap */
  initFooterYear();
  initScrollChrome();
  const closeMenu = initMobileMenu();
  initScrollReveal();
  initNavScrollSpy();
  initHeroSpotlight();
  const lightbox = initLightbox();
  const videoModal = initVideoModal();
  initVideoFilters();

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeMenu();
      if (lightbox?.isOpen()) lightbox.close();
      if (videoModal?.isOpen()) videoModal.close();
      return;
    }

    if (lightbox?.isOpen()) {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        lightbox.step(1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        lightbox.step(-1);
      }
    }
  });
})();
