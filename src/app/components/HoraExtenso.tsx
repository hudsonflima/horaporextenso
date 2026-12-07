'use client';

import { useState, type FormEvent } from 'react';
import { converterHora } from '../../lib/hora-extenso.mjs';

export default function HoraExtenso() {
  const [hora, setHora] = useState('');
  const [resultado, setResultado] = useState('');
  const [erro, setErro] = useState('');
  const [copia, setCopia] = useState<'idle' | 'ok' | 'error'>('idle');

  function atualizarHora(valor: string) {
    // O teclado numérico permite digitar 1430 e obter 14:30.
    setHora(/^\d{3,4}$/.test(valor) ? `${valor.slice(0, 2)}:${valor.slice(2)}` : valor);
    setResultado('');
    setErro('');
    setCopia('idle');
  }

  function converter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const texto = converterHora(hora);
    setResultado(texto ?? '');
    setErro(texto === null ? 'Digite uma hora válida entre 00:00 e 23:59.' : '');
    setCopia('idle');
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
        <h1 id="titulo-conversor" className="hero-title reveal reveal-2 mt-5">Conversor<br /><span>horas e minutos em extenso.</span></h1>
        <p className="intro-copy reveal reveal-3 mt-4 text-sm leading-relaxed sm:text-base">Transforme horas e minutos em palavras, de um jeito simples e preciso.</p>

        <form onSubmit={converter} noValidate className="mt-8" aria-label="Conversor de horas">
          <div className="reveal reveal-4">
            <div className="mb-3 flex items-baseline justify-between gap-2">
              <label htmlFor="horaInput" className="text-sm font-medium field-label">Digite a hora</label>
              <span className="field-hint text-xs">Formato 24h</span>
            </div>
            <div className="time-field">
              <svg className="field-icon" aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
              <input id="horaInput" name="hora" type="text" inputMode="numeric" autoComplete="off" spellCheck={false} required maxLength={5} placeholder="00:00" value={hora} onChange={(e) => atualizarHora(e.target.value)} aria-invalid={!!erro} aria-describedby={erro ? 'hora-ajuda hora-erro' : 'hora-ajuda'} />
              <span className="field-format" aria-hidden="true">HH:MM</span>
            </div>
            <p id="hora-ajuda" className="field-hint mt-2 text-xs">Ex.: 14:30 ou digite apenas os quatro números.</p>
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
            {resultado ? <p key={resultado} className="result-text">{resultado}</p> : <p className="result-placeholder">Sua hora por extenso aparecerá aqui.</p>}
          </div>
          <p aria-live="polite" className={copia === 'error' ? 'mt-2 text-xs field-error' : 'sr-only'}>{copia === 'ok' ? 'Texto copiado para a área de transferência.' : copia === 'error' ? 'Não foi possível copiar. Selecione o texto e copie manualmente.' : ''}</p>
        </div>
      </div>
    </section>
  );
}
