export function bindCompletionSwipe(element, complete, reopen) {
  let pointer = null;
  let suppress = false;
  const clear = () => {
    element.classList.remove('completion-swiping');
    element.style.removeProperty('--swipe');
    pointer = null;
  };
  element.addEventListener(
    'click',
    (event) => {
      if (!suppress) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      suppress = false;
    },
    true,
  );
  element.addEventListener('pointerdown', (event) => {
    if (
      event.button !== 0 ||
      event.target.closest('input,textarea,select,a,summary,[contenteditable="true"]')
    )
      return;
    const button = event.target.closest('button');
    if (button && button !== element && !button.matches('.commitment-start,.week-card-title')) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, horizontal: false };
  });
  element.addEventListener('pointermove', (event) => {
    if (!pointer || pointer.id !== event.pointerId) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    if (!pointer.horizontal && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      pointer.horizontal = true;
      element.setPointerCapture?.(event.pointerId);
    }
    if (!pointer.horizontal) return;
    element.classList.add('completion-swiping');
    element.style.setProperty('--swipe', Math.max(-90, Math.min(90, dx)) + 'px');
  });
  element.addEventListener('pointerup', (event) => {
    if (!pointer || pointer.id !== event.pointerId) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    suppress = pointer.horizontal || (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.25);
    clear();
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      if (dx > 0) complete();
      else reopen();
    }
    if (suppress)
      setTimeout(() => {
        suppress = false;
      }, 0);
  });
  element.addEventListener('pointercancel', clear);
  element.addEventListener('lostpointercapture', clear);
}
