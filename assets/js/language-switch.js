(() => {
  const switchLink = document.querySelector('[data-language-target]');
  if (!switchLink) return;
  const sections = [...document.querySelectorAll('[data-locale-section]')];
  const localLinks = [...document.querySelectorAll('.primary-nav a[href^="#"], .cv-index a[href^="#"]')];
  let scheduled = false;

  function update() {
    scheduled = false;
    const header = document.querySelector('.site-header');
    const threshold = Math.max(120, (header?.getBoundingClientRect().bottom || 0) + 30);
    const scroller = document.scrollingElement;
    const atEnd = scroller.scrollTop > 1 && scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop < 2;
    const anchored = sections.find(section => `#${section.id}` === location.hash);
    const topSection = sections.filter(section => section.getBoundingClientRect().top <= threshold).at(-1);
    // Short final sections cannot always scroll up to the sticky header.
    const exitAnchor = atEnd && anchored?.getBoundingClientRect().top > threshold ? anchored : sections.at(-1);
    const current = atEnd ? exitAnchor : topSection;
    const hash = current && current.id !== 'overview' ? `#${current.id}` : '';
    switchLink.href = switchLink.dataset.languageTarget + hash;
    localLinks.forEach(link => {
      if (hash && link.hash === hash) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  function requestUpdate() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(update);
  }

  window.addEventListener('hashchange', requestUpdate);
  window.addEventListener('pageshow', requestUpdate);
  window.addEventListener('resize', requestUpdate, { passive: true });
  window.addEventListener('scroll', requestUpdate, { passive: true });
  switchLink.addEventListener('pointerenter', update);
  switchLink.addEventListener('focus', update);
  switchLink.addEventListener('click', update);
  requestUpdate();
})();