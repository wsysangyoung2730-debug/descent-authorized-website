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
  });

  videoDialog.addEventListener('close', () => {
    video.pause();
    videoLink.focus();
  });
}

const railLinks = Array.from(document.querySelectorAll('.section-rail a'));

if (railLinks.length) {
  const sections = railLinks.map((link) => document.getElementById(link.hash.slice(1)));
  const links = [...railLinks, ...document.querySelectorAll('.site-nav a')];
  const header = document.querySelector('.site-header');
  let currentId;
  let frame;

  function updateSection() {
    frame = 0;
    const headerHeight = header.offsetHeight;
    const marker = headerHeight + (window.innerHeight - headerHeight) / 2;
    let current = sections[0];
    for (const section of sections) {
      if (section.getBoundingClientRect().top > marker) break;
      current = section;
    }
    if (current.id === currentId) return;
    currentId = current.id;
    for (const link of links) {
      if (link.hash === '#' + currentId) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }

  function scheduleUpdate() {
    if (!frame) frame = requestAnimationFrame(updateSection);
  }

  function updateLayout() {
    document.documentElement.style.setProperty('--section-header-offset', header.offsetHeight + 'px');
    scheduleUpdate();
  }

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', updateLayout);
  window.addEventListener('pageshow', updateLayout);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(updateLayout);
    observer.observe(header);
    sections.forEach((section) => observer.observe(section));
  }
  updateLayout();
}
