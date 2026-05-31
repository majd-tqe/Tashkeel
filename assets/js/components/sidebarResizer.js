export function initResizers(els, config) {
  const { minSidebarW = 200, maxSidebarW = 600 } = config || {};
  let elementListeners = [];
  let docListeners = [];

  function add(el, event, handler) {
    if (!el) return;
    el.addEventListener(event, handler);
    elementListeners.push({ el, event, handler });
  }

  function addDoc(event, handler) {
    document.addEventListener(event, handler);
    docListeners.push({ event, handler });
  }

  let minBoxHeight = 80;

  function calcMinBoxHeight() {
    if (!els.inputText || !els.inputBox) return 80;
    const textStyle = getComputedStyle(els.inputText);
    const lineH = parseFloat(textStyle.lineHeight);
    const padT = parseFloat(textStyle.paddingTop);
    const padB = parseFloat(textStyle.paddingBottom);
    const boxStyle = getComputedStyle(els.inputBox);
    const border = parseFloat(boxStyle.borderTopWidth) + parseFloat(boxStyle.borderBottomWidth);
    const header = els.inputBox.querySelector('.text-box-header');
    const headerH = header ? header.offsetHeight : 0;
    return Math.ceil(lineH + padT + padB + headerH + border);
  }

  /* Box resizer */
  function onBoxMouseMove(ev) {
    const deltaY = ev.clientY - els.boxResizer._startY;
    const newInputH = els.boxResizer._startInputH + deltaY;
    const newOutputH = els.boxResizer._startOutputH - deltaY;
    if (newInputH >= minBoxHeight && newOutputH >= minBoxHeight) {
      els.inputBox.style.flex = 'none';
      els.outputBox.style.flex = 'none';
      els.inputBox.style.height = newInputH + 'px';
      els.outputBox.style.height = newOutputH + 'px';
    }
  }

  function onBoxMouseUp() {
    document.removeEventListener('mousemove', onBoxMouseMove);
    document.removeEventListener('mouseup', onBoxMouseUp);
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
    els.boxResizer.style.backgroundColor = '';
  }

  function onBoxTouchMove(ev) {
    const deltaY = ev.touches[0].clientY - els.boxResizer._startY;
    const newInputH = els.boxResizer._startInputH + deltaY;
    const newOutputH = els.boxResizer._startOutputH - deltaY;
    if (newInputH >= minBoxHeight && newOutputH >= minBoxHeight) {
      els.inputBox.style.flex = 'none';
      els.outputBox.style.flex = 'none';
      els.inputBox.style.height = newInputH + 'px';
      els.outputBox.style.height = newOutputH + 'px';
    }
  }

  function onBoxTouchEnd() {
    document.removeEventListener('touchmove', onBoxTouchMove);
    document.removeEventListener('touchend', onBoxTouchEnd);
    document.body.style.userSelect = '';
  }

  function initBoxResizer() {
    minBoxHeight = calcMinBoxHeight();

    add(els.boxResizer, 'mousedown', (ev) => {
      els.boxResizer._startY = ev.clientY;
      els.boxResizer._startInputH = els.inputBox.offsetHeight;
      els.boxResizer._startOutputH = els.outputBox.offsetHeight;
      document.body.style.cursor = 'row-resize';
      document.body.style.userSelect = 'none';
      els.boxResizer.style.backgroundColor = 'var(--accent-primary)';
      addDoc('mousemove', onBoxMouseMove);
      addDoc('mouseup', onBoxMouseUp);
      ev.preventDefault();
    });

    add(els.boxResizer, 'touchstart', (ev) => {
      els.boxResizer._startY = ev.touches[0].clientY;
      els.boxResizer._startInputH = els.inputBox.offsetHeight;
      els.boxResizer._startOutputH = els.outputBox.offsetHeight;
      document.body.style.userSelect = 'none';
      addDoc('touchmove', onBoxTouchMove);
      addDoc('touchend', onBoxTouchEnd);
      ev.preventDefault();
    });
  }

  /* Vertical resizer */
  function onSidebarMouseMove(ev) {
    const deltaX = ev.clientX - els.verticalResizer._startX;
    const newW = els.verticalResizer._startW + deltaX;
    if (newW >= minSidebarW && newW <= maxSidebarW) {
      els.leftSidebar.style.width = newW + 'px';
    }
  }

  function onSidebarMouseUp() {
    document.removeEventListener('mousemove', onSidebarMouseMove);
    document.removeEventListener('mouseup', onSidebarMouseUp);
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
    els.verticalResizer.style.backgroundColor = '';
  }

  function onSidebarTouchMove(ev) {
    const deltaX = ev.touches[0].clientX - els.verticalResizer._startX;
    const newW = els.verticalResizer._startW + deltaX;
    if (newW >= minSidebarW && newW <= maxSidebarW) {
      els.leftSidebar.style.width = newW + 'px';
    }
  }

  function onSidebarTouchEnd() {
    document.removeEventListener('touchmove', onSidebarTouchMove);
    document.removeEventListener('touchend', onSidebarTouchEnd);
    document.body.style.userSelect = '';
  }

  function initSidebarResizer() {
    add(els.verticalResizer, 'mousedown', (ev) => {
      els.verticalResizer._startX = ev.clientX;
      els.verticalResizer._startW = els.leftSidebar.offsetWidth;
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
      els.verticalResizer.style.backgroundColor = 'var(--accent-primary)';
      addDoc('mousemove', onSidebarMouseMove);
      addDoc('mouseup', onSidebarMouseUp);
      ev.preventDefault();
    });

    add(els.verticalResizer, 'touchstart', (ev) => {
      els.verticalResizer._startX = ev.touches[0].clientX;
      els.verticalResizer._startW = els.leftSidebar.offsetWidth;
      document.body.style.userSelect = 'none';
      addDoc('touchmove', onSidebarTouchMove);
      addDoc('touchend', onSidebarTouchEnd);
      ev.preventDefault();
    });
  }

  initBoxResizer();
  initSidebarResizer();

  function destroy() {
    for (const { el, event, handler } of elementListeners) {
      if (el) el.removeEventListener(event, handler);
    }
    elementListeners = [];

    for (const { event, handler } of docListeners) {
      document.removeEventListener(event, handler);
    }
    docListeners = [];
  }

  return { destroy };
}
