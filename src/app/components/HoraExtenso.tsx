'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { converterHora, normalizarHora } from '../../lib/hora-extenso.mjs';

const TYPEWRITER_STEP = 40;

function TypewriterResult({ texto }: { texto: string }) {
  const [visibleCount, setVisibleCount] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? texto.length
      : 0
  );

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer: number | undefined;
    let count = 0;

    function stop() {
      if (timer !== undefined) {
        window.clearInterval(timer);
        timer = undefined;
      }
    }

    function finish() {
      stop();
      setVisibleCount(texto.length);
    }

    function handleMotionChange(event: MediaQueryListEvent) {
      if (event.matches) finish();
    }

    // O resultado é montado apenas após uma conversão no navegador.
    if (motion.matches) {
      // Também cobre uma mudança de preferência entre o render e o efeito.
      timer = window.setInterval(finish, TYPEWRITER_STEP);
    } else {
      timer = window.setInterval(() => {
        count += 1;
        setVisibleCount(Math.min(count, texto.length));
        if (count >= texto.length) stop();
      }, TYPEWRITER_STEP);
    }
    motion.addEventListener('change', handleMotionChange);

    return () => {
      stop();
      motion.removeEventListener('change', handleMotionChange);
    };
  }, [texto]);

  return (
    <p className="result-text">
      <span className="sr-only select-none">{texto}</span>
      <span className="typewriter-reserve" aria-hidden="true">{texto}</span>
      <span className="typewriter-output" aria-hidden="true">
        {texto.slice(0, visibleCount)}
        {visibleCount < texto.length && <span className="typewriter-caret" />}
      </span>
    </p>
  );
}

export default function HoraExtenso() {
  const [hora, setHora] = useState('');
  const [resultado, setResultado] = useState('');
  const [animationKey, setAnimationKey] = useState(0);
  const [erro, setErro] = useState('');
  const [copia, setCopia] = useState<'idle' | 'ok' | 'error'>('idle');

  function atualizarHora(valor: string) {
    // Preserve a digitação até converter, sem inserir dois-pontos prematuramente.
    setHora(valor);
    setResultado('');
    setErro('');
    setCopia('idle');
  }

  function converter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const texto = converterHora(hora);
    const duracao = normalizarHora(hora);
    if (duracao !== null) setHora(duracao);
    setResultado(texto ?? '');
    setErro(texto === null ? 'Digite uma duração válida de 00:00 a 999:59, com minutos de 00 a 59.' : '');
    setCopia('idle');

    // Reinicia a digitação inclusive ao converter o mesmo horário.
    if (texto !== null) setAnimationKey((key) => key + 1);
  }

  async function copiar() {
    if (!resultado) return;
    try {
      await navigator.clipboard.writeText(resultado);
      setCopia('ok');
    } catch {
      setCopia('error');
    }
  }

  return (
    <section className="glass-card w-full max-w-lg" aria-labelledby="titulo-conversor">
      <div className="card-content">
        <div className="eyebrow reveal reveal-1"><span className="eyebrow-line" /> O TEMPO EM PALAVRAS</div>
        <h1 id="titulo-conversor" className="hero-title reveal reveal-2 mt-5">
          Conversor de<br />
          <span>horas e minutos em extenso.</span>
        </h1>
        <p className="intro-copy reveal reveal-3 mt-4 text-sm leading-relaxed sm:text-base">Transforme horas e minutos em palavras, inclusive durações acumuladas de até 999 horas e 59 minutos.</p>

        <form onSubmit={converter} noValidate className="mt-8" aria-label="Conversor de horas">
          <div className="reveal reveal-4">
            <div className="mb-3 flex items-baseline justify-between gap-2">
              <label htmlFor="horaInput" className="text-sm font-medium field-label">Digite a duração</label>
              <span className="field-hint text-xs">Até 999h</span>
            </div>
            <div className="time-field">
              <svg className="field-icon" aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
              <input id="horaInput" name="hora" type="text" inputMode="numeric" autoComplete="off" spellCheck={false} required placeholder="00:00" value={hora} onChange={(e) => atualizarHora(e.target.value)} aria-invalid={!!erro} aria-describedby={erro ? 'hora-ajuda hora-erro' : 'hora-ajuda'} />
              <span className="field-format" aria-hidden="true">H:MM</span>
            </div>
            <p id="hora-ajuda" className="field-hint mt-2 text-xs">Ex.: 125:30, 12530 ou 125 para horas inteiras.</p>
            {erro && <p id="hora-erro" role="alert" className="mt-2 text-xs field-error">{erro}</p>}
          </div>
          <button type="submit" className="primary-button reveal reveal-5 mt-6 flex w-full items-center justify-center gap-2.5 rounded-xl px-4 py-3.5 text-sm font-semibold">
            Converter por extenso
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h15m-6-6 6 6-6 6" /></svg>
          </button>
        </form>

        <div className="result-area reveal reveal-6 mt-7 border-t pt-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="result-label text-xs font-semibold uppercase tracking-widest">Resultado por extenso</span>
            {resultado && <button type="button" className="copy-button" onClick={copiar} aria-label={copia === 'ok' ? 'Texto copiado' : 'Copiar resultado'}>
              <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{copia === 'ok' ? <path d="m5 12 4 4L19 6" /> : <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></>}</svg>
              {copia === 'ok' ? 'Copiado' : 'Copiar'}
            </button>}
          </div>
          <div aria-live="polite" aria-atomic="true" className="result-box">
            {resultado ? (
              <TypewriterResult key={animationKey} texto={resultado} />
            ) : (
              <p className="result-placeholder">Sua hora por extenso aparecerá aqui.</p>
            )}
          </div>
          <p aria-live="polite" className={copia === 'error' ? 'mt-2 text-xs field-error' : 'sr-only'}>{copia === 'ok' ? 'Texto copiado para a área de transferência.' : copia === 'error' ? 'Não foi possível copiar. Selecione o texto e copie manualmente.' : ''}</p>
        </div>
      </div>
    </section>
  );
}
