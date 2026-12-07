'use client';

import { useEffect, useRef } from 'react';
import { installMobileParallax } from '../../lib/mobile-parallax.mjs';

export default function MobileParallax() {
  const button = useRef<HTMLButtonElement>(null);
  const status = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const scene = document.querySelector<HTMLElement>('.background-scene');
    const pause = document.querySelector<HTMLInputElement>('#pause-background-motion');
    if (!scene || !pause || !button.current || !status.current) return;
    return installMobileParallax(window, scene, pause, button.current, status.current);
  }, []);

  return (
    <>
      <button ref={button} type="button" className="parallax-permission" hidden>
        Ativar movimento do celular
      </button>
      <span ref={status} role="status" hidden />
    </>
  );
}
