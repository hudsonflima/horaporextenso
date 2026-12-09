const unidades = [
  '', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove',
  'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove',
];
const dezenas = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
const centenas = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];
const centenasFemininas = ['', 'cento', 'duzentas', 'trezentas', 'quatrocentas', 'quinhentas', 'seiscentas', 'setecentas', 'oitocentas', 'novecentas'];

/** @param {number} n @param {boolean} feminino @returns {string} */
function numeroPorExtenso(n, feminino) {
  if (n === 100) return 'cem';
  if (n >= 100) {
    const resto = n % 100;
    const centena = (feminino ? centenasFemininas : centenas)[Math.floor(n / 100)];
    return centena + (resto ? ` e ${numeroPorExtenso(resto, feminino)}` : '');
  }
  if (n === 1 && feminino) return 'uma';
  if (n === 2 && feminino) return 'duas';
  if (n < 20) return unidades[n];
  const unidade = n % 10;
  return dezenas[Math.floor(n / 10)] + (unidade ? ` e ${numeroPorExtenso(unidade, feminino)}` : '');
}

/**
 * Duração acumulada de 00:00 a 999:59.
 * 1–3 dígitos sem dois-pontos representam horas inteiras;
 * 4–5 dígitos representam HHMM ou HHHMM.
 * @param {string} valor @returns {string | null}
 */
export function normalizarHora(valor) {
  if (typeof valor !== 'string' || valor !== valor.trim()) return null;
  let texto = valor;
  if (/^\d{1,3}$/.test(texto)) texto += ':00';
  else if (/^\d{4,5}$/.test(texto)) texto = texto.slice(0, -2) + ':' + texto.slice(-2);
  if (!/^\d{1,3}:\d{2}$/.test(texto)) return null;
  const [hora, minuto] = texto.split(':').map(Number);
  if (hora > 999 || minuto > 59) return null;
  return `${String(hora).padStart(2, '0')}:${String(minuto).padStart(2, '0')}`;
}

/** @param {string} valor @returns {string | null} */
export function converterHora(valor) {
  const duracao = normalizarHora(valor);
  if (duracao === null) return null;
  const [hora, minuto] = duracao.split(':').map(Number);
  if (hora === 0 && minuto === 0) return 'Zero hora';
  const partes = [];
  if (hora) partes.push(`${numeroPorExtenso(hora, true)} ${hora === 1 ? 'hora' : 'horas'}`);
  if (minuto) partes.push(`${numeroPorExtenso(minuto, false)} ${minuto === 1 ? 'minuto' : 'minutos'}`);
  const texto = partes.join(' e ');
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}
