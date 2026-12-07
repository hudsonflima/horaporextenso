import test from 'node:test';
import assert from 'node:assert/strict';
import { isMobileDevice, tiltOffset, smoothOffset, installMobileParallax } from '../src/lib/mobile-parallax.mjs';

function eventTarget(properties = {}) {
  const listeners = new Map();
  return {
    ...properties,
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      listeners.get(type)?.delete(fn);
    },
    count(type) { return listeners.get(type)?.size ?? 0; },
    emit(type, payload = {}) {
      return Promise.all([...listeners.get(type) ?? []].map(fn => fn(payload)));
    },
  };
}

function fixture({ userAgent = 'Android', permission, reduced = false } = {}) {
  const media = eventTarget({ matches: reduced });
  const doc = eventTarget({ hidden: false });
  const pause = eventTarget({ checked: false });
  const button = eventTarget({ hidden: true, disabled: false });
  const status = { hidden: true, textContent: '' };
  const attrs = new Set();
  const styles = new Map();
  const scene = {
    setAttribute: key => attrs.add(key),
    hasAttribute: key => attrs.has(key),
    removeAttribute: key => attrs.delete(key),
    style: {
      setProperty: (key, value) => styles.set(key, value),
      removeProperty: key => styles.delete(key),
    },
  };
  const frames = new Map();
  let id = 0;
  let now = 0;
  const win = eventTarget({
    navigator: { userAgent, platform: '', maxTouchPoints: 1 },
    document: doc,
    isSecureContext: true,
    CSS: { supports: () => true },
    DeviceOrientationEvent: permission ? { requestPermission: permission } : {},
    matchMedia: () => media,
    screen: { orientation: { angle: 0 } },
    requestAnimationFrame(fn) { frames.set(++id, fn); return id; },
    cancelAnimationFrame(key) { frames.delete(key); },
  });
  const dispose = installMobileParallax(win, scene, pause, button, status);
  function advance(count = 1) {
    for (let i = 0; i < count; i++) {
      now += 16.7;
      const pending = [...frames.values()];
      frames.clear();
      pending.forEach(fn => fn(now));
    }
  }
  return { win, doc, media, pause, button, status, attrs, styles, frames, dispose, advance };
}

test('restringe o parallax a Android e iOS, incluindo iPadOS com UA desktop', () => {
  assert.equal(isMobileDevice({ userAgent: 'Android' }), true);
  assert.equal(isMobileDevice({ userAgent: 'iPhone' }), true);
  assert.equal(isMobileDevice({ userAgent: 'Macintosh', platform: 'MacIntel', maxTouchPoints: 5 }), true);
  assert.equal(isMobileDevice({ userAgent: 'Windows', platform: 'Win32', maxTouchPoints: 10 }), false);
  assert.equal(isMobileDevice({ userAgent: 'Macintosh', platform: 'MacIntel', maxTouchPoints: 0 }), false);
});

test('inclinação relativa, limites e rotação da tela', () => {
  assert.deepEqual(tiltOffset(40, 0, { beta: 40, gamma: 0 }, 0), { x: 0, y: 0 });
  assert.deepEqual(tiltOffset(100, 80, { beta: 40, gamma: 0 }, 0), { x: 20, y: 14 });
  assert.ok(Math.abs(tiltOffset(40, 10, { beta: 40, gamma: 0 }, 90).y + 6) < .001);
});

test('suaviza deslocamento e converge sem salto', () => {
  const first = smoothOffset(0, 20, 16.7);
  assert.ok(first > 0 && first < 20);
  let x = first;
  for (let i = 0; i < 100; i++) x = smoothOffset(x, 20, 16.7);
  assert.equal(x, 20);
});

test('desktop não registra eventos dos sensores', () => {
  const f = fixture({ userAgent: 'Windows' });
  assert.equal(f.win.count('deviceorientation'), 0);
  assert.equal(f.button.hidden, true);
  f.dispose();
});

test('Android calibra, suaviza, pausa, retoma e suspende em aba oculta', async () => {
  const f = fixture();
  assert.equal(f.win.count('deviceorientation'), 1);
  await f.win.emit('deviceorientation', { beta: null, gamma: null });
  assert.equal(f.attrs.has('data-parallax-active'), false);
  await f.win.emit('deviceorientation', { beta: 40, gamma: 0 });
  assert.equal(f.attrs.has('data-parallax-active'), true);
  await f.win.emit('deviceorientation', { beta: 50, gamma: 20 });
  f.advance();
  const initial = Number.parseFloat(f.styles.get('--parallax-x'));
  assert.ok(initial > 0 && initial < 16);
  f.advance(100);
  assert.equal(f.styles.get('--parallax-x'), '16.00px');
  assert.equal(f.frames.size, 0);
  f.pause.checked = true;
  await f.pause.emit('change');
  assert.equal(f.win.count('deviceorientation'), 0);
  f.advance(10);
  assert.equal(f.styles.get('--parallax-x'), '16.00px');
  f.pause.checked = false;
  await f.pause.emit('change');
  await f.win.emit('deviceorientation', { beta: 10, gamma: -20 });
  assert.equal(f.styles.get('--parallax-x'), '16.00px');
  await f.win.emit('deviceorientation', { beta: 10, gamma: -30 });
  f.advance(100);
  assert.equal(f.styles.get('--parallax-x'), '8.00px');
  f.doc.hidden = true;
  await f.doc.emit('visibilitychange');
  assert.equal(f.win.count('deviceorientation'), 0);
  f.dispose();
  assert.equal(f.attrs.has('data-parallax-active'), false);
});

test('iOS pede permissão apenas após clique; recusa mantém fallback', async () => {
  let requests = 0;
  const f = fixture({ userAgent: 'iPhone', permission: async () => (++requests === 1 ? 'denied' : 'granted') });
  assert.equal(requests, 0);
  assert.equal(f.button.hidden, false);
  assert.equal(f.win.count('deviceorientation'), 0);
  await f.button.emit('click');
  assert.equal(f.status.hidden, false);
  assert.equal(f.win.count('deviceorientation'), 0);
  await f.button.emit('click');
  assert.equal(f.button.hidden, true);
  assert.equal(f.status.hidden, true);
  assert.equal(f.win.count('deviceorientation'), 1);
  f.dispose();
});

test('respeita movimento reduzido e remove animação sensorial ao mudar preferência', async () => {
  const f = fixture({ reduced: true });
  assert.equal(f.win.count('deviceorientation'), 0);
  f.media.matches = false;
  await f.media.emit('change');
  await f.win.emit('deviceorientation', { beta: 40, gamma: 0 });
  assert.equal(f.attrs.has('data-parallax-active'), true);
  f.media.matches = true;
  await f.media.emit('change');
  assert.equal(f.win.count('deviceorientation'), 0);
  assert.equal(f.attrs.has('data-parallax-active'), false);
  f.dispose();
});
