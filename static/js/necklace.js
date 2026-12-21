// Let the same-origin activity grow with its controls and explanatory text.
(() => {
  const frame = document.getElementById('nl-frame');
  if (!frame) return;
  let watch;
  function fit() {
    const body = frame.contentDocument?.body;
    if (!body) return;
    watch?.disconnect();
    const update = () => { frame.height = Math.ceil(body.getBoundingClientRect().height) + 2; };
    watch = new ResizeObserver(update);
    watch.observe(body);
    update();
  }
  frame.addEventListener('load', fit);
  if (frame.contentDocument?.querySelector('main')) fit();
})();
