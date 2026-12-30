const FALLBACK_NAV_HEIGHT = 72;

/**
 * Returns the height of the sticky navbar's persistent top bar (excluding any
 * temporarily expanded mobile drawer so scroll offsets stay accurate).
 */
export function getNavbarOffset() {
  if (typeof document === 'undefined') return FALLBACK_NAV_HEIGHT;
  const bar = document.querySelector('[data-nav-bar="true"]');
  if (bar) {
    const height = Math.round(bar.getBoundingClientRect().height);
    if (height > 0) return height;
  }
  return FALLBACK_NAV_HEIGHT;
}

/**
 * Smoothly scrolls to a landing page section by ID while compensating for the
 * sticky navbar height so headings are never clipped underneath it.
 */
export function scrollToSection(sectionId, { behavior = 'smooth', updateHash = true } = {}) {
  if (typeof window === 'undefined' || !sectionId) return false;

  if (sectionId === 'home') {
    window.scrollTo({ top: 0, behavior });
    if (updateHash) {
      window.history.replaceState(null, '', '/#home');
    }
    return true;
  }

  const target = document.getElementById(sectionId);
  if (!target) return false;

  const navOffset = getNavbarOffset();
  const top = Math.max(
    0,
    target.getBoundingClientRect().top + window.scrollY - navOffset
  );

  window.scrollTo({ top, behavior });

  if (updateHash) {
    window.history.replaceState(null, '', `/#${sectionId}`);
  }
  return true;
}

/**
 * Determines which section ID is currently active based on actual DOM vertical
 * positions rather than NAV_LINKS array order.
 */
export function getActiveSectionId(sectionIds) {
  if (typeof window === 'undefined' || !sectionIds?.length) return 'home';

  const navOffset = getNavbarOffset();
  const scrollMarker = window.scrollY + navOffset + 96;

  let activeId = sectionIds[0];
  let bestTop = -Infinity;

  for (let i = 0; i < sectionIds.length; i += 1) {
    const id = sectionIds[i];
    const el = document.getElementById(id);
    if (!el) continue;

    const top = el.getBoundingClientRect().top + window.scrollY;
    if (top <= scrollMarker && top > bestTop) {
      bestTop = top;
      activeId = id;
    }
  }

  return activeId;
}
