// Keyboard + mouse input for Gobbles' Great Escape.
// One job: turn raw events into clean, debounced game actions.
export function createInput(canvas, callbacks) {
  const keys = new Set();
  const state = {
    jumpQueued: false,
    pausePressed: false,
    restartPressed: false,
    startPressed: false,
    mutePressed: false,
  };

  function queueJump() {
    state.jumpQueued = true;
    if (callbacks.onJump) callbacks.onJump();
  }

  function onKeyDown(event) {
    const code = event.code;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
      event.preventDefault();
    }
    if (event.repeat) return;
    keys.add(code);
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') queueJump();
    if (code === 'KeyP' || code === 'Escape') {
      state.pausePressed = true;
      if (callbacks.onPause) callbacks.onPause();
    }
    if (code === 'KeyR') {
      state.restartPressed = true;
      if (callbacks.onRestart) callbacks.onRestart();
    }
    if (code === 'Enter') {
      state.startPressed = true;
      if (callbacks.onStart) callbacks.onStart();
    }
    if (code === 'KeyM') {
      state.mutePressed = true;
      if (callbacks.onMute) callbacks.onMute();
    }
  }

  function onKeyUp(event) {
    keys.delete(event.code);
  }

  function canvasPosition(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function onPointerDown(event) {
    const pos = canvasPosition(event);
    if (callbacks.onClick) callbacks.onClick(pos.x, pos.y);
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    keys,
    state,
    consumeJump() {
      const queued = state.jumpQueued;
      state.jumpQueued = false;
      return queued;
    },
    isDown(...codes) {
      return codes.some((code) => keys.has(code));
    },
    destroy() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('pointerdown', onPointerDown);
    },
  };
}
