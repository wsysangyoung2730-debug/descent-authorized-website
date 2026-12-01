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

const navigationLinks = Array.from(document.querySelectorAll('.site-nav a'));

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const link = navigationLinks.find(({ hash }) => hash.slice(1) === entry.target.id);
      if (entry.isIntersecting) {
        navigationLinks.forEach((candidate) => candidate.removeAttribute('aria-current'));
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    }
  }, { rootMargin: '-20% 0px -57% 0px' });

  navigationLinks.forEach(({ hash }) => observer.observe(document.getElementById(hash.slice(1))));
}
