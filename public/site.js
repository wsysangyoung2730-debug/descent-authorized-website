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
  const passages = Array.from(document.querySelectorAll('.floor-passage'));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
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
    const viewport = document.documentElement.clientHeight;
    const marker = viewport / 2;
    const bounds = passages.map(passage => passage.getBoundingClientRect());
    let depth = 0;
    let inShaft = false;
    for (const [index, rect] of bounds.entries()) {
      if (rect.bottom <= marker) {
        depth = index + 1;
      } else if (rect.top <= marker && rect.height > 0) {
        depth = index + (marker - rect.top) / rect.height;
        inShaft = true;
      }
      if (!reducedMotion.matches && rect.top < viewport && rect.bottom > 0) {
        // The far wall and near steelwork share this position, with different travel distances.
        const progress = (viewport - rect.top) / (viewport + rect.height);
        passages[index].style.setProperty('--travel', (progress * 2 - 1).toFixed(4));
      }
    }
    const stop = Math.round(depth);
    const readout = (reducedMotion.matches ? stop : depth).toFixed(3);
    if (rail.style.getPropertyValue('--floor-position') !== readout) {
      rail.style.setProperty('--floor-position', readout);
    }
    const current = sections[stop];
    const surface = !inShaft && current.id === 'world' ? 'light' : 'dark';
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
  reducedMotion.addEventListener('change', scheduleUpdate);
  window.addEventListener('resize', updateLayout);
  window.addEventListener('pageshow', updateLayout);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(updateLayout);
    observer.observe(header);
    sections.forEach((section) => observer.observe(section));
  }
  updateLayout();
}
