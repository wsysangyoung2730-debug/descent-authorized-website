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
  const rail = railLinks[0].closest('nav');
  const sections = railLinks.map((link) => document.getElementById(link.hash.slice(1)));
  const links = [...railLinks, ...document.querySelectorAll('.site-nav a')];
  const header = document.querySelector('.site-header');
  let currentId;
  let frame;
  let landing = null;
  let landingTimeout;
  let nativeLanding = false;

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
    nativeLanding = false;
    scheduleUpdate();
  }

  function selectDestination(section, top, native = false) {
    clearTimeout(landingTimeout);
    landing = top;
    nativeLanding = native;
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
      nativeLanding = false;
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
  for (const type of ['pointerdown', 'keydown']) {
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
  // Native touch and keyboard snapping can announce their target before settling.
  document.addEventListener('scrollsnapchanging', event => {
    const section = event.snapTargetBlock;
    if ((landing !== null && !nativeLanding) || !sections.includes(section)) return;
    const top = window.scrollY + section.getBoundingClientRect().top - header.offsetHeight;
    if (section.getBoundingClientRect().height <= document.documentElement.clientHeight - header.offsetHeight + 2) {
      selectDestination(section, Math.max(0, top), true);
    } else if (nativeLanding) {
      releaseLanding();
    }
  });
  document.addEventListener('scrollsnapchange', () => {
    if (nativeLanding) releaseLanding();
  });
  window.addEventListener('resize', updateLayout);
  window.addEventListener('pageshow', updateLayout);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(updateLayout);
    observer.observe(header);
    sections.forEach((section) => observer.observe(section));
  }
  updateLayout();
  enableSectionWheel([...sections, document.querySelector('.site-footer')], header, (target, top) => {
    selectDestination(target.id ? target : sections[sections.length - 1], top);
  });
}

function enableSectionWheel(stops, header, onMove) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const wheelPause = 180;
  let previousEvent = -Infinity;
  let direction = 0;
  let distance = 0;
  let readingRange;
  let nextPosition;
  let nextStop;
  let advanced = false;
  let lastLanding;
  let hold;

  function reset() {
    previousEvent = -Infinity;
    lastLanding = undefined;
    hold = null;
  }

  window.addEventListener('scroll', () => {
    if (hold && !hold.settled && Math.abs(window.scrollY - hold.top) <= 2) {
      hold.settled = true;
      hold.until = performance.now() + 350;
    }
  }, { passive: true });

  function startGesture(sign, now) {
    const viewport = document.documentElement.clientHeight;
    const max = Math.max(0, document.scrollingElement.scrollHeight - viewport);
    const top = window.scrollY;
    // A deliberate second gesture can arrive before smooth scrolling has settled.
    const position = lastLanding && now - lastLanding.time < 1000 ? lastLanding.top : top;
    const ranges = stops.map(stop => {
      const rect = stop.getBoundingClientRect();
      const start = Math.min(max, Math.max(0, top + rect.top - header.offsetHeight));
      return { start, end: Math.max(start, Math.min(max, top + rect.bottom - viewport)) };
    });
    let index = 0;
    while (index + 1 < ranges.length && ranges[index + 1].start <= position + 2) index++;
    const range = ranges[index];
    const canReadMore = sign > 0 ? position < range.end - 2 : position > range.start + 2;
    readingRange = canReadMore ? range : null;
    const neighbor = ranges[index + sign];
    nextStop = stops[index + sign];
    nextPosition = neighbor && (sign > 0 ? neighbor.start : neighbor.end);
    direction = sign;
    distance = 0;
    advanced = false;
    lastLanding = undefined;
  }

  window.addEventListener('wheel', event => {
    if (reducedMotion.matches || videoDialog.open || !event.cancelable || event.defaultPrevented ||
        event.ctrlKey || event.metaKey || event.altKey || event.shiftKey ||
        Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;

    const now = performance.now();
    const sign = Math.sign(event.deltaY);
    if (sign !== direction || now - previousEvent > wheelPause) startGesture(sign, now);
    previousEvent = now;
    if (!readingRange && nextPosition == null) return;
    event.preventDefault();
    // Trackpads keep sending wheel events as momentum decays after the fingers lift.
    if (advanced) return;
    let delta = event.deltaY;
    if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) delta *= 16;
    if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) delta *= document.documentElement.clientHeight;
    if (readingRange) {
      const top = Math.min(readingRange.end, Math.max(readingRange.start, window.scrollY + delta));
      window.scrollTo({ top, behavior: 'instant' });
      return;
    }
    distance += Math.abs(delta);
    if (distance < 8) return;
    advanced = true;
    if (hold && hold.direction === sign && now < hold.until) return;
    hold = { direction: sign, top: nextPosition, until: now + 1250, settled: false };
    lastLanding = { top: nextPosition, time: now };
    onMove(nextStop, nextPosition);
    window.scrollTo({ top: nextPosition, behavior: 'smooth' });
  }, { passive: false });

  for (const type of ['pointerdown', 'keydown', 'hashchange', 'pageshow', 'resize']) {
    window.addEventListener(type, reset);
  }
  reducedMotion.addEventListener('change', reset);
}
