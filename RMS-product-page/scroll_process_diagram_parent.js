// Optional host-page helper for a cross-origin diagram iframe.
// Install in the document containing the iframe. Keep the iframe at the
// diagram's full content height so its scroll runway is visible to the page.
(() => {
  const frames = new Set();
  let pending = false;
  function publish() {
    pending = false;
    for (const frame of frames) {
      if (!frame.isConnected) { frames.delete(frame); continue; }
      frame.contentWindow.postMessage({
        type: 'spd:viewport',
        top: frame.getBoundingClientRect().top + frame.clientTop,
        height: window.innerHeight
      }, '*');
    }
  }
  function schedule() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(publish);
    }
  }
  window.addEventListener('message', event => {
    if (event.data?.type !== 'spd:ready') return;
    const frame = Array.from(document.querySelectorAll('iframe'))
      .find(item => item.contentWindow === event.source);
    if (frame) { frames.add(frame); schedule(); }
  });
  window.addEventListener('scroll', schedule, { passive: true, capture: true });
  window.addEventListener('resize', schedule);
  document.querySelectorAll('iframe').forEach(frame => {
    frame.contentWindow?.postMessage({ type: 'spd:discover' }, '*');
  });
})();
