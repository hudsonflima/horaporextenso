export const THEME_KEY = 'hora-por-extenso-theme';

export function getTheme(root) {
  return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}

export function toggleTheme(root, storage) {
  const next = getTheme(root) === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
  try { storage?.setItem(THEME_KEY, next); } catch { /* Ainda funciona sem armazenamento. */ }
  return next;
}

// Executado antes da pintura; o tema âmbar é o padrão, mesmo em sistemas claros.
// O valor armazenado é validado para nunca injetar conteúdo arbitrário no DOM.
export const themeBootstrap = `(()=>{try{const t=localStorage.getItem(${JSON.stringify(THEME_KEY)});if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t)}catch{}})();`;
