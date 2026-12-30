const INTERACTIVE_SELECTOR =
  'button, a[href], input[type="color"], label, [role="button"], [data-gesture-clickable="true"]';

/**
 * Checks whether an element is currently enabled and safe for gesture click.
 */
function isEnabledTarget(el) {
  if (!el) return false;
  if (el.disabled === true) return false;
  if (el.getAttribute?.('aria-disabled') === 'true') return false;
  if (el.tagName === 'CANVAS') return false;

  const style = window.getComputedStyle(el);
  if (style.pointerEvents === 'none' || style.visibility === 'hidden') {
    return false;
  }

  return true;
}

/**
 * Finds the best interactive control under viewport coordinates (x, y).
 * Ignores non-interactive elements, disabled controls, the drawing canvas,
 * and anything outside an open modal dialog.
 */
export function findInteractiveTarget(x, y) {
  if (typeof document === 'undefined') return null;

  const openDialog = document.querySelector('[role="dialog"][aria-modal="true"]');
  const stack = document.elementsFromPoint(x, y);

  for (let i = 0; i < stack.length; i += 1) {
    const node = stack[i];
    if (!node || !(node instanceof Element)) continue;
    if (node.dataset?.gestureCursor === 'true') continue;
    if (node.tagName === 'CANVAS') continue;

    // When a modal dialog is open, block interaction with background controls
    if (openDialog && !openDialog.contains(node)) {
      continue;
    }

    const candidate = node.closest(INTERACTIVE_SELECTOR);
    if (!candidate) continue;
    if (openDialog && !openDialog.contains(candidate)) continue;

    // Redirect custom colour picker <label> to its inner <input type="color">
    let resolved = candidate;
    if (candidate.tagName === 'LABEL') {
      const innerColorInput = candidate.querySelector('input[type="color"]');
      if (innerColorInput) {
        resolved = innerColorInput;
      } else {
        continue;
      }
    }

    if (isEnabledTarget(resolved)) {
      return {
        element: resolved,
        highlightElement:
          resolved.tagName === 'INPUT' && resolved.type === 'color'
            ? resolved.closest('label') || resolved
            : resolved,
      };
    }
  }

  return null;
}

/**
 * Updates the visual hover highlight attribute without triggering React re-renders.
 */
export function setGestureHoverTarget(prevHighlight, nextHighlight) {
  if (prevHighlight === nextHighlight) return;
  if (prevHighlight) {
    prevHighlight.removeAttribute('data-gesture-hover');
  }
  if (nextHighlight) {
    nextHighlight.setAttribute('data-gesture-hover', 'true');
  }
}

/**
 * Triggers a single safe click on the target control and returns a brief label
 * describing what was clicked (for subtle UI feedback).
 */
export function triggerGestureClick(element) {
  if (!isEnabledTarget(element)) return { clicked: false, label: '' };

  const label =
    element.getAttribute('aria-label') ||
    element.getAttribute('title') ||
    element.textContent?.trim().slice(0, 28) ||
    'Control';

  try {
    element.click();
    return { clicked: true, label, isColorInput: element.type === 'color' };
  } catch {
    return { clicked: false, label: '' };
  }
}
