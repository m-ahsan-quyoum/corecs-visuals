/**
 * CoreCs.visuals — Scroll Reveals & Subtle Hero Network Canvas
 * Animates only transform and opacity. Respects prefers-reduced-motion.
 * Automatically pauses the hero canvas when off screen or when the tab is hidden.
 */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let revealObserver = null;

  function revealElement(el) {
    el.classList.add('is-visible');
  }

  function createRevealObserver() {
    if (!('IntersectionObserver' in window) || prefersReducedMotion) {
      return null;
    }

    return new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            revealElement(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: '0px 0px -24px 0px'
      }
    );
  }

  function observeNewReveals(scope) {
    const root = scope || document;
    const targets = root.querySelectorAll('.reveal:not(.is-visible)');

    if (!targets.length) {
      return;
    }

    if (!revealObserver) {
      targets.forEach(revealElement);
      return;
    }

    targets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      // Immediately show elements already inside or above the viewport on load or re-render
      if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
        revealElement(el);
      } else if (rect.bottom <= 0) {
        revealElement(el);
      } else {
        revealObserver.observe(el);
      }
    });
  }

  function initHeroEntrance() {
    if (prefersReducedMotion) {
      document.documentElement.classList.add('hero-ready');
      return;
    }

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        document.documentElement.classList.add('hero-ready');
      });
    });
  }

  function initHeroNetwork() {
    const canvas = document.getElementById('hero-canvas');
    const heroSection = document.getElementById('top');

    if (!canvas || !heroSection || prefersReducedMotion) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    let width = 0;
    let height = 0;
    let dpr = 1;
    let nodes = [];
    let rafId = null;
    let isHeroVisible = true;
    let isPageVisible = !document.hidden;

    const MAX_LINK_DISTANCE = 148;

    function buildNodes() {
      const isCompact = width < 768;
      const targetCount = isCompact ? 18 : 34;
      nodes = [];

      for (let i = 0; i < targetCount; i += 1) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.28,
          vy: (Math.random() - 0.5) * 0.28,
          radius: Math.random() > 0.72 ? 3 : 2
        });
      }
    }

    function resize() {
      const rect = heroSection.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      buildNodes();
      drawFrame(false);
    }

    function drawFrame(advance) {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i += 1) {
        const node = nodes[i];
        if (advance) {
          node.x += node.vx;
          node.y += node.vy;

          if (node.x < 0 || node.x > width) {
            node.vx *= -1;
            node.x = Math.max(0, Math.min(width, node.x));
          }
          if (node.y < 0 || node.y > height) {
            node.vy *= -1;
            node.y = Math.max(0, Math.min(height, node.y));
          }
        }
      }

      // Draw subtle blueprint connections
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);

          if (dist < MAX_LINK_DISTANCE) {
            const alpha = (1 - dist / MAX_LINK_DISTANCE) * 0.14;
            ctx.strokeStyle = `rgba(37, 99, 235, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Draw subtle nodes
      for (let i = 0; i < nodes.length; i += 1) {
        const node = nodes[i];
        ctx.fillStyle = node.radius > 2 ? 'rgba(37, 99, 235, 0.24)' : 'rgba(100, 116, 139, 0.22)';
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function loop() {
      if (!isHeroVisible || !isPageVisible) {
        rafId = null;
        return;
      }

      drawFrame(true);
      rafId = window.requestAnimationFrame(loop);
    }

    function start() {
      if (!rafId && isHeroVisible && isPageVisible) {
        rafId = window.requestAnimationFrame(loop);
      }
    }

    function stop() {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    if ('IntersectionObserver' in window) {
      const heroObserver = new IntersectionObserver(
        (entries) => {
          isHeroVisible = entries[0].isIntersecting;
          if (isHeroVisible) {
            start();
          } else {
            stop();
          }
        },
        { threshold: 0.01 }
      );
      heroObserver.observe(heroSection);
    }

    document.addEventListener('visibilitychange', () => {
      isPageVisible = !document.hidden;
      if (isPageVisible) {
        start();
      } else {
        stop();
      }
    });

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resize();
        start();
      }, 180);
    });

    resize();
    start();
  }

  function init() {
    revealObserver = createRevealObserver();
    initHeroEntrance();
    observeNewReveals(document);
    initHeroNetwork();

    // Ensure no elements remain hidden if a user scrolls very quickly
    window.addEventListener(
      'scroll',
      () => {
        if (!revealObserver) {
          return;
        }
        document.querySelectorAll('.reveal:not(.is-visible)').forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight * 0.96) {
            revealElement(el);
            revealObserver.unobserve(el);
          }
        });
      },
      { passive: true }
    );
  }

  window.CoreCsAnimations = {
    observeNewReveals,
    revealElement
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
