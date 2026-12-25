/* ==========================================================================
   A MESSAGE OF HOPE — ADEJUMO FAMILY
   Interactive Behaviors, Animations, Accessibility & Gentle Felt Piano Audio
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Page Loader Transition
     ------------------------------------------------------------------------ */
  function initPageLoader() {
    const loader = document.getElementById('page-loader');
    if (!loader) return;

    const hideLoader = () => {
      loader.classList.add('is-hidden');
      loader.setAttribute('aria-hidden', 'true');
    };

    if (prefersReducedMotion) {
      hideLoader();
      return;
    }

    if (document.readyState === 'complete') {
      window.setTimeout(hideLoader, 320);
    } else {
      window.addEventListener('load', () => window.setTimeout(hideLoader, 380), { once: true });
      // Fallback guarantee so loader never hangs on slow assets
      window.setTimeout(hideLoader, 1600);
    }
  }

  /* ------------------------------------------------------------------------
     2. Lucide Icons & AOS Scroll Animations
     ------------------------------------------------------------------------ */
  function initLibraries() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }

    if (window.AOS && typeof window.AOS.init === 'function') {
      window.AOS.init({
        duration: 850,
        easing: 'ease-out-cubic',
        once: true,
        offset: 56,
        disable: () => prefersReducedMotion
      });
    }
  }

  /* ------------------------------------------------------------------------
     3. Header Scroll State, Reading Progress & Back-to-Top
     ------------------------------------------------------------------------ */
  function initScrollBehaviors() {
    const header = document.getElementById('site-header');
    const progressBar = document.getElementById('reading-progress');
    const backToTop = document.getElementById('back-to-top');
    const navLinks = document.querySelectorAll('.nav-link[data-section]');
    const sections = Array.from(navLinks)
      .map((link) => document.getElementById(link.dataset.section))
      .filter(Boolean);

    let ticking = false;

    const updateOnScroll = () => {
      const scrollY = window.scrollY || window.pageYOffset;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;

      if (progressBar) {
        progressBar.style.width = `${progress}%`;
      }

      if (header) {
        if (scrollY > 64) {
          header.classList.remove('is-transparent');
          header.classList.add('is-scrolled');
        } else {
          header.classList.add('is-transparent');
          header.classList.remove('is-scrolled');
        }
      }

      if (backToTop) {
        if (scrollY > 540) {
          backToTop.classList.add('is-visible');
        } else {
          backToTop.classList.remove('is-visible');
        }
      }

      // Active navigation highlight
      const triggerY = scrollY + window.innerHeight * 0.35;
      let activeId = '';
      for (const section of sections) {
        if (section.offsetTop <= triggerY) {
          activeId = section.id;
        }
      }
      navLinks.forEach((link) => {
        link.classList.toggle('is-active', link.dataset.section === activeId);
      });

      ticking = false;
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(updateOnScroll);
        ticking = true;
      }
    }, { passive: true });

    updateOnScroll();

    if (backToTop) {
      backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      });
    }
  }

  /* ------------------------------------------------------------------------
     4. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  function initMobileNav() {
    const toggleBtn = document.getElementById('mobile-menu-toggle');
    const closeBtn = document.getElementById('mobile-menu-close');
    const drawer = document.getElementById('mobile-drawer');
    if (!toggleBtn || !drawer) return;

    const drawerLinks = drawer.querySelectorAll('a');

    const openDrawer = () => {
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      toggleBtn.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      if (closeBtn) closeBtn.focus();
    };

    const closeDrawer = () => {
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      toggleBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    };

    toggleBtn.addEventListener('click', () => {
      const isOpen = drawer.classList.contains('is-open');
      isOpen ? closeDrawer() : openDrawer();
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        closeDrawer();
        toggleBtn.focus();
      });
    }

    drawerLinks.forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        closeDrawer();
        toggleBtn.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Floating Sunlight Particles (Hero Canvas)
     ------------------------------------------------------------------------ */
  function initSunlightParticles() {
    if (prefersReducedMotion) return;
    const canvas = document.getElementById('sunlight-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let animationId = null;
    let isHeroVisible = true;

    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const particleCount = width < 640 ? 22 : 36;
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.1 + Math.random() * 2.4,
      vx: (Math.random() - 0.5) * 0.18,
      vy: -(0.12 + Math.random() * 0.25),
      alpha: 0.15 + Math.random() * 0.42,
      phase: Math.random() * Math.PI * 2,
      speed: 0.006 + Math.random() * 0.012
    }));

    // Pause particle loop when hero scrolls out of view for battery/perf
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        isHeroVisible = entries[0].isIntersecting;
      }, { threshold: 0.02 });
      observer.observe(canvas.parentElement);
    }

    const render = () => {
      if (isHeroVisible) {
        ctx.clearRect(0, 0, width, height);
        for (const p of particles) {
          p.x += p.vx + Math.sin(p.phase) * 0.08;
          p.y += p.vy;
          p.phase += p.speed;

          if (p.y < -12) {
            p.y = height + 12;
            p.x = Math.random() * width;
          }
          if (p.x < -12) p.x = width + 12;
          if (p.x > width + 12) p.x = -12;

          const shimmer = 0.6 + 0.4 * Math.sin(p.phase * 1.4);
          const currentAlpha = p.alpha * shimmer;

          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2.6);
          grad.addColorStop(0, `rgba(255, 248, 226, ${currentAlpha})`);
          grad.addColorStop(0.45, `rgba(214, 189, 135, ${currentAlpha * 0.65})`);
          grad.addColorStop(1, 'rgba(214, 189, 135, 0)');

          ctx.beginPath();
          ctx.fillStyle = grad;
          ctx.arc(p.x, p.y, p.r * 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      animationId = window.requestAnimationFrame(render);
    };

    animationId = window.requestAnimationFrame(render);

    window.addEventListener('pagehide', () => {
      if (animationId) window.cancelAnimationFrame(animationId);
    });
  }

  /* ------------------------------------------------------------------------
     6. Expandable Scripture Cards
     ------------------------------------------------------------------------ */
  function initScriptureExpanders() {
    const buttons = document.querySelectorAll('.scripture-btn[aria-controls]');

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const panelId = btn.getAttribute('aria-controls');
        const panel = document.getElementById(panelId);
        if (!panel) return;

        const isExpanded = btn.getAttribute('aria-expanded') === 'true';
        const nextState = !isExpanded;

        btn.setAttribute('aria-expanded', String(nextState));
        panel.classList.toggle('is-open', nextState);
        panel.setAttribute('aria-hidden', String(!nextState));

        const labelSpan = btn.querySelector('.btn-label');
        if (labelSpan) {
          labelSpan.textContent = nextState ? 'HIDE SCRIPTURE' : 'READ SCRIPTURE';
        }
      });
    });

    // Closing Revelation 21:4 reference badge smoothly opens Revelation 21:3,4 card
    const closingRefBtn = document.getElementById('closing-revelation-link');
    if (closingRefBtn) {
      closingRefBtn.addEventListener('click', () => {
        const card = document.getElementById('scripture-card-1');
        const btn = document.querySelector('[aria-controls="scripture-panel-1"]');
        const panel = document.getElementById('scripture-panel-1');
        if (card) {
          card.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'center' });
        }
        if (btn && panel && btn.getAttribute('aria-expanded') !== 'true') {
          btn.setAttribute('aria-expanded', 'true');
          panel.classList.add('is-open');
          panel.setAttribute('aria-hidden', 'false');
          const labelSpan = btn.querySelector('.btn-label');
          if (labelSpan) labelSpan.textContent = 'HIDE SCRIPTURE';
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     7. Gallery Lightbox Interaction
     ------------------------------------------------------------------------ */
  function initGalleryLightbox() {
    const items = Array.from(document.querySelectorAll('.gallery-card[data-lightbox-src]'));
    const modal = document.getElementById('gallery-lightbox');
    const modalImg = document.getElementById('lightbox-image');
    const modalTitle = document.getElementById('lightbox-title');
    const modalCaption = document.getElementById('lightbox-caption');
    const modalCounter = document.getElementById('lightbox-counter');
    const closeBtn = document.getElementById('lightbox-close');
    const prevBtn = document.getElementById('lightbox-prev');
    const nextBtn = document.getElementById('lightbox-next');

    if (!modal || !items.length) return;

    let currentIndex = 0;
    let lastFocused = null;

    const showItem = (index) => {
      currentIndex = (index + items.length) % items.length;
      const item = items[currentIndex];
      modalImg.src = item.dataset.lightboxSrc;
      modalImg.alt = item.dataset.lightboxAlt || '';
      modalTitle.textContent = item.dataset.lightboxTitle || '';
      modalCaption.textContent = item.dataset.lightboxCaption || '';
      if (modalCounter) {
        modalCounter.textContent = `${currentIndex + 1} / ${items.length}`;
      }
    };

    const openLightbox = (index) => {
      lastFocused = document.activeElement;
      showItem(index);
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      if (closeBtn) closeBtn.focus();
    };

    const closeLightbox = () => {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    };

    items.forEach((item, index) => {
      item.addEventListener('click', () => openLightbox(index));
      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(index);
        }
      });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (prevBtn) prevBtn.addEventListener('click', () => showItem(currentIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => showItem(currentIndex + 1));

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (!modal.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showItem(currentIndex - 1);
      if (e.key === 'ArrowRight') showItem(currentIndex + 1);
    });
  }

  /* ------------------------------------------------------------------------
     8. Original Song Audio Player ("The New World to Come" — jw.org)
     Disabled by default; never autoplays; smooth volume fade-in/fade-out.
     ------------------------------------------------------------------------ */
  function initAudioPlayer() {
    const toggleBtn = document.getElementById('music-toggle');
    const audio = document.getElementById('bg-audio');
    if (!toggleBtn || !audio) return;

    const stateLabel = toggleBtn.querySelector('.music-state');
    const TARGET_VOLUME = 0.65;
    let fadeFrame = null;

    function cancelFade() {
      if (fadeFrame) {
        window.cancelAnimationFrame(fadeFrame);
        fadeFrame = null;
      }
    }

    function fadeVolume(from, to, durationMs, onComplete) {
      cancelFade();
      const startTime = performance.now();
      audio.volume = from;

      const step = (now) => {
        const progress = Math.min(1, (now - startTime) / durationMs);
        audio.volume = Math.max(0, Math.min(1, from + (to - from) * progress));
        if (progress < 1) {
          fadeFrame = window.requestAnimationFrame(step);
        } else {
          fadeFrame = null;
          if (typeof onComplete === 'function') onComplete();
        }
      };

      fadeFrame = window.requestAnimationFrame(step);
    }

    function updateButtonUI(playing) {
      toggleBtn.setAttribute('aria-pressed', String(playing));
      toggleBtn.classList.toggle('is-playing', playing);
      if (stateLabel) {
        stateLabel.textContent = playing ? 'Pause' : 'Play';
      }
      toggleBtn.setAttribute(
        'aria-label',
        playing ? 'Pause The New World to Come' : 'Play The New World to Come'
      );
    }

    async function playSong() {
      try {
        cancelFade();
        audio.volume = 0.01;
        await audio.play();
        updateButtonUI(true);
        fadeVolume(0.01, TARGET_VOLUME, 900);
      } catch (err) {
        updateButtonUI(false);
      }
    }

    function pauseSong() {
      updateButtonUI(false);
      if (audio.paused) return;
      fadeVolume(audio.volume, 0, 500, () => {
        audio.pause();
      });
    }

    toggleBtn.addEventListener('click', () => {
      if (audio.paused) {
        playSong();
      } else {
        pauseSong();
      }
    });

    audio.addEventListener('ended', () => {
      if (!audio.loop) updateButtonUI(false);
    });

    audio.addEventListener('error', () => {
      updateButtonUI(false);
    });
  }

  /* ------------------------------------------------------------------------
     Initialize All Modules
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    initPageLoader();
    initLibraries();
    initScrollBehaviors();
    initMobileNav();
    initSunlightParticles();
    initScriptureExpanders();
    initGalleryLightbox();
    initAudioPlayer();
  });
})();
