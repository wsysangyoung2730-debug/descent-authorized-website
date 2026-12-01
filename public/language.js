(() => {
  const storageKey = 'descent-language';
  const choices = ['ko', 'en'];
  const languageFromUrl = new URLSearchParams(location.search).get('lang');
  let savedLanguage;
  try {
    savedLanguage = localStorage.getItem(storageKey);
  } catch {
    // Shared links and the switch still work when storage is unavailable.
  }

  const changes = [];
  for (const element of document.querySelectorAll('[data-en]')) {
    // Translate the label while keeping nested icons, subtitles and links intact.
    const node = Array.from(element.childNodes).find(child =>
      child.nodeType === Node.TEXT_NODE && child.textContent.trim()
    );
    if (!node) continue;
    const ko = node.textContent;
    const en = ko.replace(ko.trim(), () => element.dataset.en);
    changes.push(lang => { node.textContent = lang === 'en' ? en : ko; });
  }
  for (const attribute of ['alt', 'aria-label', 'content']) {
    const translation = 'data-en-' + attribute;
    for (const element of document.querySelectorAll('[' + translation + ']')) {
      const ko = element.getAttribute(attribute);
      const en = element.getAttribute(translation);
      changes.push(lang => element.setAttribute(attribute, lang === 'en' ? en : ko));
    }
  }

  const buttons = document.querySelectorAll('button[data-language]');
  const versions = document.querySelectorAll('[data-language-content]');
  const pageLinks = document.querySelectorAll('a[data-language-link]');

  function applyLanguage(lang) {
    document.documentElement.lang = lang;
    changes.forEach(change => change(lang));
    for (const version of versions) version.hidden = version.dataset.languageContent !== lang;
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.language === lang));
    for (const link of pageLinks) {
      const target = new URL(link.href);
      if (target.protocol === 'file:' && target.pathname.endsWith('/')) target.pathname += 'index.html';
      target.searchParams.set('lang', lang);
      link.href = target.href;
    }
    document.documentElement.dataset.languageReady = '';
  }

  function remember(lang) {
    try {
      localStorage.setItem(storageKey, lang);
    } catch {
      // The URL still carries the selection across pages.
    }
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      const lang = button.dataset.language;
      if (!choices.includes(lang)) return;
      const target = new URL(location.href);
      target.searchParams.set('lang', lang);
      try {
        history.replaceState(history.state, '', target.href);
      } catch {
        // A sandboxed preview can limit history updates.
      }
      remember(lang);
      applyLanguage(lang);
    });
  }

  const lang = [languageFromUrl, savedLanguage].find(value => choices.includes(value)) || 'ko';
  if (choices.includes(languageFromUrl)) remember(lang);
  applyLanguage(lang);
})();
