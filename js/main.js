/**
 * CoreCs.visuals — Main Application Logic
 * Plain vanilla JavaScript, zero dependencies, ready for static hosting and in-app browsers.
 */

(function () {
  'use strict';

  const config = window.SITE_CONFIG || {};
  const toolsList = Array.isArray(window.TOOLS) ? window.TOOLS : [];

  /**
   * Placeholder analytics hook. Connect this to GA4, Plausible, Umami, or any provider later.
   */
  function trackClick(toolId, action) {
    try {
      const payload = {
        toolId: String(toolId || 'unknown'),
        action: String(action || 'click'),
        timestamp: new Date().toISOString()
      };
      // Replace this dispatch or log with your analytics SDK when ready.
      if (typeof window.dispatchEvent === 'function') {
        window.dispatchEvent(new CustomEvent('corecs:track', { detail: payload }));
      }
      if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        console.info('[trackClick]', payload);
      }
    } catch (error) {
      // Never block navigation if tracking fails
    }
  }

  window.trackClick = trackClick;

  function sanitizeDigits(value) {
    return String(value || '').replace(/\D/g, '');
  }

  function buildWhatsAppUrl(message) {
    const number = sanitizeDigits(config.WHATSAPP_NUMBER);
    const encoded = message ? `?text=${encodeURIComponent(message)}` : '';
    if (!number || /^0+$/.test(number)) {
      return `#contact`;
    }
    return `https://wa.me/${number}${encoded}`;
  }

  function isNewThisWeek(isoDate) {
    if (!isoDate) {
      return false;
    }
    const added = new Date(`${isoDate}T00:00:00`);
    if (Number.isNaN(added.getTime())) {
      return false;
    }
    const now = new Date();
    const diffMs = now.getTime() - added.getTime();
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
    return diffMs >= -86400000 && diffMs <= sevenDaysMs;
  }

  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) {
      return;
    }
    toast.textContent = message;
    toast.hidden = false;

    window.clearTimeout(showToast.timerId);
    showToast.timerId = window.setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  }

  /* ==========================================================================
     1. Config Hydration (contact info, social URLs, owner name, copyright year)
     ========================================================================== */
  function hydrateConfig() {
    const ownerNameEl = document.getElementById('owner-name');
    if (ownerNameEl && config.MY_NAME) {
      ownerNameEl.textContent = config.MY_NAME;
    }

    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }

    // Bind links declared with data-config-href
    document.querySelectorAll('[data-config-href]').forEach((anchor) => {
      const key = anchor.getAttribute('data-config-href');
      if (key && config[key]) {
        anchor.setAttribute('href', config[key]);
      }
    });

    // Phone
    const phoneLink = document.getElementById('contact-phone');
    const phoneText = document.getElementById('contact-phone-text');
    if (config.PHONE_NUMBER) {
      const telDigits = String(config.PHONE_NUMBER).replace(/[^\d+]/g, '');
      if (phoneLink) {
        phoneLink.setAttribute('href', `tel:${telDigits}`);
      }
      if (phoneText) {
        phoneText.textContent = config.PHONE_NUMBER;
      }
    }

    // Direct WhatsApp chat links
    const directChatUrl = buildWhatsAppUrl('Hello CoreCs.visuals, I would like to connect.');
    const contactWa = document.getElementById('contact-whatsapp');
    const contactWaText = document.getElementById('contact-whatsapp-text');
    const floatingWa = document.getElementById('floating-wa');

    if (contactWa) {
      contactWa.setAttribute('href', directChatUrl);
      if (directChatUrl === '#contact') {
        contactWa.removeAttribute('target');
      }
    }
    if (contactWaText) {
      contactWaText.textContent = config.PHONE_NUMBER && !config.PHONE_NUMBER.includes('000 000')
        ? config.PHONE_NUMBER
        : 'Start a direct chat';
    }
    if (floatingWa) {
      floatingWa.setAttribute('href', directChatUrl);
      if (directChatUrl === '#contact') {
        floatingWa.removeAttribute('target');
      }
    }

    // Email
    const emailLink = document.getElementById('contact-email');
    const emailText = document.getElementById('contact-email-text');
    const footerEmail = document.getElementById('footer-email');
    if (config.EMAIL) {
      const mailto = `mailto:${config.EMAIL}`;
      if (emailLink) {
        emailLink.setAttribute('href', mailto);
      }
      if (footerEmail) {
        footerEmail.setAttribute('href', mailto);
      }
      if (emailText) {
        emailText.textContent = config.EMAIL;
      }
    }
  }

  /* ==========================================================================
     2. Sticky Header & Accessible Mobile Menu
     ========================================================================== */
  function initHeaderAndMenu() {
    const header = document.getElementById('site-header');
    const toggle = document.getElementById('menu-toggle');
    const mobileMenu = document.getElementById('mobile-menu');

    function updateHeaderShadow() {
      if (!header) {
        return;
      }
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    }

    updateHeaderShadow();
    window.addEventListener('scroll', updateHeaderShadow, { passive: true });

    if (!toggle || !mobileMenu) {
      return;
    }

    function setMenuOpen(isOpen) {
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
      mobileMenu.hidden = !isOpen;
    }

    toggle.addEventListener('click', () => {
      const expanded = toggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!expanded);
    });

    // Close after tapping any link inside the mobile menu
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        setMenuOpen(false);
      });
    });

    // Close on Escape key
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !mobileMenu.hidden) {
        setMenuOpen(false);
        toggle.focus();
      }
    });

    // Close when tapping outside the header
    document.addEventListener('click', (event) => {
      if (!mobileMenu.hidden && header && !header.contains(event.target)) {
        setMenuOpen(false);
      }
    });

    // Close if resized to desktop breakpoint
    window.addEventListener('resize', () => {
      if (window.innerWidth >= 1024 && !mobileMenu.hidden) {
        setMenuOpen(false);
      }
    });
  }

  /* ==========================================================================
     3. Hero Demo Video Graceful Fallback
     ========================================================================== */
  function initHeroVideo() {
    const video = document.getElementById('hero-demo-video');
    const fallback = document.getElementById('hero-demo-fallback');

    if (!video || !fallback) {
      return;
    }

    const demoUrl = typeof config.DEMO_VIDEO_URL === 'string' ? config.DEMO_VIDEO_URL.trim() : '';

    function showFallback() {
      video.hidden = true;
      fallback.hidden = false;
    }

    // Keep the crisp poster visible with zero 404 network error until a demo MP4 is configured
    if (!demoUrl) {
      showFallback();
      return;
    }

    video.addEventListener('error', showFallback);
    video.src = demoUrl;
    video.hidden = false;
    fallback.hidden = true;

    // Ensure muted autoplay works cleanly inside mobile/in-app browsers
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Leave poster visible silently if autoplay is blocked
      });
    }
  }

  /* ==========================================================================
     4. Tools & Solutions Rendering + Live Search + Direct Hash Highlighting
     ========================================================================== */
  function createSvgIcon(pathMarkup) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '18');
    svg.setAttribute('height', '18');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = pathMarkup;
    return svg;
  }

  function buildToolCard(tool, options) {
    const opts = options || {};
    const isCanonical = Boolean(opts.isCanonical);
    const delayMs = opts.delayMs || 0;
    const isPro = String(tool.badge || '').toLowerCase() === 'pro';
    const recent = isNewThisWeek(tool.dateAdded);

    const card = document.createElement('article');
    card.className = 'tool-card reveal';
    card.setAttribute('role', 'listitem');
    card.setAttribute('data-tool-id', tool.id);
    card.style.setProperty('--reveal-delay', `${Math.min(delayMs, 400)}ms`);

    if (isCanonical) {
      card.id = tool.id;
    }

    // Thumbnail
    const thumbWrap = document.createElement('div');
    thumbWrap.className = 'tool-thumb-wrap';
    const img = document.createElement('img');
    img.className = 'tool-thumb';
    img.src = tool.thumbnail;
    img.alt = `${tool.name} preview`;
    img.width = 640;
    img.height = 380;
    img.loading = 'lazy';
    thumbWrap.appendChild(img);

    // Body
    const body = document.createElement('div');
    body.className = 'tool-body';

    const metaRow = document.createElement('div');
    metaRow.className = 'tool-meta-row';

    const badges = document.createElement('div');
    badges.className = 'tool-badges';

    const planBadge = document.createElement('span');
    planBadge.className = isPro ? 'badge badge-pro' : 'badge badge-free';
    planBadge.textContent = isPro ? 'Pro' : 'Free';
    badges.appendChild(planBadge);

    if (recent) {
      const newBadge = document.createElement('span');
      newBadge.className = 'badge badge-new';
      newBadge.textContent = 'New';
      badges.appendChild(newBadge);
    }

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'copy-link-btn';
    copyBtn.setAttribute('aria-label', `Copy direct link for ${tool.name}`);
    copyBtn.setAttribute('title', 'Copy direct link');
    copyBtn.appendChild(
      createSvgIcon(
        '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>' +
          '<path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>'
      )
    );
    copyBtn.addEventListener('click', () => {
      copyToolLink(tool.id, tool.name);
      trackClick(tool.id, 'copy-link');
    });

    metaRow.appendChild(badges);
    metaRow.appendChild(copyBtn);

    const title = document.createElement('h4');
    title.className = 'tool-name';
    title.textContent = tool.name;

    const desc = document.createElement('p');
    desc.className = 'tool-desc';
    desc.textContent = tool.description;

    const actions = document.createElement('div');
    actions.className = 'tool-actions';

    if (isPro && !tool.openUrl) {
      const reqBtn = document.createElement('a');
      reqBtn.className = 'btn btn-primary btn-span-full';
      reqBtn.href = buildWhatsAppUrl(`Hello CoreCs.visuals, I would like to request access to ${tool.name}.`);
      if (reqBtn.getAttribute('href') !== '#contact') {
        reqBtn.target = '_blank';
        reqBtn.rel = 'noopener noreferrer';
      }
      reqBtn.textContent = 'Request Access';
      reqBtn.addEventListener('click', () => trackClick(tool.id, 'request-pro'));
      actions.appendChild(reqBtn);
    } else {
      const openBtn = document.createElement('a');
      openBtn.className = 'btn btn-primary';
      openBtn.href = tool.openUrl;
      openBtn.textContent = 'Open';
      openBtn.addEventListener('click', () => trackClick(tool.id, 'open'));
      actions.appendChild(openBtn);

      const dlBtn = document.createElement('a');
      dlBtn.className = 'btn btn-secondary';
      dlBtn.href = tool.downloadUrl || tool.openUrl;
      dlBtn.setAttribute('download', `${tool.id}.html`);
      dlBtn.textContent = 'Download';
      dlBtn.addEventListener('click', () => trackClick(tool.id, 'download'));
      actions.appendChild(dlBtn);
    }

    body.appendChild(metaRow);
    body.appendChild(title);
    body.appendChild(desc);
    body.appendChild(actions);

    card.appendChild(thumbWrap);
    card.appendChild(body);
    return card;
  }

  function buildUpcomingCard(delayMs) {
    const card = document.createElement('article');
    card.className = 'tool-card tool-card-upcoming reveal';
    card.setAttribute('role', 'listitem');
    card.style.setProperty('--reveal-delay', `${Math.min(delayMs, 400)}ms`);

    const iconWrap = document.createElement('span');
    iconWrap.className = 'upcoming-icon';
    iconWrap.appendChild(
      createSvgIcon(
        '<rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>' +
          '<line x1="16" y1="2" x2="16" y2="6"></line>' +
          '<line x1="8" y1="2" x2="8" y2="6"></line>' +
          '<line x1="3" y1="10" x2="21" y2="10"></line>'
      )
    );

    const heading = document.createElement('h4');
    heading.className = 'upcoming-title';
    heading.textContent = 'Next tool arrives this weekend';

    const copy = document.createElement('p');
    copy.className = 'upcoming-copy';
    copy.textContent = 'We build a fresh interactive tool every weekend. Share the problem you want solved next.';

    const cta = document.createElement('a');
    cta.className = 'btn btn-secondary';
    cta.href = '#suggest';
    cta.textContent = 'Suggest a Problem';
    cta.addEventListener('click', () => trackClick('upcoming-weekend', 'suggest-click'));

    card.appendChild(iconWrap);
    card.appendChild(heading);
    card.appendChild(copy);
    card.appendChild(cta);
    return card;
  }

  function copyToolLink(toolId, toolName) {
    const url = `${window.location.origin}${window.location.pathname}#${toolId}`;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard
        .writeText(url)
        .then(() => showToast(`Link copied for ${toolName}.`))
        .catch(() => showToast(`Direct link: #${toolId}`));
    } else {
      showToast(`Direct link: #${toolId}`);
    }
  }

  function sortNewestFirst(list) {
    return list.slice().sort((a, b) => {
      const da = new Date(`${a.dateAdded || '2000-01-01'}T00:00:00`).getTime();
      const db = new Date(`${b.dateAdded || '2000-01-01'}T00:00:00`).getTime();
      return db - da;
    });
  }

  const SEARCH_MIN_TOOLS = 4;

  function renderTools(query) {
    const newRow = document.getElementById('new-this-week-row');
    const allRow = document.getElementById('all-tools-row');
    const newShelf = document.getElementById('new-week-shelf');
    const allHeading = document.getElementById('all-tools-heading');
    const resultsRegion = document.getElementById('tools-results-region');
    const emptyState = document.getElementById('empty-search');
    const countLabel = document.getElementById('all-tools-count');
    const upcomingStrip = document.getElementById('upcoming-tools-strip');

    if (!newRow || !allRow || !resultsRegion || !emptyState) {
      return;
    }

    const searchEnabled = toolsList.length >= SEARCH_MIN_TOOLS;
    const trimmed = searchEnabled ? String(query || '').trim().toLowerCase() : '';
    const sorted = sortNewestFirst(toolsList);

    const filtered = trimmed
      ? sorted.filter((tool) => {
          const haystack = `${tool.name} ${tool.description} ${tool.keywords || ''}`.toLowerCase();
          return haystack.includes(trimmed);
        })
      : sorted;

    newRow.innerHTML = '';
    allRow.innerHTML = '';

    if (trimmed && filtered.length === 0) {
      resultsRegion.hidden = true;
      emptyState.hidden = false;
      return;
    }

    resultsRegion.hidden = false;
    emptyState.hidden = true;

    const weeklyTools = filtered.filter((tool) => isNewThisWeek(tool.dateAdded));
    // Only render a separate "New This Week" row once multiple tools exist and it is not a duplicate of the whole list
    const showSeparateNewShelf = !trimmed && filtered.length >= 2 && weeklyTools.length > 0 && weeklyTools.length < filtered.length;

    if (newShelf) {
      newShelf.hidden = !showSeparateNewShelf;
    }

    if (allHeading) {
      allHeading.textContent = showSeparateNewShelf ? 'All Tools' : 'Available Tools';
    }

    if (showSeparateNewShelf) {
      weeklyTools.forEach((tool, index) => {
        newRow.appendChild(buildToolCard(tool, { isCanonical: false, delayMs: index * 100 }));
      });
    }

    filtered.forEach((tool, index) => {
      allRow.appendChild(buildToolCard(tool, { isCanonical: true, delayMs: index * 100 }));
    });

    // Always include the weekend release card when browsing all tools
    if (!trimmed) {
      allRow.appendChild(buildUpcomingCard(filtered.length * 100));
    }

    if (upcomingStrip) {
      upcomingStrip.hidden = Boolean(trimmed);
    }

    if (countLabel) {
      countLabel.textContent = filtered.length === 1 ? '1 tool live' : `${filtered.length} tools live`;
    }

    if (window.CoreCsAnimations && typeof window.CoreCsAnimations.observeNewReveals === 'function') {
      window.CoreCsAnimations.observeNewReveals(resultsRegion);
    }
  }

  function initSearch() {
    const searchBar = document.getElementById('tool-search-bar');
    const toolsLead = document.getElementById('tools-lead');
    const input = document.getElementById('tool-search');
    const clearBtn = document.getElementById('search-clear');

    const searchEnabled = toolsList.length >= SEARCH_MIN_TOOLS;

    if (searchBar) {
      searchBar.hidden = !searchEnabled;
    }

    if (toolsLead && searchEnabled) {
      toolsLead.textContent = 'Search for a tool by name or the problem you want to solve. Every tool has a direct link you can save or share.';
    }

    if (!input || !searchEnabled) {
      return;
    }

    function handleUpdate() {
      const value = input.value;
      if (clearBtn) {
        clearBtn.hidden = value.length === 0;
      }
      renderTools(value);
    }

    input.addEventListener('input', handleUpdate);

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        input.value = '';
        handleUpdate();
        input.focus();
      });
    }
  }

  function highlightToolFromHash() {
    const rawHash = window.location.hash ? window.location.hash.slice(1) : '';
    if (!rawHash) {
      return;
    }

    const matchingTool = toolsList.find((tool) => tool.id === rawHash);
    if (!matchingTool) {
      return;
    }

    // Clear active search filter so the target tool is guaranteed visible
    const searchInput = document.getElementById('tool-search');
    const clearBtn = document.getElementById('search-clear');
    if (searchInput && searchInput.value.trim() !== '') {
      searchInput.value = '';
      if (clearBtn) {
        clearBtn.hidden = true;
      }
      renderTools('');
    }

    const canonicalCard = document.getElementById(matchingTool.id);
    if (!canonicalCard) {
      return;
    }

    // Ensure card is visible and highlighted immediately before scrolling
    if (window.CoreCsAnimations && typeof window.CoreCsAnimations.revealElement === 'function') {
      window.CoreCsAnimations.revealElement(canonicalCard);
    }

    document.querySelectorAll(`[data-tool-id="${matchingTool.id}"]`).forEach((card) => {
      card.classList.remove('is-highlighted');
      // Force reflow to restart pulse animation when revisiting the same hash
      void card.offsetWidth;
      card.classList.add('is-highlighted');
    });

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.setTimeout(() => {
      canonicalCard.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'center'
      });
    }, 80);

    window.clearTimeout(highlightToolFromHash.timerId);
    highlightToolFromHash.timerId = window.setTimeout(() => {
      document.querySelectorAll('.tool-card.is-highlighted').forEach((card) => {
        card.classList.remove('is-highlighted');
      });
    }, 6000);

    trackClick(matchingTool.id, 'deep-link-landed');
  }

  /* ==========================================================================
     5. Instagram Video Cards
     ========================================================================== */
  function renderVideos() {
    const grid = document.getElementById('video-grid');
    if (!grid) {
      return;
    }

    const videos = Array.isArray(config.VIDEOS) ? config.VIDEOS : [];
    grid.innerHTML = '';

    videos.forEach((video, index) => {
      const link = document.createElement('a');
      link.className = 'video-card reveal';
      link.style.setProperty('--reveal-delay', `${index * 100}ms`);
      link.href = video.url || config.INSTAGRAM_URL || 'https://www.instagram.com/corecs.visuals/';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.addEventListener('click', () => trackClick(`video-${index + 1}`, 'watch-instagram'));

      const thumbWrap = document.createElement('div');
      thumbWrap.className = 'video-thumb-wrap';

      const img = document.createElement('img');
      img.src = video.thumbnail;
      img.alt = video.alt || video.title;
      img.width = 360;
      img.height = 450;
      img.loading = 'lazy';

      const playBadge = document.createElement('span');
      playBadge.className = 'play-badge';
      playBadge.setAttribute('aria-hidden', 'true');
      playBadge.innerHTML =
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>';

      thumbWrap.appendChild(img);
      thumbWrap.appendChild(playBadge);

      const body = document.createElement('div');
      body.className = 'video-body';

      const title = document.createElement('h3');
      title.className = 'video-title';
      title.textContent = video.title;

      const caption = document.createElement('p');
      caption.className = 'video-caption';
      caption.textContent = video.caption;

      const cta = document.createElement('span');
      cta.className = 'video-cta';
      cta.textContent = 'Watch on Instagram';

      body.appendChild(title);
      body.appendChild(caption);
      body.appendChild(cta);

      link.appendChild(thumbWrap);
      link.appendChild(body);
      grid.appendChild(link);
    });

    if (window.CoreCsAnimations && typeof window.CoreCsAnimations.observeNewReveals === 'function') {
      window.CoreCsAnimations.observeNewReveals(grid);
    }
  }

  /* ==========================================================================
     6. Suggest a Problem Form (Friendly Validation + WhatsApp Handoff)
     ========================================================================== */
  function initSuggestForm() {
    const form = document.getElementById('suggest-form');
    const nameInput = document.getElementById('visitor-name');
    const problemInput = document.getElementById('problem-text');
    const nameError = document.getElementById('name-error');
    const problemError = document.getElementById('problem-error');
    const statusBox = document.getElementById('suggest-status');

    if (!form || !nameInput || !problemInput) {
      return;
    }

    function setFieldError(input, errorEl, message) {
      if (message) {
        input.setAttribute('aria-invalid', 'true');
        if (errorEl) {
          errorEl.textContent = message;
          errorEl.hidden = false;
        }
      } else {
        input.removeAttribute('aria-invalid');
        if (errorEl) {
          errorEl.textContent = '';
          errorEl.hidden = true;
        }
      }
    }

    nameInput.addEventListener('input', () => setFieldError(nameInput, nameError, ''));
    problemInput.addEventListener('input', () => setFieldError(problemInput, problemError, ''));

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      const name = nameInput.value.trim();
      const problem = problemInput.value.trim();
      let isValid = true;

      if (name.length < 2) {
        setFieldError(nameInput, nameError, 'Please enter your name (at least 2 characters).');
        isValid = false;
      } else {
        setFieldError(nameInput, nameError, '');
      }

      if (problem.length < 10) {
        setFieldError(
          problemInput,
          problemError,
          'Please share a short description of your problem (at least 10 characters).'
        );
        isValid = false;
      } else {
        setFieldError(problemInput, problemError, '');
      }

      if (!isValid) {
        const firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) {
          firstInvalid.focus();
        }
        return;
      }

      const message =
        `Hello CoreCs.visuals,\n\n` +
        `Name: ${name}\n` +
        `Problem suggestion: ${problem}\n\n` +
        `Sent from the CoreCs.visuals website.`;

      const whatsappUrl = buildWhatsAppUrl(message);
      trackClick('suggest-form', 'submit-whatsapp');

      if (whatsappUrl === '#contact') {
        if (statusBox) {
          statusBox.innerHTML =
            'Please add your WhatsApp number inside <strong>js/config.js</strong> to enable one-tap submission.';
          statusBox.hidden = false;
        }
        return;
      }

      const opened = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

      if (statusBox) {
        statusBox.textContent = '';
        const textNode = document.createTextNode(
          opened
            ? 'WhatsApp is opening with your message ready. If it did not open, '
            : 'Tap below to send your problem directly on WhatsApp: '
        );
        const fallbackLink = document.createElement('a');
        fallbackLink.href = whatsappUrl;
        fallbackLink.target = '_blank';
        fallbackLink.rel = 'noopener noreferrer';
        fallbackLink.textContent = 'open WhatsApp here';
        statusBox.appendChild(textNode);
        statusBox.appendChild(fallbackLink);
        statusBox.appendChild(document.createTextNode('.'));
        statusBox.hidden = false;
      }
    });
  }

  /* ==========================================================================
     7. Declarative Click Tracking for Static Buttons
     ========================================================================== */
  function initStaticTracking() {
    document.querySelectorAll('[data-track-tool]').forEach((el) => {
      el.addEventListener('click', () => {
        trackClick(el.getAttribute('data-track-tool'), el.getAttribute('data-track-action'));
      });
    });
  }

  function init() {
    hydrateConfig();
    initHeaderAndMenu();
    initHeroVideo();
    renderTools('');
    initSearch();
    renderVideos();
    initSuggestForm();
    initStaticTracking();
    highlightToolFromHash();
    window.addEventListener('hashchange', highlightToolFromHash);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
