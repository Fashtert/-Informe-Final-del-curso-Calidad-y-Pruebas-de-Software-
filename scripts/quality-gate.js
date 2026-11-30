'use strict';
const fs = require('fs');
const path = require('path');
const { qualityGate, detectRegressions } = require('../src/regression');
const { successRate } = require('../src/metrics');

// Recorre los reportes JSON de Playwright descargados y arma {CP-xx: estado}
function leerEstados(dir) {
  const estados = {};
  const recorrer = (n) => {
    for (const spec of n.specs || []) {
      const id = (spec.title.match(/^CP-[A-Z]+-\d+/) || [])[0];
      if (id) estados[id] = spec.ok && estados[id] !== 'Fallido' ? 'Aprobado' : 'Fallido';
    }
    (n.suites || []).forEach(recorrer);
  };
  for (const f of fs.readdirSync(dir, { recursive: true })) {
    if (String(f).endsWith('e2e.json')) recorrer(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
  }
  return estados;
}
if (require.main === module) {
  const base = JSON.parse(fs.readFileSync('baseline.json', 'utf8'));
  const actual = leerEstados('.');
  const aprobadas = Object.values(actual).filter((e) => e === 'Aprobado').length;
  const g = qualityGate({ tasaExito: successRate(aprobadas, Object.keys(actual).length), regresiones: detectRegressions(base, actual).regresiones });
  console.log(g.aprobado ? 'PUERTA DE CALIDAD: APROBADA' : `PUERTA DE CALIDAD: RECHAZADA -> ${g.motivos.join(' | ')}`);
  process.exit(g.aprobado ? 0 : 1);
}
module.exports = { leerEstados };
