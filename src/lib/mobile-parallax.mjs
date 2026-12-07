// Sensores locais: nenhuma leitura é enviada ou armazenada.
export function isMobileDevice(navigator) {
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

const clamp = (value, max) => Math.max(-max, Math.min(max, value));
const angleDelta = (value, origin) => ((value - origin + 540) % 360) - 180;

export function tiltOffset(beta, gamma, origin, angle, anchor = { x: 0, y: 0 }) {
  const radians = angle * Math.PI / 180;
  const horizontal = angleDelta(gamma, origin.gamma);
  const vertical = angleDelta(beta, origin.beta);
  return {
    x: clamp(anchor.x + (horizontal * Math.cos(radians) + vertical * Math.sin(radians)) * .8, 20),
    y: clamp(anchor.y + (vertical * Math.cos(radians) - horizontal * Math.sin(radians)) * .6, 14),
  };
}

export function smoothOffset(current, target, elapsed) {
  if (Math.abs(target - current) <= .15) return target;
  const next = current + (target - current) * (1 - Math.exp(-Math.min(48, Math.max(1, elapsed)) / 110));
  return Math.abs(target - next) <= .15 ? target : next;
}

/**
 * @param {Window & typeof globalThis} win
 * @param {HTMLElement} scene
 * @param {HTMLInputElement} pause
 * @param {HTMLButtonElement} button
 * @param {HTMLElement} status
 * @returns {() => void}
 */
export function installMobileParallax(win, scene, pause, button, status) {
  if (!isMobileDevice(win.navigator) || !win.isSecureContext
    || !win.DeviceOrientationEvent || !win.CSS?.supports('translate', '1px 1px')
    || !win.CSS.supports('selector(:has(*))')) return () => {};

  const doc = win.document;
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)');
  const orientation = win.DeviceOrientationEvent;
  const requiresPermission = typeof orientation.requestPermission === 'function';
  let authorized = !requiresPermission;
  let disposed = false;
  let listening = false;
  let frame = 0;
  let lastTime = 0;
  let current = { x: 0, y: 0 };
  let target = { ...current };
  let anchor = { ...current };
  let origin = null;
  let lastAngle = null;

  function render() {
    scene.style.setProperty('--parallax-x', current.x.toFixed(2) + 'px');
    scene.style.setProperty('--parallax-y', current.y.toFixed(2) + 'px');
  }

  function tick(now) {
    frame = 0;
    if (!listening || disposed) return;
    const elapsed = lastTime ? now - lastTime : 16.7;
    lastTime = now;
    current = {
      x: smoothOffset(current.x, target.x, elapsed),
      y: smoothOffset(current.y, target.y, elapsed),
    };
    render();
    if (current.x !== target.x || current.y !== target.y) {
      frame = win.requestAnimationFrame(tick);
    } else {
      lastTime = 0;
    }
  }

  function onOrientation(event) {
    if (!listening || !Number.isFinite(event.beta) || !Number.isFinite(event.gamma)) return;
    const angle = win.screen.orientation?.angle ?? win.orientation ?? 0;
    if (!origin || lastAngle !== angle) {
      origin = { beta: event.beta, gamma: event.gamma };
      anchor = { ...current };
      target = { ...current };
      lastAngle = angle;
    } else {
      target = tiltOffset(event.beta, event.gamma, origin, angle, anchor);
    }
    if (!scene.hasAttribute('data-parallax-active')) scene.setAttribute('data-parallax-active', '');
    if (!frame && (Math.abs(current.x - target.x) > .15 || Math.abs(current.y - target.y) > .15)) {
      frame = win.requestAnimationFrame(tick);
    }
  }

  function stop() {
    if (listening) win.removeEventListener('deviceorientation', onOrientation);
    listening = false;
    if (frame) win.cancelAnimationFrame(frame);
    frame = 0;
    lastTime = 0;
    origin = null;
    target = { ...current };
  }

  function reset() {
    current = { x: 0, y: 0 };
    target = { ...current };
    scene.removeAttribute('data-parallax-active');
    scene.style.removeProperty('--parallax-x');
    scene.style.removeProperty('--parallax-y');
  }

  function reconcile() {
    if (disposed) return;
    button.hidden = !requiresPermission || authorized || reduced.matches;
    if (reduced.matches) {
      status.hidden = true;
      stop();
      reset();
      return;
    }
    if (!authorized || pause.checked || doc.hidden) {
      stop();
      return;
    }
    if (!listening) {
      listening = true;
      win.addEventListener('deviceorientation', onOrientation, { passive: true });
    }
  }

  async function askPermission() {
    if (disposed || reduced.matches || authorized) return;
    button.disabled = true;
    try {
      authorized = (await orientation.requestPermission()) === 'granted';
      if (disposed) return;
      status.hidden = authorized;
      if (!authorized) status.textContent = 'Movimento não autorizado. A animação automática continua disponível.';
    } catch {
      if (disposed) return;
      status.hidden = false;
      status.textContent = 'Não foi possível acessar os sensores. A animação automática continua disponível.';
    } finally {
      if (!disposed) {
        button.disabled = false;
        reconcile();
      }
    }
  }

  pause.addEventListener('change', reconcile);
  button.addEventListener('click', askPermission);
  doc.addEventListener('visibilitychange', reconcile);
  reduced.addEventListener('change', reconcile);
  reconcile();

  return () => {
    disposed = true;
    stop();
    reset();
    pause.removeEventListener('change', reconcile);
    button.removeEventListener('click', askPermission);
    doc.removeEventListener('visibilitychange', reconcile);
    reduced.removeEventListener('change', reconcile);
    button.hidden = true;
    button.disabled = false;
    status.hidden = true;
  };
}
