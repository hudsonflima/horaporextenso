import test from 'node:test';
import assert from 'node:assert/strict';
import { converterHora } from '../src/lib/hora-extenso.mjs';

const exemplos = {
  '00:00': 'Zero hora', '00:01': 'Um minuto', '00:02': 'Dois minutos',
  '01:00': 'Uma hora', '02:00': 'Duas horas', '01:01': 'Uma hora e um minuto',
  '02:02': 'Duas horas e dois minutos', '14:30': 'Quatorze horas e trinta minutos',
  '21:21': 'Vinte e uma horas e vinte e um minutos',
  '22:22': 'Vinte e duas horas e vinte e dois minutos',
  '23:59': 'Vinte e três horas e cinquenta e nove minutos',
};
for (const [hora, texto] of Object.entries(exemplos)) {
  test(hora, () => assert.equal(converterHora(hora), texto));
}
test('rejeita formato e limites inválidos', () => {
  for (const hora of ['', '1:30', '12:3', '24:00', '23:60', '99:99', '-1:00', 'ab:cd', ' 12:30', '12:30\n']) {
    assert.equal(converterHora(hora), null, hora);
  }
});
test('todas as 1.440 combinações válidas produzem texto', () => {
  const resultados = new Set();
  for (let h = 0; h < 24; h++) for (let m = 0; m < 60; m++) {
    const hora = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    const texto = converterHora(hora);
    assert.ok(texto && !/undefined|null/.test(texto), hora);
    resultados.add(texto);
  }
  assert.equal(resultados.size, 1440);
});
