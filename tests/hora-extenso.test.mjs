import test from 'node:test';
import assert from 'node:assert/strict';
import { converterHora, normalizarHora } from '../src/lib/hora-extenso.mjs';

const exemplos = {
  '00:00': 'Zero hora', '00:01': 'Um minuto', '00:02': 'Dois minutos',
  '01:00': 'Uma hora', '02:00': 'Duas horas', '01:01': 'Uma hora e um minuto',
  '02:02': 'Duas horas e dois minutos', '14:30': 'Quatorze horas e trinta minutos',
  '21:21': 'Vinte e uma horas e vinte e um minutos',
  '22:22': 'Vinte e duas horas e vinte e dois minutos',
  '23:59': 'Vinte e três horas e cinquenta e nove minutos',
  '24:00': 'Vinte e quatro horas', '60:01': 'Sessenta horas e um minuto',
  '99:59': 'Noventa e nove horas e cinquenta e nove minutos',
  '100:00': 'Cem horas', '101:01': 'Cento e uma horas e um minuto',
  '125:30': 'Cento e vinte e cinco horas e trinta minutos',
  '200:00': 'Duzentas horas', '302:02': 'Trezentas e duas horas e dois minutos',
  '400:00': 'Quatrocentas horas', '500:00': 'Quinhentas horas',
  '600:00': 'Seiscentas horas', '700:00': 'Setecentas horas',
  '800:00': 'Oitocentas horas', '900:00': 'Novecentas horas',
  '999:59': 'Novecentas e noventa e nove horas e cinquenta e nove minutos',
  '999': 'Novecentas e noventa e nove horas', '12530': 'Cento e vinte e cinco horas e trinta minutos',
  '1430': 'Quatorze horas e trinta minutos', '1:30': 'Uma hora e trinta minutos',
};
for (const [hora, texto] of Object.entries(exemplos)) {
  test(hora, () => assert.equal(converterHora(hora), texto));
}
test('rejeita formato e limites inválidos', () => {
  for (const hora of ['', '12:3', '1000:00', '999:60', '100000', '1234567', '99999', '1000:59', '23:60', '99:99', '-1:00', 'ab:cd', ' 12:30', '12:30\n']) {
    assert.equal(converterHora(hora), null, hora);
  }
});
test('todas as 60.000 combinações válidas produzem texto', () => {
  const resultados = new Set();
  for (let h = 0; h < 1000; h++) for (let m = 0; m < 60; m++) {
    const hora = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    const texto = converterHora(hora);
    assert.ok(texto && !/undefined|null/.test(texto), hora);
    resultados.add(texto);
  }
  assert.equal(resultados.size, 60000);
});

test('normaliza entradas sem truncar horas ou minutos', () => {
  for (const [entrada, esperado] of Object.entries({
    '1': '01:00', '01': '01:00', '001': '01:00', '999': '999:00',
    '0001': '00:01', '1430': '14:30', '12530': '125:30', '99959': '999:59',
    '000:00': '00:00', '1:05': '01:05', '999:00': '999:00',
  })) assert.equal(normalizarHora(entrada), esperado, entrada);
  assert.equal(normalizarHora('1000:00'), null);
  assert.equal(normalizarHora('99960'), null);
});
