function enableTabs(group) {
  const tabs = Array.from(group.querySelectorAll('[role="tab"]'));
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));

  function selectTab(index, moveFocus = false) {
    tabs.forEach((tab, position) => {
      const selected = position === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[position].hidden = !selected;
    });

    if (moveFocus) tabs[index].focus();
  }

  const destinations = {
    ArrowLeft: (index) => (index + tabs.length - 1) % tabs.length,
    ArrowRight: (index) => (index + 1) % tabs.length,
    Home: () => 0,
    End: () => tabs.length - 1,
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(index));
    tab.addEventListener('keydown', (event) => {
      const destination = destinations[event.key];
      if (typeof destination !== 'function') return;
      event.preventDefault();
      selectTab(destination(index), true);
    });
  });
}

document.querySelectorAll('[data-tabs]').forEach(enableTabs);

const videoLink = document.querySelector('[data-open-video]');
const videoDialog = document.getElementById('gameplay-video');
const video = videoDialog.querySelector('video');

if (typeof videoDialog.showModal === 'function') {
  videoLink.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (!video.hasAttribute('src')) video.src = videoLink.href;
    videoDialog.showModal();
    video.play().catch(() => { /* Native controls allow playback to be started manually. */ });
  });

  videoDialog.addEventListener('close', () => {
    video.pause();
    videoLink.focus();
  });
}

const railLinks = Array.from(document.querySelectorAll('.section-rail a'));

if (railLinks.length) {
  const rail = railLinks[0].closest('nav');
  const sections = railLinks.map((link) => document.getElementById(link.hash.slice(1)));
  const links = [...railLinks, ...document.querySelectorAll('.site-nav a')];
  const header = document.querySelector('.site-header');
  let currentId;
  let frame;
  let landing = null;
  let landingTimeout;

  function selectSection(section) {
    if (section.id === currentId) return;
    currentId = section.id;
    for (const link of links) {
      if (link.hash === '#' + currentId) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }

  function releaseLanding() {
    clearTimeout(landingTimeout);
    landing = null;
    scheduleUpdate();
  }

  function selectDestination(section, top) {
    clearTimeout(landingTimeout);
    landing = top;
    selectSection(section);
    // Restore position-based tracking if a browser interrupts the scroll.
    landingTimeout = setTimeout(releaseLanding, 1600);
  }

  function updateSection() {
    frame = 0;
    const marker = document.documentElement.clientHeight / 2;
    let current = sections[0];
    for (const section of sections) {
      if (section.getBoundingClientRect().top > marker) break;
      current = section;
    }
    // Keep the marks legible on the section physically behind the rail during travel.
    const surface = current.id === 'world' ? 'light' : 'dark';
    if (rail.dataset.surface !== surface) rail.dataset.surface = surface;
    if (landing !== null) {
      if (Math.abs(window.scrollY - landing) > 2) return;
      clearTimeout(landingTimeout);
      landing = null;
    }
    selectSection(current);
  }

  function scheduleUpdate() {
    if (!frame) frame = requestAnimationFrame(updateSection);
  }

  function updateLayout() {
    document.documentElement.style.setProperty('--section-header-offset', header.offsetHeight + 'px');
    scheduleUpdate();
  }

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  for (const type of ['wheel', 'pointerdown', 'keydown']) {
    window.addEventListener(type, releaseLanding, { passive: true });
  }
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.altKey || event.shiftKey) return;
    const anchor = event.target.closest('a[href^="#"]');
    if (!anchor) return;
    const section = anchor.hash === '#top' ? sections[0] : sections.find(item => '#' + item.id === anchor.hash);
    if (!section) return;
    const viewport = document.documentElement.clientHeight;
    const top = window.scrollY + section.getBoundingClientRect().top - header.offsetHeight;
    selectDestination(section, Math.max(0, Math.min(top, document.scrollingElement.scrollHeight - viewport)));
  });
  window.addEventListener('resize', updateLayout);
  window.addEventListener('pageshow', updateLayout);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(updateLayout);
    observer.observe(header);
    sections.forEach((section) => observer.observe(section));
  }
  updateLayout();
  enableGentleAlignment(sections, header);
}

function enableGentleAlignment(sections, header) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const edgeDistance = 18;
  const idleDelay = 160;
  let timer;
  let manual = false;
  let touching = false;
  let lastY = window.scrollY;
  let direction = 0;

  function cancel() {
    clearTimeout(timer);
    manual = false;
    direction = 0;
  }

  function settle() {
    if (!manual || touching || !direction || reducedMotion.matches || videoDialog.open) return;
    const sign = direction;
    cancel();
    for (const section of sections) {
      const gap = section.getBoundingClientRect().top - header.offsetHeight;
      // Only finish the last few pixels in the direction the reader was moving.
      if (gap * sign > 1 && gap * sign <= edgeDistance) {
        window.scrollBy({ top: gap, behavior: 'smooth' });
        return;
      }
    }
  }

  function schedule() {
    clearTimeout(timer);
    if (manual && !touching && direction) timer = setTimeout(settle, idleDelay);
  }

  window.addEventListener('wheel', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
        Math.abs(event.deltaY) <= Math.abs(event.deltaX) || videoDialog.open) {
      cancel();
      return;
    }
    clearTimeout(timer);
    manual = true;
  }, { passive: true });
  window.addEventListener('touchstart', () => {
    cancel();
    touching = true;
  }, { passive: true });
  window.addEventListener('touchmove', event => {
    manual = event.touches.length === 1 && (window.visualViewport?.scale ?? 1) === 1;
  }, { passive: true });
  window.addEventListener('touchend', event => {
    touching = event.touches.length > 0;
    schedule();
  }, { passive: true });
  window.addEventListener('touchcancel', () => {
    touching = false;
    cancel();
  }, { passive: true });
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (manual && y !== lastY) {
      direction = Math.sign(y - lastY);
      schedule();
    }
    lastY = y;
  }, { passive: true });
  for (const type of ['pointerdown', 'keydown', 'hashchange', 'resize', 'pageshow']) {
    window.addEventListener(type, cancel);
  }
  reducedMotion.addEventListener('change', cancel);
}
