const unidades = [
  '', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove',
  'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove',
];
const dezenas = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta'];

/** @param {number} n @param {boolean} feminino */
function numeroPorExtenso(n, feminino) {
  if (n === 1 && feminino) return 'uma';
  if (n === 2 && feminino) return 'duas';
  if (n < 20) return unidades[n];
  const unidade = n % 10;
  return dezenas[Math.floor(n / 10)] + (unidade ? ` e ${numeroPorExtenso(unidade, feminino)}` : '');
}

/** Converte uma hora no formato HH:MM. @param {string} valor @returns {string | null} */
export function converterHora(valor) {
  if (valor.length !== 5 || !/^\d{2}:\d{2}$/.test(valor)) return null;
  const [hora, minuto] = valor.split(':').map(Number);
  if (hora > 23 || minuto > 59) return null;
  if (hora === 0 && minuto === 0) return 'Zero hora';
  const partes = [];
  if (hora) partes.push(`${numeroPorExtenso(hora, true)} ${hora === 1 ? 'hora' : 'horas'}`);
  if (minuto) partes.push(`${numeroPorExtenso(minuto, false)} ${minuto === 1 ? 'minuto' : 'minutos'}`);
  const texto = partes.join(' e ');
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}
