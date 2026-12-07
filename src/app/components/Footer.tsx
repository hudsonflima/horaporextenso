import MobileParallax from './MobileParallax';

export default function Footer() {
  return (
    <footer className="site-footer mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-xs sm:px-10 sm:py-8">
      <span>© {new Date().getFullYear()} <a href="https://blog-hudson.vercel.app/">Hudson Lima</a>. Todos os direitos reservados.</span>
      <a href="https://hudsonflima.vercel.app/" className="inline-flex items-center gap-1.5">
        Blog <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M7 7h10v10" /></svg>
      </a>
      <label className="motion-control">
        <input id="pause-background-motion" type="checkbox" />
        Pausar animação de fundo
      </label>
      <MobileParallax />
    </footer>
  );
}
