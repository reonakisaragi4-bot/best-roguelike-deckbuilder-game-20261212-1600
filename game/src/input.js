// Giltspire — mouse and keyboard input. This file only translates browser
// events into game coordinates and keys; main.js decides what they do.

export function attachInput(canvas, handlers) {
  const rectOf = () => canvas.getBoundingClientRect();
  const scale = () => {
    const r = rectOf();
    return { x: canvas.width / r.width, y: canvas.height / r.height };
  };

  canvas.addEventListener('mousemove', (ev) => {
    const s = scale();
    const r = rectOf();
    handlers.onHover((ev.clientX - r.left) * s.x, (ev.clientY - r.top) * s.y);
  });
  canvas.addEventListener('click', (ev) => {
    const s = scale();
    const r = rectOf();
    handlers.onClick((ev.clientX - r.left) * s.x, (ev.clientY - r.top) * s.y);
  });
  canvas.addEventListener('contextmenu', (ev) => {
    ev.preventDefault();
    handlers.onRightClick?.();
  });
  window.addEventListener('keydown', (ev) => {
    if (ev.repeat) return;
    const key = ev.key.toLowerCase();
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
      ev.preventDefault();
    }
    handlers.onKey(key, ev);
  });
}

// Hit-test a point against a list of regions; the last region wins, so
// buttons drawn on top of a panel catch the click first.
export function pickRegion(regions, x, y) {
  for (let i = regions.length - 1; i >= 0; i--) {
    const r = regions[i];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r;
  }
  return null;
}
