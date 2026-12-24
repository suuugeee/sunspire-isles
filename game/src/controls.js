// 键盘与鼠标输入控制（支持 WASD/方向键、Shift 加速、E 上下车、F 交互、M 地图）
export function createControls(canvas, cameraCtrl, handlers) {
  const keys = new Set();
  const once = { mount: false, interact: false, map: false };
  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  window.addEventListener('keydown', (e) => {
    const code = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      e.preventDefault();
    }
    if (!keys.has(code)) {
      if (code === 'KeyE') once.mount = true;
      if (code === 'KeyF') once.interact = true;
      if (code === 'KeyM') once.map = true;
      if (handlers?.onAnyInput) handlers.onAnyInput();
    }
    keys.add(code);
  });

  window.addEventListener('keyup', (e) => {
    keys.delete(e.code);
  });

  canvas.addEventListener('mousedown', (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    if (handlers?.onAnyInput) handlers.onAnyInput();
  });

  window.addEventListener('mouseup', () => {
    dragging = false;
  });

  window.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    cameraCtrl.orbit(e.clientX - lastX, e.clientY - lastY);
    lastX = e.clientX;
    lastY = e.clientY;
  });

  canvas.addEventListener('wheel', (e) => {
    cameraCtrl.zoom(e.deltaY);
  }, { passive: true });

  return {
    sample() {
      const result = {
        forward: keys.has('KeyW') || keys.has('ArrowUp'),
        backward: keys.has('KeyS') || keys.has('ArrowDown'),
        left: keys.has('KeyA') || keys.has('ArrowLeft'),
        right: keys.has('KeyD') || keys.has('ArrowRight'),
        boost: keys.has('ShiftLeft') || keys.has('ShiftRight'),
        jump: keys.has('Space'),
        mount: once.mount,
        interact: once.interact,
        map: once.map,
      };
      once.mount = false;
      once.interact = false;
      once.map = false;
      return result;
    },
  };
}
