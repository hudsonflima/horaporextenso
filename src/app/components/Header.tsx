
import Link from 'next/link';
import ThemeToggle from './ThemeToggle';

export default function Header() {
  return (
    <header className="site-header mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-6 sm:px-10 sm:py-8">
      <Link
        href="/"
        className="inline-flex items-center gap-3 text-sm font-semibold tracking-wide brand-link"
        aria-label="Hora por Extenso, início"
      >
        <span className="brand-icon" aria-hidden="true">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 3h12M6 21h12M7 3v4c0 3 3 4 5 5-2 1-5 2-5 5v4M17 3v4c0 3-3 4-5 5 2 1 5 2 5 5v4M9 18h6" />
          </svg>
        </span>
        Hora por Extenso
      </Link>

      <div className="flex items-center gap-3 sm:gap-4">
        <span className="header-tag hidden items-center gap-2 text-xs sm:inline-flex">
          <span className="status-dot" />
          Utilitário de tempo
        </span>
        <ThemeToggle />
      </div>
    </header>
  );
}
